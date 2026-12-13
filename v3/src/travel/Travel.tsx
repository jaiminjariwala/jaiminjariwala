"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Photo, PhotoSection } from "@/galleryData";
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
  return (
    <div
      className={styles.photoGrid}
      tabIndex={0}
      role="region"
      aria-label={`${section.title} photographs, drag or scroll horizontally`}
      {...drag}
    >
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <path id={frameId} d={photoFramePath} fill="white" stroke="#dededb"
            strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
        </defs>
      </svg>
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
  const section = getSectionBySlug(slug);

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
    <div className={styles.gallery}>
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
          <p>Photos from places I&apos;ve visited. I just love traveling 🧭</p>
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
