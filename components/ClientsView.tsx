"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Mail, Plus, Trash2 } from "lucide-react";
import { deleteClient } from "@/app/actions";
import { useDeleteConfirmation } from "@/hooks/useDeleteConfirmation";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import {
  CLIENT_STATUSES,
  type Client,
  type ClientStatus,
} from "@/lib/types";
import { AddClientModal } from "./AddClientModal";
import { ConfirmDialog } from "./ConfirmDialog";
import { SearchInput, StatusFilterGroup } from "./FilterControls";
import { StatusBadge } from "./StatusBadge";

const STATUS_FILTERS: ReadonlyArray<"All" | ClientStatus> = [
  "All",
  ...CLIENT_STATUSES,
];

interface ClientsViewProps {
  clients: Client[];
}

export function ClientsView({ clients }: ClientsViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ClientStatus>("All");
  const [modalOpen, setModalOpen] = useState(false);

  const {
    target: deleteTarget,
    error: deleteError,
    pending: deleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useDeleteConfirmation<Client>({
    onDelete: (client) => deleteClient(client.id),
    getSuccessMessage: (client) => `Deleted ${client.company}`,
  });

  const filteredClients = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return clients.filter((client) => {
      const matchesStatus =
        statusFilter === "All" || client.status === statusFilter;
      if (!matchesStatus) return false;
      if (!normalized) return true;
      return (
        client.name.toLowerCase().includes(normalized) ||
        client.company.toLowerCase().includes(normalized) ||
        client.email.toLowerCase().includes(normalized) ||
        client.industry.toLowerCase().includes(normalized)
      );
    });
  }, [clients, query, statusFilter]);

  const deleteButtonClass =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
            Client Directory
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {clients.length} total accounts ·{" "}
            {clients.filter((c) => c.status === "Active").length} active retainers
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Client</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by client, company, email, or industry..."
          ariaLabel="Search clients"
        />

        <StatusFilterGroup
          options={STATUS_FILTERS}
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter clients by status"
        />
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
        {filteredClients.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No matching clients found
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Try clearing your search filter or add a new client record.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-zinc-200 md:hidden dark:divide-zinc-800">
              {filteredClients.map((client) => (
                <div key={client.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/clients/${client.id}`}
                      className="group flex items-center gap-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-800 transition-colors group-hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:group-hover:border-zinc-700">
                        {getInitials(client.name)}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-zinc-950 underline-offset-2 group-hover:underline dark:text-zinc-100">
                          {client.company}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {client.name} · {client.industry}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-1">
                      <StatusBadge status={client.status} />
                      <button
                        type="button"
                        onClick={() => requestDelete(client)}
                        className={deleteButtonClass}
                        aria-label={`Delete ${client.company}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{client.email}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{client.activeProjects} active projects</span>
                    <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(client.totalBilled)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                    <th className="px-5 py-3">Client</th>
                    <th className="px-5 py-3">Contact</th>
                    <th className="px-5 py-3">Industry</th>
                    <th className="px-5 py-3">Projects</th>
                    <th className="px-5 py-3">Total Billed</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3 text-right">Status</th>
                    <th className="w-14 px-3 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredClients.map((client) => (
                    <tr
                      key={client.id}
                      className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/clients/${client.id}`}
                          className="group flex items-center gap-3"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-800 transition-colors group-hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:group-hover:border-zinc-700">
                            {getInitials(client.name)}
                          </span>
                          <div>
                            <p className="font-medium text-zinc-950 underline-offset-2 group-hover:underline dark:text-zinc-100">
                              {client.company}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              {client.name}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-400">
                        {client.email}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-700 dark:text-zinc-300">
                        {client.industry}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-zinc-700 dark:text-zinc-300">
                        {client.activeProjects}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-medium text-zinc-950 dark:text-zinc-100">
                        {formatCurrency(client.totalBilled)}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-500 dark:text-zinc-400">
                        {formatDate(client.joinedDate)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={client.status} />
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => requestDelete(client)}
                          className={deleteButtonClass}
                          aria-label={`Delete ${client.company}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <AddClientModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete client?"
        description={
          deleteTarget
            ? `${deleteTarget.company} and all of its projects will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Client"
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}
