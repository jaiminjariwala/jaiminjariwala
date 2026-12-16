"use client";

import { useEffect, useRef } from "react";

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
