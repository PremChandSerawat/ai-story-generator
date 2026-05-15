import { Injectable, NotFoundException } from "@nestjs/common";
import type {
  AssistantMessageRecord,
  ExportRecord,
  GenerationTarget,
  GraphRun,
  ProjectRecord,
  StoryGraphState,
  WorkspacePayload,
} from "@story-assistant/shared";
import { randomUUID } from "node:crypto";

@Injectable()
export class ProjectRepository {
  private readonly projects = new Map<string, ProjectRecord>();
  private readonly runs = new Map<string, GraphRun[]>();
  private readonly assistantMessages = new Map<string, AssistantMessageRecord[]>();
  private readonly exports = new Map<string, ExportRecord[]>();
  private readonly snapshots = new Map<string, StoryGraphState[]>();

  create(project: ProjectRecord): ProjectRecord {
    this.projects.set(project.id, project);
    this.snapshots.set(project.id, [project.state]);
    return project;
  }

  list(): ProjectRecord[] {
    return [...this.projects.values()];
  }

  get(projectId: string): ProjectRecord {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundException(`Project ${projectId} was not found`);
    }
    return project;
  }

  update(projectId: string, update: Partial<ProjectRecord>): ProjectRecord {
    const existing = this.get(projectId);
    const next = {
      ...existing,
      ...update,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(projectId, next);
    if (update.state) {
      this.addSnapshot(projectId, update.state);
    }
    return next;
  }

  addSnapshot(projectId: string, state: StoryGraphState): void {
    const existing = this.snapshots.get(projectId) ?? [];
    this.snapshots.set(projectId, [...existing, state]);
  }

  listSnapshots(projectId: string): StoryGraphState[] {
    return this.snapshots.get(projectId) ?? [this.get(projectId).state];
  }

  createRun(projectId: string, target: GenerationTarget): GraphRun {
    this.get(projectId);
    const now = new Date().toISOString();
    const run: GraphRun = {
      id: randomUUID(),
      projectId,
      target,
      status: "queued",
      progress: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.runs.set(projectId, [...(this.runs.get(projectId) ?? []), run]);
    return run;
  }

  updateRun(projectId: string, runId: string, update: Partial<GraphRun>): GraphRun {
    const runs = this.runs.get(projectId) ?? [];
    const index = runs.findIndex((run) => run.id === runId);
    if (index === -1) {
      throw new NotFoundException(`Run ${runId} was not found`);
    }

    const next = {
      ...runs[index],
      ...update,
      updatedAt: new Date().toISOString(),
    };
    const nextRuns = [...runs];
    nextRuns[index] = next;
    this.runs.set(projectId, nextRuns);
    return next;
  }

  getRun(projectId: string, runId: string): GraphRun {
    const run = (this.runs.get(projectId) ?? []).find((candidate) => candidate.id === runId);
    if (!run) {
      throw new NotFoundException(`Run ${runId} was not found`);
    }
    return run;
  }

  latestRun(projectId: string): GraphRun | undefined {
    return (this.runs.get(projectId) ?? []).at(-1);
  }

  listRuns(projectId: string): GraphRun[] {
    this.get(projectId);
    return this.runs.get(projectId) ?? [];
  }

  addAssistantMessage(message: Omit<AssistantMessageRecord, "id" | "createdAt">): AssistantMessageRecord {
    this.get(message.projectId);
    const next = {
      ...message,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.assistantMessages.set(message.projectId, [
      ...(this.assistantMessages.get(message.projectId) ?? []),
      next,
    ]);
    return next;
  }

  listAssistantMessages(projectId: string): AssistantMessageRecord[] {
    this.get(projectId);
    return this.assistantMessages.get(projectId) ?? [];
  }

  replaceExports(projectId: string, records: Array<Omit<ExportRecord, "id" | "createdAt" | "updatedAt">>): ExportRecord[] {
    this.get(projectId);
    const now = new Date().toISOString();
    const next = records.map((record) => ({
      ...record,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    }));
    this.exports.set(projectId, next);
    return next;
  }

  listExports(projectId: string): ExportRecord[] {
    this.get(projectId);
    return this.exports.get(projectId) ?? [];
  }

  getWorkspace(projectId: string): WorkspacePayload {
    const project = this.get(projectId);
    return {
      project,
      state: project.state,
      assets: project.state.visuals.generatedImages,
      exports: this.listExports(projectId),
      latestRun: this.latestRun(projectId),
      assistantMessages: this.listAssistantMessages(projectId),
    };
  }
}
