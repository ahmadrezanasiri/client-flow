import Link from "next/link";
import {
  DollarSign,
  FileClock,
  FolderKanban,
  Plus,
  Users,
} from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { RecentProjectsTable } from "@/components/RecentProjectsTable";
import {
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  formatCurrency,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const totalRevenue = INITIAL_CLIENTS.reduce(
    (sum, client) => sum + client.totalBilled,
    0
  );
  const activeProjectsCount = INITIAL_PROJECTS.filter(
    (project) => project.status === "In Progress"
  ).length;
  const pendingInvoices = INITIAL_PROJECTS.filter(
    (project) => project.invoicePending
  );
  const pendingInvoicesAmount = pendingInvoices.reduce(
    (sum, project) => sum + Math.round(project.budget * 0.4),
    0
  );
  const activeClientsCount = INITIAL_CLIENTS.filter(
    (client) => client.status === "Active"
  ).length;

  const recentProjects = INITIAL_PROJECTS.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
            Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Real-time snapshot of client retainers, project velocity, and billing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Projects Board</span>
          </Link>
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Manage Clients</span>
          </Link>
        </div>
      </div>

      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          delta="+14.2%"
          deltaLabel="vs last quarter"
          trend="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Active Projects"
          value={String(activeProjectsCount)}
          delta={`${INITIAL_PROJECTS.length} total`}
          deltaLabel="in pipeline"
          trend="up"
          icon={FolderKanban}
        />
        <KpiCard
          title="Pending Invoices"
          value={formatCurrency(pendingInvoicesAmount)}
          delta={`${pendingInvoices.length} open`}
          deltaLabel="awaiting settlement"
          trend="neutral"
          icon={FileClock}
        />
        <KpiCard
          title="Total Clients"
          value={String(INITIAL_CLIENTS.length)}
          delta={`${activeClientsCount} active`}
          deltaLabel="retained partners"
          trend="up"
          icon={Users}
        />
      </section>

      <RecentProjectsTable projects={recentProjects} />
    </div>
  );
}
