import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const D = process.env.DEMO_DIR ?? new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--force-device-scale-factor=1'] });
const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: `${D}/raw`, size: { width: 1080, height: 1920 } } });
await ctx.addInitScript(() => { try { if (location.host.includes('github.io')) { localStorage.setItem('reign.seen', '1'); localStorage.removeItem('reign.compare'); localStorage.removeItem('reign.tlhint'); } } catch {} });
const p = await ctx.newPage();
const t0 = Date.now(), mark = l => console.log(((Date.now() - t0) / 1000).toFixed(2), l);
const W = ms => p.waitForTimeout(ms);
await p.goto(`file://${D}/stage.html`); await p.evaluate(() => document.fonts.ready);
mark('stage ready');
await p.evaluate(() => { document.getElementById('app').src = 'https://joudrie.github.io/reign/#england.richard-ii'; });
const fr = async () => { for (;;) { const f = p.frames().find(f => f.url().includes('github.io')); if (f) return f; await W(100); } };
let app;
for (let i = 0; ; i++) {
  app = p.frames().find(f => f.url().includes('github.io'));
  const ok = app && await app.evaluate(() => typeof go === 'function' && document.readyState === 'complete').catch(() => false);
  if (ok) break;
  if (i > 600) throw new Error('app never loaded');
  await W(200);
}
await app.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 8000))]));
await app.waitForTimeout(2500);  // portraits and fonts
// app-side helpers: smooth scroll inside whatever scroller
await app.evaluate(() => { window.__smooth = (el, top, left) => el.scrollTo({ top, left, behavior: 'smooth' }); });
const cap = (t, s) => p.evaluate(([t, s]) => caption(t, s), [t, s]);
async function tap(sel, wait = 0) {
  const r = await app.evaluate(s => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel);
  await p.evaluate(([x, y]) => tapAt(x, y), r); await W(120);
  await app.evaluate(s => document.querySelector(s).click(), sel); if (wait) await W(wait);
}
mark('INTRO'); await W(3400);
await p.evaluate(() => { document.getElementById('intro').classList.add('hide'); document.getElementById('head').style.opacity = 1; document.getElementById('phone').classList.add('up'); });
await cap('Swipe through history', '2,600 rulers · 49 realms'); await W(1900);
for (let i = 0; i < 3; i++) { await p.evaluate(() => tapAt(320, 470)); await app.evaluate(() => go(index + 1, -1.6)); await W(1500); }
await cap('Record, disputed or rumour?', 'Every story graded');
await app.evaluate(() => { const c = cards[index]; __smooth(c, c.querySelector('.claims').offsetTop - 40); }); await W(3000);
await app.evaluate(() => __smooth(cards[index], 0)); await W(900);
await cap('Every house, every coat of arms', 'Heraldry through the centuries');
await tap('.card:not([inert]) .house-link', 1900);
await tap('[data-arms="0"]', 1700);
await tap('[data-arms="2"]', 1900);
await cap('48 countries, side by side', 'Five thousand years on one axis');
await tap('[data-tab="timeline"]', 1200);
await tap('[data-cmp-add]', 900);
await tap('[data-cmp-all="*"]', 1400);
for (let i = 0; i < 2; i++) await tap('#zoomOut', 700);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); __smooth(b, b.scrollTop + 500, 700); }); await W(2200);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); __smooth(b, b.scrollTop - 900, 0); }); await W(2000);
await cap('Can you spot the rumour?', 'The record-or-rumour quiz');
await tap('[data-tab="play"]', 900);
await tap('[data-play="start"]', 2200);
await tap('[data-ans="doubt"]', 2600);
await cap('How they went', 'Murdered, poisoned, executed, or in bed');
await tap('[data-tab="stats"]', 2600);
await app.evaluate(() => __smooth(document.querySelector('#view-stats .view-body'), 260)); await W(1800);
await p.evaluate(() => { document.getElementById('phone').classList.remove('up'); document.getElementById('head').style.opacity = 0; document.getElementById('outro').classList.remove('hide'); });
await W(4200);
mark('END');
const v = p.video(); await ctx.close(); fs.copyFileSync(await v.path(), `${D}/raw.webm`); await b.close();
