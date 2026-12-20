"use client";

import { type Touch, useRef, useState } from "react";
import { RaftImage, preloadSlide } from "./RaftImage";
import styles from "./RaftGuide.module.css";

type Step = { file: string; group: string; title: string; caption: string };

export function ScreenshotWalkthrough({ subject, folder, steps }: {
  subject: string; folder: "oracle" | "docker"; steps: Step[];
}) {
  const [{ index, previous, ready }, setSlide] = useState({ index: 0, previous: 0, ready: true });
  const touch = useRef<Touch | null>(null);
  const visible = ready ? index : previous;
  const { title, caption } = steps[visible];
  const oracle = folder === "oracle";
  const file = (i: number) => `${folder}/${steps[i].file}.${oracle ? "jpg" : "svg"}`;
  const src = "/media/sharded-raft-kv/" + file(visible);
  const topics = steps.flatMap(({ group }, i) => group === steps[i - 1]?.group ? [] : [{ group, start: i }]);

  function goTo(next: number) {
    if (next < 0 || next >= steps.length || next === index) return;
    // Keep the last decoded image underneath, even when skipping ahead quickly.
    setSlide({ index: next, previous: visible, ready: next === previous });
  }

  return (
    <figure className={styles.reader} aria-label={subject + " screenshots"}
      onKeyDown={e => {
        if (e.target instanceof HTMLSelectElement || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        goTo(index + (e.key === "ArrowLeft" ? -1 : 1));
      }}>
      <a className={styles.screen} data-folder={folder} href={src} target="_blank" rel="noopener"
        title="Open full size" aria-label={`Open ${subject} screenshot full size in a new tab · ${title}`}
        onTouchStart={e => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={e => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const end = e.changedTouches[0];
          const dx = end.clientX - start.clientX;
          if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(end.clientY - start.clientY)) return;
          e.preventDefault();
          goTo(index + (dx < 0 ? 1 : -1));
        }}>
        {(previous === index ? [index] : [previous, index]).map(i => (
          <RaftImage key={i} width={oracle ? 1407 : 3378} height={oracle ? 989 : 2036}
            file={file(i)} alt={i === visible ? subject + " · " + title : ""}
            data-pending={i === index && !ready || undefined}
            onLoad={() => {
              setSlide(s => s.index === i && !s.ready ? { ...s, ready: true } : s);
              if (i === index && i + 1 < steps.length) preloadSlide(file(i + 1));
            }}
            onError={() => setSlide(s => s.index === i ? { ...s, index: s.previous, ready: true } : s)} />
        ))}
      </a>
      <figcaption aria-live="polite">
        <span className={styles.title}>{title}</span>
        <div className={styles.controls} role="group" aria-label={subject + " navigation"}>
          <button type="button" aria-disabled={index === 0}
            onClick={() => goTo(index - 1)} aria-label={"Previous " + subject + " screen"}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
          <label className={styles.count} title="Jump to screenshot">
            <span aria-hidden="true">{visible + 1} / {steps.length}</span>
            <select aria-label={"Choose " + subject + " screenshot"} value={index}
              onChange={e => goTo(Number(e.target.value))}>
              {topics.map(({ group, start }, n) => (
                <optgroup key={group} label={group}>
                  {steps.slice(start, topics[n + 1]?.start).map((step, i) => (
                    <option key={step.file} value={start + i}>{start + i + 1}. {step.title}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="button" aria-disabled={index === steps.length - 1}
            onClick={() => goTo(index + 1)} aria-label={"Next " + subject + " screen"}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
          </button>
        </div>
        <span className={styles.caption}>{caption}</span>
      </figcaption>
    </figure>
  );
}
