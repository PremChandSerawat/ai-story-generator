import { Module } from "@nestjs/common";
import { LangGraphModule } from "../langgraph/langgraph.module.js";
import { ProjectsModule } from "../projects/projects.module.js";
import { AssistantController } from "./assistant.controller.js";

@Module({
  imports: [ProjectsModule, LangGraphModule],
  controllers: [AssistantController],
})
export class AssistantModule {}
