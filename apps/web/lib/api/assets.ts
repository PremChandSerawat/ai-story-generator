import type { StartGraphResponse, StoryGraphState } from "@story-assistant/shared";
import { postJson } from "./client";

export function approveAsset(projectId: string, assetId: string) {
  return postJson<StoryGraphState>(`/api/projects/${projectId}/assets/${assetId}/approve`);
}

export function rejectAsset(projectId: string, assetId: string) {
  return postJson<StoryGraphState>(`/api/projects/${projectId}/assets/${assetId}/reject`);
}

export function regenerateAsset(projectId: string, assetId: string) {
  return postJson<StartGraphResponse>(`/api/projects/${projectId}/assets/${assetId}/regenerate`);
}
