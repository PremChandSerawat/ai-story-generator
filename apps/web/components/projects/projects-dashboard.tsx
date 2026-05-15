"use client";

import type { CreateProjectInput } from "@story-assistant/shared";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Clock, Film, Loader2, Plus, RadioTower, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { createProject, listProjects } from "@/lib/api/projects";

type ProjectFormValues = {
  audience: string;
  durationTargetSec: string;
  genre: string;
  language: string;
  platform: CreateProjectInput["brief"]["platform"];
  rawInput: string;
  title: string;
  tone: string;
};

type ProjectFormErrors = Partial<Record<keyof ProjectFormValues, string>>;

const emptyProjectFormValues: ProjectFormValues = {
  audience: "",
  durationTargetSec: "",
  genre: "",
  language: "",
  platform: "animated_short",
  rawInput: "",
  title: "",
  tone: "",
};

const platforms: Array<{ label: string; value: ProjectFormValues["platform"] }> = [
  { label: "YouTube", value: "youtube" },
  { label: "TikTok", value: "tiktok" },
  { label: "Instagram Reels", value: "instagram_reels" },
  { label: "Animated short", value: "animated_short" },
  { label: "Film", value: "film" },
];

export function ProjectsDashboard() {
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formValues, setFormValues] = useState<ProjectFormValues>(emptyProjectFormValues);
  const [formErrors, setFormErrors] = useState<ProjectFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });
  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: (project) => {
      setIsCreateDialogOpen(false);
      setFormValues(emptyProjectFormValues);
      setFormErrors({});
      setApiError(null);
      router.push(`/projects/${project.id}`);
    },
    onError: () => {
      setApiError("Project could not be created. Try again.");
    },
  });

  useEffect(() => {
    if (!isCreateDialogOpen) {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !createMutation.isPending) {
        closeCreateDialog();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [createMutation.isPending, isCreateDialogOpen]);

  function openCreateDialog() {
    setApiError(null);
    setFormErrors({});
    setIsCreateDialogOpen(true);
  }

  function closeCreateDialog() {
    if (createMutation.isPending) {
      return;
    }

    setIsCreateDialogOpen(false);
    setFormValues(emptyProjectFormValues);
    setFormErrors({});
    setApiError(null);
  }

  function updateFormValue<Key extends keyof ProjectFormValues>(key: Key, value: ProjectFormValues[Key]) {
    setFormValues((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => ({ ...current, [key]: undefined }));
    setApiError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateProjectForm(formValues);
    setFormErrors(errors);
    setApiError(null);

    if (Object.keys(errors).length > 0) {
      return;
    }

    createMutation.mutate({
      title: formValues.title.trim(),
      brief: {
        rawInput: formValues.rawInput.trim(),
        platform: formValues.platform,
        genre: formValues.genre.trim(),
        tone: formValues.tone.trim(),
        language: formValues.language.trim(),
        audience: formValues.audience.trim(),
        durationTargetSec: Number(formValues.durationTargetSec),
      },
    });
  }

  return (
    <main className="min-h-screen bg-[#0f0e0c] px-4 py-6 text-[#f8f3e7] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-6">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52d6be]">
              StoryForge AI
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-white">
              Story projects
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/58">
              Create a project, run the LangGraph pipeline, approve generated visuals, and export
              production-ready story packages.
            </p>
          </div>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#52d6be] px-4 text-sm font-black text-[#071311] disabled:cursor-wait disabled:opacity-60"
            disabled={createMutation.isPending}
            onClick={openCreateDialog}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Create project
          </button>
        </header>

        {projectsQuery.isLoading ? (
          <section className="rounded-md border border-white/10 bg-white/5 p-6 text-sm text-white/62">
            Loading projects...
          </section>
        ) : null}

        {projectsQuery.isError ? (
          <section className="rounded-md border border-[#ff704d]/25 bg-[#ff704d]/10 p-6 text-sm text-[#ffd9ce]">
            Project API is unavailable. Start the NestJS API on port 3001 and try again.
          </section>
        ) : null}

        {projectsQuery.data?.length === 0 ? (
          <section className="rounded-md border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">No projects yet</h2>
            <p className="mt-2 text-sm leading-6 text-white/56">
              Start with a real project record, then the workspace will render from server state.
            </p>
          </section>
        ) : null}

        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projectsQuery.data?.map((project) => (
            <Link
              className="rounded-md border border-white/10 bg-white/5 p-4 transition hover:border-[#52d6be]/40 hover:bg-white/8"
              href={`/projects/${project.id}`}
              key={project.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-white">{project.title}</h2>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-white/38">
                    {project.state.brief.platform}
                  </p>
                </div>
                <span className="rounded-md border border-white/10 bg-black/20 px-2 py-1 text-[11px] font-bold text-white/62">
                  {project.state.meta.status}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <DashboardMetric icon={<Clock />} label="Runtime" value={`${project.state.brief.durationTargetSec}s`} />
                <DashboardMetric icon={<Film />} label="Scenes" value={`${project.state.narrative.scenes.length}`} />
                <DashboardMetric
                  icon={<RadioTower />}
                  label="Assets"
                  value={`${project.state.visuals.generatedImages.length}`}
                />
              </div>
            </Link>
          ))}
        </section>
      </div>

      {isCreateDialogOpen ? (
        <div
          aria-labelledby="create-project-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/72 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
        >
          <form
            className="thin-scrollbar max-h-[calc(100vh-24px)] w-full max-w-3xl overflow-auto rounded-md border border-white/12 bg-[#171512] shadow-2xl shadow-black/40"
            noValidate
            onSubmit={handleSubmit}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#171512]/95 p-4 backdrop-blur">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52d6be]">
                  New project
                </p>
                <h2 className="mt-1 text-xl font-semibold text-white" id="create-project-title">
                  Create story project
                </h2>
                <p className="mt-1 text-sm leading-6 text-white/54">
                  Set the creative brief before the assistant builds the workspace.
                </p>
              </div>
              <button
                aria-label="Close create project dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/7 text-white/70 transition hover:text-white disabled:cursor-wait disabled:opacity-40"
                disabled={createMutation.isPending}
                onClick={closeCreateDialog}
                type="button"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <TextField
                error={formErrors.title}
                id="project-title"
                label="Project name"
                onChange={(value) => updateFormValue("title", value)}
                placeholder="Signal Garden"
                value={formValues.title}
              />
              <div className="grid gap-2 text-sm font-semibold text-white/78">
                <label htmlFor="project-platform">Platform</label>
                <select
                  aria-describedby={formErrors.platform ? "project-platform-error" : undefined}
                  aria-invalid={Boolean(formErrors.platform)}
                  className="h-11 rounded-md border border-white/10 bg-[#0f0e0c] px-3 text-sm font-medium text-white outline-none transition focus:border-[#52d6be]/50"
                  id="project-platform"
                  onChange={(event) =>
                    updateFormValue("platform", event.target.value as ProjectFormValues["platform"])
                  }
                  value={formValues.platform}
                >
                  {platforms.map((platform) => (
                    <option key={platform.value} value={platform.value}>
                      {platform.label}
                    </option>
                  ))}
                </select>
                {formErrors.platform ? <FieldError id="project-platform-error">{formErrors.platform}</FieldError> : null}
              </div>
              <div className="grid gap-2 text-sm font-semibold text-white/78 sm:col-span-2">
                <label htmlFor="project-raw-input">Story premise</label>
                <textarea
                  aria-describedby={formErrors.rawInput ? "project-raw-input-error" : undefined}
                  aria-invalid={Boolean(formErrors.rawInput)}
                  className="min-h-28 rounded-md border border-white/10 bg-white/7 px-3 py-3 text-sm font-medium leading-6 text-white outline-none transition placeholder:text-white/30 focus:border-[#52d6be]/50"
                  id="project-raw-input"
                  onChange={(event) => updateFormValue("rawInput", event.target.value)}
                  placeholder="A botanist discovers a memory signal inside a greenhouse."
                  value={formValues.rawInput}
                />
                {formErrors.rawInput ? <FieldError id="project-raw-input-error">{formErrors.rawInput}</FieldError> : null}
              </div>
              <TextField
                error={formErrors.genre}
                id="project-genre"
                label="Genre"
                onChange={(value) => updateFormValue("genre", value)}
                placeholder="Eco sci-fi mystery"
                value={formValues.genre}
              />
              <TextField
                error={formErrors.tone}
                id="project-tone"
                label="Tone"
                onChange={(value) => updateFormValue("tone", value)}
                placeholder="Warm, strange, cinematic"
                value={formValues.tone}
              />
              <TextField
                error={formErrors.language}
                id="project-language"
                label="Language"
                onChange={(value) => updateFormValue("language", value)}
                placeholder="English"
                value={formValues.language}
              />
              <TextField
                error={formErrors.audience}
                id="project-audience"
                label="Audience"
                onChange={(value) => updateFormValue("audience", value)}
                placeholder="Young adult sci-fi fans"
                value={formValues.audience}
              />
              <TextField
                error={formErrors.durationTargetSec}
                id="project-duration"
                label="Duration target seconds"
                min={1}
                onChange={(value) => updateFormValue("durationTargetSec", value)}
                placeholder="240"
                type="number"
                value={formValues.durationTargetSec}
              />
            </div>

            {apiError ? (
              <p className="mx-4 rounded-md border border-[#ff704d]/25 bg-[#ff704d]/10 p-3 text-sm font-semibold text-[#ffd9ce]">
                {apiError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-white/10 p-4 sm:flex-row sm:justify-end">
              <button
                className="inline-flex h-11 items-center justify-center rounded-md border border-white/12 bg-white/7 px-4 text-sm font-bold text-white/76 transition hover:text-white disabled:cursor-wait disabled:opacity-50"
                disabled={createMutation.isPending}
                onClick={closeCreateDialog}
                type="button"
              >
                Cancel
              </button>
              <button
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#52d6be] px-4 text-sm font-black text-[#071311] transition hover:bg-[#7df0dd] disabled:cursor-wait disabled:opacity-60"
                disabled={createMutation.isPending}
                type="submit"
              >
                {createMutation.isPending ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                {createMutation.isPending ? "Creating" : "Create project"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}

function validateProjectForm(values: ProjectFormValues): ProjectFormErrors {
  const errors: ProjectFormErrors = {};

  if (!values.title.trim()) {
    errors.title = "Project name is required.";
  }
  if (!values.rawInput.trim()) {
    errors.rawInput = "Story premise is required.";
  }
  if (!values.genre.trim()) {
    errors.genre = "Genre is required.";
  }
  if (!values.tone.trim()) {
    errors.tone = "Tone is required.";
  }
  if (!values.language.trim()) {
    errors.language = "Language is required.";
  }
  if (!values.audience.trim()) {
    errors.audience = "Audience is required.";
  }

  const duration = Number(values.durationTargetSec);
  if (!Number.isInteger(duration) || duration <= 0) {
    errors.durationTargetSec = "Duration must be a positive whole number.";
  }

  return errors;
}

function TextField({
  error,
  id,
  label,
  min,
  onChange,
  placeholder,
  type = "text",
  value,
}: {
  error?: string;
  id: string;
  label: string;
  min?: number;
  onChange: (value: string) => void;
  placeholder: string;
  type?: "number" | "text";
  value: string;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-2 text-sm font-semibold text-white/78">
      <label htmlFor={id}>{label}</label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className="h-11 rounded-md border border-white/10 bg-white/7 px-3 text-sm font-medium text-white outline-none transition placeholder:text-white/30 focus:border-[#52d6be]/50"
        id={id}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        value={value}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}

function FieldError({ children, id }: { children: React.ReactNode; id: string }) {
  return (
    <span className="text-xs font-semibold leading-5 text-[#ffb199]" id={id} role="alert">
      {children}
    </span>
  );
}

function DashboardMetric({
  icon,
  label,
  value,
}: {
  icon: React.ReactElement;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-white/8 bg-black/16 p-2">
      <div className="mx-auto flex h-5 w-5 items-center justify-center text-[#52d6be]">
        {icon}
      </div>
      <p className="mt-1 text-[10px] font-semibold text-white/42">{label}</p>
      <p className="text-xs font-black text-white">{value}</p>
    </div>
  );
}
