/**
 * Render the SVG film (src/film/Film.tsx) to a sequence of PNG frames.
 *
 * The film is a pure function of time `t` (seconds), so instead of recording
 * a browser in real time we render Film at t = frame / fps for every frame
 * and rasterize the resulting SVG at 1920x1080 with resvg. This is
 * frame-exact and deterministic.
 *
 * Usage (via npx tsx):
 *   npx tsx scripts/render-video.ts --fps 60 --out-dir .render-frames
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Resvg } from "@resvg/resvg-js";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Film from "../src/film/Film";
import { DURATION } from "../src/film/anim";

const args = process.argv.slice(2);
const argVal = (name: string, fallback: string) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const FPS = Number(argVal("--fps", "60"));
const OUT_DIR = argVal("--out-dir", ".render-frames");
const FROM = Number(argVal("--from", "0"));
const TO = Number(argVal("--to", String(Math.round(18.65 * FPS))));
const WIDTH = 1920;
const HEIGHT = 1080;

const here = dirname(fileURLToPath(import.meta.url));
const fontFile = (rel: string) => join(here, "..", "node_modules", "@expo-google-fonts", "inter", rel);
// Inter (the film's font stack) is loaded explicitly so resvg does not
// depend on system fonts being installed.
const FONT_FILES = [
  fontFile("400Regular/Inter_400Regular.ttf"),
  fontFile("500Medium/Inter_500Medium.ttf"),
  fontFile("600SemiBold/Inter_600SemiBold.ttf"),
  fontFile("700Bold/Inter_700Bold.ttf"),
  fontFile("800ExtraBold/Inter_800ExtraBold.ttf"),
];

const totalFrames = Math.round(DURATION * FPS);
const endFrame = Math.min(TO, totalFrames);
mkdirSync(OUT_DIR, { recursive: true });
console.log(`Rendering frames ${FROM}..${endFrame - 1} of ${totalFrames} at ${FPS}fps (${WIDTH}x${HEIGHT}) -> ${OUT_DIR}`);

const started = Date.now();
for (let frame = FROM; frame < endFrame; frame++) {
  const outPath = join(OUT_DIR, `frame-${String(frame).padStart(6, "0")}.png`);
  if (existsSync(outPath)) continue; // resume support: reuse finished frames
  const t = frame / FPS;
  let svg = renderToStaticMarkup(React.createElement(Film, { t }));
  // React's server markup has no xmlns/width/height, which usvg requires.
  svg = svg.replace(
    "<svg ",
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" `,
  );
  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: WIDTH },
    font: { loadSystemFonts: false, fontFiles: FONT_FILES, defaultFontFamily: "Inter" },
    background: "#030304",
  })
    .render()
    .asPng();
  writeFileSync(outPath, png);
  if ((frame + 1) % 120 === 0 || frame === 0) {
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`  frame ${frame + 1}/${totalFrames} (${elapsed}s)`);
  }
}
console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s`);
