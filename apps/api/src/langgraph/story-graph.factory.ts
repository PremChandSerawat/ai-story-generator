import { END, START, StateGraph } from "@langchain/langgraph";
import {
  briefNormalizerNode,
  characterWritingNode,
  conceptGenerationNode,
  formatterNode,
  imagePlanningNode,
  plotSceneDialogueNode,
  reviewNode,
  videoScriptNode,
  visualStyleNode,
} from "./nodes/story.nodes.js";
import { StoryStateAnnotation } from "./state/story-state.annotation.js";

export function createStoryGenerationGraph() {
  return new StateGraph(StoryStateAnnotation)
    .addNode("brief_normalizer", briefNormalizerNode)
    .addNode("concept_generation", conceptGenerationNode)
    .addNode("character_writing", characterWritingNode)
    .addNode("visual_style", visualStyleNode)
    .addNode("image_planning", imagePlanningNode)
    .addNode("plot_scene_dialogue", plotSceneDialogueNode)
    .addNode("video_script", videoScriptNode)
    .addNode("continuity_and_visual_qa", reviewNode)
    .addNode("formatter", formatterNode)
    .addEdge(START, "brief_normalizer")
    .addEdge("brief_normalizer", "concept_generation")
    .addEdge("concept_generation", "character_writing")
    .addEdge("character_writing", "visual_style")
    .addEdge("visual_style", "image_planning")
    .addEdge("image_planning", "plot_scene_dialogue")
    .addEdge("plot_scene_dialogue", "video_script")
    .addEdge("video_script", "continuity_and_visual_qa")
    .addEdge("continuity_and_visual_qa", "formatter")
    .addEdge("formatter", END)
    .compile();
}
