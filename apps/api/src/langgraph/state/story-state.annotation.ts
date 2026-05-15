import { Annotation } from "@langchain/langgraph";
import type { StoryGraphState } from "@story-assistant/shared";

const mergeObject = <T extends Record<string, unknown>>(current: T, update: Partial<T>): T => ({
  ...current,
  ...update,
});

export const StoryStateAnnotation = Annotation.Root({
  meta: Annotation<StoryGraphState["meta"]>({
    reducer: mergeObject,
    default: () => ({
      projectId: "",
      userId: "",
      threadId: "",
      status: "draft",
    }),
  }),
  brief: Annotation<StoryGraphState["brief"]>({
    reducer: mergeObject,
    default: () => ({
      rawInput: "",
      platform: "youtube",
      genre: "",
      language: "en",
      tone: "",
      durationTargetSec: 60,
    }),
  }),
  narrative: Annotation<StoryGraphState["narrative"]>({
    reducer: mergeObject,
    default: () => ({
      conceptOptions: [],
      characterBible: [],
      scenes: [],
      dialogueBlocks: [],
    }),
  }),
  visuals: Annotation<StoryGraphState["visuals"]>({
    reducer: mergeObject,
    default: () => ({
      characterVisualBible: [],
      propBible: [],
      imageRequests: [],
      generatedImages: [],
      approvedReferenceAssets: [],
    }),
  }),
  review: Annotation<StoryGraphState["review"]>({
    reducer: mergeObject,
    default: () => ({
      revisionRequests: [],
      approvalStatus: {},
    }),
  }),
  outputs: Annotation<StoryGraphState["outputs"]>({
    reducer: mergeObject,
    default: () => ({}),
  }),
  telemetry: Annotation<StoryGraphState["telemetry"]>({
    reducer: mergeObject,
    default: () => ({
      modelUsage: [],
      errors: [],
    }),
  }),
});

export type StoryState = typeof StoryStateAnnotation.State;
