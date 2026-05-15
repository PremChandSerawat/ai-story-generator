import { Controller, Get, Inject, Param, Post } from "@nestjs/common";
import { StoryGraphService } from "../langgraph/story-graph.service.js";

@Controller("api/projects/:projectId/assets")
export class AssetsController {
  constructor(@Inject(StoryGraphService) private readonly storyGraph: StoryGraphService) {}

  @Get()
  list(@Param("projectId") projectId: string) {
    return this.storyGraph.getState(projectId).visuals.generatedImages;
  }

  @Get(":assetId")
  get(@Param("projectId") projectId: string, @Param("assetId") assetId: string) {
    return this.storyGraph
      .getState(projectId)
      .visuals.generatedImages.find((asset) => asset.id === assetId);
  }

  @Post(":assetId/approve")
  approve(@Param("projectId") projectId: string, @Param("assetId") assetId: string) {
    return this.updateAssetStatus(projectId, assetId, "approved");
  }

  @Post(":assetId/reject")
  reject(@Param("projectId") projectId: string, @Param("assetId") assetId: string) {
    return this.updateAssetStatus(projectId, assetId, "rejected");
  }

  @Post(":assetId/regenerate")
  regenerate(@Param("projectId") projectId: string, @Param("assetId") assetId: string) {
    this.updateAssetStatus(projectId, assetId, "stale");
    return this.storyGraph.start(projectId, "character_images");
  }

  private updateAssetStatus(projectId: string, assetId: string, status: "approved" | "rejected" | "stale") {
    const state = this.storyGraph.getState(projectId);
    const generatedImages = state.visuals.generatedImages.map((asset) =>
      asset.id === assetId ? { ...asset, status } : asset,
    );
    return this.storyGraph.resume(projectId, {
      visuals: {
        ...state.visuals,
        generatedImages,
        approvedReferenceAssets:
          status === "approved" &&
          !state.visuals.approvedReferenceAssets.some((asset) => asset.assetId === assetId)
            ? [...state.visuals.approvedReferenceAssets, { assetId, approvedAt: new Date().toISOString() }]
            : state.visuals.approvedReferenceAssets,
      },
    });
  }
}
