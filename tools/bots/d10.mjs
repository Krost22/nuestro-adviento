// Bot del día 10 (Al ritmo de nuestra canción): pone la aguja, hace la calibración con los tics y toca cada
// nota cuando llega a la línea (pide al juego qué carril toca ya). Gira el disco al revés para el secreto.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/poner la aguja/, 15000);
  await sleep(500);
  const disc = await h.rect('.d10-disc');
  // el secreto: girar el disco al revés (antes de poner la aguja)
  const pts = [];
  for (let i = 0; i <= 36; i++) {
    const a = -Math.PI / 2 - (i / 30) * Math.PI * 2;
    pts.push([disc.cx + Math.cos(a) * disc.w * 0.3, disc.cy + Math.sin(a) * disc.w * 0.3]);
  }
  await page.drag(pts, 14);
  await sleep(600);
  await page.tap(disc.cx, disc.cy);
  const o = await h.root();
  const lane = (l) => ({ x: o.x + o.w * (l ? 0.73 : 0.27), y: o.y + o.h - 60 });
  let shots = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    if (await page.eval(`!!document.querySelector('.g-end, .d10-medal')`)) break;
    const due = await page.eval(`document.querySelector('.d10').__bot.due(0.035)`);
    for (const l of due) {
      const p = lane(l);
      await page.tap(p.x, p.y);
    }
    const el = (Date.now() - t0) / 1000;
    if ((shots === 0 && el > 18) || (shots === 1 && el > 44) || (shots === 2 && el > 52)) {
      shots++;
      await h.shot(['cancion', 'puente', 'coro'][shots - 1]);
    }
    await sleep(due.length ? 60 : 8);
  }
  await sleep(2500);
  await h.shot('manillas');
}
