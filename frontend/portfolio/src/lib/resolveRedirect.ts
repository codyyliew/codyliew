const DEFAULT_REDIRECT = "/";

function isTrustedHost(hostname: string, trustedDomain: string): boolean {
  return hostname === trustedDomain || hostname.endsWith(`.${trustedDomain}`);
}

export function resolveRedirect(next: string | null): string {
  const trustedDomain = process.env.NEXT_PUBLIC_TRUSTED_REDIRECT_DOMAIN;
  if (!next || !trustedDomain) {
    return DEFAULT_REDIRECT;
  }
  if (next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  try {
    const target = new URL(next);
    const isWebUrl = target.protocol === "http:" || target.protocol === "https:";
    return isWebUrl && isTrustedHost(target.hostname, trustedDomain) ? target.href : DEFAULT_REDIRECT;
  } catch {
    return DEFAULT_REDIRECT;
  }
}
