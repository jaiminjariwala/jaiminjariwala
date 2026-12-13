"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import type { PortfolioProject, ProjectMedia } from "@/portfolioProjects";
import styles from "./Gallery.module.css";

function GalleryImage({ item, lazy }: { item: ProjectMedia; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  const image = <img src={item.src} alt={item.label} loading={lazy ? "lazy" : "eager"} />;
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
        <GalleryImage item={item} lazy />}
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

export function ProjectGallery({ project, children }: { project: Pick<PortfolioProject, "id" | "media" | "galleries">; children?: ReactNode }) {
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
            <figure className={styles.gallery} data-project={project.id}>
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
