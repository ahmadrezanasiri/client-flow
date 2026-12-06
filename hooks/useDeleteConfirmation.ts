"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/types";

interface UseDeleteConfirmationOptions<T> {
  onDelete: (item: T) => Promise<ActionResult<unknown>>;
  getSuccessMessage: (item: T) => string;
}

export function useDeleteConfirmation<T>({
  onDelete,
  getSuccessMessage,
}: UseDeleteConfirmationOptions<T>) {
  const [target, setTarget] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startDelete] = useTransition();

  function requestDelete(item: T) {
    setError(null);
    setTarget(item);
  }

  function cancelDelete() {
    setTarget(null);
    setError(null);
  }

  function confirmDelete() {
    if (!target) return;
    const current = target;
    setError(null);

    startDelete(async () => {
      try {
        const result = await onDelete(current);
        if (!result.ok) {
          setError(result.error);
          toast.error(result.error);
          return;
        }
        toast.success(getSuccessMessage(current));
        setTarget(null);
      } catch {
        const message = "Something went wrong. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  return {
    target,
    error,
    pending,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
