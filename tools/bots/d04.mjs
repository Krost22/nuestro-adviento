// Bot del día 4 (Ni mucho ni poquito): escoge regar con el dedo y mantiene el agua en la zona feliz
// (aprieta cuando le falta, suelta cuando llega) hasta que florece; después toca la matera 3D.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  if (await h.waitFor('.g-sheet [data-a="no"]', 8000)) await h.click('.g-sheet [data-a="no"]');
  await h.waitSay(/Mantén el dedo|inclínalo/i, 10000);
  const read = () =>
    page.eval(`(() => {
      const f = document.querySelector('.d04-meter .fill');
      const z = document.querySelector('.d04-meter .zone');
      const m = /calc\\(([\\d.]+)%/.exec(f.style.height);
      const z0 = parseFloat(z.style.bottom) / 100;
      return { lvl: m ? +m[1] / 100 : 0, z0, z1: z0 + parseFloat(z.style.height) / 100 };
    })()`);
  const x = h.W * 0.5;
  const y = h.H * 0.22; // el cielo (no la matera: tocarla 5 veces es el secreto)
  let down = false;
  let shots = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 100000) {
    if (await page.eval(`!!document.querySelector('.d04-bubble, .d04-medal')`)) break;
    const s = await read();
    const mid = (s.z0 + s.z1) / 2;
    if (s.lvl < mid - 0.02 && !down) {
      await page.touch('touchStart', x, y);
      down = true;
    } else if (s.lvl >= mid + 0.02 && down) {
      await page.touch('touchEnd');
      down = false;
    }
    const say = await h.say();
    if (shots === 0 && /sol/.test(say)) {
      shots++;
      await sleep(1200);
      await h.shot('sol');
    } else if (shots === 1 && /mariposa/.test(say)) {
      shots++;
      await sleep(1800);
      await h.shot('mariposa');
    }
    await sleep(90);
  }
  if (down) await page.touch('touchEnd');
  await sleep(700);
  await h.shot('florecida');
  await h.waitSay(/colección|cosquillas/i, 15000).catch(() => {});
  await sleep(700);
  await h.shot('matera-3d');
  const m = await h.rect('.d04-medal');
  if (m) await page.tap(m.cx, m.cy);
}
