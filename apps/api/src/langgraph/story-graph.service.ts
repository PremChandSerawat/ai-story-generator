import { Inject, Injectable } from "@nestjs/common";
import {
  StoryGraphStateSchema,
  type GenerationTarget,
  type StartGraphResponse,
  type StoryGraphState,
} from "@story-assistant/shared";
import { ProjectsService } from "../projects/projects.service.js";
import { createStoryGenerationGraph } from "./story-graph.factory.js";

@Injectable()
export class StoryGraphService {
  private readonly graph = createStoryGenerationGraph();
  private readonly history = new Map<string, StoryGraphState[]>();

  constructor(@Inject(ProjectsService) private readonly projects: ProjectsService) {}

  start(projectId: string, target: GenerationTarget = "story"): StartGraphResponse {
    const run = this.projects.createRun(projectId, target);

    setTimeout(() => {
      void this.executeRun(projectId, run.id, target);
    }, 0);

    return { runId: run.id, status: "queued" };
  }

  async executeRun(
    projectId: string,
    runId: string,
    _target: GenerationTarget = "story",
  ): Promise<StoryGraphState> {
    try {
      this.projects.updateRun(projectId, runId, { status: "running", progress: 15 });
      const project = this.projects.get(projectId);
      const state = await this.graph.invoke(project.state);
      const parsed = StoryGraphStateSchema.parse(state);
      this.recordHistory(projectId, parsed);
      this.projects.saveState(projectId, parsed);
      this.persistExports(projectId, parsed);
      this.projects.updateRun(projectId, runId, { status: "completed", progress: 100 });
      return parsed;
    } catch (error) {
      this.projects.updateRun(projectId, runId, {
        status: "failed",
        progress: 100,
        error: error instanceof Error ? error.message : "Graph generation failed.",
      });
      return this.getState(projectId);
    }
  }

  getState(projectId: string): StoryGraphState {
    return this.projects.get(projectId).state;
  }

  getHistory(projectId: string): StoryGraphState[] {
    return this.history.get(projectId) ?? this.projects.listSnapshots(projectId);
  }

  getRun(projectId: string, runId: string) {
    return this.projects.getRun(projectId, runId);
  }

  fork(projectId: string): StoryGraphState {
    const current = this.getState(projectId);
    const forked = {
      ...current,
      meta: {
        ...current.meta,
        threadId: `${current.meta.threadId}:fork:${Date.now()}`,
        status: "draft" as const,
      },
    };
    this.recordHistory(projectId, forked);
    this.projects.saveState(projectId, forked);
    return forked;
  }

  resume(projectId: string, update: Partial<StoryGraphState>): StoryGraphState {
    const current = this.getState(projectId);
    const next = StoryGraphStateSchema.parse({
      ...current,
      ...update,
      meta: { ...current.meta, ...update.meta },
      brief: { ...current.brief, ...update.brief },
      narrative: { ...current.narrative, ...update.narrative },
      visuals: { ...current.visuals, ...update.visuals },
      review: { ...current.review, ...update.review },
      outputs: { ...current.outputs, ...update.outputs },
      telemetry: { ...current.telemetry, ...update.telemetry },
    });
    this.recordHistory(projectId, next);
    this.projects.saveState(projectId, next);
    return next;
  }

  private recordHistory(projectId: string, state: StoryGraphState): void {
    const existing = this.history.get(projectId) ?? [];
    this.history.set(projectId, [...existing, state]);
  }

  private persistExports(projectId: string, state: StoryGraphState): void {
    const records = [
      {
        projectId,
        type: "markdown" as const,
        content: state.outputs.markdown ?? "",
      },
      {
        projectId,
        type: "screenplay" as const,
        content: state.outputs.screenplay ?? "",
      },
      {
        projectId,
        type: "json" as const,
        content: JSON.stringify(state.outputs.json ?? {}, null, 2),
      },
      {
        projectId,
        type: "asset_manifest" as const,
        content: JSON.stringify(state.outputs.assetManifest ?? {}, null, 2),
      },
    ];
    this.projects.replaceExports(projectId, records);
  }
}
