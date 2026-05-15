import { Module } from "@nestjs/common";
import { LangGraphModule } from "../langgraph/langgraph.module.js";
import { AssetsController } from "./assets.controller.js";

@Module({
  imports: [LangGraphModule],
  controllers: [AssetsController],
})
export class AssetsModule {}
