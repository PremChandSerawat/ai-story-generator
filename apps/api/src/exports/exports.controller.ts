import { Controller, Get, Inject, Param } from "@nestjs/common";
import { ProjectsService } from "../projects/projects.service.js";

@Controller("api/projects/:projectId/export")
export class ExportsController {
  constructor(@Inject(ProjectsService) private readonly projects: ProjectsService) {}

  @Get("markdown")
  markdown(@Param("projectId") projectId: string) {
    return { content: this.getExport(projectId, "markdown") };
  }

  @Get("screenplay")
  screenplay(@Param("projectId") projectId: string) {
    return { content: this.getExport(projectId, "screenplay") };
  }

  @Get("json")
  json(@Param("projectId") projectId: string) {
    return JSON.parse(this.getExport(projectId, "json") || "{}");
  }

  @Get("asset-manifest")
  assetManifest(@Param("projectId") projectId: string) {
    return JSON.parse(this.getExport(projectId, "asset_manifest") || "{}");
  }

  private getExport(projectId: string, type: "markdown" | "screenplay" | "json" | "asset_manifest") {
    return this.projects.listExports(projectId).find((record) => record.type === type)?.content ?? "";
  }
}
