"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./Amazon.module.css";

export function ClosingLine({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const line = ref.current;
    if (!line || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    line.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      line.dataset.reveal = "playing";
      observer.disconnect();
    }, { threshold: 0.8 });
    observer.observe(line);
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={ref} className={styles.closing}>
      {children.split(" ").map((word, index) => (
        <span key={index} style={{ animationDelay: `${index * 70}ms` }}>
          {index > 0 && " "}{word}
        </span>
      ))}
    </p>
  );
}
