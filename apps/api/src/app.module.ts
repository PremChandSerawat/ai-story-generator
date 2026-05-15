import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { join } from "node:path";
import { AssetsModule } from "./assets/assets.module.js";
import { AssistantModule } from "./assistant/assistant.module.js";
import { EvaluationModule } from "./evaluation/evaluation.module.js";
import { ExportsModule } from "./exports/exports.module.js";
import { GenerationModule } from "./generation/generation.module.js";
import { LangGraphModule } from "./langgraph/langgraph.module.js";
import { ProjectsModule } from "./projects/projects.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [join(process.cwd(), ".env"), join(process.cwd(), "..", "..", ".env")],
      isGlobal: true,
    }),
    ProjectsModule,
    LangGraphModule,
    AssistantModule,
    GenerationModule,
    AssetsModule,
    ExportsModule,
    EvaluationModule,
  ],
})
export class AppModule {}
