"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./RoomDemo.module.css";

const fixtures = [
  { name: "Ceiling light", label: "Ceiling", bit: 2, position: styles.ceiling },
  { name: "Desk lamp", label: "Lamps", bit: 1, position: styles.desk },
];

export function RoomDemo() {
  // The two bits select the same four photographs as RoomPrototype.swift.
  const [lights, setLights] = useState(1);
  const toggle = (bit: number) => setLights(value => value ^ bit);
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
          <div className={styles.controls}>
            {fixtures.map(({ label, bit }) => (
              <button key={label} type="button" aria-pressed={!!(lights & bit)} onClick={() => toggle(bit)}>{label}</button>
            ))}
            <button type="button" aria-label={lights ? "Turn all lights off" : "Turn all lights on"}
              onClick={() => setLights(lights ? 0 : 3)}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none">
                <path d="M9 16c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8Z" fill={lights ? "currentColor" : "none"}/>
                <path d="M9.5 19h5m-4 3h3"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <figcaption aria-live="polite">Bedroom 1 · {["Both lights off", "Desk lamp on", "Ceiling light on", "Both lights on"][lights]}</figcaption>
    </figure>
  );
}
