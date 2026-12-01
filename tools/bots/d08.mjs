// Bot del día 8 (¿Dónde fue?): toca el mar 5 veces (delfín), arrastra el pin a cada lugar (la primera vez lo
// suelta lejos para ver el "frío"), escoge el próximo viaje y espera el recorrido; al final toca la Torre.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  const bot = (expr) => page.eval(`(() => { const r = document.querySelector('.d08'); const b = r.__bot; const o = r.getBoundingClientRect(); const p = ${expr}; return p && { ...p, x: p.x + o.left, y: p.y + o.top }; })()`);
  await sleep(1200);
  // el secreto: 5 toques al mar (arriba a la izquierda del mapa es mar)
  const map = await h.rect('.d08-map');
  for (let i = 0; i < 5; i++) {
    await page.tap(map.x + 30, map.y + map.h * 0.12);
    await sleep(160);
  }
  await sleep(700);
  await h.shot('delfin');
  const off = await page.eval(`document.querySelector('.d08').__bot.off`);
  const drag = async (to) => {
    const p = await bot('b.pin()');
    await h.line({ x: p.x, y: p.y + 22 }, { x: to.x, y: to.y + off }, { steps: 16, step: 16 });
  };
  for (let i = 0; i < 5; i++) {
    await h.waitSay(/Arrastra el pin/, 15000);
    await sleep(900);
    if (i === 0) {
      // un intento lejos: frío
      await drag({ x: map.x + map.w * 0.2, y: map.y + map.h * 0.9 });
      await sleep(900);
    }
    const t = await bot('b.target()');
    await drag(t);
    if (i === 1) {
      await sleep(900);
      await h.shot('lugar');
    }
    // el primero (la muralla) y el último (la Torre) traen foto de verdad: sale grande en una polaroid
    if (i === 0 || i === 4) {
      await h.waitFor('.d08-polaroid', 8000);
      await sleep(1500);
      await h.shot(i ? 'foto-luces' : 'foto-muralla');
    }
    await sleep(3600);
  }
  await h.waitSay(/Pon el pin/, 20000);
  await sleep(500);
  await h.shot('mundo');
  await drag(await bot('b.dream(1)'));
  await sleep(1500);
  await h.shot('sueno');
  await h.waitFor('.d08-medal', 30000);
  await sleep(600);
  await h.shot('corazon');
  await h.waitSay(/Tócala/, 20000).catch(() => {});
  const m = await bot('b.medal()');
  if (m) await page.tap(m.x, m.y);
}
