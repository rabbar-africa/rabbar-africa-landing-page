"use client";

import type { AnchorHTMLAttributes } from "react";
import { track } from "@/lib/meta";

/**
 * A "Talk to us on WhatsApp" link that records a Meta Contact event
 * (method: whatsapp) when clicked. Opens in a new tab, like every WhatsApp
 * link on the site.
 */
export function WhatsAppCta({
  location,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Where on the site the button is, e.g. "hero" or "pricing-enterprise". */
  location: string;
}) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      {...props}
      onClick={(e) => {
        track("Contact", { method: "whatsapp", location });
        onClick?.(e);
      }}
    />
  );
}
