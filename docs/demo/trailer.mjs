import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const D = process.env.DEMO_DIR ?? new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--force-device-scale-factor=1'] });
const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: `${D}/raw-trailer`, size: { width: 1080, height: 1920 } } });
await ctx.addInitScript(() => { try { if (location.host.includes('github.io')) {
  localStorage.setItem('reign.seen', '1'); localStorage.setItem('reign.tlhint', '1');
  localStorage.setItem('reign.compare', JSON.stringify(['england', 'scotland', 'france', 'ottoman'])); } } catch {} });
const p = await ctx.newPage();
const t0 = Date.now(), mark = l => console.log(((Date.now() - t0) / 1000).toFixed(2), l);
const W = ms => p.waitForTimeout(ms);
await p.goto(`file://${D}/trailer-stage.html`); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => { document.getElementById('app').src = 'https://joudrie.github.io/reign/#england.henry-vi'; });
let app;
for (let i = 0; ; i++) {
  app = p.frames().find(f => f.url().includes('github.io'));
  if (app && await app.evaluate(() => typeof go === 'function' && document.readyState === 'complete').catch(() => false)) break;
  if (i > 600) throw new Error('app never loaded'); await W(200);
}
await app.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 8000))]));
await W(2000);
// helpers inside the app: eased scrolling, bar growth and number count-up for Fates
await app.evaluate(() => {
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  window.__glide = (el, top, left, ms) => new Promise(res => {
    const s = performance.now(), y0 = el.scrollTop, x0 = el.scrollLeft;
    const f = now => { const k = Math.min(1, (now - s) / ms), e = ease(k); el.scrollTop = y0 + (top - y0) * e; el.scrollLeft = x0 + (left - x0) * e; k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const st = document.createElement('style');
  st.textContent = `@keyframes grow { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
    .danger .stack { animation: grow 1.1s cubic-bezier(.2,.8,.2,1) both; }
    ${Array.from({ length: 42 }, (_, i) => `.danger li:nth-child(${i + 1}) .stack { animation-delay: ${0.25 + i * 0.09}s; }`).join('\n')}`;
  document.head.appendChild(st);
  window.__countUp = () => document.querySelectorAll('.danger .pct').forEach((el, i) => {
    const target = parseInt(el.textContent), delay = 250 + i * 90, s = performance.now() + delay; el.textContent = '0%';
    const f = now => { const k = Math.max(0, Math.min(1, (now - s) / 1100)); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
  // year line at a given year, as if tapped
  window.__yearLine = yr => { const g = document.querySelector('.tl-grid'), r = g.getBoundingClientRect();
    const y = r.top + TL_TOP + (yr - tlFrame.t0) * tlFrame.ppy; g.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 200, clientY: y })); return [200, y]; };
  window.__yTop = yr => TL_TOP + (yr - tlFrame.t0) * tlFrame.ppy;
});
const cap = (t, s) => p.evaluate(([t, s]) => { caption(t, s); punch(); }, [t, s]);
const ring = (x, y) => p.evaluate(([x, y]) => tapAt(x, y), [x, y]);
async function tap(sel, wait = 0) {
  const r = await app.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel);
  await ring(...r); await W(120); await app.evaluate(s => document.querySelector(s).click(), sel); if (wait) await W(wait);
}
// warm every montage card's portrait while the phone is still hidden
await p.evaluate(() => { const ph = document.getElementById('phone'); ph.style.transition = 'none'; ph.style.opacity = 0; ph.classList.add('up'); });
const MONTAGE = ['rome.julius-caesar', 'china.qin-shi-huang', 'mongol.genghis', 'england.henry-viii', 'japan.oda-nobunaga', 'france.louis-xiv', 'russia.catherine-ii', 'france.napoleon-i', 'england.henry-vi'];
for (const x of MONTAGE) {
  await app.evaluate(x => openX(x), x);
  await app.waitForFunction(() => { const im = cards[index].querySelector('.portrait img'); return !im || (im.complete && im.naturalWidth > 0) || cards[index].querySelector('.portrait.no-pic'); }, null, { timeout: 20000 }).catch(() => console.log('slow portrait', x));
}
await app.evaluate(() => openX('england.henry-vi')); await W(500);
await p.evaluate(() => { const ph = document.getElementById('phone'); ph.classList.remove('up'); void ph.offsetWidth; ph.style.opacity = 1; ph.style.transition = ''; });
// the first shot is already on the timeline, a little before the Hundred Years' War
await app.evaluate(() => { show('timeline'); const b = document.getElementById('timelineBody'); b.scrollTop = __yTop(1330) - 120; b.scrollLeft = 0; });
await W(800);
mark('INTRO'); await W(2600);
await p.evaluate(() => { document.getElementById('intro').classList.add('hide'); document.getElementById('head').style.opacity = 1; document.getElementById('phone').classList.add('up'); });
await cap('Every reign, side by side', 'England · Scotland · France · Ottomans');
await W(1000);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); return __glide(b, __yTop(1453) - 260, 0, 3200); });
await cap('Who held a crown in 1453?', 'Tap any year');
const yl = await app.evaluate(() => __yearLine(1453)); await ring(...yl); await W(1600);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); return __glide(b, b.scrollTop, 380, 1800); }); await W(400);
await cap('Zoom out to a thousand years', '48 countries on one axis');
await tap('#zoomOut', 500); await tap('#zoomOut', 600);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); return __glide(b, __yTop(1100), 0, 2600); }); await W(200);
await app.evaluate(() => { const b = document.getElementById('timelineBody'); return __glide(b, __yTop(1800) - 200, 120, 2400); }); await W(300);
mark('FATES');
await cap('The deadliest thrones', 'Who died in battle, by poison, or in bed');
await tap('[data-tab="stats"]'); await app.evaluate(() => __countUp()); await W(2900);
await tap('[data-danger-more]'); await app.evaluate(() => __countUp()); await W(1500);
await app.evaluate(() => __glide(document.querySelector('#view-stats .view-body'), 900, 0, 3200)); await W(500);
mark('MONTAGE');
await cap('2,600 rulers. One story.', 'Swipe from Caesar to Charles III');
for (const x of MONTAGE.slice(0, -1)) {
  await app.evaluate(x => openX(x), x); await W(850);
}
await cap('Every house, every coat of arms', 'Heraldry through the centuries');
await app.evaluate(() => openX('england.henry-vi')); await W(700);
await tap('.card:not([inert]) .house-link', 1300); await tap('[data-arms="0"]', 1100); await tap('[data-arms="2"]', 1300);
await cap('Record, or rumour?', 'Test yourself');
await tap('[data-tab="play"]', 700); await tap('[data-play="start"]', 1600); await tap('[data-ans="doubt"]', 2300);
await p.evaluate(() => { document.getElementById('phone').classList.remove('up'); document.getElementById('head').style.opacity = 0; document.getElementById('outro').classList.remove('hide'); });
await W(4300);
mark('END');
const v = p.video(); await ctx.close(); fs.copyFileSync(await v.path(), `${D}/raw-trailer.webm`); await b.close();
