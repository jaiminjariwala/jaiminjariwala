"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./Gemini.module.css";

export function FlowPlayer({ children, src, description, zoom }: {
  children: ReactNode; src: string; description: string; zoom: number;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const replay = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const svg = link.current?.querySelector("svg");
    if (!svg || !window.IntersectionObserver || !svg.animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    function clear() {
      svg?.style.removeProperty("visibility");
      animations.splice(0).forEach(animation => animation.cancel());
    }

    function play() {
      clear();
      if (reduced.matches || !svg) return;
      for (const item of svg.querySelectorAll<SVGElement>("[data-start]")) {
        const delay = Number(item.dataset.start);
        if (item instanceof SVGPathElement) {
          const duration = Number(item.dataset.duration);
          const length = item.getTotalLength();
          // Cover the arrowhead until the stroke arrives. Restore dashed paths on completion.
          animations.push(item.animate([
            { strokeDasharray: String(length), strokeDashoffset: length, markerEnd: "none", stroke: "#408afa" },
            { strokeDasharray: String(length), strokeDashoffset: 0, markerEnd: "none", stroke: "#408afa" },
          ], { delay, duration, fill: "backwards", easing: "ease-in-out" }));
          animations.push(item.animate([{ stroke: "#408afa" }, {}], { delay: delay + duration, duration: 650 }));
        } else {
          animations.push(item.animate([
            { opacity: 0, translate: "0 4px" },
            { opacity: 1, translate: "0 0" },
          ], { delay, duration: 380, fill: "backwards", easing: "ease-out" }));
        }
      }
      animations.push(svg.animate([{ scale: String(zoom) }, { scale: "1" }],
        { duration: 3000, easing: "ease-in-out" }));
    }

    if (!reduced.matches) svg.style.visibility = "hidden";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      observer.disconnect();
      play();
    }, { threshold: .25 });
    observer.observe(svg);
    replay.current = () => {
      observer.disconnect();
      link.current?.scrollIntoView({ block: "center", behavior: "instant" });
      play();
    };
    reduced.addEventListener("change", clear);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", clear);
      clear();
    };
  }, [zoom]);

  return (
    <div className={styles.flowPanel}>
      <a ref={link} className={styles.workflow} href={src}
        target="_blank" rel="noopener" aria-label={`Open full-size diagram. ${description}`}>
        {children}
      </a>
      <button className={styles.replayFlow} onClick={() => replay.current()} type="button">
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8a7 7 0 1 1 .5 5M3 3v5h5" />
        </svg>
        Replay
      </button>
    </div>
  );
}
