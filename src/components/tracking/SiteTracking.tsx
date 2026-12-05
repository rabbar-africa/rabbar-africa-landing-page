"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/meta";
import { captureAttribution } from "@/lib/attribution";

/**
 * Runs on every page: remembers ad attribution parameters from the URL, and
 * sends a Meta PageView on client-side navigation. The first page's PageView
 * comes from the Pixel loader itself (CookieConsent), so it isn't counted
 * twice. Nothing is sent to Meta unless the visitor has accepted cookies.
 */
export function SiteTracking() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    captureAttribution(window.location.search);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    track("PageView");
  }, [pathname]);

  return null;
}

/**
 * Meta ViewContent for the page it's rendered on, e.g. the job card page.
 * Queued until the Pixel loads, and dropped if cookies are declined.
 */
export function MetaViewContent({
  name,
  category,
}: {
  name: string;
  category?: string;
}) {
  useEffect(() => {
    track("ViewContent", {
      content_name: name,
      ...(category ? { content_category: category } : {}),
    });
  }, [name, category]);
  return null;
}
