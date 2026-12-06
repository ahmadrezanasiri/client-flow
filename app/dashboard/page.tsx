import { Suspense } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  DollarSign,
  FolderKanban,
  Plus,
  Users,
} from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { DashboardSkeleton } from "@/components/PageSkeleton";
import { ProjectStatusChart } from "@/components/ProjectStatusChart";
import { RecentActivityFeed } from "@/components/RecentActivityFeed";
import { RecentProjectsTable } from "@/components/RecentProjectsTable";
import { RevenueChart } from "@/components/RevenueChart";
import {
  getDashboardAnalytics,
  getProjects,
  getRecentActivity,
} from "@/lib/data";
import { formatCurrency } from "@/lib/format";

async function DashboardContent() {
  const [analytics, recentProjects, recentActivity] = await Promise.all([
    getDashboardAnalytics(),
    getProjects(6),
    getRecentActivity(6),
  ]);

  const openProjectCount = analytics.activeProjects + analytics.pendingProjects;

  return (
    <>
      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(analytics.totalRevenue)}
          delta={`${analytics.completedProjects} completed`}
          deltaLabel="recognized revenue"
          trend="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Active Pipeline"
          value={formatCurrency(analytics.pipelineValue)}
          delta={`${openProjectCount} open`}
          deltaLabel="in progress & pending"
          trend="neutral"
          icon={Briefcase}
        />
        <KpiCard
          title="Completion Rate"
          value={`${analytics.completionRate}%`}
          delta={`${analytics.completedProjects}/${analytics.totalProjects} delivered`}
          deltaLabel="project velocity"
          trend="up"
          icon={CheckCircle2}
        />
        <KpiCard
          title="Active Clients"
          value={String(analytics.activeClients)}
          delta={`${analytics.totalClients} total`}
          deltaLabel="retained partners"
          trend="up"
          icon={Users}
        />
      </section>

      <section
        aria-label="Executive financial analytics"
        className="grid grid-cols-1 gap-6 xl:grid-cols-12"
      >
        <div className="xl:col-span-8">
          <RevenueChart data={analytics.monthlyRevenue} />
        </div>
        <div className="xl:col-span-4">
          <ProjectStatusChart
            data={analytics.statusDistribution}
            totalProjects={analytics.totalProjects}
            completionRate={analytics.completionRate}
          />
        </div>
      </section>

      <section
        aria-label="Operations and activity"
        className="grid grid-cols-1 gap-6 xl:grid-cols-12"
      >
        <div className="xl:col-span-8">
          <RecentProjectsTable projects={recentProjects} />
        </div>
        <div className="xl:col-span-4">
          <RecentActivityFeed entries={recentActivity} />
        </div>
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
            Executive Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Real-time snapshot of recognized revenue, active pipeline, delivery
            velocity, and workspace activity.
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
