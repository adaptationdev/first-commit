import { mkdir } from 'node:fs/promises';
import { launch } from '../tests/helpers.mjs';
await mkdir('test-results', { recursive: true });
const game = await launch();
for (const [w, h, tag] of [[1200, 675, 'desktop'], [375, 740, 'phone']]) {
  const page = await game.open({ width: w, height: h });
  await page.waitForTimeout(700); await page.screenshot({ path: `test-results/${tag}-menu.png` });
  await page.click('#gear'); await page.screenshot({ path: `test-results/${tag}-settings.png` }); await page.keyboard.press('Escape');
  for (const view of ['side', 'grid']) {
    await page.click('#bot'); if (view === 'grid') await page.evaluate(() => FirstCommit.swap()); await page.waitForTimeout(3500);
    await page.screenshot({ path: `test-results/${tag}-${view}.png` });
    if (view === 'side') { await page.keyboard.press('Escape'); await page.waitForTimeout(150); await page.screenshot({ path: `test-results/${tag}-pause.png` }); await page.keyboard.press('Escape'); }
    const near = f => page.waitForFunction(f, null, { timeout: 30000 });
    await page.evaluate(() => { const { S, L } = FirstCommit.state(); if (S.view === 'grid') S.r = L.grid.rows.findIndex(q => q.boss); else { S.x = L.cols.findIndex(c => c.boss) - 1; S.y = L.cols[Math.floor(S.x)].top; S.vy = 0; } });
    await near(() => { const { S } = FirstCommit.state(); return S.shot && S.shot < 3.5; }); await page.screenshot({ path: `test-results/${tag}-boss-${view}.png` });
    await near(() => { const { S } = FirstCommit.state(); return S.go && S.go < S.goT * 0.6; }); await page.screenshot({ path: `test-results/${tag}-trip-${view}.png` });
    await page.reload(); await page.waitForFunction(() => window.FirstCommit);
  }
  await page.context().close();
}
if (game.errors.length) console.error(game.errors);
await game.close(); console.log('Saved in test-results/');
