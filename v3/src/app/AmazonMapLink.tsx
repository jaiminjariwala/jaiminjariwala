"use client";

import { amazonMapUrl } from "@/amazonMap";

export function AmazonMapLink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={amazonMapUrl("")}
      ref={link => {
        // A direct link lets the device hand the tap to its Maps app.
        if (link) link.href = amazonMapUrl(navigator.userAgent, navigator.maxTouchPoints);
      }}
      title="View Amazon Day 1 in Seattle on the map"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
