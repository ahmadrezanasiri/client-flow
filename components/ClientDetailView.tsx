"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  DollarSign,
  FolderKanban,
  Mail,
  Phone,
  Plus,
} from "lucide-react";
import { useProjectActions } from "@/hooks/useProjectActions";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import {
  PROJECT_STATUSES,
  type ClientDetail,
  type ProjectStatus,
} from "@/lib/types";
import { ClientNotesCard } from "./ClientNotesCard";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusFilterGroup } from "./FilterControls";
import { DismissibleAlert } from "./FormParts";
import { KpiCard } from "./KpiCard";
import { NewProjectModal } from "./NewProjectModal";
import { ProjectCard } from "./ProjectCard";
import { RecentActivityFeed } from "./RecentActivityFeed";
import { StatusBadge } from "./StatusBadge";

const STATUS_FILTERS: ReadonlyArray<"All" | ProjectStatus> = [
  "All",
  ...PROJECT_STATUSES,
];

interface ClientDetailViewProps {
  client: ClientDetail;
}

export function ClientDetailView({ client }: ClientDetailViewProps) {
  const {
    projects,
    actionError,
    clearActionError,
    handleStatusChange,
    requestDelete,
    deleteDialogProps,
  } = useProjectActions(client.projects);

  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>(
    "All"
  );
  const [modalOpen, setModalOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    if (statusFilter === "All") return projects;
    return projects.filter((project) => project.status === statusFilter);
  }, [projects, statusFilter]);

  const totalProjectBudget = useMemo(
    () => projects.reduce((sum, project) => sum + project.budget, 0),
    [projects]
  );

  const openProjectCount = client.projectCount - client.completedProjectCount;
  const completionRate =
    client.projectCount > 0
      ? Math.round((client.completedProjectCount / client.projectCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Clients</span>
        </Link>
      </div>

      {/* Header card */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-sm font-semibold text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
              {getInitials(client.name)}
            </span>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {client.company}
                </h2>
                <StatusBadge status={client.status} />
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Primary contact:{" "}
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {client.name}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  <Building2
                    className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                    aria-hidden="true"
                  />
                  <span>{client.industry}</span>
                </span>

                <a
                  href={`mailto:${client.email}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                >
                  <Mail
                    className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                    aria-hidden="true"
                  />
                  <span>{client.email}</span>
                </a>

                {client.phone && (
                  <a
                    href={`tel:${client.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                  >
                    <Phone
                      className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                      aria-hidden="true"
                    />
                    <span>{client.phone}</span>
                  </a>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <Calendar
                    className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                    aria-hidden="true"
                  />
                  <span>Client since {formatDate(client.joinedDate)}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project for Client</span>
          </button>
        </div>
      </section>

      {/* 3 Mini KPI Cards */}
      <section
        aria-label="Client financial metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <KpiCard
          title="Total Earned"
          value={formatCurrency(client.totalEarned)}
          delta={`${client.completedProjectCount} completed`}
          deltaLabel="billed revenue"
          trend="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Active Pipeline"
          value={formatCurrency(client.activePipeline)}
          delta={`${openProjectCount} open`}
          deltaLabel="in progress & pending"
          trend="neutral"
          icon={Briefcase}
        />
        <KpiCard
          title="Total Projects"
          value={String(client.projectCount)}
          delta={`${completionRate}% delivered`}
          deltaLabel={`${formatCurrency(totalProjectBudget)} scoped`}
          trend="up"
          icon={FolderKanban}
        />
      </section>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left/Main Column: Client Projects */}
        <section
          aria-label="Client projects"
          className="space-y-4 xl:col-span-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Client Projects
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {projects.length}{" "}
                {projects.length === 1 ? "engagement" : "engagements"} ·{" "}
                <span className="font-mono font-medium text-zinc-700 dark:text-zinc-300">
                  {formatCurrency(totalProjectBudget)}
                </span>{" "}
                combined budget
              </p>
            </div>

            {projects.length > 0 && (
              <StatusFilterGroup
                options={STATUS_FILTERS}
                value={statusFilter}
                onChange={setStatusFilter}
                ariaLabel="Filter client projects by status"
                compact
              />
            )}
          </div>

          <DismissibleAlert message={actionError} onDismiss={clearActionError} />

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                No projects for {client.company} yet
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Kick off a new engagement to track budgets, deadlines, and
                delivery milestones.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create First Project</span>
              </button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                No {statusFilter.toLowerCase()} projects
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Choose another stage filter or create a new project for this
                client.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onStatusChange={handleStatusChange}
                  onDelete={requestDelete}
                />
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Editable Notes + Client Activity Timeline */}
        <aside className="space-y-6 xl:col-span-4">
          <ClientNotesCard
            key={client.id}
            clientId={client.id}
            initialNotes={client.notes}
          />

          <RecentActivityFeed
            entries={client.activityLogs}
            title="Client Activity Timeline"
            subtitle="Chronological audit trail for this account"
            emptyMessage="Project updates and note changes for this client will be logged here."
          />
        </aside>
      </div>

      <NewProjectModal
        open={modalOpen}
        clients={[{ id: client.id, company: client.company }]}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog {...deleteDialogProps} />
    </div>
  );
}
