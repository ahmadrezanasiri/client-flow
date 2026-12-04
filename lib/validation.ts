import { CLIENT_STATUS_TO_DB, PROJECT_STATUS_TO_DB } from "./status";
import type {
  ClientStatus,
  CreateClientInput,
  CreateProjectInput,
  ProjectStatus,
} from "./types";

type FieldErrors = Record<string, string>;

export type Parsed<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors: FieldErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_AMOUNT = 1_000_000_000;

function fail(fieldErrors: FieldErrors): Parsed<never> {
  return {
    ok: false,
    error: Object.values(fieldErrors)[0] ?? "Invalid input",
    fieldErrors,
  };
}

function asRecord(input: unknown): Record<string, unknown> {
  return typeof input === "object" && input !== null
    ? (input as Record<string, unknown>)
    : {};
}

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isClientStatus(value: unknown): value is ClientStatus {
  return typeof value === "string" && Object.hasOwn(CLIENT_STATUS_TO_DB, value);
}

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return (
    typeof value === "string" && Object.hasOwn(PROJECT_STATUS_TO_DB, value)
  );
}

function checkAmount(
  value: unknown,
  label: string,
  errors: FieldErrors,
  key: string,
  { min }: { min: number }
): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    errors[key] = `${label} must be a whole number`;
    return 0;
  }
  if (value < min || value > MAX_AMOUNT) {
    errors[key] =
      min > 0
        ? `${label} must be greater than 0`
        : `${label} must be between 0 and ${MAX_AMOUNT.toLocaleString("en-US")}`;
    return 0;
  }
  return value;
}

function checkLength(
  value: string,
  label: string,
  max: number,
  errors: FieldErrors,
  key: string,
  { required }: { required: boolean }
) {
  if (required && !value) errors[key] = `${label} is required`;
  else if (value.length > max) errors[key] = `${label} is too long`;
}

export function parseId(input: unknown): Parsed<string> {
  const id = readText(input);
  if (!id || id.length > 100) return fail({ id: "Invalid identifier" });
  return { ok: true, data: id };
}

export function parseCreateClient(input: unknown): Parsed<CreateClientInput> {
  const raw = asRecord(input);
  const errors: FieldErrors = {};

  const name = readText(raw.name);
  const company = readText(raw.company);
  const email = readText(raw.email).toLowerCase();
  const industry = readText(raw.industry) || "Technology";

  checkLength(name, "Contact name", 120, errors, "name", { required: true });
  checkLength(company, "Company", 120, errors, "company", { required: true });
  checkLength(industry, "Industry", 80, errors, "industry", { required: false });

  if (!email) errors.email = "Email is required";
  else if (email.length > 160 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!isClientStatus(raw.status)) errors.status = "Choose a valid status";
  const totalBilled = checkAmount(
    raw.totalBilled,
    "Contract value",
    errors,
    "totalBilled",
    { min: 0 }
  );

  if (Object.keys(errors).length > 0 || !isClientStatus(raw.status)) {
    return fail(errors);
  }

  return {
    ok: true,
    data: {
      name,
      company,
      email,
      industry,
      status: raw.status,
      totalBilled,
    },
  };
}

export function parseCreateProject(
  input: unknown
): Parsed<CreateProjectInput> {
  const raw = asRecord(input);
  const errors: FieldErrors = {};

  const title = readText(raw.title);
  const category = readText(raw.category) || "General";
  const clientId = readText(raw.clientId);
  const deadline = readText(raw.deadline);

  checkLength(title, "Title", 140, errors, "title", { required: true });
  checkLength(category, "Category", 80, errors, "category", {
    required: false,
  });
  if (!clientId) errors.clientId = "Select a client";

  const parsedDate = DATE_PATTERN.test(deadline)
    ? new Date(`${deadline}T00:00:00Z`)
    : null;
  if (
    !parsedDate ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== deadline
  ) {
    errors.deadline = "Enter a valid deadline";
  }

  if (!isProjectStatus(raw.status)) errors.status = "Choose a valid stage";
  const budget = checkAmount(raw.budget, "Budget", errors, "budget", {
    min: 1,
  });

  if (Object.keys(errors).length > 0 || !isProjectStatus(raw.status)) {
    return fail(errors);
  }

  return {
    ok: true,
    data: { title, category, clientId, deadline, budget, status: raw.status },
  };
}
