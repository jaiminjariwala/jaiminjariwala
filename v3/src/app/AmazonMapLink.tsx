"use client";

import { useEffect, useRef } from "react";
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

export function RoleHint() {
  const hand = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const key = "portfolio:role-hint";
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "seen");
    } catch {
      // Storage may be unavailable in private browsing.
    }
    hand.current?.classList.add("showHint");
  }, []);

  return <span ref={hand} aria-hidden="true" className="roleHint" />;
}
