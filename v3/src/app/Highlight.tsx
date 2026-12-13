"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./Highlight.module.css";

export function Highlight({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mark = ref.current;
    if (!mark) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveal = () => mark.classList.remove(styles.pending);
    if (motion.matches || !window.IntersectionObserver) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const width = Array.from(mark.getClientRects()).reduce((sum, line) => sum + line.width, 0);
      mark.style.setProperty("--draw-time", `${Math.min(1000, 350 + width)}ms`);
      reveal();
    }, { rootMargin: "0px 0px -5% 0px" });
    observer.observe(mark);
    motion.addEventListener("change", reveal);
    return () => {
      motion.removeEventListener("change", reveal);
      observer.disconnect();
    };
  }, []);

  return <mark ref={ref} className={`${styles.mark} ${styles.pending}`}>{children}</mark>;
}
