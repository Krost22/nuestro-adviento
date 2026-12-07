// Bot del día 13 (Dentro del reloj): abre la tapa, entra al reloj y corre dos veces.
// La primera solo salta el engranaje del tutorial (con un toque de verdad) y pierde: "esta vez gané yo".
// En la revancha el piloto salta solo, junta todas las estrellas y gana. Al final, los relojes de la colección.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  const bot = (expr) => page.eval(`(() => { const b = document.querySelector('.d13').__bot; return ${expr}; })()`);
  const o = await page.eval(`(() => { const r = document.querySelector('.d13').getBoundingClientRect(); return { x: r.left, y: r.top }; })()`);
  await h.waitSay(/Toca la tapa/, 30000);
  await sleep(600);
  await h.shot('tapa');
  const t = await bot('b.tapa()');
  await page.tap(o.x + t.x, o.y + t.y);
  await h.waitSay(/Arrancó/, 8000);
  await sleep(900);
  await h.shot('abierto');
  await h.waitSay(/Nosotros/, 15000);
  await sleep(1400);
  await h.shot('adentro');
  // primera carrera: el tutorial se frena hasta que ella toca
  const espera = async (fn, ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (await bot(fn)) return true;
      await sleep(60);
    }
    throw new Error(`No pasó: ${fn}`);
  };
  await espera('b.tuto()', 30000);
  await sleep(400);
  await h.shot('tutorial');
  const p = await bot('b.pareja()');
  await page.tap(o.x + p.x, o.y + p.y - 120);
  await sleep(2500);
  await h.shot('carrera');
  await espera(`b.fase() === 'fin'`, 90000);
  await h.waitSay(/gané yo/, 15000);
  await sleep(300);
  await h.shot('perdio');
  await h.waitFor('.d13-res button[data-a="si"]', 8000);
  await sleep(800);
  await h.shot('revancha');
  await h.click('.d13-res button[data-a="si"]');
  // la revancha, perfecta
  await bot(`b.piloto('perfecto')`);
  await espera(`b.fase() === 'carrera'`, 8000);
  await sleep(6000);
  await h.shot('carrera2');
  await espera(`b.fase() === 'fin'`, 90000);
  const e = await bot('b.estrellas()');
  if (e.mias !== e.total) throw new Error(`El piloto no juntó todas: ${e.mias} de ${e.total} (${e.golpes} golpes)`);
  await h.waitSay(/Felicidades/, 15000);
  await sleep(900);
  await h.shot('gano');
  await h.waitSay(/los de verdad/, 20000);
  await sleep(1500);
  await h.shot('reales');
}
