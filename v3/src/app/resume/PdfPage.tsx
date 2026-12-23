import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import styles from "./Resume.module.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

// Render once at the enlarged size so zooming never clears the canvas.
const pageWidth = 850;

export default function PdfPage({ file }: { file: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = container.current!;
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty("--scale", String(entry.contentRect.width / pageWidth));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fail = () => setError(true);
  return (
    <div className={styles.page} ref={container} role="region" aria-label="Jaimin Jariwala’s résumé">
      {error ? (
        <p role="alert">Preview unavailable. <a href={file} className="inkLine">Open PDF</a></p>
      ) : (
        <Document file={file} loading={null} onLoadError={fail} className={styles.document}>
          <Page pageNumber={1} width={pageWidth} devicePixelRatio={2} loading={null} onLoadError={fail} onRenderError={fail} />
        </Document>
      )}
    </div>
  );
}
