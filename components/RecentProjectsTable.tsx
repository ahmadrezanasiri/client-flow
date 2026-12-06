import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface RecentProjectsTableProps {
  projects: Project[];
}

export function RecentProjectsTable({ projects }: RecentProjectsTableProps) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="flex flex-col gap-2 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Recent Projects
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Active and recently delivered client engagements
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-1 self-start rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 sm:self-auto dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <span>View all projects</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No projects yet
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Add a client and create your first project to start tracking deliverables.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="divide-y divide-zinc-200 md:hidden dark:divide-zinc-800">
            {projects.map((project) => (
              <div key={project.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {project.title}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      <Link
                        href={`/clients/${project.clientId}`}
                        className="font-medium text-zinc-700 underline-offset-2 hover:text-zinc-950 hover:underline dark:text-zinc-300 dark:hover:text-zinc-100"
                      >
                        {project.clientName}
                      </Link>{" "}
                      · {project.category}
                    </p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <span>Due {formatDate(project.deadline)}</span>
                  <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(project.budget)}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>Progress</span>
                    <span className="font-mono">{project.progress}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <Link
                      href={`/invoices/${project.id}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      aria-label={`View invoice for ${project.title}`}
                    >
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      <span>Invoice</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <th className="px-5 py-3">Project</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Budget</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3 text-right">Status</th>
                  <th className="px-4 py-3 text-right">
                    <span className="sr-only">Invoice</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-zinc-950 dark:text-zinc-100">
                        {project.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {project.category}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-700 dark:text-zinc-300">
                      <Link
                        href={`/clients/${project.clientId}`}
                        className="font-medium underline-offset-2 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50"
                      >
                        {project.clientName}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-400">
                      {formatDate(project.deadline)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(project.budget)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                          {project.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/invoices/${project.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        aria-label={`View invoice for ${project.title}`}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Invoice</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
