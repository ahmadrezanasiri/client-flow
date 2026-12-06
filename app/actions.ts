"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { initialProgress, progressForStatus } from "@/lib/project-progress";
import { type AuthenticatedUser, requireActionUser } from "@/lib/session";
import { CLIENT_STATUS_TO_DB, PROJECT_STATUS_TO_DB } from "@/lib/status";
import type {
  ActionResult,
  CreateClientInput,
  CreateProjectInput,
  ProjectStatus,
} from "@/lib/types";
import {
  isProjectStatus,
  parseClientNotes,
  parseCreateClient,
  parseCreateProject,
  parseId,
} from "@/lib/validation";

const GENERIC_ERROR = "Something went wrong. Please try again.";
const UNAUTHORIZED_ERROR: ActionResult<never> = {
  ok: false,
  error: "Unauthorized. Please sign in.",
};

interface RefreshOptions {
  clientId?: string;
  projectId?: string;
}

function refreshViews(userId: string, options?: RefreshOptions) {
  updateTag(`clients:${userId}`);
  updateTag(`projects:${userId}`);
  updateTag(`activity:${userId}`);
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/clients");
  revalidatePath("/projects");
  if (options?.clientId) {
    revalidatePath(`/clients/${options.clientId}`);
  }
  if (options?.projectId) {
    revalidatePath(`/invoices/${options.projectId}`);
  }
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return undefined;
}

function unexpected(error: unknown): ActionResult<never> {
  console.error(error);
  return { ok: false, error: GENERIC_ERROR };
}

async function withAuthenticatedAction<T>(
  handler: (user: AuthenticatedUser) => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    const user = await requireActionUser();
    if (!user) return UNAUTHORIZED_ERROR;
    return await handler(user);
  } catch (error) {
    return unexpected(error);
  }
}

async function recordActivity(
  tx: Prisma.TransactionClient,
  entry: {
    action: string;
    entityType: "CLIENT" | "PROJECT";
    entityName: string;
    userId: string;
    clientId?: string;
  }
) {
  await tx.activityLog.create({
    data: {
      action: entry.action,
      entityType: entry.entityType,
      entityName: entry.entityName,
      userId: entry.userId,
      ...(entry.clientId ? { clientId: entry.clientId } : {}),
    },
  });
}

export async function createClient(
  input: CreateClientInput
): Promise<ActionResult<{ id: string }>> {
  return withAuthenticatedAction(async (user) => {
    const parsed = parseCreateClient(input);
    if (!parsed.ok) return parsed;

    try {
      const client = await prisma.$transaction(async (tx) => {
        const created = await tx.client.create({
          data: {
            name: parsed.data.name,
            company: parsed.data.company,
            email: parsed.data.email,
            phone: parsed.data.phone ?? null,
            industry: parsed.data.industry,
            status: CLIENT_STATUS_TO_DB[parsed.data.status],
            totalBilled: parsed.data.totalBilled,
            notes: parsed.data.notes ?? null,
            userId: user.id,
          },
          select: { id: true, company: true },
        });

        await recordActivity(tx, {
          action: "CREATED",
          entityType: "CLIENT",
          entityName: created.company,
          clientId: created.id,
          userId: user.id,
        });

        return created;
      });

      refreshViews(user.id, { clientId: client.id });
      return { ok: true, data: { id: client.id } };
    } catch (error) {
      if (errorCode(error) === "P2002") {
        return {
          ok: false,
          error: "A client with this email already exists.",
          fieldErrors: { email: "This email is already in use" },
        };
      }
      throw error;
    }
  });
}

export async function updateClientNotes(
  clientId: string,
  notes: string
): Promise<ActionResult<{ notes: string | null }>> {
  return withAuthenticatedAction(async (user) => {
    const parsedId = parseId(clientId);
    if (!parsedId.ok) return parsedId;

    const parsedNotes = parseClientNotes(notes);
    if (!parsedNotes.ok) return parsedNotes;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.client.findFirst({
        where: { id: parsedId.data, userId: user.id },
        select: { id: true, company: true },
      });
      if (!existing) return null;

      const result = await tx.client.updateMany({
        where: { id: existing.id, userId: user.id },
        data: { notes: parsedNotes.data },
      });
      if (result.count === 0) return null;

      await recordActivity(tx, {
        action: "UPDATED_NOTES",
        entityType: "CLIENT",
        entityName: existing.company,
        clientId: existing.id,
        userId: user.id,
      });

      return existing.id;
    });

    if (!updated) {
      refreshViews(user.id, { clientId: parsedId.data });
      return { ok: false, error: "This client no longer exists." };
    }

    refreshViews(user.id, { clientId: updated });
    return { ok: true, data: { notes: parsedNotes.data } };
  });
}

export async function deleteClient(id: string): Promise<ActionResult> {
  return withAuthenticatedAction(async (user) => {
    const parsed = parseId(id);
    if (!parsed.ok) return parsed;

    try {
      const deleted = await prisma.$transaction(async (tx) => {
        const existing = await tx.client.findFirst({
          where: { id: parsed.data, userId: user.id },
          select: { id: true, company: true },
        });
        if (!existing) return false;

        await tx.project.deleteMany({
          where: { clientId: existing.id, userId: user.id },
        });

        const result = await tx.client.deleteMany({
          where: { id: existing.id, userId: user.id },
        });
        if (result.count === 0) return false;

        await recordActivity(tx, {
          action: "DELETED",
          entityType: "CLIENT",
          entityName: existing.company,
          userId: user.id,
        });

        return true;
      });

      if (!deleted) {
        refreshViews(user.id, { clientId: parsed.data });
        return { ok: false, error: "This client no longer exists." };
      }

      refreshViews(user.id, { clientId: parsed.data });
      return { ok: true, data: null };
    } catch (error) {
      if (errorCode(error) === "P2025") {
        refreshViews(user.id, { clientId: parsed.data });
        return { ok: false, error: "This client no longer exists." };
      }
      throw error;
    }
  });
}

export async function createProject(
  input: CreateProjectInput
): Promise<ActionResult<{ id: string }>> {
  return withAuthenticatedAction(async (user) => {
    const parsed = parseCreateProject(input);
    if (!parsed.ok) return parsed;
    const { clientId, deadline, status, budget, ...rest } = parsed.data;
    const isCompleted = status === "Completed";

    const project = await prisma.$transaction(async (tx) => {
      const client = await tx.client.findFirst({
        where: { id: clientId, userId: user.id },
        select: { id: true },
      });
      if (!client) return null;

      const created = await tx.project.create({
        data: {
          ...rest,
          budget,
          clientId: client.id,
          userId: user.id,
          deadline: new Date(`${deadline}T00:00:00Z`),
          status: PROJECT_STATUS_TO_DB[status],
          progress: initialProgress(status),
          invoiceStatus: isCompleted ? "PAID" : "PENDING",
        },
        select: { id: true, title: true, clientId: true },
      });

      if (isCompleted) {
        await tx.client.updateMany({
          where: { id: client.id, userId: user.id },
          data: { totalBilled: { increment: budget } },
        });
      }

      await recordActivity(tx, {
        action: "CREATED",
        entityType: "PROJECT",
        entityName: created.title,
        clientId: created.clientId,
        userId: user.id,
      });

      return created;
    });

    if (!project) {
      return {
        ok: false,
        error: "The selected client no longer exists.",
        fieldErrors: { clientId: "The selected client no longer exists" },
      };
    }

    refreshViews(user.id, {
      clientId: project.clientId,
      projectId: project.id,
    });
    return { ok: true, data: { id: project.id } };
  });
}

export async function updateProjectStatus(
  id: string,
  status: ProjectStatus
): Promise<ActionResult> {
  return withAuthenticatedAction(async (user) => {
    const parsedId = parseId(id);
    if (!parsedId.ok) return parsedId;
    if (!isProjectStatus(status)) {
      return { ok: false, error: "Choose a valid stage." };
    }

    const nextDbStatus = PROJECT_STATUS_TO_DB[status];

    try {
      const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.project.findFirst({
          where: { id: parsedId.data, userId: user.id },
          select: {
            id: true,
            title: true,
            status: true,
            progress: true,
            budget: true,
            clientId: true,
            invoiceStatus: true,
          },
        });
        if (!existing) return null;
        if (existing.status === nextDbStatus) {
          return { clientId: existing.clientId, changed: false };
        }

        const settleInvoice =
          status === "Completed" && existing.invoiceStatus === "PENDING";

        const result = await tx.project.updateMany({
          where: { id: existing.id, userId: user.id },
          data: {
            status: nextDbStatus,
            progress: progressForStatus(existing.progress, status),
            ...(settleInvoice ? { invoiceStatus: "PAID" } : {}),
          },
        });
        if (result.count === 0) return null;

        if (settleInvoice) {
          await tx.client.updateMany({
            where: { id: existing.clientId, userId: user.id },
            data: { totalBilled: { increment: existing.budget } },
          });
        }

        await recordActivity(tx, {
          action: `STATUS_${nextDbStatus}`,
          entityType: "PROJECT",
          entityName: existing.title,
          clientId: existing.clientId,
          userId: user.id,
        });

        return { clientId: existing.clientId, changed: true };
      });

      if (!updated) {
        refreshViews(user.id, { projectId: parsedId.data });
        return { ok: false, error: "This project no longer exists." };
      }

      if (updated.changed) {
        refreshViews(user.id, {
          clientId: updated.clientId,
          projectId: parsedId.data,
        });
      }
      return { ok: true, data: null };
    } catch (error) {
      if (errorCode(error) === "P2025") {
        refreshViews(user.id, { projectId: parsedId.data });
        return { ok: false, error: "This project no longer exists." };
      }
      throw error;
    }
  });
}

export async function deleteProject(id: string): Promise<ActionResult> {
  return withAuthenticatedAction(async (user) => {
    const parsed = parseId(id);
    if (!parsed.ok) return parsed;

    try {
      const deletedClientId = await prisma.$transaction(async (tx) => {
        const existing = await tx.project.findFirst({
          where: { id: parsed.data, userId: user.id },
          select: { id: true, title: true, clientId: true },
        });
        if (!existing) return null;

        const result = await tx.project.deleteMany({
          where: { id: existing.id, userId: user.id },
        });
        if (result.count === 0) return null;

        await recordActivity(tx, {
          action: "DELETED",
          entityType: "PROJECT",
          entityName: existing.title,
          clientId: existing.clientId,
          userId: user.id,
        });

        return existing.clientId;
      });

      if (!deletedClientId) {
        refreshViews(user.id, { projectId: parsed.data });
        return { ok: false, error: "This project no longer exists." };
      }

      refreshViews(user.id, {
        clientId: deletedClientId,
        projectId: parsed.data,
      });
      return { ok: true, data: null };
    } catch (error) {
      if (errorCode(error) === "P2025") {
        refreshViews(user.id, { projectId: parsed.data });
        return { ok: false, error: "This project no longer exists." };
      }
      throw error;
    }
  });
}
