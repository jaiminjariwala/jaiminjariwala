import { useLayoutEffect, useRef, useState } from "react";
import useHorizontalDrag from "./useHorizontalDrag";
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
  const drag = useHorizontalDrag();
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [tiles] = useState(() => Array.from(
    tile.closest('[role="region"]')!.querySelectorAll<HTMLImageElement>("a > img")
  ));
  const [index, setIndex] = useState(() => tiles.indexOf(tile));
  const current = tiles[index];
  const back = useRef<HTMLButtonElement>(null);
  const dismiss = useRef(() => {});

  function step(direction: number) {
    const strip = rail.current!;
    strip.scrollBy({
      left: strip.clientWidth * direction,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useLayoutEffect(() => {
    const viewer = dialog.current!;
    const strip = rail.current!;
    const button = back.current!;
    const album = tile.closest('[role="region"]')!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    viewer.showModal();
    strip.scrollLeft = tiles.indexOf(tile) * strip.clientWidth;
    let hidden = tile;
    const animations: Animation[] = [];
    const stop = () => animations.splice(0).forEach(animation => animation.cancel());

    function transition(closing: boolean) {
      stop();
      const page = Math.max(0, Math.min(tiles.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
      const active = tiles[page];
      const frame = strip.children[page].firstElementChild as HTMLElement;
      if (closing) {
        strip.scrollLeft = page * strip.clientWidth;
        hidden.removeAttribute("data-viewing");
        hidden = active;
        active.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      active.setAttribute("data-viewing", "");
      if (!frame || reduced.matches || !frame.offsetWidth || !active.naturalWidth) {
        if (closing) viewer.close();
        return;
      }
      const rect = active.getBoundingClientRect();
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
        tileFrame(active, frame),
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
    transition(false);
    function resize() {
      stop();
      if (closing) viewer.close();
    }
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      stop();
      hidden.removeAttribute("data-viewing");
      viewer.close();
    };
  }, [tile, tiles]);

  return (
    <dialog ref={dialog} className={styles.viewer} aria-label={current.alt}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }}
      onPointerDown={event => event.stopPropagation()}
      onCancel={event => { event.preventDefault(); dismiss.current(); }}
      onClose={event => {
        if (event.currentTarget.open) return;
        current.closest("a")?.focus({ preventScroll: true });
        onClose();
      }}>
      <div ref={rail} {...drag} className={styles.rail} onScroll={({ currentTarget: strip }) => {
        if (!strip.clientWidth) return;
        const page = Math.round(strip.scrollLeft / strip.clientWidth);
        setIndex(Math.max(0, Math.min(tiles.length - 1, page)));
      }}>
        {tiles.map((image, i) => (
          <div key={image.alt} className={styles.slide} aria-hidden={i !== index}>
            {Math.abs(index - i) <= 1 && <FullPhoto tile={image} active={i === index} />}
          </div>
        ))}
      </div>
      <button ref={back} type="button" className={`${styles.galleryBack} ${styles.viewerBack}`} aria-label="Back to album"
        onClick={() => dismiss.current()}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m11 5-7 7 7 7M4 12h16" />
        </svg>
        Back
      </button>
      {[-1, 1].map(direction => (
        <button key={direction} type="button"
          className={`${styles.step} ${direction < 0 ? styles.previous : styles.next}`}
          aria-label={direction < 0 ? "Previous photo" : "Next photo"}
          disabled={!tiles[index + direction]} onClick={() => step(direction)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
        </button>
      ))}
    </dialog>
  );
}

function FullPhoto({ tile, active }: { tile: HTMLImageElement; active: boolean }) {
  const [ratio, setRatio] = useState(() => tile.naturalWidth / tile.naturalHeight || 3 / 4);
  return (
    <div className={styles.fullPhoto} style={{ width: `min(100%, ${100 * ratio}dvh)`, aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tile.src} alt={tile.alt} draggable={false}
        onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {active && <img src={tile.closest("a")!.href} alt="" decoding="async" draggable={false}
        onError={event => { event.currentTarget.hidden = true; }} />}
    </div>
  );
}
