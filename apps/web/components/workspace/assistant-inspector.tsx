"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Loader2,
  MessageCircle,
  RefreshCcw,
  Send,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import type { AssistantMessageRecord, WorkspacePayload } from "@story-assistant/shared";
import { StatusChip } from "@/components/ui/status-chip";
import type { QualityEvaluationResponse } from "@/lib/api/quality-evaluation";
import type { WorkspaceActionHandler } from "./interaction-types";

const tabs = ["Brief", "Review", "Memory"] as const;
const scoreLabels: Array<[keyof Extract<QualityEvaluationResponse, { status: "completed" }>["evaluation"]["scores"], string]> = [
  ["storyCoherence", "Story"],
  ["characterConsistency", "Characters"],
  ["scriptUsefulness", "Script"],
  ["dialogueQuality", "Dialogue"],
  ["visualPromptUsefulness", "Visual prompts"],
  ["exportReadiness", "Export"],
];

export function AssistantInspector({
  messages,
  onAction,
  onApplyFix,
  onEvaluateQuality,
  onRegenerate,
  onSendMessage,
  qualityResult,
  workspace,
}: {
  messages: AssistantMessageRecord[];
  onAction: WorkspaceActionHandler;
  onApplyFix: () => void;
  onEvaluateQuality: () => Promise<QualityEvaluationResponse>;
  onRegenerate: () => void;
  onSendMessage: (message: string) => Promise<unknown>;
  qualityResult: QualityEvaluationResponse | null;
  workspace: WorkspacePayload;
}) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Brief");
  const [qualityStatus, setQualityStatus] = useState<"idle" | "loading">("idle");
  const [messageText, setMessageText] = useState("");

  function handleTabChange(tab: (typeof tabs)[number]) {
    setActiveTab(tab);
    if (tab === "Review") {
      onAction("Review queue focused.");
    } else if (tab === "Memory") {
      onAction("Story memory focused.");
    } else {
      onAction("Creative brief focused.");
    }
  }

  async function handleEvaluateQuality() {
    setQualityStatus("loading");

    try {
      const result = await onEvaluateQuality();
      onAction(
        result.status === "completed"
          ? "OpenAI quality evaluation completed."
          : "OpenAI judge returned an unavailable response.",
      );
    } catch (error) {
      onAction("OpenAI quality evaluation failed.");
    } finally {
      setQualityStatus("idle");
    }
  }

  async function handleSendMessage() {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage) {
      onAction("Assistant message is empty.");
      return;
    }

    await onSendMessage(trimmedMessage);
    setMessageText("");
    onAction("Assistant note sent.");
  }

  const briefFields = [
    ["Audience", workspace.state.brief.audience ?? "Not specified"],
    ["Format", workspace.state.brief.platform],
    ["Genre", workspace.state.brief.genre],
    ["Visual style", String(workspace.state.visuals.styleBible?.styleProfileId ?? "Pending")],
  ];

  const qaSignals = [
    [
      "Continuity",
      String(workspace.state.review.continuityReport?.status ?? "Pending"),
      String(
        (workspace.state.review.continuityReport?.notes as string[] | undefined)?.[0] ??
          "Continuity will be checked after generation.",
      ),
    ],
    [
      "Visual canon",
      `${workspace.assets.filter((asset) => asset.status === "approved").length}/${workspace.assets.length}`,
      "Approved images become canonical references.",
    ],
    [
      "Safety",
      String(workspace.state.review.safetyReport?.status ?? "Pending"),
      "Safety status is returned from the latest graph review.",
    ],
  ];

  return (
    <section
      aria-label="Assistant inspector"
      className="thin-scrollbar flex flex-col overflow-auto border-t border-white/10 bg-[#171512] xl:max-h-[calc(100vh-64px)] xl:w-[360px] xl:border-l xl:border-t-0"
    >
      <div className="border-b border-white/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
              Assistant
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">Generation co-pilot</h2>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#52d6be]/30 bg-[#52d6be]/12 text-[#52d6be]">
            <Bot aria-hidden="true" className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 rounded-md border border-white/10 bg-white/5 p-1">
          {tabs.map((tab) => (
            <button
              aria-pressed={activeTab === tab}
              className={`rounded-md px-2 py-2 text-xs font-bold transition ${
                activeTab === tab ? "bg-[#f8f3e7] text-[#17120d]" : "text-white/52 hover:text-white"
              }`}
              key={tab}
              onClick={() => handleTabChange(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 p-4">
        <section className="rounded-md border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">Creative brief</h3>
            <StatusChip>Approval gate</StatusChip>
          </div>
          <dl className="mt-3 grid gap-2">
            {briefFields.map(([label, value]) => (
              <div className="grid grid-cols-[88px_1fr] gap-2 text-xs" key={label}>
                <dt className="font-semibold text-white/42">{label}</dt>
                <dd className="font-medium text-white/76">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-md border border-white/10 bg-white/5 p-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Quality signals</h3>
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-200" />
          </div>
          <div className="grid gap-2">
            {qaSignals.map(([label, value, detail]) => (
              <div className="rounded-md border border-white/8 bg-black/12 p-2" key={label}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-white/82">{label}</p>
                  <p className="text-xs font-black text-[#f5bc4b]">{value}</p>
                </div>
                <p className="mt-1 text-[11px] leading-4 text-white/48">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Quality evaluation</h3>
              <p className="mt-1 text-[11px] leading-4 text-white/48">Server-side OpenAI judge</p>
            </div>
            <button
              aria-label="Evaluate Quality"
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-[#52d6be]/30 bg-[#52d6be]/12 px-3 text-xs font-black text-[#aaf5ea] transition hover:bg-[#52d6be]/18 disabled:cursor-wait disabled:opacity-60"
              disabled={qualityStatus === "loading"}
              onClick={handleEvaluateQuality}
            >
              {qualityStatus === "loading" ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              )}
              {qualityStatus === "loading" ? "Evaluating" : "Evaluate Quality"}
            </button>
          </div>

          <QualityEvaluationPanel result={qualityResult} status={qualityStatus} />
        </section>

        <section className="rounded-md border border-white/10 bg-white/5 p-3">
          <h3 className="text-sm font-semibold text-white">{activeTab} focus</h3>
          <p className="mt-2 text-xs leading-5 text-white/54">
            {activeTab === "Review"
              ? "Review queue focused."
              : activeTab === "Memory"
                ? "Story memory focused."
                : "Creative brief focused."}
          </p>
        </section>

        <section className="rounded-md border border-white/10 bg-[#0f0e0c] p-3">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle aria-hidden="true" className="h-4 w-4 text-[#52d6be]" />
            <h3 className="text-sm font-semibold text-white">Assistant chat</h3>
          </div>
          <div className="grid gap-2">
            {messages.length === 0 ? (
              <div className="rounded-md border border-white/10 bg-white/7 p-2 text-xs leading-5 text-white/56">
                Send a note to the assistant to update project memory.
              </div>
            ) : null}
            {messages.map((message, index) => (
              <div
                className={`rounded-md border p-2 text-xs leading-5 ${
                  message.role === "assistant"
                    ? "border-[#52d6be]/24 bg-[#52d6be]/10 text-[#d8fff8]"
                    : "border-white/10 bg-white/7 text-white/72"
                }`}
                key={`${message.role}-${message.text}-${index}`}
              >
                <p className="mb-1 font-bold">
                  {message.role === "assistant" ? "Assistant" : message.role === "user" ? "You" : "System"}
                </p>
                <p>{message.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              aria-label="Message assistant"
              id="assistant-message"
              name="assistantMessage"
              onChange={(event) => setMessageText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSendMessage();
                }
              }}
              className="min-w-0 flex-1 rounded-md border border-white/10 bg-white/7 px-3 text-xs font-medium text-white outline-none placeholder:text-white/30 focus:border-[#52d6be]/40"
              placeholder="Ask for a scoped regeneration..."
              value={messageText}
            />
            <button
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-md bg-[#52d6be] text-[#071311]"
              onClick={handleSendMessage}
            >
              <Send aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-2">
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/12 bg-white/7 text-xs font-bold text-white/76"
            onClick={() => {
              onRegenerate();
              onAction("Scoped regeneration queued from the assistant inspector.");
            }}
          >
            <RefreshCcw aria-hidden="true" className="h-4 w-4" />
            Regenerate
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#f5bc4b] text-xs font-black text-[#1b1306]"
            onClick={onApplyFix}
          >
            <Wand2 aria-hidden="true" className="h-4 w-4" />
            Apply Fix
          </button>
        </div>
      </div>
    </section>
  );
}

function QualityEvaluationPanel({
  result,
  status,
}: {
  result: QualityEvaluationResponse | null;
  status: "idle" | "loading";
}) {
  if (status === "loading") {
    return (
      <div
        aria-live="polite"
        className="mt-3 rounded-md border border-[#52d6be]/18 bg-[#52d6be]/8 p-3 text-xs leading-5 text-[#d8fff8]"
      >
        OpenAI judge is evaluating story, script, visuals, and export readiness.
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mt-3 rounded-md border border-white/8 bg-black/12 p-3 text-xs leading-5 text-white/52">
        Run a live judge pass after generation to validate the current story package.
      </div>
    );
  }

  if (result.status === "unavailable") {
    return (
      <div
        aria-live="polite"
        className="mt-3 rounded-md border border-amber-300/22 bg-amber-300/8 p-3 text-xs leading-5 text-amber-100"
      >
        <div className="flex items-center gap-2 font-bold">
          <AlertTriangle aria-hidden="true" className="h-4 w-4" />
          OpenAI judge unavailable
        </div>
        <p className="mt-2 break-words text-amber-100/74">{result.message}</p>
      </div>
    );
  }

  return (
    <div aria-live="polite" className="mt-3 grid gap-3">
      <div className="rounded-md border border-[#52d6be]/22 bg-[#52d6be]/8 p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#d8fff8]">OpenAI judge</p>
            <p className="mt-1 text-[11px] font-medium text-white/48">{result.model}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black leading-none text-[#f5bc4b]">
              {result.evaluation.overallScore}
            </p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white/44">
              {result.evaluation.pass ? "Pass" : "Review"}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-white/68">{result.evaluation.summary}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {scoreLabels.map(([key, label]) => (
          <div className="rounded-md border border-white/8 bg-black/12 p-2" key={key}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-white/58">{label}</p>
              <p className="text-xs font-black text-white">{result.evaluation.scores[key]}</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-[#52d6be]"
                style={{ width: `${result.evaluation.scores[key]}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-2">
        {result.evaluation.findings.map((finding) => (
          <div
            className="rounded-md border border-white/8 bg-black/12 p-2 text-xs leading-5"
            key={`${finding.area}-${finding.message}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-sm border border-white/10 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] text-white/50">
                {finding.severity}
              </span>
              <span className="text-[11px] font-bold capitalize text-[#f5bc4b]">
                {finding.area}
              </span>
            </div>
            <p className="mt-2 break-words font-semibold text-white/82">{finding.message}</p>
            <p className="mt-1 break-words text-white/48">{finding.recommendation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
