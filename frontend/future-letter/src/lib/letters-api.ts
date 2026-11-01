export type LetterStatus = "pending" | "queued" | "sent" | "failed";

export type Letter = {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  deliver_at: string;
  timezone: string;
  status: LetterStatus;
  created_at: string;
  editable_until: string;
};

export type LetterDraft = {
  recipient: string;
  subject: string;
  body: string;
  deliver_at: string;
  timezone: string;
};

type ErrorBody = { detail?: string | { msg: string }[] };

const API_URL = process.env.NEXT_PUBLIC_LETTERS_API_URL;

export class LettersApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  const body: ErrorBody | null = await response.json().catch(() => null);
  if (typeof body?.detail === "string") return body.detail;
  if (Array.isArray(body?.detail)) return body.detail.map((issue) => issue.msg).join("; ");
  return `Request failed (${response.status})`;
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "content-type": "application/json" },
  });
  if (!response.ok) throw new LettersApiError(response.status, await readErrorMessage(response));
  return response;
}

export async function listLetters(): Promise<Letter[]> {
  const response = await request("/letters");
  return response.json();
}

export async function createLetter(draft: LetterDraft): Promise<void> {
  await request("/letters", { method: "POST", body: JSON.stringify(draft) });
}

export async function updateLetter(id: string, draft: LetterDraft): Promise<void> {
  await request(`/letters/${id}`, { method: "PUT", body: JSON.stringify(draft) });
}

export async function cancelLetter(id: string): Promise<void> {
  await request(`/letters/${id}`, { method: "DELETE" });
}

export function describeFailure(failure: unknown): string {
  if (!(failure instanceof LettersApiError)) return "Could not reach the server.";
  if (failure.status === 401) return "Your session expired. Reload the page to sign in again.";
  return failure.message;
}
