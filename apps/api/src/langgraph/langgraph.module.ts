import { Module } from "@nestjs/common";
import { ProjectsModule } from "../projects/projects.module.js";
import { LangGraphController } from "./langgraph.controller.js";
import { StoryGraphService } from "./story-graph.service.js";

@Module({
  imports: [ProjectsModule],
  controllers: [LangGraphController],
  providers: [StoryGraphService],
  exports: [StoryGraphService],
})
export class LangGraphModule {}
