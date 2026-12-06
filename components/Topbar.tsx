"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { COMMAND_PALETTE_OPEN_EVENT } from "./CommandPalette";
import { ThemeToggleButton } from "./ThemeToggleButton";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Revenue, active deliverables, and client health overview",
  },
  "/dashboard": {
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
  userBadge?: ReactNode;
}

export function Topbar({
  onOpenMenu,
  isDark,
  onToggleTheme,
  userBadge,
}: TopbarProps) {
  const pathname = usePathname();
  const meta = pathname.startsWith("/clients/")
    ? {
        title: "Client 360°",
        subtitle: "Account overview, project deliverables, notes, and audit log",
      }
    : pathname.startsWith("/invoices/")
      ? {
          title: "Invoice",
          subtitle: "Automated billing statement and printable A4 PDF export",
        }
      : (PAGE_META[pathname] ?? PAGE_META["/dashboard"]);

  function handleOpenCommandPalette() {
    window.dispatchEvent(new CustomEvent(COMMAND_PALETTE_OPEN_EVENT));
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/85 print:hidden">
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

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={handleOpenCommandPalette}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 sm:w-48 sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          aria-label="Open command palette"
          title="Search workspace (⌘K / Ctrl+K)"
        >
          <span className="inline-flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Search...</span>
          </span>
          <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
            ⌘K
          </kbd>
        </button>

        <ThemeToggleButton isDark={isDark} onToggle={onToggleTheme} />

        {userBadge}
      </div>
    </header>
  );
}
