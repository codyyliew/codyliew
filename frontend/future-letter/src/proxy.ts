import { NextResponse, type NextRequest } from "next/server";

async function isSignedIn(cookieHeader: string): Promise<boolean> {
  const response = await fetch(`${process.env.AUTH_INTERNAL_URL}/auth/me`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
  return response.ok;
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
  try {
    if (await isSignedIn(request.headers.get("cookie") ?? "")) {
      return NextResponse.next();
    }
  } catch {
    return new NextResponse("Auth service unavailable", { status: 503 });
  }
  return NextResponse.redirect(buildLoginUrl(request));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.png|logo.png).*)"],
};
