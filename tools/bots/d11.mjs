// Bot del día 11 (¿Quién de los dos?): mete la moneda arrastrándola a la ranura, contesta cada tarjeta
// (lanzándola o tocando una carita), ve el empate, mueve el joystick en círculos (secreto) y escribe sus
// iniciales. Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Mete la moneda/, 15000);
  await sleep(1000);
  const coin = await h.rect('.d11-coin');
  const slot = await h.rect('.d11-slot i');
  await h.line({ x: coin.cx, y: coin.cy }, { x: slot.cx, y: slot.cy }, { steps: 12 });
  await h.waitSay(/Arrastra la tarjeta/, 15000);
  for (let i = 0; i < 6; i++) {
    await sleep(700);
    if (i % 2) {
      const f = await h.rect('.d11-face', i % 4 === 1 ? 0 : 1);
      await page.tap(f.cx, f.cy);
    } else {
      const c = await h.rect('.d11-card');
      await h.line({ x: c.cx, y: c.cy }, { x: c.cx + (i % 4 ? -160 : 160), y: c.cy }, { steps: 6, step: 12 });
    }
    if (i === 1 || i === 5) {
      await sleep(1000);
      await h.shot(i === 1 ? 'respuesta' : 'los-dos');
    }
    await sleep(3200);
  }
  await h.waitSay(/La última/, 15000);
  await sleep(600);
  const f = await h.rect('.d11-face', 0);
  await page.tap(f.cx, f.cy);
  await sleep(2400);
  await h.shot('empate');
  await h.waitSay(/Joystick/, 20000);
  const st = await h.rect('.d11-stick');
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = (i / 20) * Math.PI * 2;
    pts.push([st.cx + Math.cos(a) * 22, st.cy + Math.sin(a) * 22]);
  }
  await page.drag(pts, 12);
  await sleep(600);
  for (let i = 0; i < 2; i++) {
    await h.line({ x: st.cx, y: st.cy }, { x: st.cx, y: st.cy + 22 }, { steps: 3 });
    await sleep(200);
  }
  const a = await h.rect('.d11-btn.r');
  for (let i = 0; i < 3; i++) {
    await page.tap(a.cx, a.cy);
    await sleep(350);
  }
  await sleep(1500);
  await h.shot('records');
}
