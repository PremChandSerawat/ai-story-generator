import { Body, Controller, Get, Inject, Param, Post } from "@nestjs/common";
import type { StoryGraphState } from "@story-assistant/shared";
import { StoryGraphService } from "./story-graph.service.js";

@Controller("api/projects/:projectId/graph")
export class LangGraphController {
  constructor(@Inject(StoryGraphService) private readonly storyGraph: StoryGraphService) {}

  @Post("start")
  start(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId);
  }

  @Get("runs/:runId")
  getRun(@Param("projectId") projectId: string, @Param("runId") runId: string) {
    return this.storyGraph.getRun(projectId, runId);
  }

  @Post("resume")
  resume(@Param("projectId") projectId: string, @Body() body: Partial<StoryGraphState>) {
    return this.storyGraph.resume(projectId, body);
  }

  @Get("state")
  getState(@Param("projectId") projectId: string) {
    return this.storyGraph.getState(projectId);
  }

  @Get("history")
  getHistory(@Param("projectId") projectId: string) {
    return this.storyGraph.getHistory(projectId);
  }

  @Post("fork")
  fork(@Param("projectId") projectId: string) {
    return this.storyGraph.fork(projectId);
  }
}
