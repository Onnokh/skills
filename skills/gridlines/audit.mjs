// Loads a page in headless Chromium, runs probe.js, saves a 2x capture with
// the guides drawn and the measurements as JSON, and prints a summary.
//
//   PW_DIR=<dir with playwright> node audit.mjs <url> <outDir> [width=1440] [prep.mjs]
//
// prep.mjs (optional) default-exports async (page) => {} to open a menu,
// switch a tab or sign in before measuring.
//
// Optional environment:
//   CHROMIUM_PATH  use an existing Chromium build instead of Playwright's
//   SCHEME         light | dark (default: no preference)
//   SETTLE_MS      wait after load before measuring (default 3000)
//   CONTAINERS     CSS selectors to measure instead of the defaults
//   TAG            suffix for the output file names
//   HEIGHT         viewport height (default: the page's full height, max 6000)
//   RHYTHM         the rhythm pass (rhythm.js) runs by default with the page's
//                  body line height as the rhythm and saves
//                  <slug>-rhythm.png/.json. RHYTHM=<px> sets another rhythm,
//                  RHYTHM=0 skips the pass. RHYTHM=4 checks dense product UI
//                  on the 4px grid (line heights such as 14/20 and 12/16).
//   CONTROL        the step for control heights (default: the grid)
//   GRID           the spacing grid under the rhythm (default 4)
//   RHYTHM_CONTAINERS  CSS selectors for the rhythm pass (default: main,
//                  aside and open dialogs, menus and sheets)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [, , url, outDir, width = "1440", prepPath] = process.argv;
if (!url || !outDir) {
  console.error("usage: node audit.mjs <url> <outDir> [width] [prep.mjs]");
  process.exit(1);
}

const require = createRequire(join(resolve(process.env.PW_DIR || process.cwd()), "noop.js"));
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({
  viewport: { width: +width, height: 900 },
  deviceScaleFactor: 2,
  colorScheme: process.env.SCHEME || "no-preference",
});
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 240_000 });
await page.waitForTimeout(+(process.env.SETTLE_MS || 3000));
// Capture the whole page: grow the viewport to the document's height, so
// the guides (drawn position: fixed) cover everything. HEIGHT overrides it.
const fullHeight = +process.env.HEIGHT || Math.min(
  await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)),
  6000,
);
if (fullHeight > 900) await page.setViewportSize({ width: +width, height: fullHeight });
if (prepPath) {
  const prep = (await import(pathToFileURL(resolve(prepPath)).href)).default;
  await prep(page);
}
await page.addScriptTag({ content: readFileSync(join(here, "probe.js"), "utf8") });
const result = await page.evaluate(
  (containers) => window.__gridlines({ containers: containers || undefined }),
  process.env.CONTAINERS || "",
);

mkdirSync(outDir, { recursive: true });
const { protocol, pathname } = new URL(url);
const target = protocol === "file:" ? pathname.split("/").pop() : pathname;
const slug = `${target.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "root"}-${width}${process.env.TAG ? `-${process.env.TAG}` : ""}`;
writeFileSync(join(outDir, `${slug}.json`), JSON.stringify(result, null, 1));
await page.screenshot({ path: join(outDir, `${slug}.png`) });

let rhythm;
if (process.env.RHYTHM !== "0") {
  await page.evaluate(() => document.querySelectorAll("[data-gridline]").forEach((n) => n.remove()));
  await page.addScriptTag({ content: readFileSync(join(here, "rhythm.js"), "utf8") });
  rhythm = await page.evaluate(
    (o) => window.__rhythm(o),
    {
      unit: +process.env.RHYTHM > 1 ? +process.env.RHYTHM : undefined,
      grid: process.env.GRID ? +process.env.GRID : undefined,
      control: process.env.CONTROL ? +process.env.CONTROL : undefined,
      containers: process.env.RHYTHM_CONTAINERS || undefined,
    },
  );
  writeFileSync(join(outDir, `${slug}-rhythm.json`), JSON.stringify(rhythm, null, 1));
  await page.screenshot({ path: join(outDir, `${slug}-rhythm.png`) });
}
await browser.close();

for (const c of result) {
  const fmt = (v) => (v === undefined ? "-" : `${v}px`);
  const { lead, box, iconCentre, label, trailing, trailCentre } = c.lines;
  console.log(`\n## ${c.container}  x${c.x} w${c.w}`);
  console.log(`   lead ${fmt(lead)}  box ${fmt(box)}  icon centre ${fmt(iconCentre)}  label ${fmt(label)}  trailing ${fmt(trailing)}  trailing centre ${fmt(trailCentre)}`);
  for (const o of c.outliers)
    console.log(`   MISS y${o.y} ${o.edge}: ${o.px}px vs ${o.line}px  ${o.item}`);
}
console.log(`\ncapture: ${join(outDir, `${slug}.png`)}`);

if (rhythm) {
  console.log(`\n# Vertical rhythm (grid ${rhythm[0]?.grid}px, rhythm ${rhythm[0]?.unit}px, text by ${rhythm[0]?.text})`);
  for (const c of rhythm) {
    console.log(`\n## ${c.container}  y${c.top} h${c.h}`);
    console.log(`   type   ${c.pairs.join("  ")}`);
    console.log(`   spaces ${c.spaces.join("  ")}`);
    const g = c.misses.filter((m) => m.level === "grid").length;
    console.log(`   misses: ${g} off the grid, ${c.misses.length - g} off the rhythm`);
    for (const m of c.misses)
      console.log(`   ${m.level === "grid" ? "MISS" : "OFF "} y${m.y} ${m.kind}: ${m.px}px (${m.off}px off the rhythm)  ${m.item}${m.note ? ` — ${m.note}` : ""}`);
  }
  const sc = rhythm[0]?.scale;
  if (sc) {
    console.log(`\n# Type scale: ${sc.name} (${sc.ratio}) from ${sc.body}px`);
    console.log(`   ${sc.steps.map((x) => `${x.size}${x.off > 0.6 ? `≠${x.expected}` : ""}`).join("  ")}`);
    for (const x of sc.off) console.log(`   OFF  ${x.size}px: the scale gives ${x.expected}px`);
  }
  console.log(`\nrhythm capture: ${join(outDir, `${slug}-rhythm.png`)}`);
}
