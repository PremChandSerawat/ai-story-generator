import type { CreateProjectInput, ProjectRecord } from "@story-assistant/shared";

export type { ProjectRecord };

export type CreateProjectCommand = CreateProjectInput & {
  userId?: string;
};
