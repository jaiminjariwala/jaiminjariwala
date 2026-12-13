"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Gemini.module.css";

export function ArticleGuide({ sections }: { sections: string[][] }) {
  const guide = useRef<HTMLDetailsElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const menu = guide.current!;
    const anchors = sections.map(([id]) => document.getElementById(id)!);
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const progress = Math.max(0, Math.min(scrollY / Math.max(max, 1), 1));
      menu.style.setProperty("--progress", String(progress));
      menu.toggleAttribute("data-visible", scrollY > 100);
      if (scrollY <= 100 && menu.open) menu.open = false;
      let index = 0;
      anchors.forEach((anchor, i) => {
        if (anchor.getBoundingClientRect().top <= 120 || progress >= .999) index = i;
      });
      setActive(index);
    }
    function closeOutside(event: PointerEvent) {
      if (!menu.contains(event.target as Node)) menu.open = false;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [sections]);

  return (
    <details ref={guide} className={styles.guide}
      onKeyDown={e => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
      <summary aria-label={"Jump to section, currently " + sections[active][1]}>
        <span aria-hidden="true" /><span key={active}>{sections[active][1]}</span>
      </summary>
      <nav aria-label="Article sections">
        {sections.map(([id, label], index) => (
          <a key={id} href={"#" + id} aria-current={active === index ? "location" : undefined}
            onClick={() => { guide.current!.open = false; }}><span className="inkLine">{label}</span></a>
        ))}
      </nav>
    </details>
  );
}
