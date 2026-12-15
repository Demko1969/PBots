import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const handler = typeof worker === "function" ? worker : worker.fetch.bind(worker);
  return handler(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the multi-agent workspace", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>PBots/);
  assert.match(html, /<meta property="og:title" content="PBots"/);
  assert.match(html, /<meta property="og:description" content="A workspace that assigns questions/);
  assert.doesNotMatch(html, /(?:og|twitter):image\b|summary_large_image/);
  assert.match(html, /<link[^>]* rel="icon" href="\/pbots-lens\.svg"/);
  assert.match(html, /Question to evaluate/);
  assert.match(html, /<html lang="en"/);
  assert.match(html, /<option value="en" lang="en" selected="">English/);
  assert.match(html, /<option value="fr" lang="fr">Français/);
  assert.match(html, /<option value="tr" lang="tr">Türkçe/);
  assert.match(html, /<aside[^>]+aria-labelledby="history-title"/);
  assert.ok(html.indexOf("Run the experts") < html.indexOf("id=\"evaluation-settings\""));
  assert.match(html, /Run the experts/);
  assert.match(html, /<select[^>]+aria-label="Provider and model for the next question"/);
  assert.match(html, /<main[^>]+data-theme="default"/);
  assert.match(html, /<svg[^>]+class="brand-logo"[^>]+aria-hidden="true">/);
  assert.match(html, /<fieldset class="appearance"><legend>Appearance<\/legend>/);
  for (const theme of ["PBots Default", "OpenAI", "Claude", "Gemini", "Follow model"]) {
    assert.match(html, new RegExp(`<input type="radio"[^>]+name="appearance"[^>]*><span[^>]*></span><span>${theme}</span>`));
  }
  assert.doesNotMatch(html, /datalist|csv-delimiter|<footer|UTF-8 ·/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("keeps n8n behind a same-origin server route", async () => {
  const [page, route, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/n8n/[stage]/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /\/api\/n8n\/\$\{stage\}/);
  assert.match(page, /Google Docs’a kaydet/);
  assert.match(route, /N8N_WEBHOOK_BASE_URL/);
  assert.match(route, /multi-agent-ui-plan/);
  assert.match(route, /multi-agent-ui-worker/);
  assert.match(route, /multi-agent-ui-judge/);
  assert.match(route, /multi-agent-ui-docs/);
  assert.match(layout, /lang="en"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
