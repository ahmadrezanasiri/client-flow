import type { ProjectStatus } from "./types";

export function initialProgress(status: ProjectStatus): number {
  if (status === "Completed") return 100;
  if (status === "In Progress") return 10;
  return 0;
}

export function progressForStatus(
  current: number,
  status: ProjectStatus
): number {
  if (status === "Completed") return 100;
  if (status === "Pending") return Math.min(current, 25);
  return current === 100 ? 65 : Math.max(current, 35);
}
