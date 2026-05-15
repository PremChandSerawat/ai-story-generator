import { Controller, Inject, Param, Post } from "@nestjs/common";
import { QualityEvaluationService } from "./quality-evaluation.service.js";

@Controller("api/projects/:projectId/evaluate")
export class EvaluationController {
  constructor(
    @Inject(QualityEvaluationService)
    private readonly qualityEvaluation: QualityEvaluationService,
  ) {}

  @Post("quality")
  quality(@Param("projectId") projectId: string) {
    return this.qualityEvaluation.evaluateProject(projectId);
  }
}
