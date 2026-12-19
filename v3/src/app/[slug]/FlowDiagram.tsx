import { readFileSync } from "node:fs";
import { FlowPlayer } from "./FlowPlayer";
import tracks from "./flowTracks.json";
import styles from "./Gemini.module.css";

const diagrams = {
  routing: { src: "/media/sharded-raft-kv/request-flow.svg", zoom: 1.06 },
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
  // Keep the editable timeline server-side. Each cue addresses a descendant
  // in SVG document order, followed by its delay and stroke duration in ms.
  const track = Buffer.alloc(tracks[name].length * 5);
  tracks[name].forEach(([index, start, duration], i) => {
    track.writeUInt8(index, i * 5);
    track.writeUInt16BE(start, i * 5 + 1);
    track.writeUInt16BE(duration, i * 5 + 3);
  });
  return (
    <FlowPlayer src={src} description={description} zoom={zoom} track={track.toString("base64")}>
      <div className={styles.flowGraphic} data-flow={name} dangerouslySetInnerHTML={{ __html: svg }} />
    </FlowPlayer>
  );
}
