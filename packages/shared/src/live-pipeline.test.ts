import { describe, expect, it } from "vitest";
import {
  AssistantActionSchema,
  AssistantMessageRecordSchema,
  ExportRecordSchema,
  GraphRunSchema,
  WorkspacePayloadSchema,
  createInitialStoryGraphState,
} from "./index.js";

describe("live pipeline contracts", () => {
  it("validates the workspace payload used by the live frontend", () => {
    const state = createInitialStoryGraphState({
      projectId: "project-1",
      userId: "local-user",
      threadId: "thread-1",
      brief: {
        rawInput: "A cinematic sci-fi short.",
        platform: "animated_short",
        genre: "soft sci-fi",
        language: "English",
        tone: "hopeful mystery",
        durationTargetSec: 180,
      },
    });

    const parsed = WorkspacePayloadSchema.parse({
      project: {
        id: "project-1",
        userId: "local-user",
        title: "The Signal",
        state,
        createdAt: "2026-05-14T00:00:00.000Z",
        updatedAt: "2026-05-14T00:00:00.000Z",
      },
      state,
      assets: [],
      exports: [],
      latestRun: undefined,
      assistantMessages: [],
    });

    expect(parsed.project.title).toBe("The Signal");
    expect(parsed.state.meta.projectId).toBe("project-1");
  });

  it("validates graph runs, assistant actions, messages, and exports", () => {
    expect(
      GraphRunSchema.parse({
        id: "run-1",
        projectId: "project-1",
        target: "story",
        status: "queued",
        progress: 0,
        createdAt: "2026-05-14T00:00:00.000Z",
        updatedAt: "2026-05-14T00:00:00.000Z",
      }).status,
    ).toBe("queued");

    expect(
      AssistantMessageRecordSchema.parse({
        id: "message-1",
        projectId: "project-1",
        role: "assistant",
        text: "Ready to generate.",
        createdAt: "2026-05-14T00:00:00.000Z",
      }).role,
    ).toBe("assistant");

    expect(
      AssistantActionSchema.parse({
        reply: "I queued a script regeneration.",
        intent: "queue_generation",
        queuedGenerationTarget: "script",
      }).queuedGenerationTarget,
    ).toBe("script");

    expect(
      ExportRecordSchema.parse({
        id: "export-1",
        projectId: "project-1",
        type: "markdown",
        content: "# Story",
        createdAt: "2026-05-14T00:00:00.000Z",
        updatedAt: "2026-05-14T00:00:00.000Z",
      }).type,
    ).toBe("markdown");
  });
});
