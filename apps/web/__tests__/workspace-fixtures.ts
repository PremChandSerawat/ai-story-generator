import type {
  AssistantMessageRecord,
  WorkspacePayload,
} from "@story-assistant/shared";
import { createInitialStoryGraphState } from "@story-assistant/shared";

export function createWorkspaceFixture(options?: {
  assetStatus?: "generated" | "approved" | "rejected" | "stale";
  assistantText?: string;
}): WorkspacePayload {
  const state = createInitialStoryGraphState({
    projectId: "project-live",
    userId: "local-user",
    threadId: "thread-live",
    brief: {
      rawInput: "A story about a cartographer tracing a signal through a floating city.",
      platform: "animated_short",
      genre: "soft sci-fi",
      language: "English",
      tone: "hopeful mystery",
      audience: "short-form sci-fi fans",
      durationTargetSec: 180,
    },
  });

  state.meta.status = "completed";
  state.narrative.selectedConcept = {
    id: "concept-primary",
    title: "Sky Map Signal",
    logline: "A cartographer follows a signal that redraws the city around her.",
  };
  state.narrative.scenes = [
    {
      id: "scene_01",
      order: 1,
      title: "Relay Market",
      durationSec: 42,
      action: "Aster checks the relay map before sunrise.",
    },
  ];
  state.narrative.dialogueBlocks = [
    {
      sceneId: "scene_01",
      speaker: "Aster",
      line: "The city moved while we were asleep.",
    },
  ];
  state.narrative.videoScript = {
    shots: [
      {
        id: "shot_1",
        sceneId: "scene_01",
        camera: "slow push-in",
        music: "soft pulse",
        sfx: ["wind chime"],
        visualPrompt: "A hopeful sci-fi market at sunrise.",
      },
    ],
  };
  state.visuals.generatedImages = [
    {
      id: "asset-1",
      projectId: "project-live",
      imageRequestId: "request-1",
      type: "character_portrait",
      provider: "openai",
      model: "gpt-image-1.5",
      uri: "memory://project-live/asset-1.png",
      thumbnailUri: "memory://project-live/asset-1.png",
      prompt: "Aster Vale, practical coat, amber rim light",
      referenceAssetIds: [],
      status: options?.assetStatus ?? "generated",
      safetyStatus: "passed",
      visualConsistencyScore: 0.9,
      costCents: 0,
      createdAt: "2026-05-14T00:00:00.000Z",
    },
  ];
  state.outputs.markdown = "# Sky Map Signal";
  state.outputs.screenplay = "EXT. RELAY MARKET - DAWN";
  state.outputs.json = { title: "Sky Map Signal" };
  state.outputs.assetManifest = { images: state.visuals.generatedImages };

  const assistantMessages: AssistantMessageRecord[] = [
    {
      id: "message-1",
      projectId: "project-live",
      role: "assistant",
      text: options?.assistantText ?? "I can help regenerate the script or visuals.",
      createdAt: "2026-05-14T00:00:00.000Z",
    },
  ];

  return {
    project: {
      id: "project-live",
      userId: "local-user",
      title: "Sky Map Signal",
      state,
      createdAt: "2026-05-14T00:00:00.000Z",
      updatedAt: "2026-05-14T00:00:00.000Z",
    },
    state,
    assets: state.visuals.generatedImages,
    exports: [
      {
        id: "export-1",
        projectId: "project-live",
        type: "markdown",
        content: "# Sky Map Signal",
        createdAt: "2026-05-14T00:00:00.000Z",
        updatedAt: "2026-05-14T00:00:00.000Z",
      },
    ],
    latestRun: {
      id: "run-1",
      projectId: "project-live",
      target: "story",
      status: "completed",
      progress: 100,
      createdAt: "2026-05-14T00:00:00.000Z",
      updatedAt: "2026-05-14T00:00:00.000Z",
    },
    assistantMessages,
  };
}
