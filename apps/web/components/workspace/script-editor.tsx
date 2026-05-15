"use client";

import { useState } from "react";
import { Clock, Film, Mic2, Music, ScanEye } from "lucide-react";
import type { WorkspacePayload } from "@story-assistant/shared";
import { StatusChip } from "@/components/ui/status-chip";
import type { WorkspaceActionHandler } from "./interaction-types";

type ScriptBlock = {
  id: string;
  kind: string;
  text: string;
  character?: string;
};

function blockClass(kind: string) {
  if (kind === "scene") {
    return "border-[#d6ad55] bg-[#fff1c7] text-[#5a3d05]";
  }
  if (kind === "dialogue") {
    return "border-[#91cfc1] bg-[#e9fbf6] text-[#173f37]";
  }
  if (kind === "voiceover") {
    return "border-[#c8b7ef] bg-[#f3edff] text-[#38275f]";
  }
  if (kind === "camera") {
    return "border-[#e8a291] bg-[#ffe6df] text-[#6a1f10]";
  }
  if (kind === "sound") {
    return "border-[#cfc2a8] bg-[#fff8ea] text-[#433723]";
  }
  return "border-[#dcccad] bg-[#fff8ea] text-[#2a2117]";
}

export function ScriptEditor({
  onAction,
  workspace,
}: {
  onAction: WorkspaceActionHandler;
  workspace: WorkspacePayload;
}) {
  const [selectedTool, setSelectedTool] = useState<"voiceover" | "music" | null>(null);
  const scriptBlocks = createScriptBlocks(workspace);
  const shotCount = Array.isArray((workspace.state.narrative.videoScript as any)?.shots)
    ? (workspace.state.narrative.videoScript as any).shots.length
    : 0;

  function selectTool(tool: "voiceover" | "music") {
    setSelectedTool(tool);
    onAction(
      tool === "voiceover"
        ? "Voiceover pass selected for Scene 01."
        : "Music cue panel selected for Scene 01.",
    );
  }

  return (
    <section
      aria-label="Script editor"
      className="thin-scrollbar min-h-[560px] flex-1 overflow-auto bg-[#0f0e0c]"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip>{workspace.state.brief.platform}</StatusChip>
              <StatusChip>{`${workspace.state.brief.durationTargetSec}s`}</StatusChip>
              <StatusChip>{workspace.state.brief.language}</StatusChip>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-normal text-[#fff8ea] sm:text-3xl">
              Script pass 02
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/58">
              Cinematic screenplay blocks generated from the selected concept and latest
              LangGraph state.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-md border border-white/10 bg-white/5 p-2 text-center">
            <div className="px-2">
              <Clock aria-hidden="true" className="mx-auto h-4 w-4 text-[#f5bc4b]" />
              <p className="mt-1 text-[11px] font-semibold text-white/50">Runtime</p>
              <p className="text-xs font-bold text-white">{workspace.state.brief.durationTargetSec}s</p>
            </div>
            <div className="px-2">
              <Film aria-hidden="true" className="mx-auto h-4 w-4 text-[#52d6be]" />
              <p className="mt-1 text-[11px] font-semibold text-white/50">Shots</p>
              <p className="text-xs font-bold text-white">{shotCount}</p>
            </div>
            <div className="px-2">
              <ScanEye aria-hidden="true" className="mx-auto h-4 w-4 text-[#ff704d]" />
              <p className="mt-1 text-[11px] font-semibold text-white/50">QA</p>
              <p className="text-xs font-bold text-white">
                {workspace.state.review.revisionRequests.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-[#3a3226] bg-[#f7eddb] p-3 text-[#19130d] shadow-2xl shadow-black/30 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#dcccad] pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d6c52]">
                Screenplay editor
              </p>
              <p className="text-sm font-semibold text-[#2a2117]">Scene 01 locked for QA</p>
            </div>
            <div className="flex gap-2">
              <button
                aria-pressed={selectedTool === "voiceover"}
                className="inline-flex h-8 items-center gap-2 rounded-md border border-[#c7ae82] bg-[#fff8ea] px-2.5 text-xs font-bold text-[#3d2c17]"
                onClick={() => selectTool("voiceover")}
              >
                <Mic2 aria-hidden="true" className="h-3.5 w-3.5" />
                VO Pass
              </button>
              <button
                aria-pressed={selectedTool === "music"}
                className="inline-flex h-8 items-center gap-2 rounded-md border border-[#c7ae82] bg-[#fff8ea] px-2.5 text-xs font-bold text-[#3d2c17]"
                onClick={() => selectTool("music")}
              >
                <Music aria-hidden="true" className="h-3.5 w-3.5" />
                Music
              </button>
            </div>
          </div>

          {selectedTool ? (
            <div className="mb-4 rounded-md border border-[#dcccad] bg-[#fff8ea] px-3 py-2 text-xs font-bold text-[#6b593d]">
              {selectedTool === "voiceover"
                ? "Voiceover pass selected for Scene 01."
                : "Music cue panel selected for Scene 01."}
            </div>
          ) : null}

          <div className="grid gap-3">
            {scriptBlocks.map((block) => (
              <div className={`rounded-md border px-3 py-3 ${blockClass(block.kind)}`} key={block.id}>
                {block.character ? (
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-70">
                    {block.character}
                  </p>
                ) : null}
                <p
                  className={`text-sm leading-6 ${
                    block.kind === "scene" ? "font-black uppercase tracking-[0.08em]" : "font-medium"
                  }`}
                >
                  {block.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function createScriptBlocks(workspace: WorkspacePayload): ScriptBlock[] {
  const scenes = workspace.state.narrative.scenes;
  const dialogue = workspace.state.narrative.dialogueBlocks;

  if (scenes.length === 0) {
    return [
      {
        id: "empty",
        kind: "action",
        text: "Start a generation run to create screenplay blocks from the project brief.",
      },
    ];
  }

  return scenes.flatMap((scene, sceneIndex) => {
    const sceneId = String(scene.id ?? `scene_${sceneIndex + 1}`);
    const sceneDialogue = dialogue.filter((block) => block.sceneId === sceneId);
    return [
      {
        id: `${sceneId}-heading`,
        kind: "scene",
        text: `INT./EXT. ${String(scene.title ?? `Scene ${sceneIndex + 1}`).toUpperCase()}`,
      },
      {
        id: `${sceneId}-action`,
        kind: "action",
        text: String(scene.action ?? scene.purpose ?? "Scene action pending."),
      },
      ...sceneDialogue.map((block, dialogueIndex) => ({
        id: `${sceneId}-dialogue-${dialogueIndex}`,
        kind: "dialogue",
        character: String(block.speaker ?? "CHARACTER"),
        text: String(block.line ?? ""),
      })),
    ];
  });
}
