"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { ThemeToggleButton } from "./ThemeToggleButton";
import { Topbar } from "./Topbar";

interface AppShellProps {
  children: ReactNode;
  userBadge?: ReactNode;
  commandPalette?: ReactNode;
}

export function AppShell({
  children,
  userBadge,
  commandPalette,
}: AppShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  function handleToggleTheme() {
    setIsDark((prev) => !prev);
  }

  if (pathname === "/login") {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
        <ThemeToggleButton
          isDark={isDark}
          onToggle={handleToggleTheme}
          className="fixed top-4 right-4"
        />
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 print:min-h-0 print:bg-white print:text-slate-900">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64 print:min-h-0 print:pl-0">
        <Topbar
          onOpenMenu={() => setSidebarOpen(true)}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          userBadge={userBadge}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
          <div className="mx-auto max-w-7xl print:max-w-none">{children}</div>
        </main>
      </div>

      {commandPalette}
    </div>
  );
}
