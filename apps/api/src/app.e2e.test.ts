import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "./app.module.js";

describe("API HTTP bootstrap", () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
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

  it("creates a project through the real HTTP controller path", async () => {
    const response = await fetch(`${baseUrl}/api/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "HTTP Bootstrap Test",
        brief: {
          rawInput: "A compact animated sci-fi story.",
          platform: "animated_short",
          genre: "Soft sci-fi mystery",
          language: "English",
          tone: "Mysterious, intimate, hopeful",
          audience: "Sci-fi fans",
          durationTargetSec: 180,
        },
      }),
    });

    expect(response.status).toBe(201);
    const project = await response.json();
    expect(project.id).toBeTruthy();
    expect(project.state.meta.status).toBe("draft");
  });
});
