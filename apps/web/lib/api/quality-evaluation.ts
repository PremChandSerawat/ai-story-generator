import { postJson } from "./client";

export type QualityEvaluationResponse =
  | {
      status: "completed";
      model: string;
      evaluation: QualityEvaluation;
    }
  | {
      status: "unavailable";
      reason: "missing_api_key" | "openai_error" | "invalid_judge_output";
      message: string;
    };

export type QualityEvaluation = {
  overallScore: number;
  pass: boolean;
  scores: {
    storyCoherence: number;
    characterConsistency: number;
    scriptUsefulness: number;
    dialogueQuality: number;
    visualPromptUsefulness: number;
    exportReadiness: number;
  };
  findings: Array<{
    severity: "info" | "warning" | "blocker";
    area: "story" | "characters" | "script" | "visuals" | "exports" | "safety";
    message: string;
    recommendation: string;
  }>;
  summary: string;
};

type CreatedProject = {
  id: string;
};

export async function runQualityEvaluation(projectId?: string): Promise<QualityEvaluationResponse> {
  if (projectId) {
    return postJson<QualityEvaluationResponse>(`/api/projects/${projectId}/evaluate/quality`, {});
  }

  const project = await postJson<CreatedProject>("/api/projects", {
    title: "The Last Signal",
    brief: {
      rawInput:
        "A three-minute animated sci-fi mystery about a field engineer who hears a signal from someone who remembers her childhood song.",
      platform: "animated_short",
      genre: "Soft sci-fi mystery",
      language: "English",
      tone: "Mysterious, intimate, hopeful",
      audience: "Sci-fi fans, 16-34",
      durationTargetSec: 180,
    },
  });

  await postJson(`/api/projects/${project.id}/graph/start`, {});
  return postJson<QualityEvaluationResponse>(`/api/projects/${project.id}/evaluate/quality`, {});
}
