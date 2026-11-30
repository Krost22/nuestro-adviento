// Bot del día 12 (Tráela a la orilla): escoge el dedo y guía la botella hacia abajo esquivando rocas, toca
// una medusa (secreto), y en la playa jala el corcho, desenrolla la carta y toca la botella 3D.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  if (await h.waitFor('.g-sheet [data-a="no"]', 8000)) await h.click('.g-sheet [data-a="no"]');
  await h.waitSay(/Arrastra con el dedo|Inclín|Viento/, 10000).catch(() => {});
  const o = await h.root();
  const st = () => page.eval(`(() => { const b = document.querySelector('.d12').__bot; return { ...b.bottle(), phase: b.phase(), rocks: b.rocks() }; })()`);
  let s = await st();
  await page.touch('touchStart', o.x + s.x, o.y + s.y + 60);
  let shots = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 150000) {
    s = await st();
    if (s.phase === 'beach') break;
    // apunta abajo; si hay una roca justo debajo, se corre de lado
    let tx = s.x;
    for (const r of s.rocks) if (r.y > s.y && r.y - s.y < 120 && Math.abs(r.x - s.x) < r.r + 30) tx = r.x + (s.x < r.x ? -1 : 1) * (r.r + 50);
    await page.touch('touchMove', o.x + Math.max(20, Math.min(o.w - 20, tx)), o.y + s.y + 90);
    const el = (Date.now() - t0) / 1000;
    if ((shots === 0 && el > 6) || (shots === 1 && el > 30)) {
      shots++;
      await h.shot(shots === 1 ? 'mar' : 'tramo');
    }
    await sleep(80);
  }
  await page.touch('touchEnd');
  await h.waitSay(/Jala el corcho/, 30000);
  await h.shot('huellas');
  const cork = await h.rect('.d12-cork');
  await h.line({ x: cork.cx, y: cork.cy }, { x: cork.cx, y: cork.cy - 220 }, { steps: 20, step: 20 });
  await h.waitSay(/desenrollarlo/, 10000);
  await sleep(600);
  const p = await h.rect('.d12-paper');
  await h.line({ x: p.cx, y: p.y + 20 }, { x: p.cx, y: p.y + 500 }, { steps: 20, step: 20 });
  await sleep(2500);
  await h.shot('carta');
  await h.waitSay(/colección/, 15000).catch(() => {});
  const m = await h.rect('.d12-medal');
  if (m) await page.tap(m.cx, m.cy);
}
