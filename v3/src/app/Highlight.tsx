"use client";

import { useLayoutEffect, useRef } from "react";

export function Highlight({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mark = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mark || motion.matches || !window.IntersectionObserver) return;

    // A sliced background continues the stroke across wrapped lines.
    const width = Array.from(mark.getClientRects()).reduce((sum, line) => sum + line.width, 0);
    const stroke = mark.animate(
      [{ backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%" }],
      { duration: Math.min(1000, 350 + width), delay: 160, easing: "ease-in-out", fill: "backwards" },
    );
    stroke.pause();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      stroke.play();
    }, { rootMargin: "0px 0px -5% 0px" });
    observer.observe(mark);

    const stop = () => {
      observer.disconnect();
      stroke.cancel();
    };
    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, []);

  return <mark ref={ref}>{children}</mark>;
}
