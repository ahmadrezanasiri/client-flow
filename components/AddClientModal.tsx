"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createClient } from "@/app/actions";
import type { ClientStatus } from "@/lib/types";
import { Field, FormActions, FormError, inputClassName } from "./FormParts";
import { Modal } from "./Modal";

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  name: "",
  company: "",
  email: "",
  industry: "",
  status: "Active" as ClientStatus,
  totalBilled: "0",
};

export function AddClientModal({ open, onClose }: AddClientModalProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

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
      const result = await createClient({
        name: form.name,
        company: form.company,
        email: form.email,
        industry: form.industry,
        status: form.status,
        totalBilled: form.totalBilled.trim() === "" ? 0 : Number(form.totalBilled),
      });

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setForm(INITIAL_FORM);
      onClose();
    });
  }

  return (
    <Modal
      open={open}
      title="Add New Client"
      description="Create a new client record in your workspace directory."
      locked={pending}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Contact Name *" error={fieldErrors.name}>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Jordan Hayes"
              disabled={pending}
              required
              className={inputClassName}
            />
          </Field>

          <Field label="Company *" error={fieldErrors.company}>
            <input
              type="text"
              value={form.company}
              onChange={(e) => update("company", e.target.value)}
              placeholder="Apex Systems"
              disabled={pending}
              required
              className={inputClassName}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Work Email *" error={fieldErrors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jordan@apexsystems.io"
              disabled={pending}
              required
              className={inputClassName}
            />
          </Field>

          <Field label="Industry" error={fieldErrors.industry}>
            <input
              type="text"
              value={form.industry}
              onChange={(e) => update("industry", e.target.value)}
              placeholder="B2B SaaS"
              disabled={pending}
              className={inputClassName}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Account Status" error={fieldErrors.status}>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value as ClientStatus)}
              disabled={pending}
              className={inputClassName}
            >
              <option value="Active">Active</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Paused">Paused</option>
            </select>
          </Field>

          <Field
            label="Initial Contract Value (USD)"
            error={fieldErrors.totalBilled}
          >
            <input
              type="number"
              min="0"
              step="500"
              value={form.totalBilled}
              onChange={(e) => update("totalBilled", e.target.value)}
              disabled={pending}
              className={`${inputClassName} font-mono`}
            />
          </Field>
        </div>

        <FormActions
          pending={pending}
          submitLabel="Create Client"
          pendingLabel="Creating..."
          onCancel={handleClose}
        />
      </form>
    </Modal>
  );
}
