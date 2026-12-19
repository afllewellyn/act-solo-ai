#!/usr/bin/env node
// Browser smoke test: a production build must not just compile, it must
// actually boot in a real browser. This catches init-order bugs (e.g.
// circular ES module chunks) that tsc/vitest/eslint cannot see, because none
// of them execute the built bundle in a JS engine that enforces real module
// evaluation order the way a browser does.
//
// Usage: npm run build && node scripts/smoke-test.mjs
// Exit code 0 = pass, 1 = fail. Prints diagnostics on failure.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import process from 'node:process';

const HOST = '127.0.0.1';
const PORT = 4173;
const URL = `http://${HOST}:${PORT}/`;
const BOOT_TIMEOUT_MS = 8000;


// Crawlers mostly do not run JavaScript, so the built HTML must already hold each
// page's real content. Fetch every page in the sitemap without a browser and check it.
const MIN_FAQ_ITEMS = {
  '/': 9,
  '/help': 15,
  '/coaching': 5,
  '/compare/actsolo-vs-scenepartner': 4,
  '/compare/actsolo-vs-coldread': 4,
  '/compare/actsolo-vs-linus': 4,
  '/compare/actsolo-vs-counterpart': 4,
  '/compare/ai-reader-vs-human-reader': 4,
};

async function checkPrerendered(base) {
  const failures = [];
  const get = async (p) => {
    const res = await fetch(base.replace(/\/$/, '') + p);
    return { status: res.status, text: await res.text() };
  };

  const sitemap = await get('/sitemap.xml');
  if (sitemap.status !== 200) failures.push(`/sitemap.xml returned ${sitemap.status}`);
  const paths = [...sitemap.text.matchAll(/<loc>https:\/\/actsolo\.ai([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
  if (paths.length === 0) failures.push('/sitemap.xml lists no pages');
  if (/\/login/.test(sitemap.text)) failures.push('/sitemap.xml lists /login');

  const robots = await get('/robots.txt');
  if (robots.status !== 200) failures.push(`/robots.txt returned ${robots.status}`);
  if (!/Disallow:\s*\/login/.test(robots.text)) failures.push('/robots.txt does not disallow /login');
  if (!/Sitemap:\s*https:\/\/actsolo\.ai\/sitemap\.xml/.test(robots.text)) failures.push('/robots.txt does not list the sitemap');

  const titles = new Map();
  const compareRows = new Map();
  for (const p of paths) {
    const { status, text } = await get(p);
    const tag = `${p} (no JavaScript)`;
    if (status !== 200) { failures.push(`${tag}: HTTP ${status}`); continue; }
    const h1s = (text.match(/<h1[\s>]/g) || []).length;
    if (h1s !== 1) failures.push(`${tag}: ${h1s} <h1> tags, expected 1`);
    const title = (text.match(/<title>([^<]*)<\/title>/) || [])[1];
    if (!title) failures.push(`${tag}: no <title>`);
    else if (titles.has(title)) failures.push(`${tag}: same <title> as ${titles.get(title)}`);
    else titles.set(title, p);
    const canonical = (text.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
    const want = `https://actsolo.ai${p === '/' ? '/' : p}`;
    if (canonical !== want) failures.push(`${tag}: canonical is ${canonical}, expected ${want}`);
    if (!/<meta name="description" content="[^"]{50,}"/.test(text)) failures.push(`${tag}: missing or short meta description`);
    if (/twitter:site/.test(text)) failures.push(`${tag}: has twitter:site`);
    if (/lovable/i.test(text)) failures.push(`${tag}: mentions lovable`);
    const blocks = [...text.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    if (blocks.length !== 1) failures.push(`${tag}: ${blocks.length} JSON-LD blocks, expected 1`);
    for (const b of blocks) {
      try {
        const data = JSON.parse(b[1]);
        if (!Array.isArray(data['@graph']) || data['@graph'].length < 3) failures.push(`${tag}: JSON-LD has no @graph`);
      } catch (e) {
        failures.push(`${tag}: JSON-LD does not parse (${e.message})`);
      }
    }
    const faqItems = (text.match(/<details[\s>]/g) || []).length;
    if (MIN_FAQ_ITEMS[p] && faqItems < MIN_FAQ_ITEMS[p]) failures.push(`${tag}: ${faqItems} FAQ items in the HTML, expected at least ${MIN_FAQ_ITEMS[p]}`);

    if (p === '/compare' || p.startsWith('/compare/')) {
      // React puts <!-- --> between neighbouring text nodes, so read the page without them.
      const plain = text.replace(/<!--.*?-->/g, '');
      const isHub = p === '/compare';
      if (!/aria-label="Breadcrumb"/.test(plain)) failures.push(`${tag}: no breadcrumb navigation`);
      if (!/<table[\s>]/.test(plain)) failures.push(`${tag}: no comparison table`);
      const body = (plain.match(/<tbody>[\s\S]*?<\/tbody>/) || [''])[0];
      compareRows.set(p, (body.match(/<tr[\s>]/g) || []).length);
      if (!/Comparison, checked [A-Z][a-z]+ \d{1,2}, \d{4}/.test(plain)) failures.push(`${tag}: no "Comparison, checked <date>" line`);
      const blank = (plain.match(/target="_blank"/g) || []).length;
      const safe = (plain.match(/rel="noopener noreferrer"/g) || []).length;
      if (blank !== safe) failures.push(`${tag}: ${blank} new-tab links but ${safe} with rel="noopener noreferrer"`);
      if (!isHub) {
        if (!/Compared on [A-Z][a-z]+ \d{1,2}, \d{4}\./.test(plain)) failures.push(`${tag}: no "Compared on <date>" note`);
        if ((plain.match(/Source:/g) || []).length < 3) failures.push(`${tag}: fewer than 3 "Source:" links under the table`);
        if (!/"@type":"FAQPage"/.test(plain)) failures.push(`${tag}: no FAQPage in the JSON-LD`);
      } else if (/"@type":"FAQPage"/.test(plain)) {
        failures.push(`${tag}: the hub has no visible FAQ, so it must not carry FAQPage`);
      }
    }
  }

  // The hub is the same table as every head-to-head page, plus one row of sources.
  if (!compareRows.has('/compare')) failures.push('/sitemap.xml does not list /compare');
  const pairs = [...compareRows].filter(([p]) => p !== '/compare').map(([, n]) => n);
  if (pairs.length < 5) failures.push(`/sitemap.xml lists ${pairs.length} head-to-head compare pages, expected 5`);
  if (new Set(pairs).size > 1) failures.push(`compare pages show different numbers of table rows: ${pairs.join(', ')}`);
  if (pairs.length && pairs[0] < 5) failures.push(`compare tables have only ${pairs[0]} rows`);
  if (compareRows.has('/compare') && pairs.length && compareRows.get('/compare') !== pairs[0] + 1) {
    failures.push(`the /compare table has ${compareRows.get('/compare')} rows, expected ${pairs[0] + 1}`);
  }
  return { failures, count: paths.length };
}

function waitForServer(proc, url, timeoutMs) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Timed out waiting for preview server at ${url}`));
      }
    }, timeoutMs);

    const tryConnect = async () => {
      if (settled) return;
      try {
        const res = await fetch(url);
        if (res.ok || res.status < 500) {
          settled = true;
          clearTimeout(timer);
          resolve();
          return;
        }
      } catch {
        // not up yet
      }
      if (!settled) setTimeout(tryConnect, 200);
    };
    tryConnect();

    proc.on('exit', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`vite preview exited early with code ${code}`));
      }
    });
  });
}

async function main() {
  console.log('[smoke-test] starting `vite preview`...');
  const preview = spawn(
    'npx',
    ['vite', 'preview', '--host', HOST, '--port', String(PORT), '--strictPort'],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let previewOutput = '';
  preview.stdout.on('data', (d) => (previewOutput += d));
  preview.stderr.on('data', (d) => (previewOutput += d));

  let exitCode = 1;
  try {
    await waitForServer(preview, URL, 15000);
    console.log(`[smoke-test] preview server up at ${URL}`);

    const browser = await chromium.launch();
    const page = await browser.newPage();

    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message || String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    console.log(`[smoke-test] loading ${URL} ...`);
    await page.goto(URL, { waitUntil: 'load', timeout: BOOT_TIMEOUT_MS });

    // Give React a moment to mount after load (async chunks, mic-init, etc.)
    await page.waitForTimeout(1500);

    const rootHTML = await page.evaluate(() => {
      const root = document.getElementById('root');
      return root ? root.innerHTML : null;
    });

    await browser.close();

    const failures = [];
    if (pageErrors.length > 0) {
      failures.push(`${pageErrors.length} uncaught page error(s):\n  - ${pageErrors.join('\n  - ')}`);
    }
    if (rootHTML === null) {
      failures.push('#root element not found in DOM');
    } else if (rootHTML.trim().length < 50) {
      failures.push(`#root has trivial/empty content (${rootHTML.trim().length} chars): ${JSON.stringify(rootHTML.slice(0, 200))}`);
    }

    const pre = await checkPrerendered(URL);
    failures.push(...pre.failures);

    if (failures.length > 0) {
      console.error('[smoke-test] FAIL');
      for (const f of failures) console.error(`  - ${f}`);
      if (consoleErrors.length > 0) {
        console.error('  (console errors, informational):');
        for (const c of consoleErrors) console.error(`    - ${c}`);
      }
      exitCode = 1;
    } else {
      console.log(`[smoke-test] PASS — #root populated with ${rootHTML.length} chars, no page errors; ${pre.count} pages checked without JavaScript.`);
      exitCode = 0;
    }
  } catch (err) {
    console.error('[smoke-test] FAIL —', err.message);
    console.error('--- preview server output ---');
    console.error(previewOutput);
    exitCode = 1;
  } finally {
    preview.kill();
  }

  process.exit(exitCode);
}

main();
