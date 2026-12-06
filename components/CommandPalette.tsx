"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CornerDownLeft,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Search,
  Users,
  X,
} from "lucide-react";
import type { CommandPaletteData } from "@/lib/types";

export const COMMAND_PALETTE_OPEN_EVENT = "clientflow:open-command-palette";

interface CommandPaletteProps {
  data: CommandPaletteData;
}

type PaletteGroup = "Quick Actions" | "Clients" | "Projects";

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  searchText: string;
  icon: "dashboard" | "clients" | "projects" | "client" | "invoice";
}

const QUICK_ACTIONS: PaletteItem[] = [
  {
    id: "action-dashboard",
    group: "Quick Actions",
    title: "Go to Dashboard",
    subtitle: "Executive analytics, revenue charts & activity",
    badge: "Page",
    href: "/dashboard",
    searchText: "go to dashboard overview home analytics revenue charts",
    icon: "dashboard",
  },
  {
    id: "action-clients",
    group: "Quick Actions",
    title: "Go to Clients",
    subtitle: "Browse client directory & 360° CRM profiles",
    badge: "Page",
    href: "/clients",
    searchText: "go to clients directory accounts crm contacts",
    icon: "clients",
  },
  {
    id: "action-projects",
    group: "Quick Actions",
    title: "Go to Projects",
    subtitle: "Kanban pipeline, budgets & delivery stages",
    badge: "Page",
    href: "/projects",
    searchText: "go to projects board kanban pipeline deliverables",
    icon: "projects",
  },
];

function ItemIcon({ kind }: { kind: PaletteItem["icon"] }) {
  switch (kind) {
    case "dashboard":
      return <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case "clients":
      return <Users className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case "projects":
      return <FolderKanban className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case "client":
      return <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case "invoice":
      return <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export function CommandPalette({ data }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const isLoginRoute = pathname === "/login";

  const openPalette = useCallback(() => {
    if (isLoginRoute) return;
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }, [isLoginRoute]);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    if (isLoginRoute) return;

    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setActiveIndex(0);
        setOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        closePalette();
      }
    }

    function handleOpenEvent() {
      openPalette();
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    window.addEventListener(COMMAND_PALETTE_OPEN_EVENT, handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      window.removeEventListener(COMMAND_PALETTE_OPEN_EVENT, handleOpenEvent);
    };
  }, [isLoginRoute, openPalette, closePalette]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const clientItems: PaletteItem[] = data.clients.map((client) => ({
      id: `client-${client.id}`,
      group: "Clients",
      title: client.company,
      subtitle: `${client.name} · ${client.industry}`,
      badge: "Client 360°",
      href: `/clients/${client.id}`,
      searchText:
        `${client.company} ${client.name} ${client.industry}`.toLowerCase(),
      icon: "client",
    }));

    const projectItems: PaletteItem[] = data.projects.map((project) => ({
      id: `project-${project.id}`,
      group: "Projects",
      title: project.title,
      subtitle: `${project.clientName} · ${project.status}`,
      badge: "Invoice",
      href: `/invoices/${project.id}`,
      searchText:
        `${project.title} ${project.clientName} ${project.status} invoice`.toLowerCase(),
      icon: "invoice",
    }));

    return [...QUICK_ACTIONS, ...clientItems, ...projectItems];
  }, [data.clients, data.projects]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return allItems;
    return allItems.filter((item) => item.searchText.includes(normalized));
  }, [allItems, query]);

  const groupedItems = useMemo(() => {
    const groups: Array<{ group: PaletteGroup; items: Array<{ item: PaletteItem; index: number }> }> = [];
    const order: PaletteGroup[] = ["Quick Actions", "Clients", "Projects"];

    for (const groupName of order) {
      const matches: Array<{ item: PaletteItem; index: number }> = [];
      filteredItems.forEach((item, index) => {
        if (item.group === groupName) {
          matches.push({ item, index });
        }
      });
      if (matches.length > 0) {
        groups.push({ group: groupName, items: matches });
      }
    }

    return groups;
  }, [filteredItems]);

  const clampedIndex =
    filteredItems.length === 0
      ? 0
      : Math.min(activeIndex, filteredItems.length - 1);

  useEffect(() => {
    if (!open || filteredItems.length === 0) return;
    itemRefs.current[clampedIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, clampedIndex, filteredItems.length]);

  function selectItem(item: PaletteItem) {
    closePalette();
    router.push(item.href);
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex(
        (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredItems[clampedIndex];
      if (target) {
        selectItem(target);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    }
  }

  if (!open || isLoginRoute) return null;

  return (
    <div
      data-print-hide="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-[12vh] backdrop-blur-xs print:hidden"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closePalette();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Global command palette"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
          <Search
            className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to pages, clients, or project invoices..."
            aria-label="Search commands, clients, and projects"
            aria-autocomplete="list"
            className="w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <button
            type="button"
            onClick={closePalette}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-900 dark:hover:text-zinc-300"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2" role="listbox">
          {groupedItems.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                No matching results
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Try searching by client company, contact name, or project title.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {groupedItems.map(({ group, items }) => (
                <div key={group}>
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    {group}
                  </p>
                  <div className="space-y-0.5">
                    {items.map(({ item, index }) => {
                      const isActive = index === clampedIndex;
                      return (
                        <button
                          key={item.id}
                          ref={(node) => {
                            itemRefs.current[index] = node;
                          }}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => selectItem(item)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isActive
                              ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50"
                              : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                isActive
                                  ? "border-zinc-300 bg-white text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                                  : "border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                              }`}
                            >
                              <ItemIcon kind={item.icon} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                              {item.badge}
                            </span>
                            {isActive && (
                              <ArrowRight
                                className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard hints footer */}
        <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                ↑↓
              </kbd>
              <span>Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" />
              </kbd>
              <span>Open</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
              Esc
            </kbd>
            <span>Close</span>
          </span>
        </div>
      </div>
    </div>
  );
}
