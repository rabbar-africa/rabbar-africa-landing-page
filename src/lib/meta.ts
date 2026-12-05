/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Meta Pixel helpers for the landing site.
 *
 * The Pixel itself loads only after the visitor accepts cookies (see
 * CookieConsent). Events fired before then wait in a short queue that the
 * loader sends once the Pixel is ready; if the visitor never accepts, they
 * are never sent. Use the same Pixel ID as the web app: both sites are on
 * rabbar.africa, so Meta's _fbp/_fbc cookies carry across to signup.
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/** Events waiting for the Pixel to load. Kept short: it's only a page's worth. */
export const META_QUEUE = "__rabbarMetaQueue";
const MAX_QUEUED = 20;

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    [META_QUEUE]?: unknown[][];
  }
}

function send(args: unknown[]) {
  if (typeof window === "undefined" || !META_PIXEL_ID) return;
  if (window.fbq) {
    window.fbq(...args);
    return;
  }
  const queue = (window[META_QUEUE] ??= []);
  if (queue.length < MAX_QUEUED) queue.push(args);
}

/** A standard Meta event, e.g. ViewContent or Contact. */
export function track(event: string, params?: Record<string, any>) {
  send(["track", event, params]);
}

/** A custom event, e.g. SignupClick. */
export function trackCustom(event: string, params?: Record<string, any>) {
  send(["trackCustom", event, params]);
}

/**
 * The Pixel loader, run by CookieConsent after Accept: Meta's standard
 * snippet, then the first PageView, then anything queued before it loaded.
 */
export function metaPixelSnippet(pixelId: string) {
  return `
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('consent', 'grant');
    fbq('init', '${pixelId}');
    fbq('track', 'PageView');
    (window.${META_QUEUE} || []).forEach(function (a) { fbq.apply(null, a); });
    window.${META_QUEUE} = [];
  `;
}
