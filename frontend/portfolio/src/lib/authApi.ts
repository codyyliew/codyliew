export type AuthUser = { id: string; email: string; roles: Record<string, string> };
export type AuthMode = "login" | "signup";

const GENERIC_ERROR_MESSAGE = "Enter a valid email and a password of at least 8 characters.";

function authUrl(path: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL;
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_AUTH_API_URL is not set");
  }
  return `${baseUrl}${path}`;
}

async function readErrorMessage(response: Response): Promise<string> {
  const body: { detail?: unknown } = await response.json().catch(() => ({}));
  return typeof body.detail === "string" ? body.detail : GENERIC_ERROR_MESSAGE;
}

export async function submitAuth(
  mode: AuthMode,
  email: string,
  password: string,
): Promise<AuthUser> {
  const response = await fetch(authUrl(`/auth/${mode}`), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  return response.json();
}

export function buildGoogleLoginUrl(next: string): string {
  return authUrl(`/auth/google/start?next=${encodeURIComponent(next)}`);
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(authUrl("/auth/me"), { credentials: "include" });
  return response.ok ? response.json() : null;
}

export async function signOut(): Promise<void> {
  await fetch(authUrl("/auth/logout"), { method: "POST", credentials: "include" });
}
