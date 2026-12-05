/**
 * Ad attribution carried from the landing site into the app's signup.
 *
 * Ads land on rabbar.africa/...?utm_source=meta&utm_campaign=...&fbclid=...
 * We keep those parameters in memory for this tab (they survive client-side
 * navigation, not a reload) and add them to the "Get started" link, so the
 * app can save which campaign brought the signup. Nothing is written to
 * cookies or storage here.
 */

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
] as const;

let captured: Record<string, string> = {};

/** Remember any attribution parameters in this query string. */
export function captureAttribution(search: string) {
  const params = new URLSearchParams(search);
  const found: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (value) found[key] = value;
  }
  // A new campaign visit replaces the old one, rather than mixing them.
  if (Object.keys(found).length) captured = found;
}

/** Add the remembered attribution parameters to a signup URL. */
export function withAttribution(href: string) {
  if (!Object.keys(captured).length) return href;
  try {
    const url = new URL(href);
    if (url.hostname === "wa.me") return href;
    for (const [key, value] of Object.entries(captured)) {
      url.searchParams.set(key, value);
    }
    return url.toString();
  } catch {
    return href;
  }
}
