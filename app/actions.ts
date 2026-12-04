"use server";

import { revalidatePath, updateTag } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { initialProgress, progressForStatus } from "@/lib/project-progress";
import { CLIENT_STATUS_TO_DB, PROJECT_STATUS_TO_DB } from "@/lib/status";
import type {
  ActionResult,
  CreateClientInput,
  CreateProjectInput,
  ProjectStatus,
} from "@/lib/types";
import {
  isProjectStatus,
  parseCreateClient,
  parseCreateProject,
  parseId,
} from "@/lib/validation";

const GENERIC_ERROR = "Something went wrong. Please try again.";
const UNAUTHORIZED_ERROR = {
  ok: false as const,
  error: "Unauthorized. Please sign in.",
};

async function isAuthenticated(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user);
}

function refreshViews() {
  updateTag("clients");
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/clients");
  revalidatePath("/projects");
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return undefined;
}

function unexpected(error: unknown): { ok: false; error: string } {
  console.error(error);
  return { ok: false, error: GENERIC_ERROR };
}

export async function createClient(
  input: CreateClientInput
): Promise<ActionResult<{ id: string }>> {
  if (!(await isAuthenticated())) return UNAUTHORIZED_ERROR;
  const parsed = parseCreateClient(input);
  if (!parsed.ok) return parsed;

  try {
    const client = await prisma.client.create({
      data: {
        ...parsed.data,
        status: CLIENT_STATUS_TO_DB[parsed.data.status],
      },
      select: { id: true },
    });
    refreshViews();
    return { ok: true, data: { id: client.id } };
  } catch (error) {
    if (errorCode(error) === "P2002") {
      return {
        ok: false,
        error: "A client with this email already exists.",
        fieldErrors: { email: "This email is already in use" },
      };
    }
    return unexpected(error);
  }
}

export async function deleteClient(id: string): Promise<ActionResult> {
  if (!(await isAuthenticated())) return UNAUTHORIZED_ERROR;
  const parsed = parseId(id);
  if (!parsed.ok) return parsed;

  try {
    await prisma.$transaction([
      prisma.project.deleteMany({ where: { clientId: parsed.data } }),
      prisma.client.delete({ where: { id: parsed.data } }),
    ]);
    refreshViews();
    return { ok: true, data: null };
  } catch (error) {
    if (errorCode(error) === "P2025") {
      refreshViews();
      return { ok: false, error: "This client no longer exists." };
    }
    return unexpected(error);
  }
}

export async function createProject(
  input: CreateProjectInput
): Promise<ActionResult<{ id: string }>> {
  if (!(await isAuthenticated())) return UNAUTHORIZED_ERROR;
  const parsed = parseCreateProject(input);
  if (!parsed.ok) return parsed;
  const { clientId, deadline, status, budget, ...rest } = parsed.data;
  const isCompleted = status === "Completed";

  try {
    const project = await prisma.$transaction(async (tx) => {
      const client = await tx.client.findUnique({
        where: { id: clientId },
        select: { id: true },
      });
      if (!client) return null;

      const created = await tx.project.create({
        data: {
          ...rest,
          budget,
          clientId,
          deadline: new Date(`${deadline}T00:00:00Z`),
          status: PROJECT_STATUS_TO_DB[status],
          progress: initialProgress(status),
          invoiceStatus: isCompleted ? "PAID" : "PENDING",
        },
        select: { id: true },
      });

      if (isCompleted) {
        await tx.client.update({
          where: { id: clientId },
          data: { totalBilled: { increment: budget } },
        });
      }

      return created;
    });

    if (!project) {
      return {
        ok: false,
        error: "The selected client no longer exists.",
        fieldErrors: { clientId: "The selected client no longer exists" },
      };
    }

    refreshViews();
    return { ok: true, data: { id: project.id } };
  } catch (error) {
    return unexpected(error);
  }
}

export async function updateProjectStatus(
  id: string,
  status: ProjectStatus
): Promise<ActionResult> {
  if (!(await isAuthenticated())) return UNAUTHORIZED_ERROR;
  const parsedId = parseId(id);
  if (!parsedId.ok) return parsedId;
  if (!isProjectStatus(status)) {
    return { ok: false, error: "Choose a valid stage." };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({
        where: { id: parsedId.data },
        select: {
          progress: true,
          budget: true,
          clientId: true,
          invoiceStatus: true,
        },
      });
      if (!existing) return false;

      const settleInvoice =
        status === "Completed" && existing.invoiceStatus === "PENDING";

      await tx.project.update({
        where: { id: parsedId.data },
        data: {
          status: PROJECT_STATUS_TO_DB[status],
          progress: progressForStatus(existing.progress, status),
          ...(settleInvoice ? { invoiceStatus: "PAID" } : {}),
        },
      });

      if (settleInvoice) {
        await tx.client.update({
          where: { id: existing.clientId },
          data: { totalBilled: { increment: existing.budget } },
        });
      }

      return true;
    });

    if (!updated) {
      refreshViews();
      return { ok: false, error: "This project no longer exists." };
    }

    refreshViews();
    return { ok: true, data: null };
  } catch (error) {
    if (errorCode(error) === "P2025") {
      refreshViews();
      return { ok: false, error: "This project no longer exists." };
    }
    return unexpected(error);
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  if (!(await isAuthenticated())) return UNAUTHORIZED_ERROR;
  const parsed = parseId(id);
  if (!parsed.ok) return parsed;

  try {
    await prisma.project.delete({ where: { id: parsed.data } });
    refreshViews();
    return { ok: true, data: null };
  } catch (error) {
    if (errorCode(error) === "P2025") {
      refreshViews();
      return { ok: false, error: "This project no longer exists." };
    }
    return unexpected(error);
  }
}
