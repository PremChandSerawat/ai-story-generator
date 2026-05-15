const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function apiUrl(path: string) {
  return `${apiBaseUrl}${path}`;
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path));
  return readResponse<T>(response);
}

export async function postJson<T>(path: string, body: unknown = {}): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readResponse<T>(response);
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const details = await safeReadJson(response);
    const message =
      isApiErrorDetails(details) && typeof details.message === "string"
        ? details.message
        : `Request failed with ${response.status}`;
    throw new ApiError(response.status, message, details);
  }
  return response.json() as Promise<T>;
}

async function safeReadJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function isApiErrorDetails(details: unknown): details is { message?: unknown } {
  return typeof details === "object" && details !== null && "message" in details;
}
