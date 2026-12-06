"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/format";
import type { ProjectStatus, ProjectStatusDistributionItem } from "@/lib/types";

interface ProjectStatusChartProps {
  data: ProjectStatusDistributionItem[];
  totalProjects: number;
  completionRate: number;
}

const STATUS_STYLE: Record<
  ProjectStatus,
  { color: string; dotClass: string; barClass: string }
> = {
  Pending: {
    color: "#f59e0b",
    dotClass: "bg-amber-500 dark:bg-amber-400",
    barClass: "bg-amber-500 dark:bg-amber-400",
  },
  "In Progress": {
    color: "#0ea5e9",
    dotClass: "bg-sky-500 dark:bg-sky-400",
    barClass: "bg-sky-500 dark:bg-sky-400",
  },
  Completed: {
    color: "#10b981",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
    barClass: "bg-emerald-500 dark:bg-emerald-400",
  },
};

interface StatusTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    payload?: ProjectStatusDistributionItem;
  }>;
}

function StatusTooltip({ active, payload }: StatusTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <p className="font-semibold text-zinc-950 dark:text-zinc-50">
        {item.status}
      </p>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        {item.count} {item.count === 1 ? "project" : "projects"} (
        {item.percentage}%)
      </p>
      <p className="mt-0.5 font-mono font-semibold text-zinc-950 dark:text-zinc-100">
        {formatCurrency(item.budget)}
      </p>
    </div>
  );
}

export function ProjectStatusChart({
  data,
  totalProjects,
  completionRate,
}: ProjectStatusChartProps) {
  const chartData = data
    .filter((item) => item.count > 0)
    .map((item) => ({
      ...item,
      fill: STATUS_STYLE[item.status].color,
    }));

  return (
    <section
      aria-label="Project status distribution"
      className="flex h-full flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div>
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Project Status Breakdown
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Portfolio split by delivery stage and budget volume
        </p>
      </div>

      <div className="relative my-4 flex h-44 items-center justify-center">
        {totalProjects === 0 ? (
          <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-8 border-dashed border-zinc-200 text-center dark:border-zinc-800">
            <span className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              0
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Projects
            </span>
          </div>
        ) : (
          <>
            <div className="h-44 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={chartData.length > 1 ? 3 : 0}
                    stroke="none"
                  />
                  <Tooltip content={<StatusTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {completionRate}%
              </span>
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Completed
              </span>
            </div>
          </>
        )}
      </div>

      <div className="space-y-3">
        {data.map((item) => {
          const style = STATUS_STYLE[item.status];
          return (
            <div key={item.status} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-200">
                  <span
                    className={`h-2 w-2 rounded-full ${style.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{item.status}</span>
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    {item.count}
                  </span>
                </span>
                <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(item.budget)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all ${style.barClass}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
