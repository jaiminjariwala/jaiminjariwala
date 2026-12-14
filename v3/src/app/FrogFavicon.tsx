"use client";

import { useEffect, useRef } from "react";
import frog from "../../public/jaimin-frog.png";

// Cache the small set of poses instead of re-encoding a PNG on every tick.
function makeFrames(face: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const lids = new Path2D("M26 46q24 17 48-1M153 43q24 17 48-1");
  const cache = new Map<number, string>();
  return (degrees: number, closed: boolean) => {
    const key = degrees + (closed ? 30 : 0);
    const cached = cache.get(key);
    if (cached) return cached;

    ctx.clearRect(0, 0, 64, 64);
    ctx.save();
    ctx.translate(32, 32);
    ctx.rotate(degrees * Math.PI / 180);
    // Leave room above the higher eye throughout the tilt.
    ctx.scale(54 / 224, 54 / 224);
    ctx.translate(-112, -112);
    ctx.drawImage(face, 0, 0, 224, 224);
    if (closed) {
      ctx.fillStyle = "#39cb16";
      ctx.beginPath();
      ctx.ellipse(50, 47, 36, 34, 0, 0, Math.PI * 2);
      ctx.moveTo(213, 44);
      ctx.ellipse(177, 44, 36, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#173a10";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.stroke(lids);
    }
    ctx.restore();
    const png = canvas.toDataURL();
    cache.set(key, png);
    return png;
  };
}

export function FrogFavicon() {
  const link = useRef<HTMLLinkElement>(null);
  useEffect(() => {
    // Safari keeps the initial tab icon (WebKit 266426). Leave the PNG
    // in place and avoid generating frames the browser won't display.
    if (/Version\/[\d.]+.*Safari\//.test(navigator.userAgent)) return;

    const icon = link.current!;
    const fallback = icon.href;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const face = new Image();
    let timer: number | undefined;
    let frame: ReturnType<typeof makeFrames>;

    function tick() {
      if (!frame) return;
      const now = performance.now();
      const angle = Math.round(-14 * Math.cos(Math.PI * now / 1400));
      const phase = (now % 3600) / 3600;
      const closed = (phase >= .295 && phase < .335) || (phase >= .945 && phase < .985);
      const png = frame(angle, closed);
      if (icon.href !== png) icon.href = png;
    }

    function sync() {
      window.clearInterval(timer);
      if (reduced.matches || document.hidden) {
        icon.href = fallback;
        return;
      }
      if (!face.src) {
        face.src = "/media/gemini-lite/frog-face.png?v=2";
        return;
      }
      if (!frame) return;
      tick();
      timer = window.setInterval(tick, 40);
    }

    face.onload = () => {
      frame = makeFrames(face);
      sync();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      face.onload = null;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      icon.href = fallback;
    };
  }, []);

  return <link ref={link} rel="icon" href={frog.src} type="image/png" sizes="64x64" />;
}
