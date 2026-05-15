import { Inject, Injectable } from "@nestjs/common";
import {
  QualityEvaluationResponseSchema,
  QualityEvaluationSchema,
  type QualityEvaluation,
  type QualityEvaluationResponse,
  type StoryGraphState,
} from "@story-assistant/shared";
import { ZodError } from "zod";
import { ProjectsService } from "../projects/projects.service.js";
import { MissingOpenAiApiKeyError } from "./openai-quality-judge.js";

export const QUALITY_JUDGE_CLIENT = Symbol("QUALITY_JUDGE_CLIENT");

export type QualityJudgeClient = {
  model: string;
  evaluate(state: StoryGraphState): Promise<unknown>;
};

@Injectable()
export class QualityEvaluationService {
  constructor(
    @Inject(ProjectsService)
    private readonly projects: ProjectsService,
    @Inject(QUALITY_JUDGE_CLIENT) private readonly judgeClient: QualityJudgeClient,
  ) {}

  async evaluateProject(projectId: string): Promise<QualityEvaluationResponse> {
    const state = this.projects.get(projectId).state;

    try {
      const evaluation = QualityEvaluationSchema.parse(await this.judgeClient.evaluate(state));
      return QualityEvaluationResponseSchema.parse({
        status: "completed",
        model: this.judgeClient.model,
        evaluation: normalizeEvaluation(evaluation),
      });
    } catch (error) {
      if (error instanceof MissingOpenAiApiKeyError) {
        return unavailable("missing_api_key", error.message);
      }

      if (error instanceof ZodError) {
        return unavailable("invalid_judge_output", "The OpenAI judge returned a malformed quality response.");
      }

      return unavailable("openai_error", error instanceof Error ? error.message : "OpenAI judge failed.");
    }
  }
}

function normalizeEvaluation(evaluation: QualityEvaluation): QualityEvaluation {
  const scoreValues = Object.values(evaluation.scores);
  const breakdownLooksTenPoint =
    evaluation.overallScore >= 50 && scoreValues.every((score) => score <= 10);
  const overallLooksTenPoint =
    evaluation.pass && evaluation.overallScore <= 10 && scoreValues.every((score) => score <= 10);
  const breakdownMultiplier = breakdownLooksTenPoint || overallLooksTenPoint ? 10 : 1;
  const overallMultiplier = overallLooksTenPoint ? 10 : 1;

  return {
    ...evaluation,
    overallScore: normalizeScore(evaluation.overallScore, overallMultiplier),
    scores: {
      storyCoherence: normalizeScore(evaluation.scores.storyCoherence, breakdownMultiplier),
      characterConsistency: normalizeScore(evaluation.scores.characterConsistency, breakdownMultiplier),
      scriptUsefulness: normalizeScore(evaluation.scores.scriptUsefulness, breakdownMultiplier),
      dialogueQuality: normalizeScore(evaluation.scores.dialogueQuality, breakdownMultiplier),
      visualPromptUsefulness: normalizeScore(evaluation.scores.visualPromptUsefulness, breakdownMultiplier),
      exportReadiness: normalizeScore(evaluation.scores.exportReadiness, breakdownMultiplier),
    },
  };
}

function normalizeScore(score: number, multiplier: number): number {
  return Math.min(100, Math.max(0, Math.round(score * multiplier)));
}

function unavailable(
  reason: Extract<QualityEvaluationResponse, { status: "unavailable" }>["reason"],
  message: string,
): QualityEvaluationResponse {
  return {
    status: "unavailable",
    reason,
    message,
  };
}
