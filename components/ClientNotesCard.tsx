"use client";

import { useId, useState, useTransition, type KeyboardEvent } from "react";
import { Check, FileText, Save } from "lucide-react";
import { toast } from "sonner";
import { updateClientNotes } from "@/app/actions";
import { MAX_NOTES_LENGTH } from "@/lib/validation";
import { FormError } from "./FormParts";

interface ClientNotesCardProps {
  clientId: string;
  initialNotes: string | null;
}

export function ClientNotesCard({
  clientId,
  initialNotes,
}: ClientNotesCardProps) {
  const textareaId = useId();
  const [savedNotes, setSavedNotes] = useState(initialNotes ?? "");
  const [draft, setDraft] = useState(initialNotes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const isDirty = draft.trim() !== savedNotes.trim();

  function handleSave() {
    if (pending || !isDirty) return;
    setError(null);
    setJustSaved(false);

    startTransition(async () => {
      try {
        const result = await updateClientNotes(clientId, draft);
        if (!result.ok) {
          setError(result.error);
          toast.error(result.error);
          return;
        }

        const nextSaved = result.data.notes ?? "";
        setSavedNotes(nextSaved);
        setDraft(nextSaved);
        setJustSaved(true);
        toast.success("Account notes saved");
      } catch {
        const message = "Unable to save notes. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <section
      aria-label="Client notes"
      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Account Notes
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Stakeholder preferences, retainer terms &amp; context
            </p>
          </div>
        </div>

        {justSaved && !isDirty ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
            <Check className="h-3 w-3" aria-hidden="true" />
            Saved
          </span>
        ) : isDirty ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
            Unsaved
          </span>
        ) : null}
      </div>

      <FormError message={error} className="mt-3" />

      <div className="mt-4">
        <label htmlFor={textareaId} className="sr-only">
          Client account notes
        </label>
        <textarea
          id={textareaId}
          rows={6}
          maxLength={MAX_NOTES_LENGTH}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setJustSaved(false);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          disabled={pending}
          placeholder="Add key contacts, communication preferences, billing cadence, or strategic account notes..."
          className="w-full resize-y rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          {draft.length.toLocaleString("en-US")} /{" "}
          {MAX_NOTES_LENGTH.toLocaleString("en-US")}
        </span>

        <button
          type="button"
          onClick={handleSave}
          disabled={pending || !isDirty}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{pending ? "Saving..." : "Save Notes"}</span>
        </button>
      </div>
    </section>
  );
}
