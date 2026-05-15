import { Download, Play, Share2, Sparkles } from "lucide-react";
import type { GraphRun, ProjectRecord } from "@story-assistant/shared";
import { StatusChip } from "@/components/ui/status-chip";
import type { WorkspaceActionHandler } from "./interaction-types";

export function TopBar({
  isBusy,
  onAction,
  onEvaluate,
  onExport,
  project,
  run,
}: {
  isBusy: boolean;
  onAction: WorkspaceActionHandler;
  onEvaluate: () => void;
  onExport: () => void;
  project: ProjectRecord;
  run?: GraphRun;
}) {
  return (
    <header className="flex flex-col gap-3 border-b border-white/10 bg-[#12110f]/88 px-4 py-3 backdrop-blur md:flex-row md:items-center md:justify-between md:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#52d6be]/30 bg-[#52d6be]/12 text-[#52d6be]">
          <Sparkles aria-hidden="true" className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/45">
            StoryForge AI
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="truncate text-xl font-semibold leading-tight text-[#fff8ea]">
              {project.title}
            </h1>
            <StatusChip>{project.state.meta.status}</StatusChip>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md border border-white/10 bg-white/6 px-2.5 py-2 text-xs font-medium text-white/62">
          {run ? `Run ${run.id.slice(0, 8)} · ${run.status}` : "No run yet"}
        </span>
        <button
          disabled={isBusy}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-white/12 bg-white/7 px-3 text-xs font-semibold text-white/78 transition hover:border-[#52d6be]/42 hover:text-white"
          onClick={onEvaluate}
        >
          <Play aria-hidden="true" className="h-3.5 w-3.5" />
          Run QA
        </button>
        <button
          disabled={isBusy}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-white/12 bg-white/7 px-3 text-xs font-semibold text-white/78 transition hover:border-[#f5bc4b]/42 hover:text-white"
          onClick={onExport}
        >
          <Download aria-hidden="true" className="h-3.5 w-3.5" />
          Export
        </button>
        <button
          className="inline-flex h-9 items-center gap-2 rounded-md bg-[#ff704d] px-3 text-xs font-bold text-[#190c08] transition hover:bg-[#ff8d70]"
          onClick={() => {
            void navigator.clipboard?.writeText(window.location.href);
            onAction(`Share link copied for ${project.title}.`);
          }}
        >
          <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
          Share
        </button>
      </div>
    </header>
  );
}
