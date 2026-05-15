import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "./app.module.js";

describe("live pipeline HTTP flow", () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    process.env.STORY_ASSISTANT_AI_MODE = "mock";
    process.env.STORY_ASSISTANT_QUEUE_MODE = "inline";
    process.env.STORY_ASSISTANT_STORAGE_MODE = "memory";

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);

    const address = app.getHttpServer().address();
    if (typeof address !== "object" || address === null) {
      throw new Error("Expected HTTP server to listen on a TCP port.");
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app?.close();
  });

  it("creates a project, queues graph generation, exposes workspace state, and records assistant messages", async () => {
    const project = await postJson<{ id: string }>(`${baseUrl}/api/projects`, {
      title: "Live Pipeline Test",
      brief: {
        rawInput: "A three minute animated mystery about a signal in deep space.",
        platform: "animated_short",
        genre: "soft sci-fi",
        language: "English",
        tone: "hopeful mystery",
        audience: "short-form sci-fi fans",
        durationTargetSec: 180,
      },
    });

    const run = await postJson<{ runId: string; status: string }>(
      `${baseUrl}/api/projects/${project.id}/graph/start`,
      {},
    );
    expect(run.status).toBe("queued");
    expect(run.runId).toBeTruthy();

    const completedRun = await waitForRun(project.id, run.runId);
    expect(completedRun.status).toBe("completed");
    expect(completedRun.progress).toBe(100);

    const workspace = await getJson<any>(`${baseUrl}/api/projects/${project.id}/workspace`);
    expect(workspace.project.title).toBe("Live Pipeline Test");
    expect(workspace.state.narrative.scenes.length).toBeGreaterThan(0);
    expect(workspace.assets.length).toBeGreaterThan(0);
    expect(workspace.exports.map((item: any) => item.type)).toContain("markdown");

    const messageResponse = await postJson<any>(
      `${baseUrl}/api/projects/${project.id}/assistant/message`,
      { message: "Make the ending feel warmer." },
    );
    expect(messageResponse.assistantMessages.at(-1).role).toBe("assistant");
    expect(messageResponse.assistantAction.reply).toContain("ending");
  });

  it("approves, rejects, and regenerates generated image assets through server state", async () => {
    const project = await postJson<{ id: string }>(`${baseUrl}/api/projects`, {
      title: "Asset Pipeline Test",
      brief: {
        rawInput: "A short character-led fantasy scene.",
        platform: "animated_short",
        genre: "fantasy",
        language: "English",
        tone: "warm and cinematic",
        durationTargetSec: 90,
      },
    });
    const run = await postJson<{ runId: string }>(
      `${baseUrl}/api/projects/${project.id}/graph/start`,
      {},
    );
    await waitForRun(project.id, run.runId);

    const workspace = await getJson<any>(`${baseUrl}/api/projects/${project.id}/workspace`);
    const assetId = workspace.assets[0].id;

    const approved = await postJson<any>(
      `${baseUrl}/api/projects/${project.id}/assets/${assetId}/approve`,
      {},
    );
    expect(approved.visuals.generatedImages[0].status).toBe("approved");

    const rejected = await postJson<any>(
      `${baseUrl}/api/projects/${project.id}/assets/${assetId}/reject`,
      {},
    );
    expect(rejected.visuals.generatedImages[0].status).toBe("rejected");

    const regenerated = await postJson<any>(
      `${baseUrl}/api/projects/${project.id}/assets/${assetId}/regenerate`,
      {},
    );
    expect(regenerated.runId).toBeTruthy();
    expect(regenerated.status).toBe("queued");
  });

  async function waitForRun(projectId: string, runId: string) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const run = await getJson<any>(`${baseUrl}/api/projects/${projectId}/graph/runs/${runId}`);
      if (run.status === "completed" || run.status === "failed") {
        return run;
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`Run ${runId} did not complete.`);
  }
});

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  expect(response.status).toBeLessThan(400);
  return response.json() as Promise<T>;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  expect(response.status).toBeLessThan(400);
  return response.json() as Promise<T>;
}
