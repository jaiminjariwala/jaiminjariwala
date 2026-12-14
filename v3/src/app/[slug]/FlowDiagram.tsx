import { readFileSync } from "node:fs";
import { FlowPlayer } from "./FlowPlayer";
import styles from "./Gemini.module.css";

const diagrams = {
  request: { src: "/media/gemini-lite/request-flow.svg", zoom: 1.14 },
  versions: { src: "/media/component-library/version-flow.svg", zoom: 1.1 },
  writes: { src: "/media/sharded-raft-kv/write-flow.svg", zoom: 1.1 },
  lighting: { src: "/media/apple-homeview-simulator/lighting.svg", zoom: 1.06 },
};

export function FlowDiagram({ name, description }: {
  name: keyof typeof diagrams;
  description: string;
}) {
  const { src, zoom } = diagrams[name];
  // Inline only the site's own diagrams so the player can draw their individual paths.
  const svg = readFileSync("public" + src, "utf8");
  return (
    <FlowPlayer src={src} description={description} zoom={zoom}>
      <div className={styles.flowGraphic} data-flow={name} dangerouslySetInnerHTML={{ __html: svg }} />
    </FlowPlayer>
  );
}
