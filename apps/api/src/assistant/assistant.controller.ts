import { Body, Controller, Inject, Param, Post } from "@nestjs/common";
import { AssistantMessageSchema, type AssistantAction } from "@story-assistant/shared";
import { StoryGraphService } from "../langgraph/story-graph.service.js";
import { ProjectsService } from "../projects/projects.service.js";

@Controller("api/projects/:projectId/assistant")
export class AssistantController {
  constructor(
    @Inject(ProjectsService)
    private readonly projects: ProjectsService,
    @Inject(StoryGraphService)
    private readonly storyGraph: StoryGraphService,
  ) {}

  @Post("message")
  async message(@Param("projectId") projectId: string, @Body() body: unknown) {
    const { message } = AssistantMessageSchema.parse(body);
    const project = this.projects.get(projectId);
    this.projects.addAssistantMessage({
      projectId,
      role: "user",
      text: message,
    });

    const assistantAction = this.createAssistantAction(message);
    this.projects.addAssistantMessage({
      projectId,
      role: "assistant",
      text: assistantAction.reply,
    });

    this.storyGraph.resume(projectId, {
      brief: {
        ...project.state.brief,
        rawInput: `${project.state.brief.rawInput}\n\nUser note: ${message}`,
      },
      meta: { ...project.state.meta, status: "draft" },
    });

    return {
      assistantAction,
      assistantMessages: this.projects.listAssistantMessages(projectId),
      workspace: this.projects.getWorkspace(projectId),
    };
  }

  private createAssistantAction(message: string): AssistantAction {
    const lowerMessage = message.toLowerCase();
    const queuedGenerationTarget = lowerMessage.includes("image")
      ? "character_images"
      : lowerMessage.includes("visual")
        ? "visual_style"
        : "script";

    return {
      reply: lowerMessage.includes("ending")
        ? "I queued a warmer ending pass and saved that note to the project memory."
        : "I saved that note to the project memory and can use it in the next generation pass.",
      intent: "queue_generation",
      queuedGenerationTarget,
    };
  }
}
