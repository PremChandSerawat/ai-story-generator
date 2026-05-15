import { CheckCircle2, Circle, OctagonAlert, RadioTower } from "lucide-react";
import type { GraphRun, StoryGraphState } from "@story-assistant/shared";

function StepIcon({ status }: { status: string }) {
  if (status === "complete") {
    return <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-200" />;
  }
  if (status === "active") {
    return <RadioTower aria-hidden="true" className="h-4 w-4 text-[#52d6be]" />;
  }
  if (status === "blocked") {
    return <OctagonAlert aria-hidden="true" className="h-4 w-4 text-[#ff704d]" />;
  }
  return <Circle aria-hidden="true" className="h-4 w-4 text-white/35" />;
}

export function GenerationTimeline({ run, state }: { run?: GraphRun; state: StoryGraphState }) {
  const generationSteps = createGenerationSteps(state, run);
  return (
    <section className="border-t border-white/10 bg-[#11100e] px-4 py-3">
      <div className="grid gap-2 lg:grid-cols-5">
        {generationSteps.map((step) => (
          <article
            className={`rounded-md border p-3 ${
              step.status === "active"
                ? "border-[#52d6be]/34 bg-[#52d6be]/10"
                : "border-white/10 bg-white/5"
            }`}
            key={step.id}
          >
            <div className="flex items-center gap-2">
              <StepIcon status={step.status} />
              <h3 className="text-xs font-bold text-white">{step.label}</h3>
            </div>
            <p className="mt-2 text-[11px] leading-4 text-white/54">{step.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function createGenerationSteps(state: StoryGraphState, run?: GraphRun) {
  const runStatus = run?.status;
  return [
    {
      id: "brief",
      label: "Brief normalized",
      detail: state.brief.normalizedBrief ? "Platform, tone, language, and runtime locked." : "Waiting for graph run.",
      status: state.brief.normalizedBrief ? "complete" : runStatus === "running" ? "active" : "queued",
    },
    {
      id: "concept",
      label: "Concept selected",
      detail: String(state.narrative.selectedConcept?.logline ?? "Concept will be generated from the brief."),
      status: state.narrative.selectedConcept ? "complete" : "queued",
    },
    {
      id: "characters",
      label: "Character images",
      detail: `${state.visuals.generatedImages.length} generated visual asset${state.visuals.generatedImages.length === 1 ? "" : "s"}.`,
      status: state.visuals.generatedImages.length > 0 ? "complete" : "queued",
    },
    {
      id: "script",
      label: "Script polish",
      detail: `${state.narrative.scenes.length} scene${state.narrative.scenes.length === 1 ? "" : "s"} generated.`,
      status: state.narrative.videoScript ? "complete" : "queued",
    },
    {
      id: "storyboard",
      label: "Exports",
      detail: state.outputs.assetManifest ? "Markdown, screenplay, JSON, and asset manifest are available." : "Exports pending.",
      status: state.outputs.assetManifest ? "complete" : runStatus === "failed" ? "blocked" : "queued",
    },
  ];
}
