import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const pages = [
  ["vs/screenhelp.html", "https://browserbud.com/vs/screenhelp"],
  ["workflows/research-session-recap.html", "https://browserbud.com/workflows/research-session-recap"],
  ["workflows/screen-aware-notes.html", "https://browserbud.com/workflows/screen-aware-notes"],
  ["workflows/ask-questions-about-current-page.html", "https://browserbud.com/workflows/ask-questions-about-current-page"],
] as const;

test("comparison and workflow pages are canonical, crawlable, and action-oriented", async () => {
  const sitemap = await readFile(path.join(root, "public/sitemap.xml"), "utf8");
  for (const [file, canonical] of pages) {
    const html = await readFile(path.join(root, "public", file), "utf8");
    assert.match(html, new RegExp(`<link rel="canonical" href="${canonical}">`));
    assert.match(html, /Direct answer/i);
    assert.match(html, /application\/ld\+json/);
    assert.match(html, /href="\/app\?utm_source=/);
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  }
});

test("ScreenHelp comparison stays neutral and cites current official surfaces", async () => {
  const html = await readFile(path.join(root, "public/vs/screenhelp.html"), "utf8");
  assert.match(html, /not a performance ranking/i);
  assert.match(html, /https:\/\/screenhelp\.ai\//);
  assert.match(html, /chromewebstore\.google\.com\/detail\/screenhelp/);
  assert.doesNotMatch(html, /beats|superior|guaranteed/i);
});

async function listStaticHtmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listStaticHtmlFiles(fullPath));
    } else if (entry.name.endsWith(".html")) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

test("all 19 static HTML pages include PostHog + GA4 telemetry and JSON-LD without SelfImprove widget errors", async () => {
  const publicDir = path.join(root, "public");
  const htmlFiles = await listStaticHtmlFiles(publicDir);
  assert.equal(htmlFiles.length, 19);

  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    assert.match(html, /src="\/telemetry\.js"/, `Missing /telemetry.js in ${file}`);
    assert.match(html, /G-ZFQ1VLWGMM/, `Missing GA4 stream ID in ${file}`);
    assert.match(html, /application\/ld\+json/, `Missing JSON-LD in ${file}`);
    assert.doesNotMatch(html, /selfimprove-iota\.vercel\.app/, `Unexpected SelfImprove widget in ${file}`);
  }

  const telemetryJs = await readFile(path.join(publicDir, "telemetry.js"), "utf8");
  assert.match(telemetryJs, /G-ZFQ1VLWGMM/);
  assert.match(telemetryJs, /phc_/);
  assert.match(telemetryJs, /doNotTrack/);
  assert.match(telemetryJs, /cta_clicked/);

  const rootHtml = await readFile(path.join(root, "index.html"), "utf8");
  assert.doesNotMatch(rootHtml, /selfimprove-iota\.vercel\.app/);
});
