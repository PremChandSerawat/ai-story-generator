import { Module } from "@nestjs/common";
import { ProjectRepository } from "./project.repository.js";
import { ProjectsController } from "./projects.controller.js";
import { ProjectsService } from "./projects.service.js";

@Module({
  controllers: [ProjectsController],
  providers: [ProjectRepository, ProjectsService],
  exports: [ProjectsService, ProjectRepository],
})
export class ProjectsModule {}
