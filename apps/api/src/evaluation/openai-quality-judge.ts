import { QualityEvaluationSchema, type QualityEvaluation, type StoryGraphState } from "@story-assistant/shared";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

export class MissingOpenAiApiKeyError extends Error {
  constructor() {
    super("OPENAI_API_KEY is not configured.");
  }
}

type OpenAiQualityJudgeOptions = {
  apiKey?: string;
  model?: string;
};

export class OpenAiQualityJudge {
  readonly model: string;
  private readonly client?: OpenAI;

  constructor(options: OpenAiQualityJudgeOptions) {
    this.model = options.model ?? "gpt-4o-mini";
    this.client = options.apiKey ? new OpenAI({ apiKey: options.apiKey }) : undefined;
  }

  async evaluate(state: StoryGraphState): Promise<QualityEvaluation> {
    if (!this.client) {
      throw new MissingOpenAiApiKeyError();
    }

    const response = await this.client.responses.parse({
      model: this.model,
      input: [
        {
          role: "system",
          content:
            "You are a strict but useful story production QA judge. Score only the supplied story generation state. Return concise, actionable findings.",
        },
        {
          role: "user",
          content: JSON.stringify(toJudgePayload(state)),
        },
      ],
      text: {
        format: zodTextFormat(QualityEvaluationSchema, "quality_evaluation"),
      },
    });

    return QualityEvaluationSchema.parse(response.output_parsed);
  }
}

function toJudgePayload(state: StoryGraphState) {
  return {
    brief: state.brief,
    narrative: {
      selectedConcept: state.narrative.selectedConcept,
      storyBible: state.narrative.storyBible,
      characterBible: state.narrative.characterBible,
      plotOutline: state.narrative.plotOutline,
      scenes: state.narrative.scenes,
      dialogueBlocks: state.narrative.dialogueBlocks,
      videoScript: state.narrative.videoScript,
    },
    visuals: {
      styleBible: state.visuals.styleBible,
      imageRequests: state.visuals.imageRequests,
      generatedImages: state.visuals.generatedImages.map((asset) => ({
        id: asset.id,
        type: asset.type,
        prompt: asset.prompt,
        status: asset.status,
        safetyStatus: asset.safetyStatus,
        visualConsistencyScore: asset.visualConsistencyScore,
      })),
      approvedReferenceAssets: state.visuals.approvedReferenceAssets,
    },
    review: state.review,
    outputs: state.outputs,
  };
}
