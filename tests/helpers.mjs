import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { serve } from '../scripts/serve.mjs';

const CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/';

// Optional: CHROME_PATH uses an installed browser, THREE_DIR serves Three.js from disk (offline)
export async function launch() {
  const { server, url } = await serve(0);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  async function open({ width = 900, height = 560, locale = 'es-MX', query = '', seen = true, api = 'block', data = [] } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, locale });
    if (seen) await context.addInitScript(() => { for (const k of ['tut', 'holo', 'grid']) localStorage.setItem('fc:' + k, '1'); });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(String(e)));
    await page.route('https://fonts.g*/**', r => r.abort());
    if (process.env.THREE_DIR) await page.route(CDN + '**', async r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: await readFile(join(process.env.THREE_DIR, r.request().url().slice(CDN.length))) }));
    // Tests never call the real API
    await page.route('https://github-contributions-api.jogruber.de/**', r => api === 'block' ? r.abort() : r.fulfill({ status: api === 'missing' ? 404 : 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ total: {}, contributions: data }) }));
    await page.goto(url + query);
    await page.waitForFunction(() => window.FirstCommit, null, { timeout: 30000 });
    return page;
  }
  return { open, errors, close: async () => { await browser.close(); server.close(); } };
}

export const history = Array.from({ length: 336 }, (_, i) => ({ date: `2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + i % 28).padStart(2, '0')}`, count: i % 6, level: Math.min(4, i % 6) }));
