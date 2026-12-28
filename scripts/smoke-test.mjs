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
  const shareImages = new Map();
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
    // The share image must be a real image file. A missing file would come back as the app shell.
    const ogImage = (text.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
    if (!ogImage) failures.push(`${tag}: no og:image`);
    else {
      const imagePath = new globalThis.URL(ogImage).pathname; // URL is this script's own constant, so use the global one explicitly
      if (!shareImages.has(imagePath)) {
        const res = await fetch(base.replace(/\/$/, '') + imagePath);
        shareImages.set(imagePath, `${res.status} ${res.headers.get('content-type') || 'no content type'}`);
      }
      const seen = shareImages.get(imagePath);
      if (!/^200 image\//.test(seen)) failures.push(`${tag}: og:image ${imagePath} is not an image (${seen})`);
    }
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
      // Readers see answers only: no check date, no source line, no link out to a vendor in the page body.
      const main = (plain.match(/<main[\s>][\s\S]*<\/main>/) || [''])[0];
      if (/Comparison, checked|Compared on|Source:|Every source/.test(main)) failures.push(`${tag}: a check date or source line is showing`);
      // The author's own site is the one outside link these pages may show.
      if (/href="https?:/.test(main.replaceAll('href="https://www.andrewfllewellyn.com/"', ""))) failures.push(`${tag}: a link out to another site is showing in the page body`);
      const blank = (plain.match(/target="_blank"/g) || []).length;
      // Only the author link may add "author" to its rel.
      const safe = (plain
        .replace(/<a\b[^>]*href="https:\/\/www\.andrewfllewellyn\.com\/"[^>]*>/g, (a) => a.replace(' author"', '"'))
        .match(/rel="noopener noreferrer"/g) || []).length;
      if (blank !== safe) failures.push(`${tag}: ${blank} new-tab links but ${safe} with rel="noopener noreferrer"`);
      if (!isHub) {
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
  if (compareRows.has('/compare') && pairs.length && compareRows.get('/compare') !== pairs[0]) {
    failures.push(`the /compare table has ${compareRows.get('/compare')} rows, expected ${pairs[0]}`);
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

// The comparison pages must also work in a real browser, not just as static HTML: no page
// errors, no sideways scroll on a phone (a wide table must scroll inside its own box), and a
// link followed from the bottom of one page must open the next page at its top.
async function checkCompareInBrowser(browser, base) {
  const failures = [];
  const root = base.replace(/\/$/, '');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message || String(err)));

  for (const path of ['/compare', '/compare/actsolo-vs-linus']) {
    await page.goto(root + path, { waitUntil: 'load', timeout: BOOT_TIMEOUT_MS });
    await page.waitForSelector('h1', { timeout: BOOT_TIMEOUT_MS });
    await page.waitForTimeout(800);
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (scrollWidth > innerWidth) {
      failures.push(`${path}: the page scrolls sideways at 390px wide (content ${scrollWidth}px, window ${innerWidth}px)`);
    }
  }

  await page.goto(root + '/', { waitUntil: 'load', timeout: BOOT_TIMEOUT_MS });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.getByRole('link', { name: 'Compare Reader Apps' }).first().click();
  await page.waitForURL('**/compare', { timeout: BOOT_TIMEOUT_MS });
  await page.waitForSelector('h1', { timeout: BOOT_TIMEOUT_MS });
  await page.waitForTimeout(500);
  const scrollY = await page.evaluate(() => window.scrollY);
  if (scrollY > 0) failures.push(`the footer link opened /compare scrolled down ${scrollY}px instead of at the top`);
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  if (focused !== 'H1') failures.push(`after the footer link opened /compare, keyboard focus was on ${focused}, not the page heading`);

  // The header stays in view while the page scrolls, and Log In fits the narrowest phone width.
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(200);
  const headerTop = await page.evaluate(() => Math.round(document.querySelector('header')?.getBoundingClientRect().top ?? -999));
  if (headerTop !== 0) failures.push(`the header scrolled away (top is ${headerTop}px) instead of staying pinned`);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.waitForTimeout(200);
  const login = await page.evaluate(() => {
    const el = [...document.querySelectorAll('header a')].find((a) => a.textContent?.trim() === 'Log In');
    const r = el?.getBoundingClientRect();
    return r ? { right: Math.round(r.right), width: window.innerWidth, overflow: document.documentElement.scrollWidth - window.innerWidth } : null;
  });
  if (!login) failures.push('no Log In link in the header');
  else if (login.right > login.width || login.overflow > 0) failures.push(`at 320px the Log In link ends at ${login.right}px of ${login.width}px (page overflow ${login.overflow}px)`);

  if (errors.length > 0) failures.push(`${errors.length} page error(s) on the comparison pages:\n  - ${errors.join('\n  - ')}`);
  await context.close();
  return failures;
}

async function main() {
  // A preview left running from an earlier run would answer in place of this build and hide a bad one.
  const alreadyUp = await fetch(URL).then(() => true, () => false);
  if (alreadyUp) {
    console.error(`[smoke-test] FAIL\n  - something is already serving ${URL}. Stop it so this build is the one that gets tested.`);
    process.exit(1);
  }

  console.log('[smoke-test] starting `vite preview`...');
  const preview = spawn(
    'npx',
    ['vite', 'preview', '--host', HOST, '--port', String(PORT), '--strictPort'],
    { stdio: ['ignore', 'pipe', 'pipe'], detached: true }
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

    const compareFailures = await checkCompareInBrowser(browser, URL);

    await browser.close();

    const failures = [...compareFailures];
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
    // npx starts the server as a child process. Stop the whole group, or the server outlives this script.
    try {
      process.kill(-preview.pid);
    } catch {
      preview.kill();
    }
  }

  process.exit(exitCode);
}

main();
