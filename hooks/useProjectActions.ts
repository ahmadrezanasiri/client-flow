"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteProject, updateProjectStatus } from "@/app/actions";
import { progressForStatus } from "@/lib/project-progress";
import type { Project, ProjectStatus } from "@/lib/types";
import { useDeleteConfirmation } from "./useDeleteConfirmation";

export function useProjectActions(serverProjects: Project[]) {
  const [projects, applyStatusChange] = useOptimistic(
    serverProjects,
    (state, update: { id: string; status: ProjectStatus }) =>
      state.map((project) =>
        project.id === update.id
          ? {
              ...project,
              status: update.status,
              progress: progressForStatus(project.progress, update.status),
            }
          : project
      )
  );

  const [actionError, setActionError] = useState<string | null>(null);
  const [, startStatusChange] = useTransition();

  const deletion = useDeleteConfirmation<Project>({
    onDelete: (project) => deleteProject(project.id),
    getSuccessMessage: (project) => `Deleted "${project.title}"`,
  });

  function handleStatusChange(projectId: string, nextStatus: ProjectStatus) {
    const current = projects.find((project) => project.id === projectId);
    if (current?.status === nextStatus) return;

    setActionError(null);
    startStatusChange(async () => {
      applyStatusChange({ id: projectId, status: nextStatus });
      try {
        const result = await updateProjectStatus(projectId, nextStatus);
        if (!result.ok) {
          setActionError(result.error);
          toast.error(result.error);
          return;
        }
        toast.success(`Project moved to ${nextStatus}`);
      } catch {
        const message = "Something went wrong. Please try again.";
        setActionError(message);
        toast.error(message);
      }
    });
  }

  return {
    projects,
    actionError,
    clearActionError: () => setActionError(null),
    handleStatusChange,
    requestDelete: deletion.requestDelete,
    deleteDialogProps: {
      open: deletion.target !== null,
      title: "Delete project?",
      description: deletion.target
        ? `"${deletion.target.title}" will be permanently removed. This cannot be undone.`
        : "",
      confirmLabel: "Delete Project",
      pending: deletion.pending,
      error: deletion.error,
      onConfirm: deletion.confirmDelete,
      onCancel: deletion.cancelDelete,
    },
  };
}
