import { cacheTag } from "next/cache";
import { prisma } from "./prisma";
import {
  CLIENT_STATUS_FROM_DB,
  INVOICE_STATUS_FROM_DB,
  PROJECT_STATUS_FROM_DB,
} from "./status";
import type { Client, ClientOption, Project } from "./types";

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheTag("clients", "projects");

  const rows = await prisma.client.findMany({
    orderBy: [{ createdAt: "desc" }, { company: "asc" }],
    include: {
      _count: {
        select: { projects: { where: { status: { not: "COMPLETED" } } } },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    industry: row.industry,
    status: CLIENT_STATUS_FROM_DB[row.status],
    activeProjects: row._count.projects,
    totalBilled: row.totalBilled,
    joinedDate: toIsoDate(row.createdAt),
  }));
}

export async function getClientOptions(): Promise<ClientOption[]> {
  "use cache";
  cacheTag("clients");

  return prisma.client.findMany({
    select: { id: true, company: true },
    orderBy: { company: "asc" },
  });
}

export async function getProjects(limit?: number): Promise<Project[]> {
  "use cache";
  cacheTag("projects", "clients");

  const rows = await prisma.project.findMany({
    orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    take: limit,
    include: { client: { select: { company: true } } },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    clientId: row.clientId,
    clientName: row.client.company,
    category: row.category,
    deadline: toIsoDate(row.deadline),
    budget: row.budget,
    progress: row.progress,
    status: PROJECT_STATUS_FROM_DB[row.status],
    invoiceStatus: INVOICE_STATUS_FROM_DB[row.invoiceStatus],
  }));
}

export async function getDashboardStats() {
  "use cache";
  cacheTag("clients", "projects");

  const [
    revenue,
    totalClients,
    activeClients,
    activeProjects,
    totalProjects,
    pendingInvoices,
  ] = await Promise.all([
    prisma.client.aggregate({ _sum: { totalBilled: true } }),
    prisma.client.count(),
    prisma.client.count({ where: { status: "ACTIVE" } }),
    prisma.project.count({ where: { status: "IN_PROGRESS" } }),
    prisma.project.count(),
    prisma.project.aggregate({
      where: { invoiceStatus: "PENDING" },
      _sum: { budget: true },
      _count: true,
    }),
  ]);

  return {
    totalRevenue: revenue._sum.totalBilled ?? 0,
    totalClients,
    activeClients,
    activeProjects,
    totalProjects,
    pendingInvoiceCount: pendingInvoices._count,
    pendingInvoiceAmount: Math.round((pendingInvoices._sum.budget ?? 0) * 0.4),
  };
}
