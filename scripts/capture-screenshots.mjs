import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'help', 'images');

const VIEWPORT = { width: 680, height: 1600 };
const DEVICE_SCALE_FACTOR = 2;
const FIXED_TIME_ISO = '2026-03-15T10:00:00';

const LANG_COPY = {
  de: {
    saved: 'Gespeichert',
    twentyFrame: 'Zwanzigerfeld',
    hundredArray: 'Hunderterfeld',
    gradeHeading: 'Klassenstufe & Lehrplan',
    timesTablesHeading: 'Aktive Einmaleins-Reihen',
    progressTab: 'Lernfortschritt',
    weakSpotTitle: 'Übungstipp',
    last10DaysTitle: 'Letzte 10 Tage',
    filterAria: 'Fortschritt nach Kind filtern',
  },
  en: {
    saved: 'Saved',
    twentyFrame: '20-Frame',
    hundredArray: '100-Dot Array',
    gradeHeading: 'Grade Level & Curriculum',
    timesTablesHeading: 'Active Times Tables',
    progressTab: 'Progress Analytics',
    weakSpotTitle: 'Practice tip',
    last10DaysTitle: 'Last 10 days',
    filterAria: 'Filter progress by child',
  },
};

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        server.close(() => reject(new Error('Failed to obtain free port')));
        return;
      }
      const { port } = addr;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for Vite dev server at ${url}`);
}

function startViteServer(port) {
  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  const args = [viteBin, '--port', String(port), '--strictPort', '--host', '127.0.0.1'];
  const child = spawn(process.execPath, args, {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env },
  });

  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  child.on('error', (err) => {
    stderr += `\nSpawn error: ${err.message}`;
  });

  return {
    child,
    getStderr: () => stderr,
  };
}

async function launchBrowser() {
  const candidates = [
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : null,
    { channel: 'chrome' },
    { executablePath: '/usr/bin/google-chrome' },
    { executablePath: '/usr/bin/chromium' },
    { executablePath: '/usr/bin/chromium-browser' },
    { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' },
    {},
  ].filter(Boolean);

  let lastErr;
  for (const opts of candidates) {
    try {
      if (opts.executablePath && !fs.existsSync(opts.executablePath)) {
        continue;
      }
      return await chromium.launch({ headless: true, ...opts });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error('Unable to launch headless Chromium');
}

function clampClip(clip) {
  const x = Math.max(0, Math.floor(clip.x));
  const y = Math.max(0, Math.floor(clip.y));
  const maxWidth = VIEWPORT.width - x;
  const maxHeight = VIEWPORT.height - y;
  const width = Math.min(maxWidth, Math.ceil(clip.width));
  const height = Math.min(maxHeight, Math.ceil(clip.height));
  if (width <= 0 || height <= 0) {
    throw new Error(`Invalid screenshot clip dimensions: ${JSON.stringify({ x, y, width, height })}`);
  }
  return { x, y, width, height };
}

function logCaptured(filePath, clipOrBox) {
  const stat = fs.statSync(filePath);
  const rel = path.relative(ROOT_DIR, filePath);
  const kb = (stat.size / 1024).toFixed(1);
  const w = Math.round(clipOrBox.width);
  const h = Math.round(clipOrBox.height);
  console.log(`Captured ${rel} (${w}x${h} CSS px, @${DEVICE_SCALE_FACTOR}x, ${kb} KB)`);
}

async function openFixture(page, baseUrl, scenario, lang) {
  const url = `${baseUrl}/?fixture=${encodeURIComponent(scenario)}&lang=${encodeURIComponent(lang)}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('header');
  await page.waitForSelector('main');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

async function assertBox(locator, label) {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  const box = await locator.boundingBox();
  if (!box || box.width <= 0 || box.height <= 0) {
    throw new Error(`Element "${label}" has invalid bounding box: ${JSON.stringify(box)}`);
  }
  return box;
}

async function run() {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const { child: viteProc, getStderr } = startViteServer(port);
  let browser;

  try {
    await waitForServer(baseUrl);
    browser = await launchBrowser();

    for (const lang of ['de', 'en']) {
      const copy = LANG_COPY[lang];
      const langDir = path.join(OUT_DIR, lang);
      fs.mkdirSync(langDir, { recursive: true });

      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: DEVICE_SCALE_FACTOR,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();

      // Stub external requests (e.g., GTM) so captures are offline-safe without net::ERR_FAILED noise
      await page.route('**/*', (route) => {
        const reqUrl = route.request().url();
        if (reqUrl.startsWith(baseUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
          return route.continue();
        }
        return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
      });

      // Freeze "now" so the 10-day chart labels are deterministic across runs
      await page.addInitScript((isoLocal) => {
        const RealDate = Date;
        const fixedTime = new RealDate(isoLocal).getTime();
        class FrozenDate extends RealDate {
          constructor(...args) {
            if (args.length === 0) {
              super(fixedTime);
            } else {
              super(...args);
            }
          }
          static now() {
            return fixedTime;
          }
        }
        // @ts-ignore
        globalThis.Date = FrozenDate;
      }, FIXED_TIME_ISO);

      const errors = [];
      page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(`console.error: ${msg.text()}`);
        }
      });

      // 1 & 2: header.png + practice-g1.png
      await openFixture(page, baseUrl, 'practice-g1', lang);
      const header = page.locator('header');
      const headerBox = await assertBox(header, 'header');
      await assertBox(header.locator('select'), 'child selector');
      await assertBox(header.locator(`a[href="/help/${lang}.html"]`), 'help link');
      await assertBox(header.getByText('24', { exact: true }), 'stars badge (24)');
      await assertBox(header.getByText('5', { exact: true }), 'streak badge (5)');
      await assertBox(header.getByText(copy.saved, { exact: true }), 'saved indicator');

      const headerPath = path.join(langDir, 'header.png');
      await header.screenshot({ path: headerPath, animations: 'disabled' });
      logCaptured(headerPath, headerBox);

      await assertBox(page.locator('main'), 'main (practice-g1)');
      await assertBox(page.getByText('8 + 5', { exact: false }), 'equation 8 + 5');
      await assertBox(page.getByText(copy.twentyFrame, { exact: false }), '20-frame label');
      const g1LastSectionBox = await assertBox(
        page.locator('main section').last(),
        'keypad section (practice-g1)'
      );

      const g1Clip = clampClip({
        x: 0,
        y: 0,
        width: VIEWPORT.width,
        height: g1LastSectionBox.y + g1LastSectionBox.height + 16,
      });
      const g1Path = path.join(langDir, 'practice-g1.png');
      await page.screenshot({ path: g1Path, clip: g1Clip, animations: 'disabled' });
      logCaptured(g1Path, g1Clip);

      // 3: practice-g3-division.png
      await openFixture(page, baseUrl, 'practice-g3', lang);
      const mainG3Box = await assertBox(page.locator('main'), 'main (practice-g3)');
      await assertBox(page.getByText('32 : 6', { exact: false }), 'equation 32 : 6');
      await assertBox(page.getByText(copy.hundredArray, { exact: false }), '100-dot array label');
      const g3LastSectionBox = await assertBox(
        page.locator('main section').last(),
        'keypad section (practice-g3)'
      );

      const g3Top = mainG3Box.y;
      const g3Clip = clampClip({
        x: 0,
        y: g3Top,
        width: VIEWPORT.width,
        height: g3LastSectionBox.y + g3LastSectionBox.height - g3Top + 16,
      });
      const g3Path = path.join(langDir, 'practice-g3-division.png');
      await page.screenshot({ path: g3Path, clip: g3Clip, animations: 'disabled' });
      logCaptured(g3Path, g3Clip);

      // 4: parent-settings.png
      await openFixture(page, baseUrl, 'parent-settings', lang);
      const tabsBox = await assertBox(page.locator('main > div').first(), 'parent tabs container');
      const gradeHeading = page.getByRole('heading', { name: new RegExp(copy.gradeHeading) });
      await assertBox(gradeHeading, 'grade heading');
      const tablesHeading = page.getByRole('heading', { name: new RegExp(copy.timesTablesHeading) });
      await assertBox(tablesHeading, 'times tables heading');
      const tablesSection = page.locator('section', { has: tablesHeading });
      const tablesBox = await assertBox(tablesSection, 'times tables section');

      const settingsClip = clampClip({
        x: 0,
        y: tabsBox.y - 12,
        width: VIEWPORT.width,
        height: tablesBox.y + tablesBox.height - (tabsBox.y - 12) + 12,
      });
      const settingsPath = path.join(langDir, 'parent-settings.png');
      await page.screenshot({ path: settingsPath, clip: settingsClip, animations: 'disabled' });
      logCaptured(settingsPath, settingsClip);

      // 5: parent-progress.png
      await openFixture(page, baseUrl, 'parent-progress', lang);
      await page.getByRole('button', { name: copy.progressTab }).click();
      const filterSelect = page.getByLabel(copy.filterAria);
      await assertBox(filterSelect, 'progress filter select');
      await filterSelect.selectOption('child-noah');
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

      const progressTabsBox = await assertBox(page.locator('main > div').first(), 'progress tabs container');
      await assertBox(page.getByText(copy.weakSpotTitle, { exact: false }), 'weak-spot banner');
      const chartHeading = page.getByRole('heading', { name: copy.last10DaysTitle });
      await assertBox(chartHeading, '10-day chart heading');
      const chartSection = page.locator('section', { has: chartHeading });
      const chartBox = await assertBox(chartSection, '10-day chart section');

      const progressClip = clampClip({
        x: 0,
        y: progressTabsBox.y - 12,
        width: VIEWPORT.width,
        height: chartBox.y + chartBox.height - (progressTabsBox.y - 12) + 12,
      });
      const progressPath = path.join(langDir, 'parent-progress.png');
      await page.screenshot({ path: progressPath, clip: progressClip, animations: 'disabled' });
      logCaptured(progressPath, progressClip);

      if (errors.length > 0) {
        throw new Error(`Errors detected while capturing lang="${lang}":\n${errors.join('\n')}`);
      }

      await context.close();
    }
  } catch (err) {
    const stderr = getStderr();
    if (stderr.trim()) {
      console.error('Vite stderr:\n', stderr);
    }
    throw err;
  } finally {
    if (browser) {
      await browser.close().catch(() => undefined);
    }
    if (viteProc && !viteProc.killed) {
      viteProc.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 300));
      if (!viteProc.killed) {
        viteProc.kill('SIGKILL');
      }
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
