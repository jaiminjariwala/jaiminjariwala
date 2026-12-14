import { useLayoutEffect, useRef } from "react";
import styles from "./Travel.module.css";

// Map the uncropped photo to the exact portion visible in the grid's object-fit: cover tile.
function tileFrame(tile: HTMLImageElement, photo: HTMLElement) {
  const from = tile.getBoundingClientRect();
  const to = photo.getBoundingClientRect();
  const scale = Math.max(from.width / to.width, from.height / to.height);
  const [x, y] = getComputedStyle(tile).objectPosition.split(" ").map(value => parseFloat(value) / 100);
  const dx = to.width - from.width / scale;
  const dy = to.height - from.height / scale;
  const left = from.left - dx * x * scale;
  const top = from.top - dy * y * scale;
  return {
    transform: `translate(${left - to.left}px, ${top - to.top}px) scale(${scale})`,
    clipPath: `inset(${dy * y}px ${dx * (1-x)}px ${dy * (1-y)}px ${dx * x}px)`,
  };
}

export function PhotoViewer({ tile, onClose }: {
  tile: HTMLImageElement;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const dismiss = useRef(() => {});

  useLayoutEffect(() => {
    const viewer = dialog.current!;
    const frame = photo.current!;
    const button = back.current!;
    const album = tile.closest('[role="region"]')!;
    const mobile = matchMedia("(max-width: 760px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    viewer.showModal();
    const animations: Animation[] = [];
    const stop = () => animations.splice(0).forEach(animation => animation.cancel());

    function transition(closing: boolean) {
      stop();
      if (reduced.matches || !frame.offsetWidth || !tile.naturalWidth) {
        if (closing) viewer.close();
        return;
      }
      const rect = tile.getBoundingClientRect();
      const target = frame.getBoundingClientRect();
      const grid = album.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const zoom = Math.min(target.width / rect.width, target.height / rect.height);
      const transformOrigin = `${x - grid.left}px ${y - grid.top}px`;
      const timing: KeyframeAnimationOptions = {
        duration: closing ? 180 : 210,
        direction: closing ? "reverse" : "normal",
        easing: "cubic-bezier(.32,0,.22,1)",
        fill: "both",
      };
      const move = frame.animate([
        tileFrame(tile, frame),
        { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px)" },
      ], timing);
      animations.push(move,
        album.animate([
          { transformOrigin, transform: "none" },
          { transformOrigin,
            transform: `translate(${target.left + target.width/2 - x}px, ${target.top + target.height/2 - y}px) scale(${zoom})` },
        ], timing),
        viewer.animate([{ backgroundColor: "transparent" }, { backgroundColor: "var(--paper)" }], timing),
        button.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], timing),
      );
      move.onfinish = () => {
        stop();
        if (closing) viewer.close();
      };
    }
    let closing = false;
    dismiss.current = () => {
      if (closing) return;
      closing = true;
      transition(true);
    };
    tile.setAttribute("data-viewing", "");
    transition(false);
    function resize() {
      stop();
      if (!mobile.matches || closing) viewer.close();
    }
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      stop();
      tile.removeAttribute("data-viewing");
      viewer.close();
    };
  }, [tile]);

  return (
    <dialog ref={dialog} className={styles.viewer} aria-label={tile.alt}
      onPointerDown={event => event.stopPropagation()}
      onCancel={event => { event.preventDefault(); dismiss.current(); }}
      onClose={event => { if (!event.currentTarget.open) onClose(); }}>
      <div ref={photo} className={styles.fullPhoto} style={{
        width: tile.naturalWidth ? `min(100%, ${100 * tile.naturalWidth / tile.naturalHeight}dvh)` : "100%",
        aspectRatio: tile.naturalWidth ? `${tile.naturalWidth}/${tile.naturalHeight}` : "3/4",
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tile.src} alt={tile.alt} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tile.closest("a")!.href} alt="" decoding="async"
          onError={event => { event.currentTarget.hidden = true; }} />
      </div>
      <button ref={back} type="button" className={`${styles.galleryBack} ${styles.viewerBack}`} aria-label="Back to album"
        onClick={() => dismiss.current()}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m11 5-7 7 7 7M4 12h16" />
        </svg>
        Back
      </button>
    </dialog>
  );
}
