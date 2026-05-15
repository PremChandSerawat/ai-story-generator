"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GenerationTarget, WorkspacePayload } from "@story-assistant/shared";
import type { QualityEvaluationResponse } from "@/lib/api/quality-evaluation";
import { AssistantInspector } from "@/components/workspace/assistant-inspector";
import { GenerationTimeline } from "@/components/workspace/generation-timeline";
import { ImageApprovalStrip } from "@/components/workspace/image-approval-strip";
import { NavigationRail } from "@/components/workspace/navigation-rail";
import { SceneRail } from "@/components/workspace/scene-rail";
import { ScriptEditor } from "@/components/workspace/script-editor";
import { TopBar } from "@/components/workspace/top-bar";

type WorkspaceSection =
  | "Brief"
  | "Story"
  | "Characters"
  | "Script"
  | "Images"
  | "Storyboard"
  | "Exports";

const workspaceSections: WorkspaceSection[] = [
  "Brief",
  "Story",
  "Characters",
  "Script",
  "Images",
  "Storyboard",
  "Exports",
];

export function WorkspaceShell({
  exportPreview,
  isBusy,
  onApproveAsset,
  onCreateCharacterSheet,
  onEvaluateQuality,
  onExport,
  onRejectAsset,
  onRegenerate,
  onRegenerateAsset,
  onSendAssistantMessage,
  qualityResult,
  workspace,
}: {
  exportPreview?: string;
  isBusy: boolean;
  onApproveAsset: (assetId: string) => void;
  onCreateCharacterSheet: () => void;
  onEvaluateQuality: () => Promise<QualityEvaluationResponse>;
  onExport: () => void;
  onRejectAsset: (assetId: string) => void;
  onRegenerate: (target: GenerationTarget) => void;
  onRegenerateAsset: (assetId: string) => void;
  onSendAssistantMessage: (message: string) => Promise<unknown>;
  qualityResult: QualityEvaluationResponse | null;
  workspace: WorkspacePayload;
}) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<WorkspaceSection>("Script");
  const [workspaceStatus, setWorkspaceStatus] = useState(
    "Workspace ready for review.",
  );

  function handleNavSelect(section: string) {
    if (section === "Projects") {
      setWorkspaceStatus("Opening projects dashboard.");
      router.push("/projects");
      return;
    }

    if (!isWorkspaceSection(section)) {
      return;
    }

    setActiveSection(section);
    setWorkspaceStatus(`Opened ${section} workspace.`);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#0f0e0c] text-[#f8f3e7]">
      <TopBar
        isBusy={isBusy}
        onAction={setWorkspaceStatus}
        onEvaluate={() => {
          setWorkspaceStatus("Quality evaluation queued.");
          void onEvaluateQuality().then(() => setWorkspaceStatus("OpenAI quality evaluation completed."));
        }}
        onExport={() => {
          onExport();
          setWorkspaceStatus("Export panel opened for markdown, screenplay, JSON, and asset manifest.");
        }}
        project={workspace.project}
        run={workspace.latestRun}
      />
      <div className="flex min-h-[calc(100vh-66px)] flex-col md:flex-row">
        <NavigationRail activeSection={activeSection} onSelect={handleNavSelect} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            aria-live="polite"
            className="border-b border-white/10 bg-[#181612] px-4 py-2 text-xs font-semibold text-[#f8f3e7]/72"
            role="status"
          >
            {workspaceStatus}
          </div>
          <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
            {renderWorkspacePanel({
              activeSection,
              exportPreview,
              onAction: setWorkspaceStatus,
              onApproveAsset,
              onCreateCharacterSheet,
              onRegenerateAsset,
              onRejectAsset,
              workspace,
            })}
            <AssistantInspector
              messages={workspace.assistantMessages}
              onAction={setWorkspaceStatus}
              onApplyFix={() => {
                onRegenerate("script");
                setWorkspaceStatus("Assistant fix queued for the current draft.");
              }}
              onEvaluateQuality={onEvaluateQuality}
              onRegenerate={() => onRegenerate("script")}
              onSendMessage={onSendAssistantMessage}
              qualityResult={qualityResult}
              workspace={workspace}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function renderWorkspacePanel({
  activeSection,
  exportPreview,
  onAction,
  onApproveAsset,
  onCreateCharacterSheet,
  onRegenerateAsset,
  onRejectAsset,
  workspace,
}: {
  activeSection: WorkspaceSection;
  exportPreview?: string;
  onAction: (message: string) => void;
  onApproveAsset: (assetId: string) => void;
  onCreateCharacterSheet: () => void;
  onRegenerateAsset: (assetId: string) => void;
  onRejectAsset: (assetId: string) => void;
  workspace: WorkspacePayload;
}) {
  if (activeSection === "Brief") {
    return <BriefPanel workspace={workspace} />;
  }

  if (activeSection === "Story") {
    return (
      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        <SceneRail onAction={onAction} scenes={workspace.state.narrative.scenes} />
        <StoryPanel workspace={workspace} />
      </div>
    );
  }

  if (activeSection === "Characters") {
    return <CharactersPanel workspace={workspace} />;
  }

  if (activeSection === "Images") {
    return (
      <section aria-label="Image assets workspace" className="min-w-0 flex-1 overflow-auto bg-[#0f0e0c]">
        <ImageApprovalStrip
          assets={workspace.assets}
          onAction={onAction}
          onApprove={onApproveAsset}
          onCreateCharacterSheet={onCreateCharacterSheet}
          onRegenerate={onRegenerateAsset}
          onReject={onRejectAsset}
        />
        <GenerationTimeline state={workspace.state} run={workspace.latestRun} />
      </section>
    );
  }

  if (activeSection === "Storyboard") {
    return <StoryboardPanel workspace={workspace} />;
  }

  if (activeSection === "Exports") {
    return <ExportsPanel exportPreview={exportPreview} workspace={workspace} />;
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col md:flex-row">
      <SceneRail onAction={onAction} scenes={workspace.state.narrative.scenes} />
      <div className="flex min-w-0 flex-1 flex-col">
        <ScriptEditor onAction={onAction} workspace={workspace} />
        <ImageApprovalStrip
          assets={workspace.assets}
          onAction={onAction}
          onApprove={onApproveAsset}
          onCreateCharacterSheet={onCreateCharacterSheet}
          onRegenerate={onRegenerateAsset}
          onReject={onRejectAsset}
        />
        <GenerationTimeline state={workspace.state} run={workspace.latestRun} />
      </div>
    </div>
  );
}

function BriefPanel({ workspace }: { workspace: WorkspacePayload }) {
  const brief = workspace.state.brief;
  const details = [
    ["Platform", brief.platform],
    ["Genre", brief.genre],
    ["Tone", brief.tone],
    ["Language", brief.language],
    ["Audience", brief.audience ?? "Audience pending"],
    ["Duration", `${brief.durationTargetSec}s`],
  ];

  return (
    <section
      aria-label="Brief workspace"
      className="thin-scrollbar min-w-0 flex-1 overflow-auto bg-[#0f0e0c] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-5xl gap-4">
        <div className="rounded-md border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Creative brief
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#fff8ea]">
            {workspace.project.title}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/68">{brief.rawInput}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {details.map(([label, value]) => (
            <article className="rounded-md border border-white/10 bg-[#171512] p-4" key={label}>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/38">
                {label}
              </p>
              <p className="mt-2 text-sm font-semibold text-white/84">{value}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StoryPanel({ workspace }: { workspace: WorkspacePayload }) {
  const concept = workspace.state.narrative.selectedConcept;
  const storyBible = workspace.state.narrative.storyBible;

  return (
    <section
      aria-label="Story workspace"
      className="thin-scrollbar min-w-0 flex-1 overflow-auto bg-[#0f0e0c] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-4xl gap-4">
        <div className="rounded-md border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Selected concept
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#fff8ea]">
            {String(concept?.title ?? workspace.project.title)}
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/66">
            {String(concept?.logline ?? "Run story generation to create a logline and concept spine.")}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-[#171512] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Story bible
          </p>
          <p className="mt-3 text-sm leading-6 text-white/62">
            {storyBible
              ? JSON.stringify(storyBible, null, 2)
              : "Story bible details will appear here after the graph writes world rules, themes, and continuity notes."}
          </p>
        </div>
        <GenerationTimeline state={workspace.state} run={workspace.latestRun} />
      </div>
    </section>
  );
}

function CharactersPanel({ workspace }: { workspace: WorkspacePayload }) {
  const characters = workspace.state.narrative.characterBible;

  return (
    <section
      aria-label="Characters workspace"
      className="thin-scrollbar min-w-0 flex-1 overflow-auto bg-[#0f0e0c] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-5xl gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Character bible
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#fff8ea]">
            Cast continuity
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {characters.length === 0 ? (
            <article className="rounded-md border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/62 md:col-span-2">
              Characters will appear here after character generation completes.
            </article>
          ) : null}
          {characters.map((character, index) => (
            <article className="rounded-md border border-white/10 bg-white/5 p-4" key={String(character.id ?? index)}>
              <h3 className="text-base font-semibold text-white">
                {String(character.name ?? `Character ${index + 1}`)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/62">
                {String(character.description ?? character.role ?? "Character details pending.")}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StoryboardPanel({ workspace }: { workspace: WorkspacePayload }) {
  const videoScript = workspace.state.narrative.videoScript;
  const shots = Array.isArray(videoScript?.shots)
    ? (videoScript.shots as Record<string, unknown>[])
    : [];

  return (
    <section
      aria-label="Storyboard workspace"
      className="thin-scrollbar min-w-0 flex-1 overflow-auto bg-[#0f0e0c] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-5xl gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Storyboard
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#fff8ea]">
            Shot board
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {shots.length === 0 ? (
            <article className="rounded-md border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/62 md:col-span-2">
              Storyboard shots will appear here after video-script generation completes.
            </article>
          ) : null}
          {shots.map((shot, index) => (
            <article className="rounded-md border border-white/10 bg-white/5 p-4" key={String(shot.id ?? index)}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-white">Shot {index + 1}</h3>
                <span className="rounded-md border border-white/10 bg-white/7 px-2 py-1 text-[10px] font-bold text-white/58">
                  {String(shot.sceneId ?? "scene pending")}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/66">
                {String(shot.visualPrompt ?? "Visual prompt pending.")}
              </p>
              <dl className="mt-4 grid gap-2 text-xs text-white/52">
                <div>
                  <dt className="font-bold uppercase tracking-[0.12em] text-white/34">Camera</dt>
                  <dd className="mt-1">{String(shot.camera ?? "Camera direction pending.")}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-[0.12em] text-white/34">Sound</dt>
                  <dd className="mt-1">{String(shot.music ?? shot.sfx ?? "Sound direction pending.")}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExportsPanel({
  exportPreview,
  workspace,
}: {
  exportPreview?: string;
  workspace: WorkspacePayload;
}) {
  return (
    <section
      aria-label="Exports workspace"
      className="thin-scrollbar min-w-0 flex-1 overflow-auto bg-[#0f0e0c] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-5xl gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
            Export package
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#fff8ea]">
            Delivery files
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {workspace.exports.length === 0 ? (
            <article className="rounded-md border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/62 md:col-span-2">
              Export records will appear here after formatter generation completes.
            </article>
          ) : null}
          {workspace.exports.map((record) => (
            <article className="rounded-md border border-white/10 bg-white/5 p-4" key={record.id}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-white">{record.type}</h3>
                <span className="rounded-md border border-white/10 bg-white/7 px-2 py-1 text-[10px] font-bold text-white/58">
                  ready
                </span>
              </div>
              <pre className="mt-3 max-h-44 overflow-auto rounded-md border border-white/10 bg-black/18 p-3 text-xs leading-5 text-white/62">
                {record.content}
              </pre>
            </article>
          ))}
        </div>
        {exportPreview ? (
          <section className="rounded-md border border-white/10 bg-[#171512] p-4">
            <h3 className="text-sm font-semibold text-white">Export preview</h3>
            <pre className="mt-2 max-h-56 overflow-auto rounded-md border border-white/10 bg-black/20 p-3 text-xs leading-5 text-white/68">
              {exportPreview}
            </pre>
          </section>
        ) : null}
      </div>
    </section>
  );
}

function isWorkspaceSection(section: string): section is WorkspaceSection {
  return workspaceSections.includes(section as WorkspaceSection);
}
