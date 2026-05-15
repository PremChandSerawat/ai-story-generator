"use client";

import { useState } from "react";
import { Check, ImagePlus, RefreshCcw, X } from "lucide-react";
import type { ImageAsset } from "@story-assistant/shared";
import type { WorkspaceActionHandler } from "./interaction-types";

const paletteStyles: Record<string, string> = {
  coral:
    "from-[#ff704d] via-[#432019] to-[#11100e] before:bg-[#ffd0c2]/80 after:bg-[#ff704d]/50",
  teal:
    "from-[#52d6be] via-[#163832] to-[#11100e] before:bg-[#e1fff8]/80 after:bg-[#52d6be]/50",
  gold:
    "from-[#f5bc4b] via-[#463117] to-[#11100e] before:bg-[#fff1c6]/80 after:bg-[#f5bc4b]/50",
};

export function ImageApprovalStrip({
  assets,
  onAction,
  onApprove,
  onCreateCharacterSheet,
  onRegenerate,
  onReject,
}: {
  assets: ImageAsset[];
  onAction: WorkspaceActionHandler;
  onApprove: (assetId: string) => void;
  onCreateCharacterSheet: () => void;
  onRegenerate: (assetId: string) => void;
  onReject: (assetId: string) => void;
}) {
  const [generationNotice, setGenerationNotice] = useState("");

  function handleCreateCharacterSheet() {
    setGenerationNotice("Character sheet generation requested.");
    onCreateCharacterSheet();
    onAction("Character sheet generation requested.");
  }

  return (
    <section className="border-t border-white/10 bg-[#151310] px-4 py-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Image generation
          </p>
          <p className="mt-1 text-sm font-semibold text-white/84">
            Approved images become canonical visual references.
          </p>
        </div>
        <button
          className="inline-flex h-9 items-center gap-2 rounded-md bg-[#52d6be] px-3 text-xs font-bold text-[#071311]"
          onClick={handleCreateCharacterSheet}
        >
          <ImagePlus aria-hidden="true" className="h-4 w-4" />
          Create Character Sheet
        </button>
      </div>

      {generationNotice ? (
        <p className="mb-3 rounded-md border border-[#52d6be]/24 bg-[#52d6be]/10 px-3 py-2 text-xs font-semibold text-[#d8fff8]">
          {generationNotice}
        </p>
      ) : null}

      <div className="grid gap-3 md:grid-cols-3">
        {assets.length === 0 ? (
          <article className="rounded-md border border-white/10 bg-white/5 p-4 text-sm text-white/58 md:col-span-3">
            No image assets yet. Create a character sheet or run the graph pipeline.
          </article>
        ) : null}
        {assets.map((asset, index) => (
          <article
            aria-label={`${assetTitle(asset)} asset`}
            className="grid grid-cols-[96px_1fr] gap-3 rounded-md border border-white/10 bg-white/5 p-2"
            key={asset.id}
          >
            <div
              aria-label={`${assetTitle(asset)} preview`}
              className={`relative h-28 overflow-hidden rounded-md bg-gradient-to-br ${paletteStyles[assetPalette(index)]} before:absolute before:left-5 before:top-4 before:h-9 before:w-9 before:rounded-full before:content-[''] after:absolute after:bottom-4 after:right-3 after:h-12 after:w-8 after:rounded-md after:content-['']`}
            >
              <div className="absolute inset-x-4 bottom-3 h-7 rounded-md border border-white/20 bg-black/20" />
            </div>
            <div className="min-w-0 py-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-white">{assetTitle(asset)}</h3>
                  <p className="text-[11px] font-medium text-white/44">{asset.type}</p>
                </div>
                <span className="rounded-md border border-white/10 bg-white/7 px-2 py-1 text-[10px] font-bold text-white/62">
                  {asset.status}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/58">{asset.prompt}</p>
              <div className="mt-3 flex gap-1.5">
                <button
                  aria-label={`Approve ${assetTitle(asset)}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-300/16 text-emerald-100"
                  onClick={() => {
                    onApprove(asset.id);
                    onAction(`${assetTitle(asset)} approved as a canonical reference.`);
                  }}
                >
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  aria-label={`Reject ${assetTitle(asset)}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ff704d]/16 text-[#ffd9ce]"
                  onClick={() => {
                    onReject(asset.id);
                    onAction(`${assetTitle(asset)} rejected.`);
                  }}
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  aria-label={`Regenerate ${assetTitle(asset)}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/8 text-white/70"
                  onClick={() => {
                    onRegenerate(asset.id);
                    onAction(`${assetTitle(asset)} regeneration queued.`);
                  }}
                >
                  <RefreshCcw aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function assetTitle(asset: ImageAsset) {
  const linkedName = asset.type
    .split("_")
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
  return asset.prompt.match(/^[^,;]+/)?.[0] ?? linkedName;
}

function assetPalette(index: number) {
  return ["coral", "teal", "gold"][index % 3];
}
