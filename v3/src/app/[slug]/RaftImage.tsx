"use client";

import { useState, type ComponentPropsWithoutRef } from "react";
import { preload } from "react-dom";
import { CLOUD_NAME } from "@/galleryData";
import images from "./raft-images.json";

// The article is at most 550 CSS pixels wide. Use the same candidates for
// preloading and display so a high-density screen never downloads both.
const sizes = "(max-width: 598px) calc(100vw - 48px), 550px";
const assets: Record<string, string> = images;

function preview(file: string) {
  const id = assets[file];
  if (!id) return;
  const url = (width: number) =>
    `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/c_limit,w_${width},q_auto:good,f_auto/${id}`;
  return {
    src: url(550),
    srcSet: [550, 825, 1100].map(w => `${url(w)} ${w}w`).join(", "),
    sizes,
  };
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
