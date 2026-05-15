import { z } from "zod";
import {
  AssistantMessageRecordSchema,
  CreativeBriefSchema,
  ExportRecordSchema,
  GraphRunSchema,
  GraphStatusSchema,
  ImageAssetSchema,
  ImageRequestSchema,
} from "./schemas.js";

const JsonRecordSchema = z.record(z.string(), z.unknown());

export const StoryGraphStateSchema = z.object({
  meta: z.object({
    projectId: z.string(),
    userId: z.string(),
    threadId: z.string(),
    status: GraphStatusSchema,
  }),
  brief: CreativeBriefSchema,
  narrative: z.object({
    conceptOptions: z.array(JsonRecordSchema),
    selectedConcept: JsonRecordSchema.optional(),
    storyBible: JsonRecordSchema.optional(),
    characterBible: z.array(JsonRecordSchema),
    plotOutline: JsonRecordSchema.optional(),
    scenes: z.array(JsonRecordSchema),
    dialogueBlocks: z.array(JsonRecordSchema),
    videoScript: JsonRecordSchema.optional(),
  }),
  visuals: z.object({
    styleBible: JsonRecordSchema.optional(),
    characterVisualBible: z.array(JsonRecordSchema),
    worldVisualBible: JsonRecordSchema.optional(),
    propBible: z.array(JsonRecordSchema),
    imageRequests: z.array(ImageRequestSchema),
    generatedImages: z.array(ImageAssetSchema),
    approvedReferenceAssets: z.array(JsonRecordSchema),
  }),
  review: z.object({
    continuityReport: JsonRecordSchema.optional(),
    visualConsistencyReport: JsonRecordSchema.optional(),
    safetyReport: JsonRecordSchema.optional(),
    revisionRequests: z.array(JsonRecordSchema),
    approvalStatus: JsonRecordSchema,
  }),
  outputs: z.object({
    markdown: z.string().optional(),
    screenplay: z.string().optional(),
    json: JsonRecordSchema.optional(),
    assetManifest: JsonRecordSchema.optional(),
  }),
  telemetry: z.object({
    modelUsage: z.array(JsonRecordSchema),
    costEstimate: JsonRecordSchema.optional(),
    errors: z.array(JsonRecordSchema),
  }),
});

export type StoryGraphState = z.infer<typeof StoryGraphStateSchema>;

export const ProjectRecordSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  state: StoryGraphStateSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const WorkspacePayloadSchema = z.object({
  project: ProjectRecordSchema,
  state: StoryGraphStateSchema,
  assets: z.array(ImageAssetSchema),
  exports: z.array(ExportRecordSchema),
  latestRun: GraphRunSchema.optional(),
  assistantMessages: z.array(AssistantMessageRecordSchema),
});

export type ProjectRecord = z.infer<typeof ProjectRecordSchema>;
export type WorkspacePayload = z.infer<typeof WorkspacePayloadSchema>;

export function createInitialStoryGraphState(input: {
  projectId: string;
  userId: string;
  threadId: string;
  brief: StoryGraphState["brief"];
}): StoryGraphState {
  return {
    meta: {
      projectId: input.projectId,
      userId: input.userId,
      threadId: input.threadId,
      status: "draft",
    },
    brief: input.brief,
    narrative: {
      conceptOptions: [],
      characterBible: [],
      scenes: [],
      dialogueBlocks: [],
    },
    visuals: {
      characterVisualBible: [],
      propBible: [],
      imageRequests: [],
      generatedImages: [],
      approvedReferenceAssets: [],
    },
    review: {
      revisionRequests: [],
      approvalStatus: {},
    },
    outputs: {},
    telemetry: {
      modelUsage: [],
      errors: [],
    },
  };
}

export function mergeDomainObject<T extends Record<string, unknown>>(
  current: T,
  update: Partial<T>,
): T {
  return { ...current, ...update };
}
