import { getJson } from "./client";

export function getMarkdownExport(projectId: string) {
  return getJson<{ content: string }>(`/api/projects/${projectId}/export/markdown`);
}

export function getScreenplayExport(projectId: string) {
  return getJson<{ content: string }>(`/api/projects/${projectId}/export/screenplay`);
}

export function getJsonExport(projectId: string) {
  return getJson<Record<string, unknown>>(`/api/projects/${projectId}/export/json`);
}

export function getAssetManifest(projectId: string) {
  return getJson<Record<string, unknown>>(`/api/projects/${projectId}/export/asset-manifest`);
}
