import type {
  ClientStatus,
  InvoiceStatus,
  PrismaClient,
  ProjectStatus,
} from "../generated/prisma/client";
import { hashPassword } from "./password";
import { prisma } from "./prisma";

export const DEMO_USER_EMAIL = "demo@clientflow.app";
const DEMO_USER_NAME = "Demo Account";
const DEFAULT_DEMO_PASSWORD = "demo-clientflow-2026";

const DEFAULT_ADMIN_EMAIL = "admin@clientflow.dev";
const DEFAULT_ADMIN_NAME = "Alex Kim";
const DEFAULT_ADMIN_PASSWORD = "admin1234";

export function getDemoPassword(): string {
  return process.env.DEMO_USER_PASSWORD || DEFAULT_DEMO_PASSWORD;
}

export function getAdminCredentials(): { email: string; password: string } {
  return {
    email: (
      process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL
    ).toLowerCase(),
    password: process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD,
  };
}

interface DemoClientSeed {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  status: ClientStatus;
  totalBilled: number;
  notes: string;
  joinedDate: string;
}

interface DemoProjectSeed {
  id: string;
  title: string;
  category: string;
  clientEmail: string;
  deadline: string;
  budget: number;
  progress: number;
  status: ProjectStatus;
  invoiceStatus: InvoiceStatus;
}

const DEMO_CLIENTS: DemoClientSeed[] = [
  {
    id: "demo-cl-1",
    name: "Maya Chen",
    company: "Linearity Labs",
    email: "maya@linearitylabs.io",
    phone: "+1 (415) 890-2410",
    industry: "AI & Developer Tools",
    status: "ACTIVE",
    totalBilled: 92000,
    notes:
      "Quarterly product engineering retainer. Weekly Tuesday syncs with Maya and the platform team. Priority focus for Q4 is shipping AI Workflow Studio v2 ahead of Series B announcement.",
    joinedDate: "2025-10-12",
  },
  {
    id: "demo-cl-2",
    name: "Lucas Meyer",
    company: "Northstar Creative",
    email: "lucas@northstarcreative.co",
    phone: "+1 (212) 555-0194",
    industry: "Digital Agency",
    status: "ACTIVE",
    totalBilled: 68500,
    notes:
      "Strategic agency partner for design systems and frontend architecture. Prefers async Loom walkthroughs and Figma token reviews before sprint handoffs.",
    joinedDate: "2025-11-18",
  },
  {
    id: "demo-cl-3",
    name: "Elena Vance",
    company: "Veloce Payments",
    email: "elena@velocepay.com",
    phone: "+1 (646) 712-8830",
    industry: "FinTech Startup",
    status: "ACTIVE",
    totalBilled: 114000,
    notes:
      "Enterprise FinTech account with strict SOC 2 audit requirements. All production releases require security sign-off and automated regression snapshots.",
    joinedDate: "2025-08-05",
  },
  {
    id: "demo-cl-4",
    name: "Sofia Andersson",
    company: "Forma Studio",
    email: "sofia@formastudio.design",
    phone: "+46 8 501 24 90",
    industry: "Brand & Design Agency",
    status: "ONBOARDING",
    totalBilled: 24000,
    notes:
      "Recently onboarded European design studio. Discovery phase completed; awaiting final CMS content model approval for the Interactive Case Study Hub.",
    joinedDate: "2026-10-21",
  },
  {
    id: "demo-cl-5",
    name: "Devon Brooks",
    company: "Helios Cloud",
    email: "devon@helioscloud.dev",
    phone: "+1 (206) 441-7721",
    industry: "Cloud Infrastructure",
    status: "ACTIVE",
    totalBilled: 76500,
    notes:
      "High-velocity infrastructure team. Loves data-dense real-time telemetry dashboards with sub-second chart updates and keyboard navigation.",
    joinedDate: "2025-09-29",
  },
  {
    id: "demo-cl-6",
    name: "Amara Okafor",
    company: "Kova Health",
    email: "amara@kovahealth.ai",
    phone: "+1 (617) 309-4418",
    industry: "HealthTech Startup",
    status: "PAUSED",
    totalBilled: 38000,
    notes:
      "Engagement paused pending HIPAA vendor review and Q1 budget allocation. Follow up with Amara in January for Phase 2 clinician portal scope.",
    joinedDate: "2025-06-14",
  },
];

const DEMO_PROJECTS: DemoProjectSeed[] = [
  {
    id: "demo-pr-1",
    title: "AI Workflow Studio v2",
    category: "Web Platform",
    clientEmail: "maya@linearitylabs.io",
    deadline: "2026-12-22",
    budget: 48000,
    progress: 76,
    status: "IN_PROGRESS",
    invoiceStatus: "PENDING",
  },
  {
    id: "demo-pr-2",
    title: "Design System & Token Pipeline",
    category: "Design Engineering",
    clientEmail: "lucas@northstarcreative.co",
    deadline: "2027-01-09",
    budget: 28500,
    progress: 62,
    status: "IN_PROGRESS",
    invoiceStatus: "PAID",
  },
  {
    id: "demo-pr-3",
    title: "Multi-Currency Checkout API",
    category: "FinTech Core",
    clientEmail: "elena@velocepay.com",
    deadline: "2026-11-19",
    budget: 54000,
    progress: 100,
    status: "COMPLETED",
    invoiceStatus: "PAID",
  },
  {
    id: "demo-pr-4",
    title: "Interactive Case Study Hub",
    category: "Marketing Site",
    clientEmail: "sofia@formastudio.design",
    deadline: "2027-01-24",
    budget: 24000,
    progress: 15,
    status: "PENDING",
    invoiceStatus: "PENDING",
  },
  {
    id: "demo-pr-5",
    title: "Edge Telemetry Console",
    category: "Real-Time UI",
    clientEmail: "devon@helioscloud.dev",
    deadline: "2026-12-29",
    budget: 41500,
    progress: 84,
    status: "IN_PROGRESS",
    invoiceStatus: "PENDING",
  },
  {
    id: "demo-pr-6",
    title: "SOC 2 Compliance Portal",
    category: "Security & Audit",
    clientEmail: "elena@velocepay.com",
    deadline: "2026-11-04",
    budget: 36000,
    progress: 100,
    status: "COMPLETED",
    invoiceStatus: "PAID",
  },
  {
    id: "demo-pr-7",
    title: "SDK Playground & Docs",
    category: "Developer Experience",
    clientEmail: "maya@linearitylabs.io",
    deadline: "2026-10-28",
    budget: 22000,
    progress: 100,
    status: "COMPLETED",
    invoiceStatus: "PAID",
  },
  {
    id: "demo-pr-8",
    title: "Client Retainer Portal",
    category: "SaaS Core",
    clientEmail: "lucas@northstarcreative.co",
    deadline: "2027-02-05",
    budget: 32000,
    progress: 10,
    status: "PENDING",
    invoiceStatus: "PENDING",
  },
  {
    id: "demo-pr-9",
    title: "Cluster Cost Explorer",
    category: "Data Visualization",
    clientEmail: "devon@helioscloud.dev",
    deadline: "2026-11-14",
    budget: 35000,
    progress: 100,
    status: "COMPLETED",
    invoiceStatus: "PAID",
  },
];

const DEMO_ACTIVITY_LOGS = [
  {
    action: "STATUS_COMPLETED",
    entityType: "PROJECT",
    entityName: "Multi-Currency Checkout API",
    clientEmail: "elena@velocepay.com",
  },
  {
    action: "CREATED",
    entityType: "CLIENT",
    entityName: "Forma Studio",
    clientEmail: "sofia@formastudio.design",
  },
  {
    action: "CREATED",
    entityType: "PROJECT",
    entityName: "AI Workflow Studio v2",
    clientEmail: "maya@linearitylabs.io",
  },
  {
    action: "STATUS_IN_PROGRESS",
    entityType: "PROJECT",
    entityName: "Edge Telemetry Console",
    clientEmail: "devon@helioscloud.dev",
  },
] as const;

export interface EnsuredUser {
  id: string;
  name: string;
  email: string;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2002"
  );
}

async function ensureUserRecord(
  db: PrismaClient,
  {
    email,
    name,
    password,
  }: { email: string; name: string; password: string }
): Promise<EnsuredUser> {
  const select = { id: true, name: true, email: true } as const;

  let user: { id: string; name: string | null; email: string } | null = null;
  try {
    user = await db.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name,
        passwordHash: hashPassword(password),
      },
      select,
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    user = await db.user.findUnique({ where: { email }, select });
    if (!user) throw error;
  }

  return {
    id: user.id,
    name: user.name ?? name,
    email: user.email,
  };
}

export async function ensureDemoUser(
  db: PrismaClient = prisma
): Promise<EnsuredUser> {
  const user = await ensureUserRecord(db, {
    email: DEMO_USER_EMAIL,
    name: DEMO_USER_NAME,
    password: getDemoPassword(),
  });

  let userClients = await db.client.findMany({
    where: { userId: user.id },
    select: { id: true, email: true, phone: true, notes: true },
  });

  const seededFromEmpty = userClients.length === 0;

  if (seededFromEmpty) {
    await db.client.createMany({
      data: DEMO_CLIENTS.map((client) => ({
        id: client.id,
        name: client.name,
        company: client.company,
        email: client.email,
        phone: client.phone,
        industry: client.industry,
        status: client.status,
        totalBilled: client.totalBilled,
        notes: client.notes,
        userId: user.id,
        createdAt: new Date(`${client.joinedDate}T00:00:00Z`),
      })),
      skipDuplicates: true,
    });

    userClients = await db.client.findMany({
      where: { userId: user.id },
      select: { id: true, email: true, phone: true, notes: true },
    });
  } else {
    // Non-destructively populate phone/notes only for seeded demo clients missing both
    const existingByEmail = new Map(
      userClients.map((client) => [client.email, client])
    );
    const backfillClients = DEMO_CLIENTS.filter((seed) => {
      const existing = existingByEmail.get(seed.email);
      return existing && existing.phone === null && existing.notes === null;
    });

    if (backfillClients.length > 0) {
      await Promise.all(
        backfillClients.map((client) =>
          db.client.updateMany({
            where: {
              userId: user.id,
              email: client.email,
              phone: null,
              notes: null,
            },
            data: {
              phone: client.phone,
              notes: client.notes,
            },
          })
        )
      );
    }
  }

  const clientIdByEmail = new Map(
    userClients.map((client) => [client.email, client.id])
  );

  if (seededFromEmpty) {
    const projectRows = DEMO_PROJECTS.flatMap((project) => {
      const clientId = clientIdByEmail.get(project.clientEmail);
      if (!clientId) return [];
      return [
        {
          id: project.id,
          title: project.title,
          category: project.category,
          clientId,
          userId: user.id,
          deadline: new Date(`${project.deadline}T00:00:00Z`),
          budget: project.budget,
          progress: project.progress,
          status: project.status,
          invoiceStatus: project.invoiceStatus,
        },
      ];
    });

    if (projectRows.length > 0) {
      await db.project.createMany({
        data: projectRows,
        skipDuplicates: true,
      });
    }
  }

  const [existingLogCount, unlinkedLogCount] = await Promise.all([
    db.activityLog.count({ where: { userId: user.id } }),
    db.activityLog.count({ where: { userId: user.id, clientId: null } }),
  ]);

  if (existingLogCount === 0) {
    await db.activityLog.createMany({
      data: DEMO_ACTIVITY_LOGS.map((entry) => ({
        action: entry.action,
        entityType: entry.entityType,
        entityName: entry.entityName,
        clientId: clientIdByEmail.get(entry.clientEmail) ?? null,
        userId: user.id,
      })),
    });
  } else if (unlinkedLogCount > 0) {
    // Backfill clientId on legacy demo activity logs if any are unlinked
    await Promise.all(
      DEMO_ACTIVITY_LOGS.map((entry) => {
        const clientId = clientIdByEmail.get(entry.clientEmail);
        if (!clientId) return Promise.resolve();
        return db.activityLog.updateMany({
          where: {
            userId: user.id,
            entityName: entry.entityName,
            action: entry.action,
            clientId: null,
          },
          data: { clientId },
        });
      })
    );
  }

  return user;
}

export async function ensureAdminUser(
  db: PrismaClient = prisma
): Promise<EnsuredUser> {
  const { email, password } = getAdminCredentials();
  return ensureUserRecord(db, {
    email,
    name: DEFAULT_ADMIN_NAME,
    password,
  });
}
