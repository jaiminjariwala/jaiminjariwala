"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import styles from "./DrawStroke.module.css";

type Props = ComponentPropsWithoutRef<"svg"> & {
  strokes: (string | { d: string; start: number; length: number })[];
  duration?: number;
};

export function ShortArrow({ className, label }: { className: string; label?: string }) {
  return (
    <DrawStroke className={className} viewBox="0 0 22 14"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      duration={320} strokes={["M2 7.5Q10 6.5 20 7", "M14 1.5 20 7l-6.5 5.5"]} />
  );
}

export function DrawStroke({ strokes, duration = 420, className = "", ...props }: Props) {
  const drawing = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = drawing.current;
    if (!svg || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    svg.dataset.draw = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.8) return;
      svg.dataset.draw = "active";
      observer.disconnect();
    }, { threshold: 0.8 });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg {...props} ref={drawing} className={`${styles.drawing} ${className}`}>
      {strokes.map((stroke, index) => {
        const { d, start, length } = typeof stroke === "string"
          ? { d: stroke, start: index * duration, length: index ? duration / 2 : duration }
          : stroke;
        return (
          <path key={d} d={d} pathLength="1" style={{
            animationDuration: `${length}ms`,
            animationDelay: `${90 + start}ms`,
          }} />
        );
      })}
    </svg>
  );
}
