import type {
  ClientStatus as DbClientStatus,
  InvoiceStatus as DbInvoiceStatus,
  ProjectStatus as DbProjectStatus,
} from "../generated/prisma/client";
import type { ClientStatus, InvoiceStatus, ProjectStatus } from "./types";

export const CLIENT_STATUS_FROM_DB: Record<DbClientStatus, ClientStatus> = {
  ACTIVE: "Active",
  ONBOARDING: "Onboarding",
  PAUSED: "Paused",
};

export const CLIENT_STATUS_TO_DB: Record<ClientStatus, DbClientStatus> = {
  Active: "ACTIVE",
  Onboarding: "ONBOARDING",
  Paused: "PAUSED",
};

export const PROJECT_STATUS_FROM_DB: Record<DbProjectStatus, ProjectStatus> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

export const PROJECT_STATUS_TO_DB: Record<ProjectStatus, DbProjectStatus> = {
  Pending: "PENDING",
  "In Progress": "IN_PROGRESS",
  Completed: "COMPLETED",
};

export const INVOICE_STATUS_FROM_DB: Record<DbInvoiceStatus, InvoiceStatus> = {
  PENDING: "Pending",
  PAID: "Paid",
};

export const INVOICE_STATUS_TO_DB: Record<InvoiceStatus, DbInvoiceStatus> = {
  Pending: "PENDING",
  Paid: "PAID",
};
