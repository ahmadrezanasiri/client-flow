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
