"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import styles from "./Gemini.module.css";

const inter = localFont({ src: "../inter-latin.woff2", weight: "300 700", display: "swap" });

// Red and green describe the horizontal and vertical refraction of the curved rim.
function lensMap(width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const map = ctx.createImageData(width, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + .5 - Math.max(16, Math.min(width - 16, x + .5));
      const dy = y + .5 - 16;
      const radius = Math.hypot(dx, dy);
      const bend = 110 * Math.pow(Math.min(1, radius / 16), 5) / radius;
      const i = (y * width + x) * 4;
      map.data[i] = 128 - dx * bend;
      map.data[i + 1] = 128 - dy * bend;
      map.data[i + 3] = 255;
    }
  }
  ctx.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

export function ArticleGuide({ sections }: { sections: string[][] }) {
  const guide = useRef<HTMLDivElement>(null);
  const lens = useRef<SVGFEImageElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLElement>(null);
  const listId = useId();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const menu = guide.current!;
    const clip = list.current!.parentElement!;
    let lastWidth = 0;
    const size = () => {
      const width = Math.ceil(label.current!.getBoundingClientRect().width);
      menu.style.setProperty("--list-width", Math.ceil(clip.getBoundingClientRect().width) + "px");
      if (width === lastWidth) return;
      lastWidth = width;
      menu.style.setProperty("--pill", width + "px");
      if (width && CSS.supports("backdrop-filter", "url(#guideLens)")) {
        const map = lensMap(width);
        if (map) {
          lens.current!.setAttribute("href", map);
          menu.style.setProperty("--lens", "url(#guideLens)");
        }
      }
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(label.current!);
    observer.observe(clip, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const menu = guide.current!;
    const anchors = sections.map(([id]) => document.getElementById(id)!);
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const progress = Math.max(0, Math.min(scrollY / Math.max(max, 1), 1));
      menu.style.setProperty("--progress", String(progress));
      menu.toggleAttribute("data-visible", scrollY > 100);
      if (scrollY <= 100) setOpen(false);
      let index = 0;
      anchors.forEach((anchor, i) => {
        if (anchor.getBoundingClientRect().top <= 120 || progress >= .999) index = i;
      });
      setActive(index);
    }
    function closeOutside(event: PointerEvent) {
      if (!menu.contains(event.target as Node)) setOpen(false);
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
    <div ref={guide} className={`${styles.guide} ${inter.className}`} data-open={open}
      onKeyDown={e => {
        if (e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id="guideLens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage ref={lens} width="100%" height="100%" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={listId}
        aria-label={"Jump to section, currently " + sections[active][1]}
        onClick={() => setOpen(!open)}>
        <span ref={label} className={styles.guideLabel}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" strokeWidth="2" aria-hidden="true">
            <circle cx="8" cy="8" r="6" stroke="rgba(0,0,0,.16)" />
            <circle cx="8" cy="8" r="6" stroke="#111" strokeLinecap="round" pathLength="1"
              strokeDasharray="1" strokeDashoffset="calc(1 - var(--progress, 0))" transform="rotate(-90 8 8)" />
          </svg>
          <span key={active}>{sections[active][1]}</span>
        </span>
      </button>
      <div className={styles.guideClip} inert={!open}>
        <nav ref={list} id={listId} aria-label="Article sections"
          onPointerLeave={e => e.currentTarget.removeAttribute("data-hover")}>
          {sections.map(([id, title], index) => (
            <a key={id} href={"#" + id} aria-current={active === index ? "location" : undefined}
              onPointerEnter={event => {
                if (event.pointerType === "touch") return;
                const nav = list.current!;
                nav.style.setProperty("--row", event.currentTarget.offsetTop + "px");
                nav.setAttribute("data-hover", "");
              }}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
                if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
                document.getElementById(id)?.scrollIntoView({
                  behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                });
              }}>
              {active === index && <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16">
                <path d="m2.5 8.5 3.5 3.4 7.5-8.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>}
              {title}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
