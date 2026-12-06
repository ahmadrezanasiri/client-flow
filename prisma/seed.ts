import "dotenv/config";
import { ensureAdminUser, ensureDemoUser } from "../lib/demo";
import { INITIAL_CLIENTS, INITIAL_PROJECTS } from "../lib/mock-data";
import { prisma } from "../lib/prisma";
import {
  CLIENT_STATUS_TO_DB,
  INVOICE_STATUS_TO_DB,
  PROJECT_STATUS_TO_DB,
} from "../lib/status";

async function main() {
  const demoUser = await ensureDemoUser(prisma);
  const adminUser = await ensureAdminUser(prisma);

  const adminClients = await prisma.client.createMany({
    data: INITIAL_CLIENTS.map((client) => ({
      id: client.id,
      name: client.name,
      company: client.company,
      email: client.email,
      industry: client.industry,
      status: CLIENT_STATUS_TO_DB[client.status],
      totalBilled: client.totalBilled,
      userId: adminUser.id,
      createdAt: new Date(`${client.joinedDate}T00:00:00Z`),
    })),
    skipDuplicates: true,
  });

  const adminProjects = await prisma.project.createMany({
    data: INITIAL_PROJECTS.map((project) => ({
      id: project.id,
      title: project.title,
      category: project.category,
      clientId: project.clientId,
      userId: adminUser.id,
      deadline: new Date(`${project.deadline}T00:00:00Z`),
      budget: project.budget,
      progress: project.progress,
      status: PROJECT_STATUS_TO_DB[project.status],
      invoiceStatus: INVOICE_STATUS_TO_DB[project.invoiceStatus],
    })),
    skipDuplicates: true,
  });

  console.log(
    `Ensured demo user (${demoUser.email}) and admin user (${adminUser.email}). Seeded ${adminClients.count} admin clients and ${adminProjects.count} admin projects (existing rows skipped).`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
