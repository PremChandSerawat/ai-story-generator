import { Module } from "@nestjs/common";
import { LangGraphModule } from "../langgraph/langgraph.module.js";
import { ProjectsModule } from "../projects/projects.module.js";
import { ExportsController } from "./exports.controller.js";

@Module({
  imports: [LangGraphModule, ProjectsModule],
  controllers: [ExportsController],
})
export class ExportsModule {}
