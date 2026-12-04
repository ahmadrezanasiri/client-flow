export type ProjectStatus = "In Progress" | "Completed" | "Pending";

export type ClientStatus = "Active" | "Onboarding" | "Paused";

export type InvoiceStatus = "Pending" | "Paid";

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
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
  industry: string;
  status: ClientStatus;
  totalBilled: number;
}

export interface CreateProjectInput {
  title: string;
  category: string;
  clientId: string;
  deadline: string;
  budget: number;
  status: ProjectStatus;
}

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
