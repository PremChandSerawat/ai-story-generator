"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GenerationTarget } from "@story-assistant/shared";
import Link from "next/link";
import { approveAsset, regenerateAsset, rejectAsset } from "@/lib/api/assets";
import { sendAssistantMessage } from "@/lib/api/assistant";
import { ApiError } from "@/lib/api/client";
import { getMarkdownExport } from "@/lib/api/exports";
import { startGraph } from "@/lib/api/graph";
import { runQualityEvaluation } from "@/lib/api/quality-evaluation";
import { getWorkspace } from "@/lib/api/workspace";
import { WorkspaceShell } from "./workspace-shell";

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const workspaceQuery = useQuery({
    queryKey: ["workspace", projectId],
    queryFn: () => getWorkspace(projectId),
    refetchInterval: (query) => {
      const run = query.state.data?.latestRun;
      return run?.status === "queued" || run?.status === "running" ? 2_000 : false;
    },
  });

  const invalidateWorkspace = async () => {
    await queryClient.invalidateQueries({ queryKey: ["workspace", projectId] });
  };

  const startGenerationMutation = useMutation({
    mutationFn: (target: GenerationTarget) => startGraph(projectId, target),
    onSuccess: invalidateWorkspace,
  });
  const approveMutation = useMutation({
    mutationFn: (assetId: string) => approveAsset(projectId, assetId),
    onSuccess: invalidateWorkspace,
  });
  const rejectMutation = useMutation({
    mutationFn: (assetId: string) => rejectAsset(projectId, assetId),
    onSuccess: invalidateWorkspace,
  });
  const regenerateMutation = useMutation({
    mutationFn: (assetId: string) => regenerateAsset(projectId, assetId),
    onSuccess: invalidateWorkspace,
  });
  const assistantMutation = useMutation({
    mutationFn: (message: string) => sendAssistantMessage(projectId, message),
    onSuccess: invalidateWorkspace,
  });
  const qualityMutation = useMutation({
    mutationFn: () => runQualityEvaluation(projectId),
    onSuccess: invalidateWorkspace,
  });
  const exportMutation = useMutation({
    mutationFn: () => getMarkdownExport(projectId),
  });

  if (workspaceQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#0f0e0c] p-6 text-[#f8f3e7]">
        <div className="rounded-md border border-white/10 bg-white/5 p-6 text-sm text-white/62">
          Loading workspace...
        </div>
      </main>
    );
  }

  if (workspaceQuery.isError || !workspaceQuery.data) {
    const error = workspaceQuery.error;
    if (error instanceof ApiError && error.status === 404) {
      return <ProjectNotFound projectId={projectId} />;
    }

    return (
      <main className="min-h-screen bg-[#0f0e0c] p-6 text-[#f8f3e7]">
        <div className="rounded-md border border-[#ff704d]/25 bg-[#ff704d]/10 p-6 text-sm text-[#ffd9ce]">
          Workspace API is unavailable for project {projectId}.
        </div>
      </main>
    );
  }

  return (
    <WorkspaceShell
      exportPreview={exportMutation.data?.content}
      isBusy={
        startGenerationMutation.isPending ||
        approveMutation.isPending ||
        rejectMutation.isPending ||
        regenerateMutation.isPending ||
        assistantMutation.isPending ||
        qualityMutation.isPending ||
        exportMutation.isPending
      }
      onApproveAsset={(assetId) => approveMutation.mutate(assetId)}
      onCreateCharacterSheet={() => startGenerationMutation.mutate("character_images")}
      onEvaluateQuality={() => qualityMutation.mutateAsync()}
      onExport={() => exportMutation.mutate()}
      onRejectAsset={(assetId) => rejectMutation.mutate(assetId)}
      onRegenerateAsset={(assetId) => regenerateMutation.mutate(assetId)}
      onRegenerate={(target) => startGenerationMutation.mutate(target)}
      onSendAssistantMessage={(message) => assistantMutation.mutateAsync(message)}
      qualityResult={qualityMutation.data ?? null}
      workspace={workspaceQuery.data}
    />
  );
}

function ProjectNotFound({ projectId }: { projectId: string }) {
  return (
    <main className="min-h-screen bg-[#0f0e0c] px-4 py-6 text-[#f8f3e7] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl rounded-md border border-[#f5bc4b]/24 bg-[#f5bc4b]/10 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f5bc4b]">
          Workspace link
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-normal text-white">
          Project not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/66">
          This project is not available in the current local API state. It may have
          been deleted, or the local API may have restarted since the workspace link
          was created.
        </p>
        <p className="mt-4 rounded-md border border-white/10 bg-black/18 px-3 py-2 text-xs font-semibold text-white/58">
          {projectId}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#52d6be] px-4 text-sm font-black text-[#071311]"
            href="/projects"
          >
            Back to projects
          </Link>
        </div>
      </section>
    </main>
  );
}
