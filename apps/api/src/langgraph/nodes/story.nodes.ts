import type { ImageAsset, ImageRequest, StoryGraphState } from "@story-assistant/shared";
import { randomUUID } from "node:crypto";
import type { StoryState } from "../state/story-state.annotation.js";

type StateUpdate = Partial<StoryGraphState>;

const modelUsage = (agent: string) => ({
  agent,
  model: "deterministic-local-planner",
  promptVersion: "v0.foundation",
  tokensIn: 0,
  tokensOut: 0,
});

export function briefNormalizerNode(state: StoryState): StateUpdate {
  return {
    meta: { ...state.meta, status: "generating" },
    brief: {
      ...state.brief,
      normalizedBrief: {
        premise: state.brief.rawInput,
        platform: state.brief.platform,
        targetRuntime: state.brief.durationTargetSec,
        creativeConstraints: [state.brief.genre, state.brief.tone, state.brief.language],
      },
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("BriefAgent")],
    },
  };
}

export function conceptGenerationNode(state: StoryState): StateUpdate {
  const title = titleCase(`${state.brief.genre} ${state.brief.platform} story`);
  const concept = {
    id: "concept-primary",
    title,
    logline: `A ${state.brief.tone} ${state.brief.genre} story shaped for ${state.brief.platform}.`,
    hook: `In the first seconds, the audience sees why this ${state.brief.genre} story cannot be ignored.`,
  };

  return {
    narrative: {
      ...state.narrative,
      conceptOptions: [
        concept,
        {
          id: "concept-alt-emotional",
          title: `${title}: Emotional Cut`,
          logline: `A more intimate version focused on character longing and payoff.`,
          hook: "Open on the most emotionally charged image, then reveal the cause.",
        },
      ],
      selectedConcept: concept,
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("IdeaAgent")],
    },
  };
}

export function characterWritingNode(state: StoryState): StateUpdate {
  const character = {
    id: "char_protagonist",
    name: "Mira",
    role: "protagonist",
    goal: "Find the truth behind the central mystery before time runs out.",
    fear: "Discovering that the answer will cost her the life she knows.",
    voice: "precise, emotionally restrained, increasingly vulnerable",
  };

  return {
    narrative: {
      ...state.narrative,
      storyBible: {
        premise: state.brief.rawInput,
        platform: state.brief.platform,
        genre: state.brief.genre,
        tone: state.brief.tone,
        language: state.brief.language,
      },
      characterBible: [character],
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("CharacterAgent")],
    },
  };
}

export function visualStyleNode(state: StoryState): StateUpdate {
  return {
    visuals: {
      ...state.visuals,
      styleBible: {
        styleProfileId: "style_cinematic_foundation",
        palette: ["deep indigo", "cold silver", "warm practical highlights"],
        cameraLanguage: "cinematic close-ups, controlled push-ins, dramatic silhouettes",
        imageRules: [
          "Preserve approved character identity",
          "Use platform-specific aspect ratios",
          "Keep text out of generated images unless poster/key art requires it",
        ],
      },
      characterVisualBible: [
        {
          characterId: "char_protagonist",
          silhouette: "slim, determined posture, practical jacket",
          faceContinuity: "sharp eyes, shoulder-length dark hair",
          costumeContinuity: "weathered dark jacket with a small silver detail",
        },
      ],
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("ArtDirectorAgent")],
    },
  };
}

export function imagePlanningNode(state: StoryState): StateUpdate {
  const projectId = state.meta.projectId;
  const basePrompt = `${state.brief.tone} ${state.brief.genre} cinematic visual for ${state.brief.platform}`;
  const approvedReferenceAssetIds = state.visuals.approvedReferenceAssets
    .map((asset) => (typeof asset.assetId === "string" ? asset.assetId : undefined))
    .filter((assetId): assetId is string => Boolean(assetId));
  const requests: ImageRequest[] = [
    {
      id: randomUUID(),
      projectId,
      type: "character_portrait",
      linkedEntityType: "character",
      linkedEntityId: "char_protagonist",
      prompt: `${basePrompt}; portrait of Mira, practical jacket, controlled emotional expression, production concept art`,
      negativePrompt: "extra fingers, distorted face, unreadable text, inconsistent costume",
      aspectRatio: "3:4",
      referenceAssetIds: approvedReferenceAssetIds,
      status: "pending",
      requiresHumanApproval: true,
    },
    {
      id: randomUUID(),
      projectId,
      type: "storyboard",
      linkedEntityType: "scene",
      linkedEntityId: "scene_01",
      prompt: `${basePrompt}; storyboard keyframe, protagonist discovers the inciting visual clue`,
      negativePrompt: "blurry, unreadable text, inconsistent character identity",
      aspectRatio: "16:9",
      referenceAssetIds: approvedReferenceAssetIds,
      status: "pending",
      requiresHumanApproval: true,
    },
    {
      id: randomUUID(),
      projectId,
      type: "thumbnail",
      linkedEntityType: "project",
      prompt: `${basePrompt}; high-contrast thumbnail composition with protagonist, mystery object, clear emotional stakes`,
      negativePrompt: "clutter, low contrast, unreadable tiny text",
      aspectRatio: "16:9",
      referenceAssetIds: approvedReferenceAssetIds,
      status: "pending",
      requiresHumanApproval: true,
    },
  ];
  const previousAssetsByType = new Map(state.visuals.generatedImages.map((asset) => [asset.type, asset]));
  const generatedImages = requests.map((request): ImageAsset => {
    const previousAsset = previousAssetsByType.get(request.type);

    if (previousAsset && previousAsset.status !== "stale") {
      return {
        ...previousAsset,
        imageRequestId: request.id,
        prompt: request.prompt,
        referenceAssetIds: request.referenceAssetIds,
      };
    }

    return {
      id: randomUUID(),
      projectId,
      imageRequestId: request.id,
      type: request.type,
      provider: "mock-image-provider",
      model: "foundation-placeholder",
      uri: `s3://story-assets/${projectId}/${request.type}.png`,
      thumbnailUri: `s3://story-assets/${projectId}/${request.type}.webp`,
      prompt: request.prompt,
      referenceAssetIds: request.referenceAssetIds,
      status: "generated",
      safetyStatus: "passed",
      visualConsistencyScore: 0.86,
      costCents: 0,
      createdAt: new Date().toISOString(),
    };
  });

  return {
    visuals: {
      ...state.visuals,
      imageRequests: requests,
      generatedImages,
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("ImageGenerationAgent")],
    },
  };
}

export function plotSceneDialogueNode(state: StoryState): StateUpdate {
  const scenes = [
    {
      id: "scene_01",
      order: 1,
      title: "The Signal",
      durationSec: Math.max(8, Math.round(state.brief.durationTargetSec * 0.35)),
      purpose: "Hook the audience with a mystery and emotional question.",
      action: "Mira notices a clue that should not exist.",
    },
    {
      id: "scene_02",
      order: 2,
      title: "The Choice",
      durationSec: Math.max(10, Math.round(state.brief.durationTargetSec * 0.4)),
      purpose: "Force the protagonist into action.",
      action: "Mira follows the clue and risks losing what she has protected.",
    },
    {
      id: "scene_03",
      order: 3,
      title: "The Reveal",
      durationSec: Math.max(8, Math.round(state.brief.durationTargetSec * 0.25)),
      purpose: "Deliver the twist and emotional payoff.",
      action: "The clue reveals a truth that changes the meaning of the opening image.",
    },
  ];

  return {
    narrative: {
      ...state.narrative,
      plotOutline: {
        structure: "short-form three-beat cinematic arc",
        emotionalArc: ["intrigue", "pressure", "revelation"],
      },
      scenes,
      dialogueBlocks: [
        {
          sceneId: "scene_01",
          speaker: "Mira",
          line: "That mark was not here yesterday.",
        },
        {
          sceneId: "scene_03",
          speaker: "Voiceover",
          line: "Some truths do not arrive late. They wait until we are ready to see them.",
        },
      ],
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("SceneAgent")],
    },
  };
}

export function videoScriptNode(state: StoryState): StateUpdate {
  const shots = state.narrative.scenes.map((scene, index) => ({
    id: `shot_${index + 1}`,
    sceneId: scene.id,
    camera: index === 0 ? "slow push-in" : index === 1 ? "handheld tracking" : "locked close-up",
    lighting: "controlled cinematic contrast with practical highlights",
    music: "minimal pulse rising toward the reveal",
    sfx: ["distant room tone", "subtle impact accent"],
    visualPrompt: `${state.brief.tone} ${state.brief.genre} cinematic frame for ${scene.title}`,
  }));

  return {
    narrative: {
      ...state.narrative,
      videoScript: {
        format: "scene_by_scene_video_script",
        durationTargetSec: state.brief.durationTargetSec,
        shots,
      },
    },
    telemetry: {
      ...state.telemetry,
      modelUsage: [...state.telemetry.modelUsage, modelUsage("VideoScriptAgent")],
    },
  };
}

export function reviewNode(state: StoryState): StateUpdate {
  return {
    review: {
      ...state.review,
      continuityReport: {
        status: "passed",
        notes: ["Character identity and scene order are consistent in the foundation run."],
      },
      visualConsistencyReport: {
        status: "needs_human_approval",
        notes: ["Generated visual assets should be approved before becoming canonical references."],
      },
      safetyReport: {
        status: "passed",
        notes: [],
      },
      approvalStatus: {
        concept: "auto_selected_for_foundation",
        characterImages: "awaiting_approval",
      },
    },
  };
}

export function formatterNode(state: StoryState): StateUpdate {
  const title = String(state.narrative.selectedConcept?.title ?? "Untitled Story");
  const markdown = [
    `# ${title}`,
    "",
    `**Platform:** ${state.brief.platform}`,
    `**Genre:** ${state.brief.genre}`,
    `**Tone:** ${state.brief.tone}`,
    "",
    "## Logline",
    String(state.narrative.selectedConcept?.logline ?? ""),
    "",
    "## Scenes",
    ...state.narrative.scenes.map((scene) => `- **${scene.title}:** ${scene.action}`),
  ].join("\n");

  return {
    meta: { ...state.meta, status: "completed" },
    outputs: {
      markdown,
      screenplay: state.narrative.scenes
        .map((scene) => `INT./EXT. ${String(scene.title).toUpperCase()}\n\n${scene.action}\n`)
        .join("\n"),
      json: {
        title,
        brief: state.brief,
        narrative: state.narrative,
        visuals: state.visuals,
      },
      assetManifest: {
        images: state.visuals.generatedImages.map((asset) => ({
          id: asset.id,
          type: asset.type,
          uri: asset.uri,
          status: asset.status,
        })),
      },
    },
  };
}

function titleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
}
