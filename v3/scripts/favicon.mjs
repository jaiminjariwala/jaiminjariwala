// Run from v3 with node scripts/favicon.mjs. Keep the article artwork untouched.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = await readFile("public/media/gemini-lite/weather-frog.svg", "utf8");
const artwork = source.slice(source.indexOf("<clipPath"), source.indexOf("</svg>"));
const eyes = [[46, 43, 38, 35.5], [174, 40, 37, 34.5]];
const enlarged = eyes.map(([x, y, rx, ry], i) => `
  <clipPath id="eye${i}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>
  <use xlink:href="#frog" clip-path="url(#eye${i})"
    transform="translate(${x} ${y}) scale(1.16) translate(${-x} ${-y})"/>`).join("");

function render(angle, size) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="448" height="448" viewBox="0 0 224 224">
    <defs><g id="frog" transform="translate(-568 -272)">${artwork}</g></defs>
    <g transform="rotate(${angle} 112 112) translate(2 5) scale(.98)">
      <use xlink:href="#frog"/>${enlarged}
    </g>
  </svg>`;
  return sharp(Buffer.from(svg)).resize(size).png().toBuffer();
}

await writeFile("public/media/gemini-lite/frog-face.png", await render(0, 128));
const sizes = [16, 32, 48, 64];
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
const images = [];
let offset = header.length;
for (const [i, size] of sizes.entries()) {
  const pad = size / 16;
  const png = await sharp(await render(-14, 256)).resize(size - pad * 2)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#0000" })
    .png().toBuffer();
  const p = 6 + i * 16;
  header[p] = header[p + 1] = size;
  header.writeUInt16LE(1, p + 4);
  header.writeUInt16LE(32, p + 6);
  header.writeUInt32LE(png.length, p + 8);
  header.writeUInt32LE(offset, p + 12);
  images.push(png);
  offset += png.length;
}
await writeFile("public/favicon.ico", Buffer.concat([header, ...images]));
await writeFile("public/jaimin-frog.png", images.at(-1));
