"use client";

import { useState } from "react";
import { GripVertical, Lock, MoreHorizontal } from "lucide-react";
import { StatusChip } from "@/components/ui/status-chip";
import type { WorkspaceActionHandler } from "./interaction-types";

export function SceneRail({
  onAction,
  scenes,
}: {
  onAction: WorkspaceActionHandler;
  scenes: Record<string, unknown>[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleSceneOptions() {
    const nextOpen = !menuOpen;
    setMenuOpen(nextOpen);
    onAction(nextOpen ? "Scene options menu open." : "Scene options menu closed.");
  }

  return (
    <aside className="thin-scrollbar flex max-h-[34rem] flex-col overflow-auto border-b border-white/10 bg-[#171512] md:w-[292px] md:border-b-0 md:border-r">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Scenes
          </p>
          <p className="mt-1 text-sm font-semibold text-white/82">3 act micro-arc</p>
        </div>
        <button
          aria-label="Scene options"
          aria-expanded={menuOpen}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/6 text-white/55"
          onClick={handleSceneOptions}
        >
          <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {menuOpen ? (
        <div className="grid gap-2 border-b border-white/10 bg-black/14 px-3 py-3 text-xs font-semibold text-white/66">
          <p>Scene options menu open.</p>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-md border border-white/10 bg-white/7 px-2.5 py-1.5"
              onClick={() => onAction("Scene duplicated into a draft slot.")}
            >
              Duplicate scene
            </button>
            <button
              className="rounded-md border border-white/10 bg-white/7 px-2.5 py-1.5"
              onClick={() => onAction("Scene timing review queued.")}
            >
              Review timing
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-2 p-3">
        {scenes.map((scene, index) => {
          const title = String(scene.title ?? `Scene ${index + 1}`);
          const duration = Number(scene.durationSec ?? 0);
          const status = index === 0 ? "locked" : index === 1 ? "draft" : "queued";
          return (
          <article
            className={`rounded-md border p-3 ${
              index === 0
                ? "border-[#52d6be]/34 bg-[#52d6be]/10"
                : "border-white/10 bg-white/5"
            }`}
            key={String(scene.id ?? index)}
          >
            <div className="flex items-start gap-2">
              <GripVertical aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-white/32" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#f5bc4b]">
                    {String(scene.order ?? index + 1).padStart(2, "0")}
                  </span>
                  {status === "locked" ? (
                    <Lock aria-label="Locked scene" className="h-3.5 w-3.5 text-[#52d6be]" />
                  ) : (
                    <StatusChip status={status === "draft" ? "active" : "queued"}>
                      {status}
                    </StatusChip>
                  )}
                </div>
                <h2 className="mt-2 truncate text-sm font-semibold text-white">
                  {title}
                </h2>
                <p className="mt-1 text-[11px] font-medium text-white/42">
                  {duration ? `${duration}s` : "Duration pending"}
                </p>
                <p className="mt-3 text-xs leading-5 text-white/62">
                  {String(scene.action ?? scene.summary ?? "Scene details are waiting for generation.")}
                </p>
              </div>
            </div>
          </article>
        );
        })}
      </div>
    </aside>
  );
}
