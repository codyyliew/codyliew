export type Theme = "light" | "dark";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export const THEME_INIT_SCRIPT =
  'document.documentElement.dataset.theme=/(?:^|; )theme=light/.test(document.cookie)?"light":"dark"';

export function saveTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  const domain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN;
  const attributes = ["path=/", `max-age=${ONE_YEAR_SECONDS}`, "samesite=lax"];
  if (domain) attributes.push(`domain=${domain}`);
  if (window.location.protocol === "https:") attributes.push("secure");
  document.cookie = `theme=${theme}; ${attributes.join("; ")}`;
}
