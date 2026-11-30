// Bot del día 9 (Lluvia de gatitos): empieza y mueve la canasta debajo del gatito más bajo, esquivando
// los pepinos, hasta que cae el gigante. Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitFor('.d09-start .g-btn', 15000);
  await sleep(500);
  await h.click('.d09-start .g-btn');
  const o = await h.root();
  await page.touch('touchStart', o.x + o.w / 2, o.y + o.h - 92);
  let shots = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    if (await page.eval(`!!document.querySelector('.g-end')`)) break;
    const st = await page.eval(`(() => { const b = document.querySelector('.d09').__bot; return { items: b.items(), by: b.basketY() }; })()`);
    const good = st.items.filter((it) => it.kind !== 'cuke' && it.y < st.by).sort((a, b) => b.y - a.y);
    if (good.length) await page.touch('touchMove', o.x + good[0].x, o.y + o.h - 92);
    const el = (Date.now() - t0) / 1000;
    if ((shots === 0 && el > 8) || (shots === 1 && el > 26) || (shots === 2 && el > 38) || (shots === 3 && el > 55)) {
      shots++;
      await h.shot(['llovizna', 'pepinos', 'dorada', 'gigante'][shots - 1]);
    }
    await sleep(60);
  }
  await page.touch('touchEnd');
}
