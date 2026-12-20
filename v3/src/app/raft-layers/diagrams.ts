import { readFileSync } from "node:fs";
import type images from "../[slug]/raft-images.json";

export const diagrams = ["system-architecture.svg", "leader-recovery.svg", "oracle-network.svg"];
const photos: Record<string, keyof typeof images> = {
  "hwroute-controller": "controller.png",
  "hwserver-rack": "server.png",
  window0: "concepts.jpg",
  window1: "live-console.jpg",
  window2: "read-row.jpg",
  window3: "leader-stopped.jpg",
  window4: "leader-restarted.jpg",
  window5: "oracle/03-shape.jpg",
  window6: "oracle/07-internet-route.jpg",
  window7: "oracle/08-security-list.jpg",
  window8: "oracle/11-firewall.jpg",
};

// The original, self-contained SVG remains the zoom view and fallback.
// Split its raster placements from the vector drawing at build time. Browsers
// cannot load external images inside an SVG served through an <img> tag.
export function splitDiagram(file: string) {
  if (!diagrams.includes(file)) throw new Error("Unknown diagram");
  const source = readFileSync("public/media/sharded-raft-kv/" + file, "utf8");
  const icons = new Map<string, { width: number; height: number }>();
  const offsets = [{ x: 0, y: 0 }];
  const parts: { file: string; x: number; y: number; width: number; height: number; icon: boolean }[] = [];
  const svg = source.replace(/<\/?g\b[^>]*>|<image\b[^>]*\/>|<use xlink:href="#hw[^>]*\/>/g, tag => {
    // The controller and all six servers share a translated group.
    const offset = offsets[offsets.length - 1];
    if (tag.startsWith("<g")) {
      const translation = tag.match(/transform="translate\(([-.\d]+)[ ,]+([-.\d]+)\)"/);
      if (!translation && tag.includes("transform=")) throw new Error("Unsupported group transform in " + file);
      offsets.push({ x: offset.x + Number(translation?.[1] ?? 0), y: offset.y + Number(translation?.[2] ?? 0) });
      return tag;
    }
    if (tag === "</g>") {
      offsets.pop();
      return tag;
    }
    const attr = (name: string) => tag.match(new RegExp(` ${name}="([^"]+)"`))?.[1];
    const id = attr("id");
    if (id) {
      icons.set(id, { width: Number(attr("width")), height: Number(attr("height")) });
      return "";
    }
    const name = tag.match(/#([\w-]+)/)?.[1];
    if (!name || !photos[name]) throw new Error("Unmapped photo in " + file);
    const icon = icons.get(name);
    const size = icon ?? { width: Number(attr("width")), height: Number(attr("height")) };
    const x = offset.x + Number(attr("x"));
    const y = offset.y + Number(attr("y"));
    if (![x, y, size.width, size.height].every(Number.isFinite)) throw new Error("Invalid placement in " + file);
    parts.push({ file: photos[name], x, y, ...size, icon: !!icon });
    return "";
  });
  if (!parts.length || svg.includes("data:image")) throw new Error("Check the SVG export for " + file);
  return { svg, parts };
}
