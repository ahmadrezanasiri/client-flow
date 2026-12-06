import { cacheLife, cacheTag } from "next/cache";
import type {
  InvoiceStatus as DbInvoiceStatus,
  ProjectStatus as DbProjectStatus,
} from "../generated/prisma/client";
import { SHORT_MONTHS } from "./format";
import { prisma } from "./prisma";
import { getSessionUser, requireSessionUser } from "./session";
import {
  CLIENT_STATUS_FROM_DB,
  INVOICE_STATUS_FROM_DB,
  PROJECT_STATUS_FROM_DB,
} from "./status";
import type {
  ActivityLogEntry,
  Client,
  ClientDetail,
  ClientOption,
  CommandPaletteData,
  DashboardAnalytics,
  MonthlyRevenuePoint,
  Project,
  ProjectInvoiceData,
  ProjectStatusDistributionItem,
} from "./types";
import { parseId } from "./validation";

const STATUS_ORDER: DbProjectStatus[] = ["PENDING", "IN_PROGRESS", "COMPLETED"];

interface ProjectRowFields {
  id: string;
  title: string;
  clientId: string;
  category: string;
  deadline: Date;
  budget: number;
  progress: number;
  status: DbProjectStatus;
  invoiceStatus: DbInvoiceStatus;
}

interface ActivityLogRowFields {
  id: string;
  action: string;
  entityType: string;
  entityName: string;
  createdAt: Date;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function toMonthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function mapProjectRow(row: ProjectRowFields, clientName: string): Project {
  return {
    id: row.id,
    title: row.title,
    clientId: row.clientId,
    clientName,
    category: row.category,
    deadline: toIsoDate(row.deadline),
    budget: row.budget,
    progress: row.progress,
    status: PROJECT_STATUS_FROM_DB[row.status],
    invoiceStatus: INVOICE_STATUS_FROM_DB[row.invoiceStatus],
  };
}

function mapActivityLogRow(row: ActivityLogRowFields): ActivityLogEntry {
  return {
    id: row.id,
    action: row.action,
    entityType: row.entityType,
    entityName: row.entityName,
    createdAt: row.createdAt.toISOString(),
  };
}

async function getClientsByUserId(userId: string): Promise<Client[]> {
  "use cache";
  cacheTag(`clients:${userId}`, `projects:${userId}`);
  cacheLife("minutes");

  const rows = await prisma.client.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { company: "asc" }],
    include: {
      _count: {
        select: {
          projects: { where: { userId, status: { not: "COMPLETED" } } },
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    industry: row.industry,
    status: CLIENT_STATUS_FROM_DB[row.status],
    activeProjects: row._count.projects,
    totalBilled: row.totalBilled,
    joinedDate: toIsoDate(row.createdAt),
  }));
}

async function getClientByIdForUser(
  userId: string,
  clientId: string
): Promise<ClientDetail | null> {
  "use cache";
  cacheTag(`clients:${userId}`, `projects:${userId}`, `activity:${userId}`);
  cacheLife("minutes");

  const row = await prisma.client.findFirst({
    where: { id: clientId, userId },
    include: {
      projects: {
        where: { userId },
        orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
      },
      activityLogs: {
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          action: true,
          entityType: true,
          entityName: true,
          createdAt: true,
        },
      },
    },
  });

  if (!row) return null;

  let completedBudget = 0;
  let activePipeline = 0;
  let completedProjectCount = 0;

  const projects: Project[] = row.projects.map((project) => {
    if (project.status === "COMPLETED") {
      completedBudget += project.budget;
      completedProjectCount += 1;
    } else {
      activePipeline += project.budget;
    }

    return mapProjectRow(project, row.company);
  });

  const activityLogs: ActivityLogEntry[] = row.activityLogs.map(
    mapActivityLogRow
  );

  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    industry: row.industry,
    status: CLIENT_STATUS_FROM_DB[row.status],
    notes: row.notes,
    joinedDate: toIsoDate(row.createdAt),
    totalBilled: row.totalBilled,
    totalEarned: Math.max(row.totalBilled, completedBudget),
    activePipeline,
    projectCount: projects.length,
    completedProjectCount,
    projects,
    activityLogs,
  };
}

async function getClientOptionsByUserId(
  userId: string
): Promise<ClientOption[]> {
  "use cache";
  cacheTag(`clients:${userId}`);
  cacheLife("minutes");

  return prisma.client.findMany({
    where: { userId },
    select: { id: true, company: true },
    orderBy: { company: "asc" },
  });
}

async function getProjectsByUserId(
  userId: string,
  limit?: number
): Promise<Project[]> {
  "use cache";
  cacheTag(`projects:${userId}`, `clients:${userId}`);
  cacheLife("minutes");

  const rows = await prisma.project.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    take: limit,
    include: { client: { select: { company: true } } },
  });

  return rows.map((row) => mapProjectRow(row, row.client.company));
}

async function getDashboardAnalyticsByUserId(
  userId: string,
  anchorYear: number,
  anchorMonth: number
): Promise<DashboardAnalytics> {
  "use cache";
  cacheTag(`projects:${userId}`, `clients:${userId}`);
  cacheLife("minutes");

  const [projects, totalClients, activeClients] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      select: {
        budget: true,
        status: true,
        deadline: true,
        updatedAt: true,
      },
    }),
    prisma.client.count({ where: { userId } }),
    prisma.client.count({ where: { userId, status: "ACTIVE" } }),
  ]);

  const monthlyRevenue: MonthlyRevenuePoint[] = [];
  const monthBuckets = new Map<string, MonthlyRevenuePoint>();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(anchorYear, anchorMonth - offset, 1));
    const monthKey = toMonthKey(date);
    const point: MonthlyRevenuePoint = {
      month: SHORT_MONTHS[date.getUTCMonth()],
      monthKey,
      revenue: 0,
      pipeline: 0,
    };
    monthlyRevenue.push(point);
    monthBuckets.set(monthKey, point);
  }

  const endOfAnchorMonth = new Date(
    Date.UTC(anchorYear, anchorMonth + 1, 0, 23, 59, 59, 999)
  );

  const statusTotals: Record<
    DbProjectStatus,
    { count: number; budget: number }
  > = {
    PENDING: { count: 0, budget: 0 },
    IN_PROGRESS: { count: 0, budget: 0 },
    COMPLETED: { count: 0, budget: 0 },
  };

  for (const project of projects) {
    statusTotals[project.status].count += 1;
    statusTotals[project.status].budget += project.budget;

    if (project.status === "COMPLETED") {
      const revenueDate =
        project.deadline > endOfAnchorMonth
          ? project.updatedAt
          : project.deadline;
      const bucket = monthBuckets.get(toMonthKey(revenueDate));
      if (bucket) {
        bucket.revenue += project.budget;
      }
    } else {
      const bucket = monthBuckets.get(toMonthKey(project.deadline));
      if (bucket) {
        bucket.pipeline += project.budget;
      }
    }
  }

  const totalProjects = projects.length;
  const completedProjects = statusTotals.COMPLETED.count;
  const activeProjects = statusTotals.IN_PROGRESS.count;
  const pendingProjects = statusTotals.PENDING.count;

  const totalRevenue = statusTotals.COMPLETED.budget;
  const pipelineValue =
    statusTotals.IN_PROGRESS.budget + statusTotals.PENDING.budget;
  const completionRate =
    totalProjects > 0
      ? Math.round((completedProjects / totalProjects) * 100)
      : 0;

  const statusDistribution: ProjectStatusDistributionItem[] = STATUS_ORDER.map(
    (dbStatus) => {
      const entry = statusTotals[dbStatus];
      return {
        status: PROJECT_STATUS_FROM_DB[dbStatus],
        count: entry.count,
        budget: entry.budget,
        percentage:
          totalProjects > 0
            ? Math.round((entry.count / totalProjects) * 100)
            : 0,
      };
    }
  );

  return {
    totalRevenue,
    pipelineValue,
    completionRate,
    completedProjects,
    activeProjects,
    pendingProjects,
    totalProjects,
    activeClients,
    totalClients,
    monthlyRevenue,
    statusDistribution,
  };
}

async function getRecentActivityByUserId(
  userId: string,
  limit: number
): Promise<ActivityLogEntry[]> {
  "use cache";
  cacheTag(`activity:${userId}`);
  cacheLife("minutes");

  const rows = await prisma.activityLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      action: true,
      entityType: true,
      entityName: true,
      createdAt: true,
    },
  });

  return rows.map(mapActivityLogRow);
}

async function getProjectInvoiceDataForUser(
  userId: string,
  projectId: string
): Promise<ProjectInvoiceData | null> {
  "use cache";
  cacheTag(`projects:${userId}`, `clients:${userId}`);
  cacheLife("minutes");

  const row = await prisma.project.findFirst({
    where: { id: projectId, userId },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          company: true,
          email: true,
          phone: true,
          industry: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  if (!row) return null;

  return {
    project: {
      id: row.id,
      title: row.title,
      category: row.category,
      budget: row.budget,
      progress: row.progress,
      status: PROJECT_STATUS_FROM_DB[row.status],
      invoiceStatus: INVOICE_STATUS_FROM_DB[row.invoiceStatus],
      deadline: toIsoDate(row.deadline),
      createdAt: toIsoDate(row.createdAt),
    },
    client: {
      id: row.client.id,
      name: row.client.name,
      company: row.client.company,
      email: row.client.email,
      phone: row.client.phone,
      industry: row.client.industry,
    },
    issuer: {
      name: row.user.name,
      email: row.user.email,
    },
  };
}

async function getCommandPaletteDataByUserId(
  userId: string
): Promise<CommandPaletteData> {
  "use cache";
  cacheTag(`clients:${userId}`, `projects:${userId}`);
  cacheLife("minutes");

  const [clients, projects] = await Promise.all([
    prisma.client.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        company: true,
        industry: true,
      },
      orderBy: { company: "asc" },
      take: 50,
    }),
    prisma.project.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        clientId: true,
        status: true,
        client: { select: { company: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
  ]);

  return {
    clients,
    projects: projects.map((project) => ({
      id: project.id,
      title: project.title,
      clientId: project.clientId,
      clientName: project.client.company,
      status: PROJECT_STATUS_FROM_DB[project.status],
    })),
  };
}

export async function getClients(): Promise<Client[]> {
  const user = await requireSessionUser();
  return getClientsByUserId(user.id);
}

export async function getClientById(id: string): Promise<ClientDetail | null> {
  const parsedId = parseId(id);
  if (!parsedId.ok) return null;
  const user = await requireSessionUser();
  return getClientByIdForUser(user.id, parsedId.data);
}

export async function getClientOptions(): Promise<ClientOption[]> {
  const user = await requireSessionUser();
  return getClientOptionsByUserId(user.id);
}

export async function getProjects(limit?: number): Promise<Project[]> {
  const safeLimit =
    limit !== undefined && Number.isInteger(limit) && limit > 0
      ? limit
      : undefined;
  const user = await requireSessionUser();
  return getProjectsByUserId(user.id, safeLimit);
}

export async function getProjectInvoiceData(
  projectId: string
): Promise<ProjectInvoiceData | null> {
  const parsedId = parseId(projectId);
  if (!parsedId.ok) return null;
  const user = await requireSessionUser();
  return getProjectInvoiceDataForUser(user.id, parsedId.data);
}

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const user = await requireSessionUser();
  const now = new Date();
  return getDashboardAnalyticsByUserId(
    user.id,
    now.getUTCFullYear(),
    now.getUTCMonth()
  );
}

export async function getRecentActivity(
  limit = 8
): Promise<ActivityLogEntry[]> {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 8;
  const user = await requireSessionUser();
  return getRecentActivityByUserId(user.id, safeLimit);
}

export async function getCommandPaletteData(): Promise<CommandPaletteData> {
  const user = await getSessionUser();
  if (!user) {
    return { clients: [], projects: [] };
  }
  return getCommandPaletteDataByUserId(user.id);
}
