import { cookies } from "next/headers";

export type CurrentUser = { email: string };

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  const cookieHeader = (await cookies()).toString();
  try {
    const response = await fetch(`${process.env.AUTH_INTERNAL_URL}/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    return response.ok ? response.json() : null;
  } catch {
    return null;
  }
}
