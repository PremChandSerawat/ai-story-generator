import { describe, expect, it } from "vitest";
import { StoryGraphStateSchema, createInitialStoryGraphState, mergeDomainObject } from "./state.js";

describe("StoryGraphState", () => {
  it("creates a grouped state object with empty narrative, visual, review, output, and telemetry groups", () => {
    const state = createInitialStoryGraphState({
      projectId: "project-1",
      userId: "user-1",
      threadId: "thread-1",
      brief: {
        rawInput: "A moon mystery",
        platform: "youtube",
        genre: "sci-fi",
        language: "en",
        tone: "cinematic",
        durationTargetSec: 60,
      },
    });

    expect(StoryGraphStateSchema.parse(state).meta.status).toBe("draft");
    expect(state.narrative.conceptOptions).toEqual([]);
    expect(state.visuals.imageRequests).toEqual([]);
    expect(state.review.approvalStatus).toEqual({});
    expect(state.outputs).toEqual({});
    expect(state.telemetry.errors).toEqual([]);
  });

  it("merges a top-level domain object without mutating the original object", () => {
    const current = { status: "draft", projectId: "project-1" };
    const merged = mergeDomainObject(current, { status: "generating" });

    expect(merged).toEqual({ status: "generating", projectId: "project-1" });
    expect(current.status).toBe("draft");
  });
});
