import type { ClientStatus, ProjectStatus } from "@/lib/types";

type BadgeStatus = ProjectStatus | ClientStatus;

const STATUS_STYLES: Record<
  BadgeStatus,
  { container: string; dot: string }
> = {
  "In Progress": {
    container:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  Completed: {
    container:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  Pending: {
    container:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  Active: {
    container:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  Onboarding: {
    container:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300",
    dot: "bg-indigo-500 dark:bg-indigo-400",
  },
  Paused: {
    container:
      "border-zinc-500/25 bg-zinc-500/10 text-zinc-700 dark:border-zinc-500/30 dark:bg-zinc-500/10 dark:text-zinc-300",
    dot: "bg-zinc-500 dark:bg-zinc-400",
  },
};

interface StatusBadgeProps {
  status: BadgeStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${styles.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}
