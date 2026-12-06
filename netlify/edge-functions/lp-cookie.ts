// Keeps the visitor ID and ad click IDs alive longer in Safari.
//
// Safari caps cookies written by JavaScript at about 7 days (24 hours when the visit came from an ad link).
// Cookies sent by our own web server in the page response are not capped that way. So this runs in front of
// every page of sovereigndogtraining.com and sets the same first-party cookies the page script uses:
//   lp_id    random visitor ID, kept 1 year, renewed on every visit
//   lp_attr  ad click IDs and campaign tags (gclid, gbraid, wbraid, fbclid, msclkid, utm_*), kept 90 days
//   lp_s     marker "1" telling the page script that the server manages these cookies (so it must not overwrite them)
// The cookies are readable by the page script on purpose (the booking calendar and tag manager use them).
// Nothing here changes how the page looks, and a failure here never blocks a page.

const YEAR = 31536000;
const DAYS_90 = 7776000;
const KEYS = ["gclid", "gbraid", "wbraid", "fbclid", "msclkid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

export function readCookie(header: string | null, name: string): string {
  const m = (header ?? "").match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  if (!m) return "";
  try { return decodeURIComponent(m[1]); } catch { return ""; }
}

const ID_OK = /^[A-Za-z0-9\-_]{8,64}$/;
const VAL_OK = /^[\x20-\x7e]{1,500}$/;

// Returns the Set-Cookie header lines to send for this request.
export function cookiesFor(cookieHeader: string | null, url: URL, newId: () => string): string[] {
  const out: string[] = [];
  const attrs = (age: number) => `; Path=/; Max-Age=${age}; SameSite=Lax; Secure`;
  const put = (n: string, v: string, age: number) => out.push(`${n}=${encodeURIComponent(v)}${attrs(age)}`);

  let id = readCookie(cookieHeader, "lp_id");
  if (!ID_OK.test(id)) id = newId();
  put("lp_id", id, YEAR); // renewed on every visit

  let a: Record<string, string> = {};
  try {
    const p = JSON.parse(readCookie(cookieHeader, "lp_attr") || "{}");
    if (p && typeof p === "object" && !Array.isArray(p)) a = p;
  } catch { /* ignore a broken cookie */ }
  let changed = false;
  for (const k of KEYS) {
    const v = url.searchParams.get(k);
    if (v && VAL_OK.test(v)) { a[k] = v; changed = true; }
  }
  if (changed) put("lp_attr", JSON.stringify(a), DAYS_90);

  put("lp_s", "1", YEAR);
  return out;
}

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const response = await context.next();
  try {
    if (request.method !== "GET") return response;
    if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response;
    const headers = new Headers(response.headers);
    for (const c of cookiesFor(request.headers.get("cookie"), new URL(request.url), () => crypto.randomUUID())) headers.append("Set-Cookie", c);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch (_e) {
    return response;
  }
};

export const config = { path: "/*", excludedPath: ["/img/*", "/lp-bridge.js", "/robots.txt", "/sitemap.xml"] };
