import type { GenerationTarget, GraphRun, StartGraphResponse } from "@story-assistant/shared";
import { getJson, postJson } from "./client";

const generationPaths: Record<GenerationTarget, string> = {
  concepts: "concepts",
  story: "story",
  script: "script",
  visual_style: "visual-style",
  character_images: "character-images",
  storyboards: "storyboards",
  thumbnails: "thumbnails",
  exports: "story",
  quality: "story",
};

export function startGraph(projectId: string, target: GenerationTarget = "story") {
  if (target === "story") {
    return postJson<StartGraphResponse>(`/api/projects/${projectId}/graph/start`);
  }
  return postJson<StartGraphResponse>(
    `/api/projects/${projectId}/generate/${generationPaths[target]}`,
  );
}

export function getGraphRun(projectId: string, runId: string) {
  return getJson<GraphRun>(`/api/projects/${projectId}/graph/runs/${runId}`);
}
