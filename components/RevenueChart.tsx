"use client";

import { useId, useState } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import type { MonthlyRevenuePoint } from "@/lib/types";

type ChartMode = "area" | "bar";

interface RevenueChartProps {
  data: MonthlyRevenuePoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{
    dataKey?: string | number;
    value?: number | string;
  }>;
}

const CHART_MARGIN = { top: 8, right: 8, left: -8, bottom: 0 };
const AXIS_TICK = { fill: "#71717a", fontSize: 12 };
const GRID_PROPS = {
  strokeDasharray: "3 3",
  vertical: false,
  stroke: "currentColor",
  className: "text-zinc-200 dark:text-zinc-800",
};
const X_AXIS_PROPS = {
  dataKey: "month",
  axisLine: false,
  tickLine: false,
  tickMargin: 10,
  tick: AXIS_TICK,
};
const Y_AXIS_PROPS = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  width: 56,
  tickFormatter: (value: number) => formatCompactCurrency(value),
  tick: AXIS_TICK,
};

function toFiniteNumber(value: number | string | undefined): number {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num : 0;
}

function RevenueTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const revenueEntry = payload.find((item) => item.dataKey === "revenue");
  const pipelineEntry = payload.find((item) => item.dataKey === "pipeline");
  const revenue = toFiniteNumber(revenueEntry?.value);
  const pipeline = toFiniteNumber(pipelineEntry?.value);

  return (
    <div className="min-w-44 rounded-xl border border-zinc-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <p className="mb-2 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
        {label}
      </p>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Revenue
          </span>
          <span className="font-mono font-semibold text-zinc-950 dark:text-zinc-100">
            {formatCurrency(revenue)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            Pipeline
          </span>
          <span className="font-mono font-medium text-zinc-800 dark:text-zinc-300">
            {formatCurrency(pipeline)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-1.5 dark:border-zinc-800">
          <span className="text-zinc-500 dark:text-zinc-400">Total</span>
          <span className="font-mono font-semibold text-zinc-950 dark:text-zinc-50">
            {formatCurrency(revenue + pipeline)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [mode, setMode] = useState<ChartMode>("area");
  const gradientPrefix = useId().replace(/:/g, "");

  const sixMonthRevenue = data.reduce((sum, point) => sum + point.revenue, 0);
  const sixMonthPipeline = data.reduce((sum, point) => sum + point.pipeline, 0);

  return (
    <section
      aria-label="Monthly revenue chart"
      className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Monthly Revenue
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Recognized revenue and scheduled pipeline over the last 6 months
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                Revenue{" "}
                <strong className="font-mono font-semibold text-zinc-950 dark:text-zinc-100">
                  {formatCompactCurrency(sixMonthRevenue)}
                </strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              <span>
                Pipeline{" "}
                <strong className="font-mono font-semibold text-zinc-950 dark:text-zinc-100">
                  {formatCompactCurrency(sixMonthPipeline)}
                </strong>
              </span>
            </span>
          </div>

          <div
            className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950"
            role="group"
            aria-label="Chart visualization mode"
          >
            <button
              type="button"
              onClick={() => setMode("area")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "area"
                  ? "bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Area</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("bar")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "bar"
                  ? "bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bar</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {mode === "area" ? (
            <AreaChart data={data} margin={CHART_MARGIN}>
              <defs>
                <linearGradient
                  id={`${gradientPrefix}-revenue`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient
                  id={`${gradientPrefix}-pipeline`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis {...X_AXIS_PROPS} />
              <YAxis {...Y_AXIS_PROPS} />
              <Tooltip
                content={<RevenueTooltip />}
                cursor={{ stroke: "#71717a", strokeDasharray: "3 3", strokeOpacity: 0.45 }}
              />
              <Area
                type="monotone"
                dataKey="pipeline"
                name="Pipeline"
                stroke="#0ea5e9"
                strokeWidth={2}
                fill={`url(#${gradientPrefix}-pipeline)`}
                activeDot={{ r: 4, strokeWidth: 0, fill: "#0ea5e9" }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#10b981"
                strokeWidth={2.25}
                fill={`url(#${gradientPrefix}-revenue)`}
                activeDot={{ r: 5, strokeWidth: 0, fill: "#10b981" }}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={CHART_MARGIN} barGap={6}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis {...X_AXIS_PROPS} />
              <YAxis {...Y_AXIS_PROPS} />
              <Tooltip
                content={<RevenueTooltip />}
                cursor={{ fill: "currentColor", opacity: 0.06 }}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="pipeline"
                name="Pipeline"
                fill="#0ea5e9"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
