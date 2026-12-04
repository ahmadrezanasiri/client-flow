import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  delta: string;
  deltaLabel: string;
  trend?: "up" | "neutral";
  icon: LucideIcon;
}

export function KpiCard({
  title,
  value,
  delta,
  deltaLabel,
  trend = "up",
  icon: Icon,
}: KpiCardProps) {
  const deltaClasses =
    trend === "up"
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300"
      : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300";

  return (
    <div className="group rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {title}
          </p>
          <p className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors group-hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:group-hover:border-zinc-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-medium ${deltaClasses}`}
        >
          {delta}
        </span>
        <span className="text-zinc-500 dark:text-zinc-400">{deltaLabel}</span>
      </div>
    </div>
  );
}
