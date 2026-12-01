// Bot del día 5 (Balcones de memoria): abre balcones, falla a propósito 3 veces (para ver la pista), arma las
// 5 parejas, prende el farol secreto, toca el balcón grande (serenata) y al final toca la casa 3D.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Toca un balcón/, 20000);
  await sleep(900);
  const cells = () =>
    page.eval(`[...document.querySelectorAll('.d05-cell[data-id]')].map((e, i) => {
      const r = e.getBoundingClientRect();
      return { i, id: +e.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2, done: e.classList.contains('found') };
    })`);
  const tap = async (c) => {
    await page.tap(c.x, c.y);
    await sleep(380);
  };
  // tres intentos sin pareja (después de cada uno, las persianas se cierran solas)
  let list = await cells();
  for (let n = 0; n < 3; n++) {
    const a = list[n];
    const b = list.find((c) => c.id !== a.id && c.i > n);
    await tap(a);
    await tap(b);
    await sleep(1500);
  }
  await h.shot('balcones');
  // las cinco parejas
  for (let p = 0; p < 5; p++) {
    list = await cells();
    const a = list.find((c) => !c.done);
    if (!a) break;
    const b = list.find((c) => c !== a && c.id === a.id);
    await tap(a);
    await tap(b);
    if (p === 0) {
      await sleep(900);
      await h.shot('postal');
    }
    // saltar la postal con un toque y esperar la guirnalda
    await sleep(1100);
    await page.tap(h.W / 2, 40);
    await sleep(2600);
  }
  await h.waitSay(/balcón grande/, 20000);
  // el secreto: tres toques al farol
  const lamp = await h.rect('.d05-lamp');
  for (let i = 0; i < 3; i++) {
    await page.tap(lamp.cx, lamp.cy);
    await sleep(200);
  }
  await sleep(1500);
  await h.shot('noche');
  // la serenata
  await sleep(1500);
  const big = await h.rect('.d05-big');
  await page.tap(big.cx, big.cy);
  await sleep(5200);
  await h.shot('serenata');
  await h.waitFor('.d05-banner', 30000);
  await sleep(1800);
  await h.shot('ventanas');
  await h.waitSay(/colección/, 20000).catch(() => {});
  await sleep(900);
  await h.shot('casa-3d');
  const m = await h.rect('.d05-medal');
  if (m) await page.tap(m.cx, m.cy);
  // y llega el novio, con el anillo en la mano
  await h.waitSay(/anillo/, 20000);
  await sleep(1200);
  await h.shot('novio-3d');
  const n = await h.rect('.d05-medal');
  if (n) await page.tap(n.cx, n.cy);
  await sleep(700);
  await h.shot('novio-risa');
}
