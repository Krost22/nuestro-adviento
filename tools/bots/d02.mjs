// Bot del día 2 (Tres bolas de la suerte): raspa las tres bolas, empuja monedas, raspa el premio,
// barre las virutas, sella el vale, raspa la escarcha y toca las bolas hasta la tarjeta final.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/moneda/);
  await sleep(800);
  for (const i of [0, 1, 2]) {
    await h.zigzag(await h.rect('.d02-ball', i));
    await sleep(800);
  }
  if (/doble/.test(await h.say())) {
    await h.zigzag(await h.rect('.d02-ball', 2));
    await sleep(450);
    await h.shot('pico');
    await sleep(350);
  }
  // lluvia de monedas: empujarlas un poco
  await sleep(1200);
  await h.shot('monedas');
  await page.drag(
    [
      [40, h.H - 30],
      [h.W / 2, h.H - 40],
      [h.W - 40, h.H - 30],
    ],
    30
  );
  await h.waitSay(/premio/, 15000);
  await sleep(700);
  await h.zigzag(await h.rect('.d02-prize'), { rows: 6, cols: 12, pad: 0.1 });
  const s = await h.waitSay(/virutas|Séllalo/, 15000);
  if (/virutas/.test(s)) {
    const c = await h.rect('.d02-front');
    for (let i = 0; i < 8 && /virutas/.test(await h.say()); i++) {
      const y = c.y + c.h * (0.25 + (i % 6) * 0.13);
      await h.line({ x: c.x + 8, y }, { x: c.x + c.w - 8, y: y - 6 }, { steps: 10, step: 16 });
    }
  }
  await h.waitSay(/Séllalo/, 15000);
  await sleep(600);
  const st = await h.rect('.d02-stamp');
  await page.touch('touchStart', st.cx, st.y + 20);
  await sleep(1300);
  await page.touch('touchEnd');
  await h.waitSay(/escarcha/, 20000);
  await sleep(600);
  await h.shot('escarcha');
  const win = await h.rect('.d02-window');
  await h.zigzag(win, { rows: 7, cols: 8 });
  if (/escarcha/.test(await h.say())) await h.zigzag(win, { rows: 9, cols: 8, pad: 0.06 });
  // Las bolas (en 3D si se puede): girarlas y tocarlas cuatro veces
  await h.waitSay(/Gíralas|Tócalas/, 20000);
  await sleep(900);
  await h.shot('bolas');
  await h.line({ x: win.cx - 50, y: win.cy }, { x: win.cx + 50, y: win.cy }, { steps: 10 });
  await sleep(500);
  await h.shot('bolas-giradas');
  for (let i = 0; i < 4; i++) {
    await page.tap(win.x + win.w * (0.3 + i * 0.12), win.cy);
    await sleep(350);
  }
}
