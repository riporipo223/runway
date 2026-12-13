const FALLBACK = "/dashboard";
const BASE = "http://internal.invalid";

/** Only allows paths on this site under /dashboard, to prevent open redirects. */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return FALLBACK;

  const url = new URL(value, BASE);
  const inDashboard =
    url.pathname === FALLBACK || url.pathname.startsWith(`${FALLBACK}/`);

  return url.origin === BASE && inDashboard
    ? `${url.pathname}${url.search}`
    : FALLBACK;
}
