// Bot del día 1 (El hilo rojo): juega los cuatro actos hasta la tarjeta final.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  // Acto 1 · Jalar una punta del moño hasta lejos (la manito sale a los 4 s y marca la punta)
  await h.waitSay(/moño/);
  const env = await h.rect('.d01-env');
  await h.waitFor('.g-hand', 7000);
  const tip = (await h.spot('.g-hand')) ?? { x: env.cx + 40, y: env.y + env.h * 0.6 + 70 };
  await h.line(tip, { x: h.W - 8, y: tip.y - 10 }, { steps: 30, step: 20 });
  // Acto 2 · Círculos sobre el sobre hasta que se desenrolle
  await h.waitSay(/círculos/);
  const R = Math.min(env.w * 0.3, env.h * 0.45);
  for (let i = 0; i < 8 && /círculos/.test(await h.say()); i++) await h.circles(env.cx, env.cy, R, R * 0.8, { turns: 1 });
  // Acto 3 · Romper el sello a toques
  await h.waitSay(/sello/, 10000);
  for (let i = 0; i < 3; i++) {
    const seal = await h.rect('.d01-seal');
    await page.tap(seal.cx, seal.cy);
    await sleep(350);
  }
  // Abrir la solapa deslizando hacia arriba
  await h.waitSay(/solapa/);
  const e2 = await h.rect('.d01-env');
  await h.line({ x: e2.cx, y: e2.y + e2.h * 0.62 }, { x: e2.cx, y: e2.y - e2.h * 0.2 }, { steps: 20 });
  // Sacar la carta jalándola hacia arriba
  await h.waitSay(/Saca la carta/);
  await sleep(300);
  await h.line({ x: e2.cx, y: e2.y + e2.h * 0.5 }, { x: e2.cx, y: e2.y - e2.h * 0.5 }, { steps: 24 });
  // La carta se escribe; se guarda con su botón
  if (!(await h.waitFor('.g-bottom .g-btn', 40000))) throw new Error('no salió el botón de guardar la carta');
  await sleep(300);
  await h.click('.g-bottom .g-btn');
  // Acto 4 · Llevarle el hilo al muñeco: de la punta (la manito, a los 4 s) hasta su mano (el brillo)
  await h.waitSay(/muñeco|mano/, 20000);
  await h.waitFor('.g-hand', 8000);
  await sleep(200);
  const from = await h.spot('.g-hand');
  const to = await h.spot('.d01-glow');
  if (!from || !to) throw new Error('no encontré la punta del hilo o la mano del muñeco');
  await h.line(from, to, { steps: 30, step: 20 });
  // Si salió el muñeco en 3D, se gira con el dedo
  const s = await h.waitSay(/Gíralo|Dicen/, 15000).catch(() => '');
  if (/Dicen/.test(s)) await h.waitSay(/Gíralo/, 15000).catch(() => '');
  const v = await h.rect('.d01-viewer canvas');
  if (v) await h.line({ x: v.cx - 40, y: v.cy }, { x: v.cx + 60, y: v.cy }, { steps: 12 });
}
