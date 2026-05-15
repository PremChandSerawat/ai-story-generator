import { Controller, Inject, Param, Post } from "@nestjs/common";
import { StoryGraphService } from "../langgraph/story-graph.service.js";

@Controller("api/projects/:projectId/generate")
export class GenerationController {
  constructor(@Inject(StoryGraphService) private readonly storyGraph: StoryGraphService) {}

  @Post("concepts")
  generateConcepts(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "concepts");
  }

  @Post("story")
  generateStory(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "story");
  }

  @Post("script")
  generateScript(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "script");
  }

  @Post("visual-style")
  generateVisualStyle(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "visual_style");
  }

  @Post("character-images")
  generateCharacterImages(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "character_images");
  }

  @Post("storyboards")
  generateStoryboards(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "storyboards");
  }

  @Post("thumbnails")
  generateThumbnails(@Param("projectId") projectId: string) {
    return this.storyGraph.start(projectId, "thumbnails");
  }
}
