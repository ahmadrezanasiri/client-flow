"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Printer,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ProjectInvoiceData, ProjectStatus } from "@/lib/types";

const TAX_RATES = [0, 10, 20] as const;
type TaxRate = (typeof TAX_RATES)[number];

interface InvoiceSheetProps {
  invoice: ProjectInvoiceData;
}

const PRINT_STAGE_STYLE: Record<ProjectStatus, string> = {
  Pending: "border-amber-200 bg-amber-50 text-amber-800",
  "In Progress": "border-sky-200 bg-sky-50 text-sky-800",
  Completed: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function InvoiceSheet({ invoice }: InvoiceSheetProps) {
  const [taxRate, setTaxRate] = useState<TaxRate>(0);

  const { project, client, issuer } = invoice;
  const invoiceNumber = `INV-${project.id.slice(-6).toUpperCase()}`;
  const isPaid =
    project.invoiceStatus === "Paid" || project.status === "Completed";
  const issuerName = issuer.name?.trim() || "ClientFlow Workspace";

  const subtotal = project.budget;
  const taxAmount = Math.round(subtotal * (taxRate / 100));
  const grandTotal = subtotal + taxAmount;

  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Action toolbar (hidden when printing) */}
      <div
        data-print-hide="true"
        className="mx-auto flex max-w-[800px] flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/75 print:hidden"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/clients/${client.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to {client.company}</span>
          </Link>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Projects</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Tax
            </span>
            <div
              className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950"
              role="group"
              aria-label="Select tax rate"
            >
              {TAX_RATES.map((rate) => {
                const active = taxRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setTaxRate(rate)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                      active
                        ? "bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
                        : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {rate}%
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Invoice Sheet */}
      <article
        aria-label={`Invoice ${invoiceNumber}`}
        className="mx-auto max-w-[800px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-lg print:m-0 print:max-w-none print:rounded-none print:border-0 print:shadow-none"
      >
        <div className="space-y-8 p-6 sm:p-10 print:p-8">
          {/* Top Brand & Invoice Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-start">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-white">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold tracking-tight text-slate-950">
                    ClientFlow
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Billing Statement
                  </p>
                </div>
              </div>

              <div className="text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-slate-900">{issuerName}</p>
                <p>{issuer.email}</p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <p className="text-2xl font-bold tracking-tight text-slate-950">
                INVOICE
              </p>
              <p className="font-mono text-sm font-semibold text-slate-700">
                {invoiceNumber}
              </p>
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                  isPaid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                {isPaid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isPaid ? "PAID" : "DUE UPON RECEIPT"}</span>
              </span>
            </div>
          </div>

          {/* Parties & Dates */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                From
              </p>
              <p className="text-sm font-semibold text-slate-950">
                {issuerName}
              </p>
              <p className="text-xs text-slate-600">{issuer.email}</p>
              <p className="text-xs text-slate-500">ClientFlow Workspace</p>
            </div>

            <div className="space-y-1.5 sm:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Bill To
              </p>
              <p className="text-sm font-semibold text-slate-950">
                {client.company}
              </p>
              <p className="text-xs font-medium text-slate-700">
                Attn: {client.name}
              </p>
              <p className="text-xs text-slate-600">{client.email}</p>
              {client.phone && (
                <p className="text-xs text-slate-600">{client.phone}</p>
              )}
              <p className="text-xs text-slate-500">{client.industry}</p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:col-span-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Issue Date
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-900">
                  {formatDate(project.createdAt)}
                </p>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Target Delivery
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-900">
                  {formatDate(project.deadline)}
                </p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Project &amp; Scope</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="px-4 py-5 align-top">
                    <p className="text-sm font-semibold text-slate-950">
                      {project.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {project.category} engagement for {client.company} —{" "}
                      {project.progress}% milestone completion, scheduled for{" "}
                      {formatDate(project.deadline)}.
                    </p>
                  </td>
                  <td className="px-4 py-5 align-top">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${PRINT_STAGE_STYLE[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="px-4 py-5 text-right align-top font-mono text-sm font-semibold text-slate-950">
                    {formatCurrency(subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-xs space-y-1.5 text-xs text-slate-500">
              <p className="font-semibold text-slate-700">Payment Notes</p>
              <p className="leading-relaxed">
                {isPaid
                  ? `This invoice has been settled in full. Thank you for working with ${issuerName}.`
                  : `Payment is due upon receipt. Please include invoice reference ${invoiceNumber} on ACH or wire transfers.`}
              </p>
            </div>

            <div className="w-full space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:w-72">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-medium text-slate-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Tax ({taxRate}%)</span>
                <span className="font-mono font-medium text-slate-900">
                  {formatCurrency(taxAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                  Grand Total
                </span>
                <span className="font-mono text-lg font-bold tracking-tight text-slate-950">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-slate-200 pt-6 text-center text-[11px] text-slate-400">
            Generated by ClientFlow · Invoice {invoiceNumber} ·{" "}
            {client.company}
          </footer>
        </div>
      </article>
    </div>
  );
}
