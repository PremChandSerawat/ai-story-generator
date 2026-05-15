import { Body, Controller, Get, Inject, Param, Post } from "@nestjs/common";
import type { CreateProjectCommand } from "./project.types.js";
import { ProjectsService } from "./projects.service.js";

@Controller("api/projects")
export class ProjectsController {
  constructor(@Inject(ProjectsService) private readonly projects: ProjectsService) {}

  @Post()
  create(@Body() body: CreateProjectCommand) {
    return this.projects.create(body);
  }

  @Get()
  list() {
    return this.projects.list();
  }

  @Get(":projectId")
  get(@Param("projectId") projectId: string) {
    return this.projects.get(projectId);
  }

  @Get(":projectId/workspace")
  workspace(@Param("projectId") projectId: string) {
    return this.projects.getWorkspace(projectId);
  }
}
