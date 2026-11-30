// Bot del día 7 (Noche de las Velitas): toca la luna (secreto), raspa el fósforo en la caja, lleva la llama de
// vela en vela sin soltar el dedo, espera la ola de la calle y mantiene el dedo en las velitas para el deseo.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Raspa el fósforo/, 20000);
  await sleep(700);
  const bot = (expr) => page.eval(`(() => { const r = document.querySelector('.d07'); const b = r.__bot; const o = r.getBoundingClientRect(); const p = ${expr}; return p && { ...p, x: p.x + o.left, y: p.y + o.top }; })()`);
  // el secreto: la luna se esconde y sale guiñando
  const moon = await bot('b.moon()');
  await page.tap(moon.x, moon.y);
  await sleep(1800);
  await h.shot('luna');
  // raspar: la cabeza del fósforo va 18 px a la izquierda y 44 px arriba del dedo
  const m = await bot('b.match()');
  const s = await bot('({ ...b.strip(), x: b.strip().x, y: b.strip().y + b.strip().h / 2 })');
  const off = await page.eval(`document.querySelector('.d07').__bot.off`);
  const sw = await page.eval(`document.querySelector('.d07').__bot.strip().w`);
  await page.touch('touchStart', m.x, m.y);
  let x = m.x;
  let y = m.y;
  const go = async (tx, ty, steps = 10, step = 16) => {
    for (let i = 1; i <= steps; i++) {
      await page.touch('touchMove', x + ((tx - x) * i) / steps, y + ((ty - y) * i) / steps);
      await sleep(step);
    }
    x = tx;
    y = ty;
  };
  await go(s.x + 8 - off.x, s.y - off.y, 8);
  for (let i = 0; i < 4; i++) await go(s.x + (i % 2 ? 8 : sw - 8) - off.x, s.y - off.y, 6, 20);
  await sleep(300);
  await h.shot('fosforo');
  // llevar la llama a cada vela (sin soltar)
  for (let i = 0; i < 10; i++) {
    const wk = await bot(`b.wick(${i})`);
    await go(wk.x - off.x, wk.y - off.y, 12, 16);
    await sleep(120);
    if (i === 4) await h.shot('velitas');
  }
  await page.touch('touchEnd');
  await sleep(2600);
  await h.shot('corazon');
  // el deseo
  await h.waitSay(/Mantén el dedo/, 30000);
  await sleep(800);
  await h.shot('deseo');
  const c = await bot('b.center()');
  await page.touch('touchStart', c.x, c.y);
  await sleep(3300);
  await page.touch('touchEnd');
  await h.waitSay(/E ♥ V/, 20000);
  await sleep(4000);
  await h.shot('farolitos');
}
