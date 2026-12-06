import {
  Activity,
  CheckCircle2,
  Clock,
  FilePenLine,
  FolderPlus,
  PlayCircle,
  Trash2,
  UserPlus,
} from "lucide-react";
import { formatShortDateTime } from "@/lib/format";
import type { ActivityLogEntry } from "@/lib/types";

interface RecentActivityFeedProps {
  entries: ActivityLogEntry[];
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
}

function describeActivity(entry: ActivityLogEntry) {
  const isClient = entry.entityType === "CLIENT";
  const noun = isClient ? "client" : "project";

  switch (entry.action) {
    case "CREATED":
      return {
        verb: isClient ? "Added client" : "Created project",
        icon: isClient ? UserPlus : FolderPlus,
        tone: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-400",
      };
    case "UPDATED_NOTES":
      return {
        verb: "Updated account notes",
        icon: FilePenLine,
        tone: "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-400",
      };
    case "DELETED":
      return {
        verb: `Removed ${noun}`,
        icon: Trash2,
        tone: "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-400",
      };
    case "STATUS_COMPLETED":
      return {
        verb: "Completed project",
        icon: CheckCircle2,
        tone: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400",
      };
    case "STATUS_IN_PROGRESS":
      return {
        verb: "Moved to In Progress",
        icon: PlayCircle,
        tone: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-400",
      };
    case "STATUS_PENDING":
      return {
        verb: "Moved to Pending",
        icon: Clock,
        tone: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-400",
      };
    default:
      return {
        verb: `Updated ${noun}`,
        icon: Activity,
        tone: "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
      };
  }
}

export function RecentActivityFeed({
  entries,
  title = "Recent Activity",
  subtitle = "Latest workspace mutations and milestone changes",
  emptyMessage = "Actions across clients and projects will appear here automatically.",
}: RecentActivityFeedProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {title}
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No activity recorded yet
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {entries.map((entry) => {
            const { verb, icon: Icon, tone } = describeActivity(entry);
            return (
              <li
                key={entry.id}
                className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${tone}`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-950 dark:text-zinc-100">
                    {entry.entityName}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {verb}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                    {formatShortDateTime(entry.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
