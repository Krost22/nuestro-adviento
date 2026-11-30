// Bot del día 3 (El gatito saboteador): arma el rompecabezas pieza por pieza, acaricia al gatito cuando se
// mete y, al final, toca al gatito 3D de la colección. Si el juego cambia, este bot hay que actualizarlo con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Arma la foto/, 20000);
  await sleep(1300); // que las piezas lleguen a la bandeja
  const board = await h.rect('.d03-board');
  const COLS = 3;
  const ROWS = 4;
  const pw = board.w / COLS;
  const ph = board.h / ROWS;
  let shotDone = false;
  for (let round = 0; round < 60; round++) {
    const left = await page.eval(`[...document.querySelectorAll('.d03-p')].filter((e) => !e.classList.contains('locked') && e.style.zIndex !== '998').map((e) => +e.dataset.i)`);
    const total = await page.eval(`document.querySelectorAll('.d03-p.locked').length`);
    if (total >= COLS * ROWS) break;
    // si el gatito anda haciendo travesuras, acariciarlo
    const cat = await h.rect('.d03-cat');
    if (cat && cat.cx > 0 && cat.cx < h.W && /Acarícia|Tóca/.test(await h.say())) {
      await page.tap(cat.cx, cat.cy);
      await sleep(350);
      continue;
    }
    if (!left.length) {
      await sleep(400);
      continue;
    }
    const i = left[round % left.length];
    const r = await page.eval(`(() => { const b = document.querySelector('.d03-p[data-i="${i}"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    // la pieza queda 22 px arriba del dedo: se suelta 22 px debajo del centro de su casilla
    await h.line(r, { x: board.x + (col + 0.5) * pw, y: board.y + (row + 0.5) * ph + 22 }, { steps: 14, step: 14 });
    if (!shotDone && total >= 5) {
      shotDone = true;
      await h.shot('armando');
    }
    await sleep(220);
  }
  // la ola de color y el gatito durmiendo
  await sleep(700);
  await h.shot('ola');
  await h.waitSay(/colección|tócalo/i, 30000).catch(() => {});
  await sleep(700);
  await h.shot('gatito-3d');
  const m = await h.rect('.d03-medal');
  if (m) await page.tap(m.cx, m.cy);
}
