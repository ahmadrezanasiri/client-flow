"use client";

import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  locked?: boolean;
  maxWidth?: "sm" | "lg";
  onClose: () => void;
  children: ReactNode;
}

export function Modal({
  open,
  title,
  description,
  locked = false,
  maxWidth = "lg",
  onClose,
  children,
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open || locked) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, locked, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-zinc-950/70 backdrop-blur-xs"
        onClick={locked ? undefined : onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 my-auto w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 ${
          maxWidth === "sm" ? "max-w-md" : "max-w-lg"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={locked}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
