import { describe, expect, it } from "vitest";
import { ProjectRepository } from "../projects/project.repository.js";
import { ProjectsService } from "../projects/projects.service.js";
import { StoryGraphService } from "../langgraph/story-graph.service.js";
import { QualityEvaluationService, type QualityJudgeClient } from "./quality-evaluation.service.js";

function createProject() {
  const projects = new ProjectsService(new ProjectRepository());
  const graph = new StoryGraphService(projects);
  const project = projects.create({
    title: "Judge Test",
    brief: {
      rawInput: "A pilot finds a song hidden in a distress signal.",
      platform: "animated_short",
      genre: "sci-fi",
      language: "en",
      tone: "cinematic",
      durationTargetSec: 90,
    },
  });
  return { projects, graph, project };
}

describe("QualityEvaluationService", () => {
  it("returns a completed structured quality evaluation from the judge client", async () => {
    const { projects, graph, project } = createProject();
    await graph.start(project.id);
    const judgeClient: QualityJudgeClient = {
      evaluate: async () => ({
        overallScore: 91,
        pass: true,
        scores: {
          storyCoherence: 93,
          characterConsistency: 90,
          scriptUsefulness: 92,
          dialogueQuality: 88,
          visualPromptUsefulness: 91,
          exportReadiness: 94,
        },
        findings: [],
        summary: "Strong generated story and script package.",
      }),
      model: "gpt-4o-mini",
    };

    const service = new QualityEvaluationService(projects, judgeClient);
    const response = await service.evaluateProject(project.id);

    expect(response.status).toBe("completed");
    if (response.status === "completed") {
      expect(response.model).toBe("gpt-4o-mini");
      expect(response.evaluation.overallScore).toBe(91);
      expect(response.evaluation.scores.exportReadiness).toBe(94);
    }
  });

  it("normalizes ten-point judge breakdown scores to the expected 0-100 UI scale", async () => {
    const { projects, graph, project } = createProject();
    await graph.start(project.id);
    const judgeClient: QualityJudgeClient = {
      evaluate: async () => ({
        overallScore: 80,
        pass: true,
        scores: {
          storyCoherence: 8,
          characterConsistency: 7,
          scriptUsefulness: 9,
          dialogueQuality: 8,
          visualPromptUsefulness: 7,
          exportReadiness: 8,
        },
        findings: [],
        summary: "Good generated story and script package.",
      }),
      model: "gpt-4o-mini",
    };

    const service = new QualityEvaluationService(projects, judgeClient);
    const response = await service.evaluateProject(project.id);

    expect(response.status).toBe("completed");
    if (response.status === "completed") {
      expect(response.evaluation.overallScore).toBe(80);
      expect(response.evaluation.scores.storyCoherence).toBe(80);
      expect(response.evaluation.scores.scriptUsefulness).toBe(90);
    }
  });

  it("returns an unavailable response when the OpenAI API key is missing", async () => {
    const { projects, project } = createProject();
    const judgeClient: QualityJudgeClient = {
      evaluate: async () => {
        throw new Error("OPENAI_API_KEY is not configured.");
      },
      model: "gpt-4o-mini",
    };

    const service = new QualityEvaluationService(projects, judgeClient);
    const response = await service.evaluateProject(project.id);

    expect(response).toEqual({
      status: "unavailable",
      reason: "openai_error",
      message: "OPENAI_API_KEY is not configured.",
    });
  });
});
