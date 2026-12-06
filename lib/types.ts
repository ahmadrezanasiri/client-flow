export const PROJECT_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const CLIENT_STATUSES = ["Active", "Onboarding", "Paused"] as const;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export type InvoiceStatus = "Pending" | "Paid";

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string | null;
  industry: string;
  status: ClientStatus;
  activeProjects: number;
  totalBilled: number;
  joinedDate: string;
}

export interface Project {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  category: string;
  deadline: string;
  budget: number;
  progress: number;
  status: ProjectStatus;
  invoiceStatus: InvoiceStatus;
}

export interface ClientOption {
  id: string;
  company: string;
}

export interface CreateClientInput {
  name: string;
  company: string;
  email: string;
  phone?: string;
  industry: string;
  status: ClientStatus;
  totalBilled: number;
  notes?: string;
}

export interface CreateProjectInput {
  title: string;
  category: string;
  clientId: string;
  deadline: string;
  budget: number;
  status: ProjectStatus;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityName: string;
  createdAt: string;
}

export interface ClientDetail {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string | null;
  industry: string;
  status: ClientStatus;
  notes: string | null;
  joinedDate: string;
  totalBilled: number;
  totalEarned: number;
  activePipeline: number;
  projectCount: number;
  completedProjectCount: number;
  projects: Project[];
  activityLogs: ActivityLogEntry[];
}

export interface MonthlyRevenuePoint {
  month: string;
  monthKey: string;
  revenue: number;
  pipeline: number;
}

export interface ProjectStatusDistributionItem {
  status: ProjectStatus;
  count: number;
  budget: number;
  percentage: number;
}

export interface DashboardAnalytics {
  totalRevenue: number;
  pipelineValue: number;
  completionRate: number;
  completedProjects: number;
  activeProjects: number;
  pendingProjects: number;
  totalProjects: number;
  activeClients: number;
  totalClients: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  statusDistribution: ProjectStatusDistributionItem[];
}

export interface ProjectInvoiceData {
  project: {
    id: string;
    title: string;
    category: string;
    budget: number;
    progress: number;
    status: ProjectStatus;
    invoiceStatus: InvoiceStatus;
    deadline: string;
    createdAt: string;
  };
  client: {
    id: string;
    name: string;
    company: string;
    email: string;
    phone: string | null;
    industry: string;
  };
  issuer: {
    name: string | null;
    email: string;
  };
}

export interface CommandPaletteClientItem {
  id: string;
  name: string;
  company: string;
  industry: string;
}

export interface CommandPaletteProjectItem {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  status: ProjectStatus;
}

export interface CommandPaletteData {
  clients: CommandPaletteClientItem[];
  projects: CommandPaletteProjectItem[];
}

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
