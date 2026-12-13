"use client";

import css from "./Travel.module.css";
import localFont from "next/font/local";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import type { AnimationPlaybackControls } from "framer-motion";
import type { GalleryFolder } from "@/galleryData";

const inter = localFont({ src: "../app/inter-latin.woff2", weight: "300 700", display: "swap" });

export function GlassFolder({
  title,
  count,
  images,
  slug,
  returningFrom,
  onOpen,
}: GalleryFolder & {
  returningFrom: string | null;
  onOpen?: (slug: string) => void;
}) {
  const gradientId = `travel-folder-${slug}`;
  const entranceRef = useRef<HTMLAnchorElement>(null);
  const returning = returningFrom === slug;
  const reducedMotion = useReducedMotion();
  const [returningOpen, setReturningOpen] = useState(returning);
  const [isHovered, setIsHovered] = useState(false);
  const isOpen = !reducedMotion && (returningOpen || isHovered);

  useLayoutEffect(() => {
    const card = entranceRef.current;
    if (!returning || !card) return;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });

    // Paint the open pose first, then let the same transitions used on hover
    // fold the photos and front panel back into place.
    const timer = window.setTimeout(() => setReturningOpen(false), 90);
    return () => window.clearTimeout(timer);
  }, [returning]);

  useEffect(() => {
    if (returningFrom) return;
    const card = entranceRef.current;
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    if (window.matchMedia("(max-width: 760px)").matches) return;
    let progress = 0;
    let animation: AnimationPlaybackControls | undefined;
    const render = (value: number) => {
      progress = Math.max(0, Math.min(1, value));
      const remaining = 1 - progress;
      card.style.opacity = String(0.4 + progress * 0.6);
      card.style.transform = `scale(${1 - remaining * 0.04})`;
      card.style.filter = `blur(${remaining ** 3 * 4}px)`;
    };
    render(0);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(card);
          animation?.stop();
          animation = animate(progress, 1, {
            duration: 0.2,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: render,
            onComplete: () => {
              card.style.removeProperty("opacity");
              card.style.removeProperty("transform");
              card.style.removeProperty("filter");
            },
          });
        });
      },
      { threshold: 0.01, rootMargin: "0px" },
    );
    observer.observe(card);
    return () => {
      observer.disconnect();
      animation?.stop();
      card.style.removeProperty("opacity");
      card.style.removeProperty("transform");
      card.style.removeProperty("filter");
    };
  }, [returningFrom]);
  const folderImages = Array.from(
    { length: 4 },
    (_, index) => images[index] ?? null,
  );

  return (
    <a
      ref={entranceRef}
      href={`/travel#${slug}`}
      onClick={
        onOpen
          ? (event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              onOpen(slug);
            }
          : undefined
      }
      className={css.folderCard}
    >
      <div
        className={`${css.folderVisual} ${inter.className}`}
        style={styles.folderAnchor}
        onMouseEnter={() => {
          // Touch taps synthesize mouseenter right before the click, which
          // briefly flashed the fan-out on phones. Only hover-capable
          // pointers get the animation.
          if (!returningOpen && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            setIsHovered(true);
          }
        }}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Scale the outline with the panel so smaller folders retain their corners. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 185 142"
          preserveAspectRatio="none"
          style={styles.backPlate}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#78cff7" />
              <stop offset="58%" stopColor="#60c0ec" />
              <stop offset="100%" stopColor="#49afdf" />
            </linearGradient>
          </defs>
          <path
            d="M 0 31 C 0 23 5 16 13 16 L 52 16 C 57 16 62 18 66 21 L 73 27 C 76 30 80 31 86 31 L 177 31 C 182 31 185 35 185 39 L 185 130 C 185 137 180 142 173 142 L 12 142 C 5 142 0 137 0 130 Z"
            fill={`url(#${gradientId})`}
          />
        </svg>
        <div style={styles.backPlateInnerShadow} />
        <div style={styles.paperStackShadow} />

        <div
          style={{
            ...styles.paper,
            ...styles.paperFarLeft,
            backgroundImage: folderImages[0]
              ? `url(${folderImages[0]})`
              : styles.emptyPaperBackground,
            transform: isOpen
              ? "translate(-50%, -3.875rem) translateX(-1.25rem) rotateZ(-40deg)"
              : "translate(-50%, 1rem) translateX(-1.125rem) rotateZ(-8deg)",
          }}
        />

        <div
          style={{
            ...styles.paper,
            ...styles.paperInnerLeft,
            backgroundImage: folderImages[1]
              ? `url(${folderImages[1]})`
              : styles.emptyPaperBackground,
            transform: isOpen
              ? "translate(-50%, -4.5rem) translateX(-0.125rem) rotateZ(-22deg)"
              : "translate(-50%, 0.625rem) translateX(-0.375rem) rotateZ(-2deg)",
          }}
        />

        <div
          style={{
            ...styles.paper,
            ...styles.paperInnerRight,
            backgroundImage: folderImages[2]
              ? `url(${folderImages[2]})`
              : styles.emptyPaperBackground,
            transform: isOpen
              ? "translate(-50%, -4.5rem) translateX(0.125rem) rotateZ(22deg)"
              : "translate(-50%, 0.625rem) translateX(0.375rem) rotateZ(2deg)",
          }}
        />

        <div
          style={{
            ...styles.paper,
            ...styles.paperFarRight,
            backgroundImage: folderImages[3]
              ? `url(${folderImages[3]})`
              : styles.emptyPaperBackground,
            transform: isOpen
              ? "translate(-50%, -3.875rem) translateX(1.25rem) rotateZ(40deg)"
              : "translate(-50%, 1rem) translateX(1.125rem) rotateZ(8deg)",
          }}
        />

        <div style={styles.glassPerspectiveWrapper}>
          <div
            style={{
              ...styles.glassShape,
              transform: isOpen ? "rotateX(-24deg)" : "rotateX(0deg)",
            }}
          >
            {slug === "seattle" && (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "52%",
                  transform: "translate(-50%, -50%)",
                  width: "84%",
                  textAlign: "center",
                  fontWeight: 400,
                  fontSize: "1.3125rem",
                  lineHeight: 1.05,
                  letterSpacing: "-0.01em",
                  // Deeper saturated blue matching the printed logo in the
                  // reference folder image.
                  color: "#2183c8",
                  WebkitTextStroke: "0.03125rem #2183c8",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              >
                Summer internship at{" "}
                <span
                  style={{
                    fontFamily: "var(--font-short-stack), cursive",
                    WebkitTextStroke: "0.125rem #2183c8",
                  }}
                >
                  Amazon
                </span>
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            ...styles.groundShadow,
            opacity: isOpen ? 0.34 : 0.2,
            transform: `translateX(-50%) scale(${isOpen ? 1.08 : 1})`,
          }}
        />
      </div>

      <p className={css.folderTitle}>
        {title}
      </p>
      <p className={css.folderCount}>
        {count}
      </p>
    </a>
  );
}

const styles = {
  folderAnchor: {
    position: "relative",
    width: "11.5625rem",
    height: "9.9375rem",
    perspective: "34.375rem",
    cursor: "pointer",
  },
  backPlate: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: "100%",
    height: "95%",
    border: "none",
    overflow: "visible",
    filter: "drop-shadow(0 0.4375rem 0.875rem rgba(12, 40, 63, 0.24))",
    zIndex: 1,
  },
  paper: {
    position: "absolute",
    left: "50%",
    top: "1.8125rem",
    borderRadius: "0.1875rem",
    backgroundColor: "#f7f5ea",
    borderStyle: "solid",
    borderWidth: "0.375rem 0.375rem 1.25rem 0.375rem",
    borderColor: "#ffffff",
    backgroundOrigin: "content-box",
    backgroundClip: "content-box",
    boxShadow: "0 0.25rem 0.75rem rgba(0,0,0,0.16)",
    transition: "all 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
    transformOrigin: "bottom center",
    transformStyle: "preserve-3d",
    overflow: "hidden",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    zIndex: 3,
  },
  emptyPaperBackground:
    "linear-gradient(135deg, #f8fbff 0%, #edf4fb 48%, #dfeaf4 100%)",
  paperFarLeft: { width: "5.125rem", height: "6rem", zIndex: 3 },
  paperInnerLeft: { width: "5.375rem", height: "6.375rem", zIndex: 4 },
  paperInnerRight: { width: "5.375rem", height: "6.375rem", zIndex: 5 },
  paperFarRight: { width: "5.125rem", height: "6rem", zIndex: 6 },
  backPlateInnerShadow: {
    position: "absolute",
    top: "2.5625rem",
    left: "0rem",
    right: "0rem",
    height: "3.5rem",
    borderRadius: "0.625rem 0.625rem 0 0",
    background:
      "linear-gradient(to bottom, rgba(20,90,140,0.38) 0%, rgba(20,90,140,0.12) 55%, transparent 100%)",
    filter: "blur(0.3125rem)",
    zIndex: 2,
    pointerEvents: "none",
  },
  paperStackShadow: {
    position: "absolute",
    top: "2.375rem",
    left: "0.9375rem",
    right: "0.9375rem",
    height: "1.5rem",
    borderRadius: "0.625rem",
    background:
      "linear-gradient(to top, rgba(13, 43, 67, 0.32) 0%, rgba(13, 43, 67, 0.15) 45%, rgba(13, 43, 67, 0) 100%)",
    filter: "blur(0.1125rem)",
    zIndex: 2,
    pointerEvents: "none",
  },
  glassPerspectiveWrapper: {
    position: "absolute",
    bottom: "0rem",
    width: "100%",
    height: "69%",
    zIndex: 10,
    transformStyle: "preserve-3d",
  },
  glassShape: {
    width: "100%",
    height: "100%",
    position: "absolute",
    bottom: 0,
    background:
      "linear-gradient(180deg, #76c8ef 0%, #6cc3ec 56%, #62bce6 100%)",
    border: "none",
    borderRadius: "0.75rem",
    overflow: "hidden",
    transformOrigin: "bottom center",
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
    transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
    boxShadow:
      "inset 0 0.0625rem 0 rgba(255,255,255,0.42), 0 0.1875rem 0.5rem rgba(12, 40, 63, 0.1)",
  },
  groundShadow: {
    position: "absolute",
    bottom: "-1.625rem",
    left: "50%",
    width: "74%",
    height: "1rem",
    background:
      "radial-gradient(ellipse at center, rgba(0,0,0,0.42) 0%, transparent 70%)",
    filter: "blur(0.5rem)",
    transition: "all 0.6s ease",
    zIndex: 0,
  },
} as const;
