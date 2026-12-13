import { DrawStroke } from "./DrawStroke";
import styles from "./ParentHeading.module.css";

export function HeadingCurve() {
  return (
    <>
      <DrawStroke duration={1400} className={styles.curve} aria-hidden="true" viewBox="0 0 12 32"
        strokes={["M11 1C-2 1-2 31 11 31"]} />
      <DrawStroke duration={1400} className={styles.bend} aria-hidden="true" viewBox="0 0 13 16"
        strokes={["M1 1Q1 15 12 15"]} />
    </>
  );
}
