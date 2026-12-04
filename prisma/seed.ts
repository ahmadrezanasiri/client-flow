import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { INITIAL_CLIENTS, INITIAL_PROJECTS } from "../lib/mock-data";
import {
  CLIENT_STATUS_TO_DB,
  INVOICE_STATUS_TO_DB,
  PROJECT_STATUS_TO_DB,
} from "../lib/status";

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
      status: CLIENT_STATUS_TO_DB[client.status],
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
      status: PROJECT_STATUS_TO_DB[project.status],
      invoiceStatus: INVOICE_STATUS_TO_DB[project.invoiceStatus],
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
