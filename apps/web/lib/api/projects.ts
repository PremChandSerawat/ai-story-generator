import type { CreateProjectInput, ProjectRecord } from "@story-assistant/shared";
import { getJson, postJson } from "./client";

export function listProjects() {
  return getJson<ProjectRecord[]>("/api/projects");
}

export function createProject(input: CreateProjectInput) {
  return postJson<ProjectRecord>("/api/projects", input);
}
