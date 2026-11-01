import { NextResponse, type NextRequest } from "next/server";

async function fetchAuthMe(cookieHeader: string): Promise<Response> {
  return fetch(`${process.env.AUTH_INTERNAL_URL}/auth/me`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
}

function continueWithRenewedCookies(authResponse: Response): NextResponse {
  const response = NextResponse.next();
  for (const cookie of authResponse.headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

function buildLoginUrl(request: NextRequest): URL {
  const protocol = request.headers.get("x-forwarded-proto") ?? "http";
  const host = request.headers.get("host");
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", process.env.LOGIN_BASE_URL);
  loginUrl.searchParams.set("next", `${protocol}://${host}${pathname}${search}`);
  return loginUrl;
}

export async function proxy(request: NextRequest) {
  let authResponse: Response;
  try {
    authResponse = await fetchAuthMe(request.headers.get("cookie") ?? "");
  } catch {
    return new NextResponse("Auth service unavailable", { status: 503 });
  }
  if (authResponse.ok) return continueWithRenewedCookies(authResponse);
  return NextResponse.redirect(buildLoginUrl(request));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.png|logo.png).*)"],
};
