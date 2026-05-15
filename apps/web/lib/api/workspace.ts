import type { WorkspacePayload } from "@story-assistant/shared";
import { getJson } from "./client";

export function getWorkspace(projectId: string) {
  return getJson<WorkspacePayload>(`/api/projects/${projectId}/workspace`);
}
