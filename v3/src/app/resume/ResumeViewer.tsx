"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import styles from "./Resume.module.css";

const file = "/JAIMIN_RESUME.pdf";
const PdfPage = dynamic(() => import("./PdfPage"), { ssr: false });

export function ResumeViewer() {
  const [zoomed, setZoomed] = useState(false);

  return (
    <>
      <nav className={styles.actions} aria-label="Résumé">
        <Link href="/#elsewhere" className={styles.back}>
          <svg width="12" height="14" viewBox="0 0 12 14" fill="none" aria-hidden="true">
            <path d="M8 2.5 3.5 7 8 11.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back home
        </Link>
        <button type="button" aria-label={zoomed ? "Fit to width" : "Zoom in"} onClick={() => setZoomed(!zoomed)}>
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="6" />
            <path d="m13 13 4.5 4.5M6 8.5h5" />
            {!zoomed && <path d="M8.5 6v5" />}
          </svg>
        </button>
        <a href={file} download="Jaimin_Jariwala_Resume.pdf"><span className="inkLine">Download PDF</span></a>
      </nav>
      <div className={styles.viewport} data-zoomed={zoomed}>
        <div className={styles.paper}>
          <PdfPage file={file} />
          <noscript><a className="inkLine" href={file}>Open PDF</a></noscript>
        </div>
      </div>
    </>
  );
}
