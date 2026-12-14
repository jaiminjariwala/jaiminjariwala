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
    function closeViewer() {
      // The dialog's close event arrives after paint. Restore the tile before
      // removing the overlay so there's no frame with both photos hidden.
      hidden.removeAttribute("data-viewing");
      viewer.close();
      stop();
    }
    const mobile = matchMedia("(max-width: 760px)");
    const pageIndex = () => Math.max(0, Math.min(tiles.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
    let pull: { id: number; x: number; y: number; start: number; frame?: HTMLElement; distance: number } | undefined;

    function clearPull() {
      if (!pull) return;
      if (pull.frame) pull.frame.style.transform = "";
      viewer.style.backgroundColor = "";
      button.style.opacity = "";
      pull = undefined;
    }

    function begin(event: PointerEvent) {
      if (!event.isPrimary) {
        settle(false);
        return;
      }
      if (closing || !mobile.matches || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // A phone-sized preview can still send mouse events.
      if (event.pointerType === "mouse") strip.setPointerCapture(event.pointerId);
      pull = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, distance: 0 };
    }

    function track(event: PointerEvent) {
      if (!pull || event.pointerId !== pull.id) return;
      const dx = event.clientX - pull.x;
      const dy = event.clientY - pull.y;
      if (!pull.frame) {
        if (Math.hypot(dx, dy) < 4) return;
        if (dy <= Math.abs(dx) || strip.hasAttribute("data-dragging")) return clearPull();
        const page = pageIndex();
        const frame = strip.children[page].firstElementChild as HTMLElement | null;
        if (!frame) return clearPull();
        pull.frame = frame;
        strip.scrollLeft = page * strip.clientWidth;
        stop();
        // Reveal the current tile's surroundings, even after paging sideways.
        hidden.removeAttribute("data-viewing");
        hidden = tiles[page];
        hidden.scrollIntoView({ block: "nearest", behavior: "instant" });
        hidden.setAttribute("data-viewing", "");
      }
      // Once the pull owns the drag, don't also start horizontal mouse paging.
      if (event.pointerType === "mouse") event.stopPropagation();
      pull.distance = Math.max(0, dy);
      if (reduced.matches) return;
      const progress = Math.min(1, pull.distance / (viewer.clientHeight * .45));
      // Shrink from pickup, then taper off as the pull gets longer.
      const shrink = .42 * pull.distance / (pull.distance + viewer.clientHeight * .34);
      const x = dx * Math.min(1, pull.distance / 40) + pull.frame.offsetWidth * shrink / 2;
      const y = pull.distance + pull.frame.offsetHeight * shrink / 2;
      pull.frame.style.transform = `translate(${x}px, ${y}px) scale(${1 - shrink})`;
      viewer.style.backgroundColor = `color-mix(in srgb, var(--paper) ${100 - progress * 45}%, transparent)`;
      button.style.opacity = String(Math.max(0, 1 - pull.distance / 50));
    }

    function settle(close: boolean) {
      if (!pull?.frame) return clearPull();
      const { frame } = pull;
      const transform = frame.style.transform;
      const backgroundColor = viewer.style.backgroundColor;
      const opacity = button.style.opacity;
      clearPull();
      if (close) closing = true;
      if (reduced.matches || !transform) {
        if (close) closeViewer();
        return;
      }
      // Measure the untransformed frame, then animate directly from the finger's last position.
      const target = close ? tileFrame(hidden, frame) : { transform: "none", clipPath: "inset(0px)" };
      const timing = { duration: close ? 230 : 190, easing: "cubic-bezier(.22,.7,.2,1)", fill: "both" } as const;
      const move = frame.animate([{ transform, clipPath: "inset(0px)" }, target], timing);
      animations.push(move,
        viewer.animate([{ backgroundColor }, { backgroundColor: close ? "transparent" : "var(--paper)" }], timing),
        button.animate([{ opacity }, { opacity: close ? 0 : 1 }], timing),
      );
      move.onfinish = close ? closeViewer : stop;
    }

    function release(event: PointerEvent) {
      if (!pull || event.pointerId !== pull.id) return;
      const flick = pull.distance > 36 && pull.distance / Math.max(1, event.timeStamp - pull.start) > .65;
      settle(event.type === "pointerup" && (pull.distance > Math.min(110, viewer.clientHeight * .14) || flick));
    }

    function transition(closing: boolean) {
      stop();
      const page = pageIndex();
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
        if (closing) closeViewer();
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
      move.onfinish = closing ? closeViewer : stop;
    }
    let closing = false;
    dismiss.current = () => {
      if (closing) return;
      clearPull();
      closing = true;
      transition(true);
    };
    transition(false);
    function resize() {
      clearPull();
      if (closing) closeViewer();
      else stop();
    }
    window.addEventListener("resize", resize);
    strip.addEventListener("pointerdown", begin);
    strip.addEventListener("pointermove", track);
    strip.addEventListener("pointerup", release);
    strip.addEventListener("pointercancel", release);
    strip.addEventListener("lostpointercapture", release);
    return () => {
      strip.removeEventListener("pointerdown", begin);
      strip.removeEventListener("pointermove", track);
      strip.removeEventListener("pointerup", release);
      strip.removeEventListener("pointercancel", release);
      strip.removeEventListener("lostpointercapture", release);
      window.removeEventListener("resize", resize);
      closeViewer();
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
