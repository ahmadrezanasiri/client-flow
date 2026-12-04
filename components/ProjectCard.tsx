"use client";

import { Building2, Calendar, Trash2, Wallet } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Project, ProjectStatus } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

const PROJECT_STATUSES: ProjectStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
];

interface ProjectCardProps {
  project: Project;
  onStatusChange: (projectId: string, nextStatus: ProjectStatus) => void;
  onDelete: (project: Project) => void;
}

export function ProjectCard({
  project,
  onStatusChange,
  onDelete,
}: ProjectCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/75 dark:hover:border-zinc-700">
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            {project.category}
          </span>
          <div className="-mt-0.5 -mr-1 flex items-center gap-1">
            <StatusBadge status={project.status} />
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400"
              aria-label={`Delete ${project.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h3 className="mt-3 text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {project.title}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{project.clientName}</span>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span>Completion</span>
            <span className="font-mono font-medium text-zinc-700 dark:text-zinc-300">
              {project.progress}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{formatDate(project.deadline)}</span>
          </div>

          <div className="flex items-center gap-1 font-mono font-medium text-zinc-950 dark:text-zinc-100">
            <Wallet className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
            <span>{formatCurrency(project.budget)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor={`status-${project.id}`}
            className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
          >
            Stage
          </label>
          <select
            id={`status-${project.id}`}
            value={project.status}
            onChange={(e) =>
              onStatusChange(project.id, e.target.value as ProjectStatus)
            }
            className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-zinc-600"
          >
            {PROJECT_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}
