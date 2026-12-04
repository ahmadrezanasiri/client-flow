import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  ClientStatus,
  InvoiceStatus,
  PrismaClient,
  ProjectStatus,
} from "../generated/prisma/client";
import { INITIAL_CLIENTS, INITIAL_PROJECTS } from "../lib/mock-data";
import type {
  ClientStatus as UiClientStatus,
  InvoiceStatus as UiInvoiceStatus,
  ProjectStatus as UiProjectStatus,
} from "../lib/types";

const CLIENT_STATUS: Record<UiClientStatus, ClientStatus> = {
  Active: ClientStatus.ACTIVE,
  Onboarding: ClientStatus.ONBOARDING,
  Paused: ClientStatus.PAUSED,
};

const PROJECT_STATUS: Record<UiProjectStatus, ProjectStatus> = {
  Pending: ProjectStatus.PENDING,
  "In Progress": ProjectStatus.IN_PROGRESS,
  Completed: ProjectStatus.COMPLETED,
};

const INVOICE_STATUS: Record<UiInvoiceStatus, InvoiceStatus> = {
  Pending: InvoiceStatus.PENDING,
  Paid: InvoiceStatus.PAID,
};

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const clients = await prisma.client.createMany({
    data: INITIAL_CLIENTS.map((client) => ({
      id: client.id,
      name: client.name,
      company: client.company,
      email: client.email,
      industry: client.industry,
      status: CLIENT_STATUS[client.status],
      totalBilled: client.totalBilled,
      createdAt: new Date(client.joinedDate),
    })),
    skipDuplicates: true,
  });

  const projects = await prisma.project.createMany({
    data: INITIAL_PROJECTS.map((project) => ({
      id: project.id,
      title: project.title,
      category: project.category,
      clientId: project.clientId,
      deadline: new Date(project.deadline),
      budget: project.budget,
      progress: project.progress,
      status: PROJECT_STATUS[project.status],
      invoiceStatus: INVOICE_STATUS[project.invoiceStatus],
    })),
    skipDuplicates: true,
  });

  console.log(
    `Seeded ${clients.count} clients and ${projects.count} projects (existing rows skipped)`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
