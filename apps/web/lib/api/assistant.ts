import type {
  AssistantAction,
  AssistantMessageRecord,
  WorkspacePayload,
} from "@story-assistant/shared";
import { postJson } from "./client";

export type AssistantMessageResponse = {
  assistantAction: AssistantAction;
  assistantMessages: AssistantMessageRecord[];
  workspace: WorkspacePayload;
};

export function sendAssistantMessage(projectId: string, message: string) {
  return postJson<AssistantMessageResponse>(`/api/projects/${projectId}/assistant/message`, {
    message,
  });
}
