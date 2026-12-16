"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import type { PortfolioProject, ProjectMedia } from "@/portfolioProjects";
import styles from "./Gallery.module.css";

// The opening photos are eager. Start them together even when the caption
// is below the fold, so the rest of the article never depends on scrolling.
function revealIntro(figure: HTMLElement, items: NodeListOf<HTMLElement>) {
  let cancelled = false;
  let started = false;
  function start() {
    if (cancelled || started) return;
    started = true;
    clearTimeout(timeout);
    // Establish the hidden state even when all images were cached.
    figure.getBoundingClientRect();
    items.forEach((item, index) => {
      item.style.setProperty("--stagger", index * 120 + "ms");
      item.dataset.revealed = "initial";
    });
    const transitions = Array.from(items).flatMap(item => item.getAnimations());
    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (!cancelled) figure.dataset.complete = "";
    });
  }
  // A stalled image must not block reading the article.
  const timeout = window.setTimeout(start, 1200);
  Promise.allSettled(Array.from(figure.querySelectorAll("img"), image => image.decode())).then(start);
  return () => {
    cancelled = true;
    clearTimeout(timeout);
  };
}

// Sequence visible tiles in screen order, which can differ from DOM order on mobile.
function revealGallery(figure: HTMLElement | null) {
  if (!figure) return;
  const items = figure.querySelectorAll<HTMLElement>(`h3, .${styles.tile}, figcaption`);
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(item => item.dataset.revealed = "");
    figure.dataset.complete = "";
    return;
  }
  if (figure.hasAttribute("data-intro")) return revealIntro(figure, items);
  let initial = true;
  let next = 0;
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.sort(({ boundingClientRect: a }, { boundingClientRect: b }) => a.top - b.top || a.left - b.left);
    const now = performance.now();
    for (const { target } of visible) {
      observer.unobserve(target);
      const item = target as HTMLElement;
      item.style.setProperty("--stagger", Math.max(0, next - now) + "ms");
      item.dataset.revealed = initial ? "initial" : "scroll";
      next = Math.max(next, now) + 165;
    }
    initial = false;
  });
  items.forEach(item => observer.observe(item));
  return () => observer.disconnect();
}

function GalleryImage({ item, preview }: { item: ProjectMedia; preview?: "lazy" | "eager" }) {
  const [failed, setFailed] = useState(false);
  const fallback = item.fallbackSrc ?? item.src;
  const src = failed ? fallback : (preview && item.previewSrc ? item.previewSrc : item.src);
  // eslint-disable-next-line @next/next/no-img-element
  const image = <img src={src} alt={item.label} loading={preview ?? "eager"} decoding="async"
    onError={src !== fallback ? () => setFailed(true) : undefined} />;
  return item.frame === "iphone" ? <span className={styles.iphone}>{image}</span> : image;
}

function Preview({ item, paused, expand, stacked }: { item: ProjectMedia; paused: boolean; expand: (time: number) => void; stacked?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const crop = item.previewCrop;
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) { video.pause(); return; }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (visible && !reduced.matches) {
        video.play().catch(() => {});
      } else video.pause();
    };
    const restart = () => {
      video.currentTime = item.previewStart ?? 0;
    };
    const loopExcerpt = () => {
      if (item.previewEnd !== undefined && video.currentTime >= item.previewEnd) restart();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      update();
    }, { threshold: 0.25 });
    reduced.addEventListener("change", update);
    video.addEventListener("loadedmetadata", restart);
    if (item.previewEnd !== undefined) video.addEventListener("timeupdate", loopExcerpt);
    video.addEventListener("ended", restart);
    video.addEventListener("ended", update);
    // A zoomed video can extend well outside its visible tile.
    observer.observe(video.parentElement!);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      video.removeEventListener("loadedmetadata", restart);
      video.removeEventListener("timeupdate", loopExcerpt);
      video.removeEventListener("ended", restart);
      video.removeEventListener("ended", update);
    };
  }, [item.previewStart, item.previewEnd, paused]);

  return (
    <button type="button" className={styles.tile} onClick={() => expand(ref.current?.currentTime ?? 0)}
      style={stacked ? { aspectRatio: item.aspect } : undefined}
      aria-label={"Enlarge " + item.label}>
      {item.type === "video" ?
        <span className={styles.preview} data-focused={crop ? "" : undefined}
          style={crop && {
            width: `min(100%, calc(100cqh * ${crop.width} / ${crop.height}))`,
            aspectRatio: `${crop.width} / ${crop.height}`,
          }}>
          <video ref={ref} muted playsInline preload="none" poster={item.poster} src={item.src}
            style={crop && {
              width: `${100 * crop.sourceWidth / crop.width}%`,
              height: `${100 * crop.sourceHeight / crop.height}%`,
              left: `${-100 * crop.x / crop.width}%`,
              top: `${-100 * crop.y / crop.height}%`,
            }} />
        </span> :
        <GalleryImage item={item} preview={item.previewSrc && !stacked ? "eager" : "lazy"} />}
    </button>
  );
}

type Selection = { item: ProjectMedia; time: number };

function Viewer({ selection: { item, time }, projectId, close }: { projectId: string; selection: Selection; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} data-project={projectId} aria-label={item.label} className={styles.viewer}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.enlarged}>
        {item.type === "image" ?
          <GalleryImage item={item} /> :
          <button type="button" className={styles.video} aria-label={(playing ? "Pause " : "Play ") + item.label}
            onClick={event => {
              const video = event.currentTarget.querySelector("video")!;
              if (video.paused) video.play().catch(() => setFailed(true));
              else video.pause();
            }}>
            <video src={item.src} muted loop playsInline autoPlay poster={item.poster}
              onLoadedMetadata={event => { event.currentTarget.currentTime = item.previewStart ? 0 : time; }}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onError={() => setFailed(true)} />
          </button>}
        <div className={styles.viewerFooter}>
          {failed ? <a href={item.src}>Open recording</a> : item.label}
          <button onClick={close}><span className="inkLine">Close</span></button>
        </div>
      </div>
    </dialog>
  );
}

export function ProjectGallery({ project, children, intro }: { intro?: boolean; project: Pick<PortfolioProject, "id" | "media" | "galleries">; children?: ReactNode }) {
  const [selection, select] = useState<Selection | null>(null);
  return (
    <>
      {project.galleries.map(({ items, caption, heading, layout }, index) => {
        const stacked = layout === "stacked";
        const mosaicFirst = layout === "mosaic-first";
        const tiles = items.map(id => {
          const item = project.media[id];
          return <Preview key={item.src} item={item} paused={!!selection} stacked={stacked}
            expand={time => select({ item, time })} />;
        });
        const hasLead = !mosaicFirst && layout !== "mosaic" && items.length !== 2;
        const mosaic = mosaicFirst ? tiles.slice(0, -1) : hasLead ? tiles.slice(1) : tiles;
        return (
          <Fragment key={caption}>
            <figure ref={revealGallery} data-intro={intro || undefined} className={styles.gallery} data-project={project.id}>
              {heading && <h3>{heading}</h3>}
              {stacked ? tiles : hasLead && tiles[0]}
              {!stacked && mosaic.length > 0 && (
                <div className={styles.mosaic} data-count={items.length}>
                  {mosaic}
                </div>
              )}
              {mosaicFirst && tiles.at(-1)}
              <figcaption>{caption}</figcaption>
            </figure>
            {index === 0 && children}
          </Fragment>
        );
      })}
      {selection && <Viewer projectId={project.id} selection={selection} close={() => select(null)} />}
    </>
  );
}
