import { Module } from "@nestjs/common";
import { LangGraphModule } from "../langgraph/langgraph.module.js";
import { GenerationController } from "./generation.controller.js";

@Module({
  imports: [LangGraphModule],
  controllers: [GenerationController],
})
export class GenerationModule {}
