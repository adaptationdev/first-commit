import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, history } from './helpers.mjs';

let game;
before(async () => { game = await launch(); });
after(async () => { await game.close(); });
const state = (page, expr) => page.evaluate(`(() => { const { mode, S, L, score } = FirstCommit.state(); return ${expr}; })()`);

test('the bot finishes every level in both views, and items never overlap bugs', async () => {
  const page = await game.open();
  const out = await page.evaluate(() => {
    const F = FirstCommit, fails = []; let overlaps = 0, unsafe = 0, levels = 0;
    const side = (L, loop) => { const s = F.newRun(2, L.cols[2].top, loop), m = {}; for (let n = 0; n < 4e5 && !s.dead && !s.won; n++) { const b = F.botInput(L, s, m); F.step(L, s, b.press, b.hold); } return s.won; };
    const grid = (L, loop) => { const s = Object.assign(F.newRun(2, 0, loop), { view: 'grid' }), m = {}; for (let n = 0; n < 4e5 && !s.dead && !s.won; n++) { const b = F.botGrid(L, s, m); F.stepGrid(L, s, b.press, b.hold, b.dir); } return s.won; };
    const check = (name, raw, loop) => {
      const L = F.buildLevel(raw, F.TODAY); if (!L) return; levels++;
      if (!side(L, loop)) fails.push(name + ' side'); if (!grid(L, loop)) fails.push(name + ' grid');
      L.cols.forEach((c, i) => { if (c.fly && (c.coin || c.cube)) for (const d of [-1, 0, 1]) { const q = L.cols[i + d]; if (q?.bug !== undefined && c.itemY + 0.3 > q.floor + q.bug - 0.05 && c.itemY - 0.3 < q.floor + q.bug + 2.2) overlaps++; } });
      // The road must be the literal matrix: weekday = lane, and commits never carry a hazard
      for (const r of L.grid.rows.slice(0, L.grid.finish)) r.cells.forEach((c, l) => { if (c && (new Date(L.days[c.di].date + 'T00:00Z').getUTCDay() !== l || c.level !== L.days[c.di].level || (c.level && r.hz[l]))) unsafe++; });
    };
    for (const k of ['daily', 'week', 'rare']) for (const loop of [0, 2]) check(k + loop, F.demo(k), loop);
    check('sparse', F.savedProfile('moiseshernandez26'), 0);
    for (let i = 0; i < 40; i++) { const p = Math.random() ** 2; check('random' + i, F.demo('daily').map(d => { const v = Math.random() < p ? 1 + Math.floor(Math.random() * 4) : 0; return { ...d, level: v, count: v * 4 }; }), 0); }
    return { fails, overlaps, unsafe, levels };
  });
  assert.ok(out.levels >= 40); assert.deepEqual(out.fails, []); assert.equal(out.overlaps, 0); assert.equal(out.unsafe, 0);
  await page.context().close();
});

test('items never force a risk', async () => {
  const page = await game.open();
  const fails = await page.evaluate(() => {
    const F = FirstCommit, fails = [], list = [F.savedProfile('moiseshernandez26'), ...['daily', 'week', 'rare'].map(F.demo)]; let seen = 0;
    for (let i = 0; i < 20; i++) { const p = (i + 1) / 40; list.push(F.demo('daily').map(d => { const v = Math.random() < p ? 1 + Math.floor(Math.random() * 4) : 0; return { ...d, level: v, count: v * 4 }; })); }
    list.forEach((raw, n) => {
      const { cols, grid: { rows, finish } } = F.buildLevel(raw, F.TODAY);
      cols.forEach((c, i) => {
        if (!c.coin && !c.cube) return; seen++; const at = d => cols[i + d];
        if (c.fly) { if ([-2, -1, 0, 1, 2].some(d => at(d)?.bug !== undefined)) fails.push(n + ' flight item by an enemy ' + i); return; }
        if (c.gap || !c.top) fails.push(n + ' item over a gap ' + i);
        if (!F.grabs(c, c.top) || !F.grabs(c, c.top + 2.65)) fails.push(n + ' out of reach ' + i);          // running, or at the top of a jump
        if (c.cube && [-2, -1, 1, 2].some(d => at(d).top !== c.top)) fails.push(n + ' cube by an edge ' + i);
      });
      rows.slice(0, finish).forEach((q, r) => q.cells.forEach((c, l) => {
        if (c?.coin && [-2, -1, 1, 2].some(d => rows[r + d]?.hz[l])) fails.push(n + ' star behind a hazard ' + r);
        if (c?.cube && (q.hz[l] || [-1, 0, 1].some(d => rows[r + d]?.bar))) fails.push(n + ' cube by a hazard ' + r);
      }));
    });
    return seen > 200 ? fails.slice(0, 9) : ['too few items ' + seen];
  });
  assert.deepEqual(fails, []); await page.context().close();
});

test('a hole in third person is a fall, and a jump clears it', async () => {
  const page = await game.open();
  const out = await page.evaluate(() => {
    const F = FirstCommit, L = F.buildLevel(F.savedProfile('moiseshernandez26'), F.TODAY), n = { holes: 0, fell: 0, up: 0, cleared: 0 };
    L.grid.rows.forEach((q, r) => q.hz.forEach((h, l) => {
      if (h !== 'hole') return; n.holes++;
      const run = jump => { const s = Object.assign(F.newRun(2, 0, 0), { view: 'grid', r: r - 0.4, lane: l, lx: l, v: 5.4 }); for (let k = 0; k < 90 && !s.dead; k++) { F.stepGrid(L, s, jump && k === 0, jump, 0); if (!jump && s.vy > 0) n.up++; if (jump && s.r > r + 1) break; } return s.dead; };
      if (run(false) === 'fall') n.fell++; if (!run(true)) n.cleared++;
    }));
    return n;
  });
  assert.ok(out.holes > 50); assert.deepEqual([out.fell, out.up, out.cleared], [out.holes, 0, out.holes]);
  await page.context().close();
});

test('the music renders with signal and without clipping', async () => {
  const page = await game.open();
  const { peak, rms, bad } = await page.evaluate(async () => { const d = (await FirstCommit.renderMusic(2, 16)).getChannelData(0); let peak = 0, sum = 0, bad = 0; for (const v of d) { if (!isFinite(v)) bad++; peak = Math.max(peak, Math.abs(v)); sum += v * v; } return { peak, rms: Math.sqrt(sum / d.length), bad }; });
  assert.equal(bad, 0); assert.ok(peak < 1, `peak ${peak}`); assert.ok(rms > 0.02, `rms ${rms}`);
  await page.context().close();
});

test('English is the default; the URL and the settings change it', async () => {
  const run = p => p.innerText('#form button');
  const page = await game.open({ width: 375, height: 700 }); assert.equal(await run(page), 'Run');   // even in a Spanish browser
  await page.click('#gear'); await page.click('#es'); assert.equal(await page.innerText('#setT'), 'Configuración'); await page.click('#set .main');
  assert.equal(await run(page), 'Correr'); await page.reload(); await page.waitForFunction(() => window.FirstCommit); assert.equal(await run(page), 'Correr'); await page.context().close();
  const url = await game.open({ locale: 'en-US', query: '?lang=es' }); assert.equal(await run(url), 'Correr'); await url.context().close();
});

test('settings pause the game, change the volume and keep it', async () => {
  const page = await game.open({ width: 375, height: 700 }), mode = () => state(page, 'mode'), gain = () => page.evaluate(() => FirstCommit.level());
  await page.click('[data-t=week]'); await page.click('#gear'); assert.equal(await mode(), 'pause'); await page.click('#pause [value=settings]'); assert.equal(await gain(), 1.6);
  await page.focus('#vol'); await page.keyboard.press('Home'); await page.waitForFunction(() => FirstCommit.level() === 0); assert.equal(await page.getAttribute('#snd', 'aria-pressed'), 'false');
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => Math.abs(FirstCommit.level() - 0.4) < 1e-9); assert.equal(await page.innerText('#volN'), '50%'); assert.equal(await page.getAttribute('#snd', 'aria-pressed'), 'true');
  const b = await page.locator('#set').boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= 375);
  await page.keyboard.press('Escape'); assert.equal(await page.isVisible('#set'), false); assert.equal(await mode(), 'pause');
  await page.waitForSelector('#pause', { state: 'visible' }); await page.keyboard.press('Space'); await page.waitForFunction(() => FirstCommit.state().mode === 'play');
  await page.reload(); await page.waitForFunction(() => window.FirstCommit); assert.ok(Math.abs(await gain() - 0.4) < 1e-9);
  await page.context().close();
});

test('Esc opens a menu to resume, restart or leave the run', async () => {
  const page = await game.open({ width: 375, height: 700 }), mode = m => page.waitForFunction(m => FirstCommit.state().mode === m, m), open = () => page.isVisible('#pause');
  await page.click('[data-t=week]'); await page.keyboard.press('Escape'); await mode('pause'); assert.equal(await open(), true);
  const at = await state(page, 'S.x'); await page.waitForTimeout(300); assert.equal(await state(page, 'S.x'), at);      // nothing moves
  await page.keyboard.press('Escape'); await mode('play'); assert.equal(await open(), false);
  await page.waitForFunction(() => FirstCommit.state().S.x > 5); await page.keyboard.press('Escape'); await page.click('#pause [value=restart]'); await mode('play'); assert.ok(await state(page, 'S.x') < 5);
  await page.keyboard.press('Escape'); await page.click('#pause [value=exit]'); await mode('menu'); assert.equal(await page.isVisible('#menu'), true); assert.equal(await open(), false);
  // Leaving the tutorial does not count as having seen it
  await page.evaluate(() => localStorage.removeItem('fc:tut')); await page.click('#how'); await page.keyboard.press('Escape'); await page.click('#pause [value=exit]'); await mode('menu');
  assert.equal(await page.isVisible('#skip'), false); assert.equal(await page.isVisible('#tip'), false); assert.equal(await page.evaluate(() => localStorage.getItem('fc:tut')), null);
  await page.context().close();
});

test('a shared link opens the profile with one tip; the menu still teaches first', async () => {
  const link = await game.open({ query: '?user=moiseshernandez26', seen: false });
  await link.waitForFunction(() => FirstCommit.state().mode === 'tip');
  assert.equal(await state(link, 'L.firstDate'), '2018-12-10'); assert.match(await link.innerText('#tip'), /Run to your first commit/); assert.equal(await link.isVisible('#skip'), false);
  await link.click('#gear'); await link.click('#pause [value=settings]'); await link.click('#es'); assert.match(await link.innerText('#tip'), /Corre hasta/); await link.click('#set .main'); await link.click('#pause .main'); assert.equal(await state(link, 'mode'), 'tip');
  await link.keyboard.press('Space'); assert.equal(await state(link, 'mode'), 'play'); await link.context().close();
  const menu = await game.open({ seen: false }); await menu.fill('#user', 'moiseshernandez26'); await menu.click('#form button');
  await menu.waitForSelector('#skip', { state: 'visible' }); await menu.context().close();
});

test('profiles load from the API, the bundled copy or pasted text', async () => {
  const api = await game.open({ query: '?user=octo', api: 'ok', data: history });
  await api.waitForFunction(() => FirstCommit.state().mode === 'play'); await api.context().close();
  const saved = await game.open({ query: '?user=moiseshernandez26' });
  await saved.waitForFunction(() => FirstCommit.state().mode === 'play'); await saved.context().close();
  const missing = await game.open({ query: '?user=nobody', api: 'missing' });
  await missing.waitForFunction(() => document.querySelector('#msg').textContent.includes('find that user')); assert.equal(await missing.isVisible('#paste'), false); await missing.context().close();
  const paste = await game.open({ query: '?user=someone' });
  await paste.waitForSelector('#paste:not([hidden])'); await paste.fill('#json', JSON.stringify({ contributions: history }));
  await paste.waitForFunction(() => FirstCommit.state().mode === 'play'); await paste.context().close();
});

test('mixed view swaps camera when the year changes', async () => {
  const page = await game.open({ width: 640, height: 480 });
  await page.click('#bot');
  await page.evaluate(() => { const { S, L } = FirstCommit.state(); FirstCommit.later(); let k = L.cols.findIndex(c => c.year < L.startYear) - 1; while (!L.cols[k].top) k--; S.x = k; S.y = L.cols[k].top + 0.1; S.vy = 0; });
  await page.waitForFunction(() => FirstCommit.state().S.view === 'grid', null, { timeout: 60000 });
  await page.context().close();
});

test('third person controls: arrows, swipe, tap and mute', async () => {
  const page = await game.open({ width: 375, height: 700 });
  await page.click('#v-grid'); await page.click('[data-t=week]');
  await page.keyboard.press('ArrowLeft'); await page.waitForFunction(() => FirstCommit.state().S.lane === 2);
  await page.mouse.move(180, 450); await page.mouse.down(); await page.mouse.move(230, 450); await page.waitForFunction(() => FirstCommit.state().S.lane === 3); await page.mouse.up();
  await page.mouse.click(180, 450); await page.waitForFunction(() => FirstCommit.state().S.y > 0.5);
  await page.keyboard.press('m'); assert.equal(await page.getAttribute('#snd', 'aria-pressed'), 'false');
  await page.context().close();
});

test('the tutorial teaches every element and can be completed', async () => {
  const page = await game.open({ width: 480, height: 360, seen: false });
  await page.click('#how'); const seen = [], hold = { jump: 1.2, high: 2.6, star: 1.2, fly: 3.5 };
  for (let i = 0; i < 40; i++) {
    await page.waitForFunction(() => ['tip', 'end'].includes(FirstCommit.state().mode), null, { timeout: 90000 });
    if (await state(page, 'mode') === 'end') break;
    const tip = await page.evaluate(() => FirstCommit.tip()), x = await state(page, 'S.x'); seen.push(tip);
    await page.keyboard.down('Space');
    await page.waitForFunction(([x, d]) => { const { S } = FirstCommit.state(); return S.x > x + d || S.x < x; }, [x, hold[tip] || 0.1], { timeout: 90000 });
    await page.keyboard.up('Space');
  }
  for (const id of ['tide', 'jump', 'high', 'dash', 'star', 'fly', 'cube', 'bug']) assert.ok(seen.includes(id), 'missing ' + id);
  assert.equal(await state(page, 'S.won'), true);
  await page.context().close();
});

test('no script errors along the way', () => assert.deepEqual(game.errors, []));
