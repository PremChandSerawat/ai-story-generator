import { describe, expect, it } from "vitest";
import { QualityEvaluationResponseSchema } from "./index.js";

describe("QualityEvaluationResponseSchema", () => {
  it("validates a completed OpenAI judge response", () => {
    const parsed = QualityEvaluationResponseSchema.parse({
      status: "completed",
      model: "gpt-4o-mini",
      evaluation: {
        overallScore: 84,
        pass: true,
        scores: {
          storyCoherence: 88,
          characterConsistency: 82,
          scriptUsefulness: 86,
          dialogueQuality: 79,
          visualPromptUsefulness: 81,
          exportReadiness: 87,
        },
        findings: [
          {
            severity: "warning",
            area: "visuals",
            message: "Character image references need approval before export.",
            recommendation: "Approve or regenerate the pending character sheet.",
          },
        ],
        summary: "The story is coherent and export-ready after visual approval.",
      },
    });

    expect(parsed.status).toBe("completed");
    if (parsed.status === "completed") {
      expect(parsed.evaluation.scores.storyCoherence).toBe(88);
    }
  });

  it("validates a controlled unavailable judge response", () => {
    const parsed = QualityEvaluationResponseSchema.parse({
      status: "unavailable",
      reason: "missing_api_key",
      message: "OPENAI_API_KEY is not configured.",
    });

    expect(parsed.status).toBe("unavailable");
  });
});
