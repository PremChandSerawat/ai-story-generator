import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ProjectsModule } from "../projects/projects.module.js";
import { EvaluationController } from "./evaluation.controller.js";
import { OpenAiQualityJudge } from "./openai-quality-judge.js";
import { QUALITY_JUDGE_CLIENT, QualityEvaluationService } from "./quality-evaluation.service.js";

@Module({
  imports: [ProjectsModule],
  controllers: [EvaluationController],
  providers: [
    QualityEvaluationService,
    {
      provide: QUALITY_JUDGE_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new OpenAiQualityJudge({
          apiKey: config.get<string>("OPENAI_API_KEY"),
          model: config.get<string>("OPENAI_EVAL_MODEL") ?? "gpt-4o-mini",
        }),
    },
  ],
})
export class EvaluationModule {}
