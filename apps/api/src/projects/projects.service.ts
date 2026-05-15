import { Inject, Injectable } from "@nestjs/common";
import {
  CreateProjectSchema,
  createInitialStoryGraphState,
  type AssistantMessageRecord,
  type ExportRecord,
  type GenerationTarget,
  type GraphRun,
  type StoryGraphState,
  type WorkspacePayload,
} from "@story-assistant/shared";
import { randomUUID } from "node:crypto";
import { ProjectRepository } from "./project.repository.js";
import type { CreateProjectCommand, ProjectRecord } from "./project.types.js";

@Injectable()
export class ProjectsService {
  constructor(@Inject(ProjectRepository) private readonly repository: ProjectRepository) {}

  create(command: CreateProjectCommand): ProjectRecord {
    const parsed = CreateProjectSchema.parse(command);
    const now = new Date().toISOString();
    const projectId = randomUUID();
    const userId = command.userId ?? "local-user";
    const threadId = randomUUID();

    return this.repository.create({
      id: projectId,
      userId,
      title: parsed.title,
      state: createInitialStoryGraphState({
        projectId,
        userId,
        threadId,
        brief: parsed.brief,
      }),
      createdAt: now,
      updatedAt: now,
    });
  }

  list(): ProjectRecord[] {
    return this.repository.list();
  }

  get(projectId: string): ProjectRecord {
    return this.repository.get(projectId);
  }

  saveState(projectId: string, state: ProjectRecord["state"]): ProjectRecord {
    return this.repository.update(projectId, { state });
  }

  getWorkspace(projectId: string): WorkspacePayload {
    return this.repository.getWorkspace(projectId);
  }

  createRun(projectId: string, target: GenerationTarget): GraphRun {
    return this.repository.createRun(projectId, target);
  }

  updateRun(projectId: string, runId: string, update: Partial<GraphRun>): GraphRun {
    return this.repository.updateRun(projectId, runId, update);
  }

  getRun(projectId: string, runId: string): GraphRun {
    return this.repository.getRun(projectId, runId);
  }

  getLatestRun(projectId: string): GraphRun | undefined {
    return this.repository.latestRun(projectId);
  }

  addAssistantMessage(
    message: Omit<AssistantMessageRecord, "id" | "createdAt">,
  ): AssistantMessageRecord {
    return this.repository.addAssistantMessage(message);
  }

  listAssistantMessages(projectId: string): AssistantMessageRecord[] {
    return this.repository.listAssistantMessages(projectId);
  }

  replaceExports(
    projectId: string,
    records: Array<Omit<ExportRecord, "id" | "createdAt" | "updatedAt">>,
  ): ExportRecord[] {
    return this.repository.replaceExports(projectId, records);
  }

  listExports(projectId: string): ExportRecord[] {
    return this.repository.listExports(projectId);
  }

  listSnapshots(projectId: string): StoryGraphState[] {
    return this.repository.listSnapshots(projectId);
  }
}
