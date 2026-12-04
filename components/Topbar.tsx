"use client";

import { usePathname } from "next/navigation";
import { Menu, Moon, Sun } from "lucide-react";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Revenue, active deliverables, and client health overview",
  },
  "/clients": {
    title: "Clients",
    subtitle: "Manage accounts, contacts, and billing relationships",
  },
  "/projects": {
    title: "Projects",
    subtitle: "Track timelines, budgets, and delivery stages",
  },
};

interface TopbarProps {
  onOpenMenu: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Topbar({ onOpenMenu, isDark, onToggleTheme }: TopbarProps) {
  const pathname = usePathname();
  const meta = PAGE_META[pathname] ?? PAGE_META["/"];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div>
          <h1 className="text-sm font-semibold tracking-tight text-zinc-950 sm:text-base dark:text-zinc-50">
            {meta.title}
          </h1>
          <p className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          All systems nominal
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-[11px] font-semibold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950">
            AK
          </span>
          <div className="hidden text-left leading-tight md:block">
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Alex Kim
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Operations Lead
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
