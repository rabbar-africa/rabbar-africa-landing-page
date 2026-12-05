/**
 * The visitor's cookie choice.
 *
 * Google Analytics, Google Ads and the Meta Pixel set cookies, which the
 * NDPC's General Application and Implementation Directive (GAID, 2025)
 * expects visitors to accept or decline first. Until the choice is
 * "accepted", none of their scripts loads at all (see CookieConsent).
 *
 * The choice is kept in a cookie on the parent domain (.rabbar.africa), so
 * the web app at app.rabbar.africa reads the same choice and doesn't ask
 * again. internal-web-tool/src/lib/consent.ts reads and writes the same
 * cookie: keep the name, format and version in step.
 *
 * Bump CONSENT_VERSION when what we ask consent for changes (a new tracker,
 * say), so everyone is asked again. Version 2 added the Meta Pixel.
 */

export type ConsentChoice = "accepted" | "declined";

export const CONSENT_COOKIE = "rabbar_consent";
export const CONSENT_VERSION = 2;
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Fired on window when the footer's "Cookie settings" link is clicked. */
export const OPEN_SETTINGS_EVENT = "rabbar:open-cookie-settings";

/** Fired on window whenever the saved choice changes in this tab. */
const CHANGED_EVENT = "rabbar:cookie-consent-changed";

/**
 * Subscribe to the saved choice, for useSyncExternalStore: changes in this
 * tab (saveConsent), and when the tab regains focus, in case the choice was
 * changed on the app or in another tab.
 */
export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CHANGED_EVENT, onChange);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(CHANGED_EVENT, onChange);
    window.removeEventListener("focus", onChange);
  };
}

/**
 * The choice made on this page, for when cookies are blocked: the banner
 * still closes and the choice holds until the page is left.
 */
let memoryChoice: ConsentChoice | null = null;

/** `; domain=.rabbar.africa` on our domains, host-only elsewhere (localhost). */
function cookieDomain() {
  const host = window.location.hostname;
  return host === "rabbar.africa" || host.endsWith(".rabbar.africa")
    ? "; domain=.rabbar.africa"
    : "";
}

/** The saved choice, or null if none has been made. */
export function readConsent(): ConsentChoice | null {
  const value = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
  // "v2.accepted": an older version means asking again.
  const match = value?.match(/^v(\d+)\.(accepted|declined)$/);
  if (match && Number(match[1]) === CONSENT_VERSION) {
    return match[2] as ConsentChoice;
  }
  return memoryChoice;
}

export function saveConsent(choice: ConsentChoice) {
  memoryChoice = choice;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CONSENT_COOKIE}=v${CONSENT_VERSION}.${choice}; max-age=${ONE_YEAR_SECONDS}; path=/${cookieDomain()}; samesite=lax${secure}`;
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

/**
 * Delete the cookies Google Analytics, Google Ads (_ga, _ga_<id>, _gid,
 * _gat, _gcl_*) and the Meta Pixel (_fbp, _fbc) set, on this host and its
 * parent domains, after someone who had accepted changes their mind.
 */
export function clearTrackingCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((name) => /^(_ga|_gid|_gat|_gcl_|_fbp|_fbc)/.test(name));
  const parts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) {
    domains.push(`; domain=.${parts.slice(i).join(".")}`);
  }
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}
