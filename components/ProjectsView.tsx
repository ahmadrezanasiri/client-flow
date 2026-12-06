"use client";

import { useMemo, useState } from "react";
import { Columns3, LayoutGrid, Plus } from "lucide-react";
import { useProjectActions } from "@/hooks/useProjectActions";
import { formatCurrency } from "@/lib/format";
import {
  PROJECT_STATUSES,
  type ClientOption,
  type Project,
  type ProjectStatus,
} from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { SearchInput, StatusFilterGroup } from "./FilterControls";
import { DismissibleAlert } from "./FormParts";
import { NewProjectModal } from "./NewProjectModal";
import { ProjectCard } from "./ProjectCard";

type ViewMode = "kanban" | "grid";

const COLUMNS: Array<{
  status: ProjectStatus;
  accent: string;
}> = [
  { status: "Pending", accent: "bg-amber-500 dark:bg-amber-400" },
  { status: "In Progress", accent: "bg-sky-500 dark:bg-sky-400" },
  { status: "Completed", accent: "bg-emerald-500 dark:bg-emerald-400" },
];

const STATUS_FILTERS: ReadonlyArray<"All" | ProjectStatus> = [
  "All",
  ...PROJECT_STATUSES,
];

interface ProjectsViewProps {
  projects: Project[];
  clients: ClientOption[];
}

export function ProjectsView({
  projects: serverProjects,
  clients,
}: ProjectsViewProps) {
  const {
    projects,
    actionError,
    clearActionError,
    handleStatusChange,
    requestDelete,
    deleteDialogProps,
  } = useProjectActions(serverProjects);
  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [modalOpen, setModalOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesStatus =
        viewMode === "kanban" ||
        statusFilter === "All" ||
        project.status === statusFilter;
      if (!matchesStatus) return false;
      if (!normalized) return true;
      return (
        project.title.toLowerCase().includes(normalized) ||
        project.clientName.toLowerCase().includes(normalized) ||
        project.category.toLowerCase().includes(normalized)
      );
    });
  }, [projects, query, statusFilter, viewMode]);

  const totalBudget = useMemo(
    () => filteredProjects.reduce((sum, p) => sum + p.budget, 0),
    [filteredProjects]
  );

  const hasClients = clients.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
            Projects
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {filteredProjects.length} projects shown ·{" "}
            <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
              {formatCurrency(totalBudget)}
            </span>{" "}
            total budget
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900/70"
            role="group"
            aria-label="Project view layout"
          >
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "kanban"
                  ? "bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "grid"
                  ? "bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={!hasClients}
            title={hasClients ? undefined : "Add a client before creating projects"}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      <DismissibleAlert message={actionError} onDismiss={clearActionError} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Filter projects by title, client, or category..."
          ariaLabel="Filter projects"
        />

        {viewMode === "grid" && (
          <StatusFilterGroup
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter projects by status"
          />
        )}
      </div>

      {viewMode === "kanban" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {COLUMNS.map(({ status, accent }) => {
            const columnProjects = filteredProjects.filter(
              (project) => project.status === status
            );
            const columnBudget = columnProjects.reduce(
              (sum, p) => sum + p.budget,
              0
            );

            return (
              <section
                key={status}
                aria-label={`${status} projects`}
                className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-100/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${accent}`}
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                      {status}
                    </h3>
                    <span className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                      {columnProjects.length}
                    </span>
                  </div>

                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {formatCurrency(columnBudget)}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnProjects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
                      No {status.toLowerCase()} projects
                    </div>
                  ) : (
                    columnProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onStatusChange={handleStatusChange}
                        onDelete={requestDelete}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No matching projects found
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Adjust your search query or status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      <NewProjectModal
        open={modalOpen}
        clients={clients}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog {...deleteDialogProps} />
    </div>
  );
}
