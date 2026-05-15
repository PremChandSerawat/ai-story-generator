import { z } from "zod";

export const PlatformSchema = z.enum([
  "youtube",
  "tiktok",
  "instagram_reels",
  "animated_short",
  "film",
]);

export const GraphStatusSchema = z.enum([
  "draft",
  "generating",
  "awaiting_approval",
  "completed",
  "failed",
]);

export const AssetStatusSchema = z.enum([
  "draft",
  "pending",
  "generated",
  "approved",
  "rejected",
  "stale",
  "failed",
]);

export const ImageUseCaseSchema = z.enum([
  "character_portrait",
  "character_full_body",
  "character_expression_sheet",
  "character_turnaround",
  "location_concept",
  "prop_concept",
  "scene_keyframe",
  "storyboard",
  "thumbnail",
  "poster_key_art",
  "style_exploration",
]);

const JsonRecordSchema = z.record(z.string(), z.unknown());

export const CreativeBriefSchema = z.object({
  rawInput: z.string(),
  platform: PlatformSchema,
  genre: z.string(),
  language: z.string(),
  tone: z.string(),
  audience: z.string().optional(),
  durationTargetSec: z.number().int().positive(),
  normalizedBrief: JsonRecordSchema.optional(),
});

export const ImageRequestSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: ImageUseCaseSchema,
  linkedEntityType: z
    .enum(["character", "location", "prop", "scene", "project"])
    .default("project"),
  linkedEntityId: z.string().optional(),
  prompt: z.string(),
  negativePrompt: z.string().optional(),
  aspectRatio: z.string().default("16:9"),
  styleProfileId: z.string().optional(),
  referenceAssetIds: z.array(z.string()).default([]),
  status: AssetStatusSchema.default("pending"),
  requiresHumanApproval: z.boolean().default(true),
});

export const ImageAssetSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  imageRequestId: z.string(),
  type: ImageUseCaseSchema,
  provider: z.string(),
  model: z.string(),
  uri: z.string(),
  thumbnailUri: z.string().optional(),
  prompt: z.string(),
  referenceAssetIds: z.array(z.string()).default([]),
  status: AssetStatusSchema,
  safetyStatus: z.enum(["passed", "blocked", "needs_review"]).default("passed"),
  visualConsistencyScore: z.number().min(0).max(1).optional(),
  costCents: z.number().int().nonnegative().default(0),
  createdAt: z.string(),
});

export const AssistantMessageSchema = z.object({
  message: z.string().min(1),
});

export const CreateProjectSchema = z.object({
  title: z.string().min(1),
  brief: CreativeBriefSchema,
});

export const RegenerateSchema = z.object({
  target:
    z.enum([
      "concepts",
      "story",
      "script",
      "visual_style",
      "character_images",
      "storyboards",
      "thumbnails",
    ]),
  entityId: z.string().optional(),
  instruction: z.string().optional(),
});

export const GenerationTargetSchema = z.enum([
  "concepts",
  "story",
  "script",
  "visual_style",
  "character_images",
  "storyboards",
  "thumbnails",
  "exports",
  "quality",
]);

export const GraphRunStatusSchema = z.enum(["queued", "running", "completed", "failed"]);

export const GraphRunSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  target: GenerationTargetSchema,
  status: GraphRunStatusSchema,
  progress: z.number().min(0).max(100),
  error: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const StartGraphResponseSchema = z.object({
  runId: z.string(),
  status: z.literal("queued"),
});

export const AssistantMessageRecordSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  text: z.string().min(1),
  createdAt: z.string(),
});

export const AssistantActionSchema = z.object({
  reply: z.string().min(1),
  intent: z.enum([
    "answer",
    "update_brief",
    "queue_generation",
    "apply_revision",
    "request_clarification",
  ]),
  statePatch: JsonRecordSchema.optional(),
  queuedGenerationTarget: GenerationTargetSchema.optional(),
});

export const ExportRecordSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: z.enum(["markdown", "screenplay", "json", "asset_manifest"]),
  content: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const QualityScoreSchema = z
  .number()
  .min(0)
  .max(100)
  .describe("Score from 0 to 100. Do not use a 0 to 10 scale.");

export const QualityFindingSchema = z.object({
  severity: z.enum(["info", "warning", "blocker"]),
  area: z.enum(["story", "characters", "script", "visuals", "exports", "safety"]),
  message: z.string().min(1),
  recommendation: z.string().min(1),
});

export const QualityEvaluationSchema = z.object({
  overallScore: QualityScoreSchema,
  pass: z.boolean(),
  scores: z.object({
    storyCoherence: QualityScoreSchema,
    characterConsistency: QualityScoreSchema,
    scriptUsefulness: QualityScoreSchema,
    dialogueQuality: QualityScoreSchema,
    visualPromptUsefulness: QualityScoreSchema,
    exportReadiness: QualityScoreSchema,
  }),
  findings: z.array(QualityFindingSchema),
  summary: z.string().min(1),
});

export const QualityEvaluationResponseSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("completed"),
    model: z.string().min(1),
    evaluation: QualityEvaluationSchema,
  }),
  z.object({
    status: z.literal("unavailable"),
    reason: z.enum(["missing_api_key", "openai_error", "invalid_judge_output"]),
    message: z.string().min(1),
  }),
]);

export type Platform = z.infer<typeof PlatformSchema>;
export type GraphStatus = z.infer<typeof GraphStatusSchema>;
export type AssetStatus = z.infer<typeof AssetStatusSchema>;
export type ImageUseCase = z.infer<typeof ImageUseCaseSchema>;
export type CreativeBrief = z.infer<typeof CreativeBriefSchema>;
export type ImageRequest = z.infer<typeof ImageRequestSchema>;
export type ImageAsset = z.infer<typeof ImageAssetSchema>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type AssistantMessageInput = z.infer<typeof AssistantMessageSchema>;
export type RegenerateInput = z.infer<typeof RegenerateSchema>;
export type GenerationTarget = z.infer<typeof GenerationTargetSchema>;
export type GraphRunStatus = z.infer<typeof GraphRunStatusSchema>;
export type GraphRun = z.infer<typeof GraphRunSchema>;
export type StartGraphResponse = z.infer<typeof StartGraphResponseSchema>;
export type AssistantMessageRecord = z.infer<typeof AssistantMessageRecordSchema>;
export type AssistantAction = z.infer<typeof AssistantActionSchema>;
export type ExportRecord = z.infer<typeof ExportRecordSchema>;
export type QualityFinding = z.infer<typeof QualityFindingSchema>;
export type QualityEvaluation = z.infer<typeof QualityEvaluationSchema>;
export type QualityEvaluationResponse = z.infer<typeof QualityEvaluationResponseSchema>;
