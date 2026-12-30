// npm run shots -> screenshots in test-results/ to review the look after a visual change
import { mkdir } from 'node:fs/promises';
import { launch } from '../tests/helpers.mjs';
await mkdir('test-results', { recursive: true });
const game = await launch();
for (const [w, h, tag] of [[1200, 675, 'desktop'], [375, 740, 'phone']]) {
  const page = await game.open({ width: w, height: h });
  await page.waitForTimeout(700); await page.screenshot({ path: `test-results/${tag}-menu.png` });
  await page.click('#gear'); await page.screenshot({ path: `test-results/${tag}-settings.png` }); await page.keyboard.press('Escape');
  for (const view of ['side', 'grid']) {
    await page.click('#v-' + view); await page.click('#bot'); await page.waitForTimeout(4500);
    await page.screenshot({ path: `test-results/${tag}-${view}.png` });
    if (view === 'side') { await page.keyboard.press('Escape'); await page.waitForTimeout(150); await page.screenshot({ path: `test-results/${tag}-pause.png` }); }
    await page.reload(); await page.waitForFunction(() => window.FirstCommit);
  }
  await page.context().close();
}
if (game.errors.length) console.error(game.errors);
await game.close(); console.log('Saved in test-results/');
