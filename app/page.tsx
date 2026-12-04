import { Suspense } from "react";
import Link from "next/link";
import {
  DollarSign,
  FileClock,
  FolderKanban,
  Plus,
  Users,
} from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { DashboardSkeleton } from "@/components/PageSkeleton";
import { RecentProjectsTable } from "@/components/RecentProjectsTable";
import { getDashboardStats, getProjects } from "@/lib/data";
import { formatCurrency } from "@/lib/format";

async function DashboardContent() {
  const [stats, recentProjects] = await Promise.all([
    getDashboardStats(),
    getProjects(6),
  ]);

  return (
    <>
      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          delta="+14.2%"
          deltaLabel="vs last quarter"
          trend="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Active Projects"
          value={String(stats.activeProjects)}
          delta={`${stats.totalProjects} total`}
          deltaLabel="in pipeline"
          trend="up"
          icon={FolderKanban}
        />
        <KpiCard
          title="Pending Invoices"
          value={formatCurrency(stats.pendingInvoiceAmount)}
          delta={`${stats.pendingInvoiceCount} open`}
          deltaLabel="awaiting settlement"
          trend="neutral"
          icon={FileClock}
        />
        <KpiCard
          title="Total Clients"
          value={String(stats.totalClients)}
          delta={`${stats.activeClients} active`}
          deltaLabel="retained partners"
          trend="up"
          icon={Users}
        />
      </section>

      <RecentProjectsTable projects={recentProjects} />
    </>
  );
}

export default function DashboardPage() {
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

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
