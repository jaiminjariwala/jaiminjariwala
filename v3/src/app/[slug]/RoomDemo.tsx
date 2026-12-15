"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./RoomDemo.module.css";

const fixtures = [
  { name: "Ceiling light", label: "Ceiling", bit: 2, position: styles.ceiling },
  { name: "Desk lamp", label: "Lamps", bit: 1, position: styles.desk },
];

// Sample only the patch under a pill. A curved rim pulls the image inward
// more strongly near the edge, leaving the label and center undistorted.
function drawLens(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const room = photo.getBoundingClientRect();
  const pill = canvas.getBoundingClientRect();
  if (!ctx || !room.width || !pill.width || !photo.naturalWidth) return;
  const density = Math.min(devicePixelRatio, 3);
  const w = canvas.width = Math.round(pill.width * density);
  const h = canvas.height = Math.round(pill.height * density);
  // Bedroom images use object-fit: cover and object-position: center top.
  const scale = photo.naturalWidth / room.width;
  ctx.drawImage(photo, (pill.x - room.x) * scale, (pill.y - room.y) * scale,
    pill.width * scale, pill.height * scale, 0, 0, w, h);
  const source = ctx.getImageData(0, 0, w, h);
  const output = ctx.createImageData(w, h);
  const pixels = new Uint32Array(source.data.buffer);
  const result = new Uint32Array(output.data.buffer);
  const radius = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + .5 - Math.max(radius, Math.min(w - radius, x + .5));
      const dy = y + .5 - radius;
      const distance = Math.hypot(dx, dy) / radius;
      if (distance > 1) continue;
      const bend = .55 * distance ** 4;
      result[y * w + x] = pixels[Math.round(y - dy * bend) * w + Math.round(x - dx * bend)];
    }
  }
  ctx.putImageData(output, 0, 0);
}

function Controls({ lights, toggle }: { lights: number; toggle: (bit: number) => void }) {
  const controls = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = controls.current!;
    const photo = row.parentElement!.querySelector<HTMLImageElement>('img[data-visible="true"]')!;
    const lenses = row.querySelectorAll("canvas");
    const draw = () => lenses.forEach(canvas => drawLens(canvas, photo));
    const resize = new ResizeObserver(draw);
    resize.observe(row);
    resize.observe(photo);
    photo.addEventListener("load", draw);
    draw();
    return () => {
      photo.removeEventListener("load", draw);
      resize.disconnect();
    };
  }, [lights]);
  const reduced = useReducedMotion();
  const [bubble, setBubble] = useState({ x: 0, width: 0, rotateX: 0, rotateY: 0, target: "" });
  const show = (button: HTMLButtonElement) => setBubble({
    x: button.offsetLeft, width: button.offsetWidth, rotateX: 0, rotateY: 0, target: button.value,
  });
  const hide = () => setBubble(previous => ({ ...previous, target: "" }));
  return (
    <div ref={controls} className={styles.controls}
      onPointerMove={event => {
        if (event.pointerType === "touch" || reduced) return;
        const button = (event.target as HTMLElement).closest("button");
        if (!button) return;
        const rect = button.getBoundingClientRect();
        setBubble(previous => ({ ...previous, rotateX: (0.5 - (event.clientY - rect.top) / rect.height) * 10,
          rotateY: ((event.clientX - rect.left) / rect.width - 0.5) * 10 }));
      }}
      onPointerLeave={hide}>
      <motion.span className={styles.bubble} aria-hidden="true" initial={false}
        animate={{ x: bubble.x, width: bubble.width, opacity: bubble.target ? 1 : 0,
          rotateX: bubble.rotateX, rotateY: bubble.rotateY }}
        transition={reduced ? { duration: 0 } : {
          type: "spring", stiffness: 500, damping: 35, opacity: { duration: .14 },
          ...(bubble.target ? {} : { x: { duration: 0 }, width: { duration: 0 } }),
        }} />
      {[...fixtures, { label: "All", name: lights ? "Turn all lights off" : "Turn all lights on", bit: 0 }].map(({ label, bit, name }) => (
        <button key={label} value={label} data-lit={bubble.target === label} type="button" aria-label={bit ? undefined : name}
          aria-pressed={bit ? !!(lights & bit) : undefined}
          onPointerEnter={e => { if (e.pointerType !== "touch") show(e.currentTarget); }}
          onPointerDown={e => show(e.currentTarget)}
          onPointerUp={e => { if (e.pointerType === "touch") hide(); }}
          onPointerCancel={hide}
          onFocus={e => { if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget); }}
          onBlur={hide}
          onClick={() => toggle(bit)}>
          <canvas className={styles.lens} aria-hidden="true" />
          <span className={styles.label}>{bit ? label : (
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none">
              <path d="M9 16c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8Z" fill={lights ? "currentColor" : "none"}/>
              <path d="M9.5 19h5m-4 3h3"/>
            </svg>
          )}</span>
        </button>
      ))}
    </div>
  );
}

export function RoomDemo() {
  // The two bits select the same four photographs as RoomPrototype.swift.
  const [lights, setLights] = useState(1);
  const toggle = (bit: number) => setLights(value => bit ? value ^ bit : value ? 0 : 3);
  return (
    <figure className={styles.demo}>
      <div className={styles.device}>
        <div className={styles.room} role="group" aria-label="Bedroom 1 lighting simulation">
          {["00", "01", "10", "11"].map((state, index) => (
            <Image key={state} alt="" fill unoptimized src={`/media/apple-homeview-simulator/bedroom-${state}.webp`}
              className={styles.photo} data-visible={lights === index} />
          ))}
          {fixtures.map(({ name, bit, position }) => (
            <button type="button" key={name} className={position} aria-label={name}
              aria-pressed={!!(lights & bit)} onClick={() => toggle(bit)} />
          ))}
          <Controls lights={lights} toggle={toggle} />
        </div>
      </div>
      <figcaption aria-live="polite">Bedroom 1 · {["Both lights off", "Desk lamp on", "Ceiling light on", "Both lights on"][lights]}</figcaption>
    </figure>
  );
}
