"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { createProject } from "@/app/actions";
import {
  PROJECT_STATUSES,
  type ClientOption,
  type ProjectStatus,
} from "@/lib/types";
import { Field, FormActions, FormError, inputClassName } from "./FormParts";
import { Modal } from "./Modal";

interface NewProjectModalProps {
  open: boolean;
  clients: ClientOption[];
  onClose: () => void;
}

const INITIAL_FORM = {
  title: "",
  clientId: "",
  category: "",
  deadline: "",
  budget: "",
  status: "Pending" as ProjectStatus,
};

export function NewProjectModal({
  open,
  clients,
  onClose,
}: NewProjectModalProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const selectedClientId = clients.some((client) => client.id === form.clientId)
    ? form.clientId
    : (clients[0]?.id ?? "");

  function update<K extends keyof typeof INITIAL_FORM>(
    key: K,
    value: (typeof INITIAL_FORM)[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleClose() {
    setError(null);
    setFieldErrors({});
    onClose();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      try {
        const result = await createProject({
          title: form.title,
          category: form.category,
          clientId: selectedClientId,
          deadline: form.deadline,
          budget: form.budget.trim() === "" ? Number.NaN : Number(form.budget),
          status: form.status,
        });

        if (!result.ok) {
          setError(result.error);
          setFieldErrors(result.fieldErrors ?? {});
          toast.error(result.error);
          return;
        }

        toast.success(`Created project "${form.title.trim()}"`);
        setForm(INITIAL_FORM);
        onClose();
      } catch {
        const message = "Something went wrong. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  return (
    <Modal
      open={open}
      title="New Project"
      description="Create a project and link it to an existing client."
      locked={pending}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error} />

        <Field label="Project Title *" error={fieldErrors.title}>
          <input
            type="text"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="Customer Portal Redesign"
            disabled={pending}
            required
            className={inputClassName}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Client *" error={fieldErrors.clientId}>
            <select
              value={selectedClientId}
              onChange={(e) => update("clientId", e.target.value)}
              disabled={pending}
              required
              className={inputClassName}
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.company}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Category" error={fieldErrors.category}>
            <input
              type="text"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              placeholder="Web Platform"
              disabled={pending}
              className={inputClassName}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Deadline *" error={fieldErrors.deadline}>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => update("deadline", e.target.value)}
              disabled={pending}
              required
              className={inputClassName}
            />
          </Field>

          <Field label="Budget (USD) *" error={fieldErrors.budget}>
            <input
              type="number"
              min="1"
              step="500"
              value={form.budget}
              onChange={(e) => update("budget", e.target.value)}
              placeholder="25000"
              disabled={pending}
              required
              className={`${inputClassName} font-mono`}
            />
          </Field>
        </div>

        <Field
          label="Stage"
          error={fieldErrors.status}
          hint={
            form.status === "Completed"
              ? "Completed projects add their budget to the client's total billed."
              : undefined
          }
        >
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as ProjectStatus)}
            disabled={pending}
            className={inputClassName}
          >
            {PROJECT_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </Field>

        <FormActions
          pending={pending}
          submitLabel="Create Project"
          pendingLabel="Creating..."
          onCancel={handleClose}
        />
      </form>
    </Modal>
  );
}
