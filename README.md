# AI Story Assistant

Production foundation for a Figma-first AI Story Assistant that uses a NestJS backend, LangGraph JS/TS orchestration, grouped graph state, and image-generation workflows.

## Current Implementation

- Shared TypeScript/Zod contracts for `StoryGraphState`, project APIs, image requests, assets, and exports.
- NestJS API scaffold with project, assistant, graph, generation, asset, export, and moderation modules.
- LangGraph-compatible grouped state annotation and deterministic node pipeline for story/script/image planning.
- In-memory repositories for local development until Postgres/Redis/S3 adapters are connected.
- Figma-first frontend gate documented in `docs/figma-design-brief.md`.

## Scripts

```bash
npm.cmd install
npm.cmd test
npm.cmd run typecheck
```

PowerShell may block `npm.ps1`; use `npm.cmd` on Windows.
