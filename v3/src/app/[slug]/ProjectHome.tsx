"use client";

import { animate } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef } from "react";

export function ProjectHome() {
  const link = useRef<HTMLAnchorElement>(null);
  const stem = useRef<SVGPathElement>(null);

  useEffect(() => {
    const home = link.current!;
    const letter = stem.current!;
    const desktop = matchMedia("(min-width: 961px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scrolled = false;
    let hovering = false;
    let compact = false;
    let progress = 0;
    let animation: ReturnType<typeof animate> | undefined;

    // Keep the middle of the l connected as its ends swing to the right.
    function draw(t: number) {
      progress = t;
      const x = 6 + 5 * t;
      const half = 4.47 - 0.12 * t;
      letter.setAttribute("d", `M${x + 4.5 * t} ${6 - half} L${x} 6 L${x + 4.5 * t} ${6 + half}`);
      letter.setAttribute("stroke-width", String(1.19 + 0.47 * t));
    }

    function update() {
      // Separate thresholds keep small movements near the top from flickering.
      if (scrollY > 24) scrolled = true;
      if (scrollY <= 8) scrolled = false;
      const next = desktop.matches && scrolled && !hovering && !home.matches(":focus-visible");
      if (next === compact) return;
      compact = next;
      home.toggleAttribute("data-compact", compact);
      animation?.stop();
      const target = compact ? 1 : 0;
      if (reduced.matches || !desktop.matches) draw(target);
      else animation = animate(progress, target, {
        type: "spring", stiffness: 625, damping: 50, restDelta: 0.001, onUpdate: draw,
      });
    }

    function enter(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      hovering = true;
      update();
    }
    function leave() {
      hovering = false;
      update();
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    desktop.addEventListener("change", update);
    home.addEventListener("pointerenter", enter);
    home.addEventListener("pointerleave", leave);
    home.addEventListener("focus", update);
    home.addEventListener("blur", update);
    return () => {
      animation?.stop();
      window.removeEventListener("scroll", update);
      desktop.removeEventListener("change", update);
      home.removeEventListener("pointerenter", enter);
      home.removeEventListener("pointerleave", leave);
      home.removeEventListener("focus", update);
      home.removeEventListener("blur", update);
    };
  }, []);

  return (
    <Link ref={link} href="/" className="home" aria-label="Jaimin Jariwala">
      <span className="inkLine">
        <span className="nameStart">Jaimin Jariwa</span>
        <span className="nameStem">l<svg width="12" height="12" aria-hidden="true">
          <path ref={stem} d="M6 1.53 L6 6 L6 10.47" fill="none" stroke="currentColor"
            strokeWidth="1.19" strokeLinecap="round" strokeLinejoin="round" />
        </svg></span>
        <span className="nameEnd">a</span>
      </span>
    </Link>
  );
}
