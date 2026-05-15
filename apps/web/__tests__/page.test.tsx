import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "../app/projects/page";
import WorkspacePage from "../app/projects/[projectId]/page";
import { createWorkspaceFixture } from "./workspace-fixtures";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  useRouter: () => ({ push: pushMock }),
}));

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  pushMock.mockReset();
});

describe("live StoryForge frontend", () => {
  it("opens a create-project modal, validates required fields, and submits the entered brief", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([createWorkspaceFixture().project]))
      .mockResolvedValueOnce(jsonResponse({ id: "project-new" }));
    vi.stubGlobal("fetch", fetchMock);

    render(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: "Story projects" })).toBeDefined();
    expect(await screen.findByText("Sky Map Signal")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Create project" }));

    const dialog = await screen.findByRole("dialog", { name: "Create story project" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create project" }));

    expect(await within(dialog).findByText("Project name is required.")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fillCreateProjectForm(dialog);
    fireEvent.click(within(dialog).getByRole("button", { name: "Create project" }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/projects/project-new");
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/projects",
      expect.objectContaining({ method: "POST" }),
    );
    const createRequest = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(JSON.parse(String(createRequest.body))).toEqual({
      title: "Signal Garden",
      brief: {
        rawInput: "A botanist discovers a memory signal inside a greenhouse.",
        platform: "youtube",
        genre: "Eco sci-fi mystery",
        tone: "Warm, strange, cinematic",
        language: "English",
        audience: "Young adult sci-fi fans",
        durationTargetSec: 240,
      },
    });
  });

  it("can cancel the create-project modal without creating a project", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    render(<DashboardPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Create project" }));
    const dialog = await screen.findByRole("dialog", { name: "Create story project" });
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Project name" }), {
      target: { value: "Canceled Project" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog", { name: "Create story project" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps form values visible when project creation fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce({ ok: false, status: 500 });
    vi.stubGlobal("fetch", fetchMock);

    render(<DashboardPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Create project" }));
    const dialog = await screen.findByRole("dialog", { name: "Create story project" });
    fillCreateProjectForm(dialog);
    fireEvent.click(within(dialog).getByRole("button", { name: "Create project" }));

    expect(await within(dialog).findByText("Project could not be created. Try again.")).toBeDefined();
    expect(within(dialog).getByRole("textbox", { name: "Project name" })).toHaveProperty(
      "value",
      "Signal Garden",
    );
  });

  it("renders workspace content from the live workspace payload and never imports dummy workspace data", async () => {
    const workspace = createWorkspaceFixture();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(workspace));
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkspacePage params={{ projectId: workspace.project.id }} />);

    expect(await screen.findByRole("heading", { name: workspace.project.title })).toBeDefined();
    expect(screen.getByRole("region", { name: "Script editor" })).toBeDefined();
    expect(screen.getAllByText("Aster checks the relay map before sunrise.").length).toBeGreaterThan(0);
    expect(screen.getByText("character_portrait")).toBeDefined();
    expect(screen.queryByText("The Last Signal")).toBeNull();
  });

  it("shows a project-not-found recovery state for stale workspace links", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: () =>
        Promise.resolve({
          message: "Project project-missing was not found",
          error: "Not Found",
          statusCode: 404,
        }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkspacePage params={{ projectId: "project-missing" }} />);

    expect(await screen.findByRole("heading", { name: "Project not found" })).toBeDefined();
    expect(screen.getByText("project-missing")).toBeDefined();
    expect(screen.queryByText(/Workspace API is unavailable/)).toBeNull();
    expect(screen.getByRole("link", { name: "Back to projects" }).getAttribute("href")).toBe(
      "/projects",
    );
  });

  it("switches workspace tabs to the selected panel and returns to the project dashboard", async () => {
    const workspace = createWorkspaceFixture();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(workspace));
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkspacePage params={{ projectId: workspace.project.id }} />);

    expect(await screen.findByRole("heading", { name: workspace.project.title })).toBeDefined();
    expect(screen.getByRole("region", { name: "Script editor" })).toBeDefined();

    const workspaceNav = screen.getByRole("navigation", { name: "Primary workspace" });
    fireEvent.click(within(workspaceNav).getByRole("button", { name: "Brief" }));

    expect(await screen.findByRole("region", { name: "Brief workspace" })).toBeDefined();
    expect(screen.getByText("A story about a cartographer tracing a signal through a floating city.")).toBeDefined();
    expect(screen.queryByRole("region", { name: "Script editor" })).toBeNull();

    fireEvent.click(within(workspaceNav).getByRole("button", { name: "Images" }));
    expect(await screen.findByRole("region", { name: "Image assets workspace" })).toBeDefined();
    expect(screen.getByText("character_portrait")).toBeDefined();

    fireEvent.click(within(workspaceNav).getByRole("button", { name: "Exports" }));
    expect(await screen.findByRole("region", { name: "Exports workspace" })).toBeDefined();
    expect(screen.getByText("markdown")).toBeDefined();

    fireEvent.click(within(workspaceNav).getByRole("button", { name: "Projects" }));
    expect(pushMock).toHaveBeenCalledWith("/projects");
  });

  it("maps workspace buttons to real backend mutations and refreshes server state", async () => {
    const workspace = createWorkspaceFixture();
    const updatedWorkspace = createWorkspaceFixture({
      assetStatus: "approved",
      assistantText: "I queued a warmer ending pass.",
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(workspace))
      .mockResolvedValueOnce(jsonResponse({ runId: "run-1", status: "queued" }))
      .mockResolvedValueOnce(jsonResponse(updatedWorkspace))
      .mockResolvedValueOnce(jsonResponse(updatedWorkspace.state))
      .mockResolvedValueOnce(jsonResponse(updatedWorkspace))
      .mockResolvedValueOnce(
        jsonResponse({
          assistantAction: {
            reply: "I queued a warmer ending pass.",
            intent: "queue_generation",
            queuedGenerationTarget: "script",
          },
          assistantMessages: updatedWorkspace.assistantMessages,
          workspace: updatedWorkspace,
        }),
      )
      .mockResolvedValueOnce(jsonResponse(updatedWorkspace));
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkspacePage params={{ projectId: workspace.project.id }} />);

    await screen.findByRole("heading", { name: workspace.project.title });

    fireEvent.click(screen.getByRole("button", { name: "Create Character Sheet" }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `http://localhost:3001/api/projects/${workspace.project.id}/generate/character-images`,
        expect.objectContaining({ method: "POST" }),
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: "Approve Aster Vale" }));
    await waitFor(() => {
      const assetCard = screen.getByRole("article", { name: "Aster Vale asset" });
      expect(within(assetCard).getByText("approved")).toBeDefined();
    });

    fireEvent.change(screen.getByRole("textbox", { name: "Message assistant" }), {
      target: { value: "Make the ending warmer." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("I queued a warmer ending pass.")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `http://localhost:3001/api/projects/${workspace.project.id}/assistant/message`,
      expect.objectContaining({ method: "POST" }),
    );
  });
});

function fillCreateProjectForm(dialog: HTMLElement) {
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Project name" }), {
    target: { value: "Signal Garden" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Story premise" }), {
    target: { value: "A botanist discovers a memory signal inside a greenhouse." },
  });
  fireEvent.change(within(dialog).getByRole("combobox", { name: "Platform" }), {
    target: { value: "youtube" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Genre" }), {
    target: { value: "Eco sci-fi mystery" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Tone" }), {
    target: { value: "Warm, strange, cinematic" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Language" }), {
    target: { value: "English" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Audience" }), {
    target: { value: "Young adult sci-fi fans" },
  });
  fireEvent.change(within(dialog).getByRole("spinbutton", { name: "Duration target seconds" }), {
    target: { value: "240" },
  });
}

function jsonResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
  };
}
