"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Photo, PhotoSection } from "@/galleryData";
import { PhotoViewer } from "./PhotoViewer";
import { GlassFolder } from "./GlassFolder";
import {
  folders,
  getSectionBySlug,
  getCloudinaryUrl,
  getPhotoId,
  getPhotoPosition,
} from "@/galleryData";
import { photoFramePath } from "./photoFrame";
import styles from "./Travel.module.css";
import usePhotoEntrance from "./usePhotoEntrance";
import useHorizontalDrag from "./useHorizontalDrag";

function Compass() {
  const rim = useId();
  return (
    <svg className={styles.compass} viewBox="0 0 48 48" aria-hidden="true">
      <linearGradient id={rim} x2="30%" y2="100%">
        <stop stopColor="#adb4bc" />
        <stop offset=".4" stopColor="#eef2f5" />
        <stop offset="1" stopColor="#636975" />
      </linearGradient>
      <circle cx="24" cy="24" r="23" fill={`url(#${rim})`} />
      <circle cx="24" cy="24" r="20" fill="#fafafa" stroke="#9ca2a9" />
      {Array.from({ length: 40 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 9} 24 24)`} stroke="#68727e"
          d={i % 5 ? "M24 5v2" : "M24 5v5"} />
      ))}
      <g className={styles.needle}>
        <path fill="#ed3235" d="M24 6 28 24H20Z" />
        <path fill="#525962" d="M24 42 28 24H20Z" />
        <circle cx="24" cy="24" r="2.4" fill="white" stroke="#92979d" />
      </g>
    </svg>
  );
}

function PhotoPrint({
  photo,
  index,
  title,
  frameId,
}: {
  photo: Photo;
  index: number;
  title: string;
  frameId: string;
}) {
  const ref = usePhotoEntrance();
  return (
    <a
      ref={ref}
      className={styles.photoPrint}
      href={getCloudinaryUrl(getPhotoId(photo), 2400)}
      target="_blank"
      rel="noreferrer"
      aria-label={`View ${title} photo ${index + 1} full size`}
    >
      <svg className={styles.photoRim} viewBox="0 0 240 300" aria-hidden="true">
        <use href={`#${frameId}`} />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getCloudinaryUrl(getPhotoId(photo), 800)}
        alt={`${title}, photo ${index + 1}`}
        loading="lazy"
        style={{ objectPosition: getPhotoPosition(photo) }}
      />
    </a>
  );
}

function PhotoStrip({ section }: { section: PhotoSection }) {
  const frameId = useId();
  const drag = useHorizontalDrag();
  const [tile, setTile] = useState<HTMLImageElement | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only the horizontal desktop strip needs its own keyboard scroll target.
    const strip = matchMedia("(min-width: 761px)");
    function updateTabStop() {
      if (strip.matches) grid.current?.setAttribute("tabindex", "0");
      else grid.current?.removeAttribute("tabindex");
    }
    updateTabStop();
    strip.addEventListener("change", updateTabStop);
    return () => strip.removeEventListener("change", updateTabStop);
  }, []);

  return (
    <div
      className={styles.photoGrid}
      ref={grid}
      role="region"
      aria-label={`${section.title} photographs`}
      {...drag}
      onClick={event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
            event.shiftKey || event.altKey || !matchMedia("(max-width: 760px)").matches) return;
        const image = (event.target as Element).closest("a")?.querySelector("img");
        if (!image) return;
        event.preventDefault();
        setTile(image);
      }}
    >
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <path id={frameId} d={photoFramePath} fill="white" stroke="#dededb"
            strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
        </defs>
      </svg>
      {tile && <PhotoViewer tile={tile} onClose={() => setTile(null)} />}
      {section.photos.map((photo, index) => (
        <PhotoPrint
          key={`${getPhotoId(photo)}-${index}`}
          photo={photo}
          index={index}
          title={section.title}
          frameId={frameId}
        />
      ))}
    </div>
  );
}

export default function Travel() {
  const [slug, setSlug] = useState<string | null>(null);
  const [returningFrom, setReturningFrom] = useState<string | null>(null);
  const openedHere = useRef(false);
  const gallery = useRef<HTMLDivElement>(null);
  const section = getSectionBySlug(slug);

  // Safari can show keyboard rings when the dialog or returning folder takes focus.
  useEffect(() => {
    function updateInput(event: Event) {
      gallery.current?.toggleAttribute("data-keyboard", event.type === "keydown");
    }
    document.addEventListener("keydown", updateInput, true);
    document.addEventListener("pointerdown", updateInput, true);
    return () => {
      document.removeEventListener("keydown", updateInput, true);
      document.removeEventListener("pointerdown", updateInput, true);
    };
  }, []);

  // Honor album bookmarks, modified clicks and browser Back/Forward.
  useEffect(() => {
    function syncAlbum() {
      const next = getSectionBySlug(window.location.hash.slice(1));
      if (next) setReturningFrom(next.slug);
      setSlug(next?.slug ?? null);
    }
    syncAlbum();
    window.addEventListener("hashchange", syncAlbum);
    return () => window.removeEventListener("hashchange", syncAlbum);
  }, []);

  function openAlbum(id: string) {
    openedHere.current = true;
    window.history.pushState(null, "", "#" + id);
    setReturningFrom(id);
    setSlug(id);
  }

  return (
    <div ref={gallery} className={styles.gallery}>
      {section ? (
        <div className={styles.openAlbum}>
          <Link prefetch={false}
            className={styles.galleryBack}
            href="/travel"
            aria-label="Back to Travel"
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey ||
                  event.shiftKey || event.altKey) return;
              event.preventDefault();
              if (openedHere.current) window.history.back();
              else window.history.replaceState(null, "", "/travel");
              setSlug(null);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m11 5-7 7 7 7M4 12h16" />
            </svg>
            Back
          </Link>
          <header>
            <h2 className={styles.sectionHeading}>{section.title}</h2>
            <div className={styles.galleryDate}>
              {section.dateRange} · {section.photos.length} photos
            </div>
          </header>
          <PhotoStrip key={section.slug} section={section} />
        </div>
      ) : (
        <>
          <p>Photos from places I&apos;ve visited. I just love <span style={{ whiteSpace: "nowrap" }}>traveling <Compass /></span></p>
          <nav className={styles.folderGrid} aria-label="Travel albums">
            {folders.map((folder) => (
              <GlassFolder key={folder.slug} {...folder}
                returningFrom={returningFrom} onOpen={openAlbum} />
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
