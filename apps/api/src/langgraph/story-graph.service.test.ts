import { describe, expect, it } from "vitest";
import { ProjectRepository } from "../projects/project.repository.js";
import { ProjectsService } from "../projects/projects.service.js";
import { StoryGraphService } from "./story-graph.service.js";

function createService() {
  const projects = new ProjectsService(new ProjectRepository());
  const graph = new StoryGraphService(projects);
  return { projects, graph };
}

describe("StoryGraphService", () => {
  it("runs the grouped LangGraph state through story, script, visual, and export generation", async () => {
    const { projects, graph } = createService();
    const project = projects.create({
      title: "Moon Signal",
      brief: {
        rawInput: "A stranded astronaut finds a message from the future.",
        platform: "youtube",
        genre: "sci-fi",
        language: "en",
        tone: "cinematic",
        durationTargetSec: 60,
      },
    });

    const run = graph.start(project.id);
    await waitForRun(graph, project.id, run.runId);
    const state = graph.getState(project.id);

    expect(state.meta.status).toBe("completed");
    expect(state.narrative.conceptOptions.length).toBeGreaterThan(0);
    expect(state.narrative.characterBible[0]?.name).toBe("Mira");
    expect(state.narrative.videoScript?.format).toBe("scene_by_scene_video_script");
    expect(state.visuals.imageRequests).toHaveLength(3);
    expect(state.visuals.generatedImages).toHaveLength(3);
    expect(state.outputs.markdown).toContain("#");
    expect(state.outputs.assetManifest?.images).toHaveLength(3);
  });

  it("records history and can fork a project thread", async () => {
    const { projects, graph } = createService();
    const project = projects.create({
      title: "Fork Test",
      brief: {
        rawInput: "A detective story in one minute.",
        platform: "tiktok",
        genre: "mystery",
        language: "en",
        tone: "tense",
        durationTargetSec: 45,
      },
    });

    const run = graph.start(project.id);
    await waitForRun(graph, project.id, run.runId);
    const forked = graph.fork(project.id);

    expect(forked.meta.threadId).toContain(":fork:");
    expect(forked.meta.status).toBe("draft");
    expect(graph.getHistory(project.id).length).toBeGreaterThanOrEqual(2);
  });

  it("preserves approved visual canon when regenerating a stale image asset", async () => {
    const { projects, graph } = createService();
    const project = projects.create({
      title: "Visual Canon",
      brief: {
        rawInput: "A kid finds a signal in a lighthouse.",
        platform: "animated_short",
        genre: "adventure mystery",
        language: "en",
        tone: "warm",
        durationTargetSec: 90,
      },
    });

    const initialRun = graph.start(project.id);
    await waitForRun(graph, project.id, initialRun.runId);
    const firstPass = graph.getState(project.id);
    const approvedAsset = firstPass.visuals.generatedImages[0];
    const rejectedAsset = firstPass.visuals.generatedImages[1];
    const staleAsset = firstPass.visuals.generatedImages[2];

    graph.resume(project.id, {
      visuals: {
        ...firstPass.visuals,
        approvedReferenceAssets: [{ assetId: approvedAsset.id, approvedAt: "2026-05-15T00:00:00.000Z" }],
        generatedImages: firstPass.visuals.generatedImages.map((asset) => {
          if (asset.id === approvedAsset.id) {
            return { ...asset, status: "approved" };
          }
          if (asset.id === rejectedAsset.id) {
            return { ...asset, status: "rejected" };
          }
          if (asset.id === staleAsset.id) {
            return { ...asset, status: "stale" };
          }
          return asset;
        }),
      },
    });

    const regenerationRun = graph.start(project.id, "character_images");
    await waitForRun(graph, project.id, regenerationRun.runId);
    const regenerated = graph.getState(project.id);

    expect(regenerated.visuals.approvedReferenceAssets).toEqual([
      { assetId: approvedAsset.id, approvedAt: "2026-05-15T00:00:00.000Z" },
    ]);
    expect(regenerated.visuals.generatedImages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: approvedAsset.id, status: "approved" }),
        expect.objectContaining({ id: rejectedAsset.id, status: "rejected" }),
      ]),
    );
    expect(regenerated.visuals.generatedImages).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: staleAsset.id })]),
    );
    expect(regenerated.visuals.imageRequests).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ referenceAssetIds: [approvedAsset.id] }),
      ]),
    );
  });
});

async function waitForRun(graph: StoryGraphService, projectId: string, runId: string) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const run = graph.getRun(projectId, runId);
    if (run.status === "completed" || run.status === "failed") {
      return run;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`Run ${runId} did not complete.`);
}
