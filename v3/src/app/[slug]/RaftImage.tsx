"use client";

import { useState, type ComponentPropsWithoutRef } from "react";
import { preload } from "react-dom";
import { CLOUD_NAME } from "@/galleryData";
import images from "./raft-images.json";
import type { splitDiagram } from "../raft-layers/diagrams";

// The article is at most 550 CSS pixels wide. Use the same candidates for
// preloading and display so a high-density screen never downloads both.
const sizes = "(max-width: 598px) calc(100vw - 48px), 550px";
const assets: Record<string, string> = images;

function preview(file: string, fraction = 1) {
  const id = assets[file];
  if (!id) return;
  const icon = file.endsWith(".png");
  const widths = icon ? [96, 160] : [550, 825, 1100];
  const url = (width: number) =>
    `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/c_limit,w_${width},q_auto:${fraction < 1 ? "best" : "good"},f_auto/${id}`;
  return {
    sizes: fraction === 1 ? sizes : `${Math.ceil(550 * fraction)}px`,
    srcSet: widths.map(w => `${url(w)} ${w}w`).join(", "),
    src: url(widths[0]),
  };
}

// The SVG owns all the borders, paths and text. Position the photos in its
// coordinate system, keeping the original 2.8-unit strokes visible.
export function RaftDiagram({ file, width, height, alt, priority, parts }: Props & {
  parts: ReturnType<typeof splitDiagram>["parts"];
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <RaftImage file={file} width={width} height={height} alt={alt} priority={priority} />;
  const loading = priority ? "eager" : "lazy";
  return (
    <span style={{ display: "block", position: "relative" }} onErrorCapture={() => setFailed(true)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={"/raft-layers/" + file} width={width} height={height} alt={alt}
        loading={loading} fetchPriority={priority ? "high" : undefined} />
      {parts.map(({ file, x, y, width: w, height: h, icon }) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={file + x} {...preview(file, w / width)} alt="" decoding="async" loading={loading}
          style={{
            position: "absolute", objectFit: "contain",
            left: `${x / width * 100}%`, top: `${y / height * 100}%`,
            width: `${w / width * 100}%`, height: `${h / height * 100}%`,
            clipPath: icon ? undefined : `inset(${280 / h}% ${280 / w}% round ${1120 / w}% / ${1120 / h}%)`,
          }} />
      ))}
    </span>
  );
}

export function preloadSlide(file: string) {
  const next = preview(file);
  if (next) preload(next.src, {
    as: "image", imageSrcSet: next.srcSet, imageSizes: next.sizes, fetchPriority: "low",
  });
}

type Props = Pick<ComponentPropsWithoutRef<"img">, "className" | "onLoad" | "onError"> & {
  file: string;
  width: number;
  height: number;
  alt: string;
  priority?: boolean;
};

export function RaftImage({ file, priority, onError, alt, ...props }: Props) {
  const [failed, setFailed] = useState(false);
  const remote = failed ? undefined : preview(file);
  const source = remote ?? { src: "/media/sharded-raft-kv/" + file };
  // Cloudinary handles responsive resizing and format negotiation directly.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} {...source} alt={alt} decoding="async"
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
    onError={remote ? () => setFailed(true) : onError} />;
}
