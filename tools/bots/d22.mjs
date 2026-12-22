// Bot del día 22 (Dale cuerda): prueba todas las maneras de girar la manivela grande.
//   1) toquecitos (cada uno la empuja y sigue con el impulso): llega la novia;
//   2) círculos chiquitos lejos de la manivela y círculos descentrados encima de ella;
//   3) agarrada de la perilla, al ritmo justo; un rato muy rápido (se marean); y otra vez al ritmo justo
//      hasta que se llena el aro, la caja toca sola y se juntan.
// El ángulo sale del reloj (no de los pasos), así la velocidad es la misma aunque el navegador vaya lento.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/gírala en círculos/, 30000);
  await sleep(2600);
  await h.shot('inicio'); // con el dedito mostrando el gesto
  const piv = await page.eval(`(() => { const r = document.querySelector('.d22'); const o = r.getBoundingClientRect(); const p = r.__bot.piv(); return { x: p.x + o.left, y: p.y + o.top, r: p.r }; })()`);
  const estado = () => page.eval(`document.querySelector('.d22').__bot.estado()`);
  const revisar = (ok, que) => {
    if (!ok) throw new Error(que);
  };
  const R = piv.r * 0.66;
  let a = -Math.PI / 2;
  const pt = (c = piv, r = R) => [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r];
  const spin = async (rate, ms, c = piv, r = R) => {
    const t0 = Date.now();
    let last = t0;
    while (Date.now() - t0 < ms) {
      const now = Date.now();
      a += Math.max(-0.9, Math.min(0.9, (rate * (now - last)) / 1000));
      last = now;
      await page.touch('touchMove', ...pt(c, r));
      await sleep(12);
    }
  };
  const gesto = async (nombre, rate, ms, c, r) => {
    const e0 = await estado();
    const a0 = a;
    await page.touch('touchStart', ...pt(c, r));
    await spin(rate, ms, c, r);
    const e1 = await estado();
    await page.touch('touchEnd');
    const dado = Math.abs(a - a0) / (Math.PI * 2);
    const notas = e1.notas - e0.notas;
    h.log(nombre, 'vueltas del dedo', dado.toFixed(2), 'notas', notas, 'cuerda', e1.cuerda.toFixed(2));
    revisar(notas >= Math.floor(dado * 4 * 0.6), `${nombre}: ${dado.toFixed(1)} vueltas y solo ${notas} notas`);
  };
  // Toquecitos: con dos o tres llega ella
  for (let i = 0; i < 3; i++) {
    await page.touch('touchStart', piv.x, piv.y);
    await sleep(60);
    await page.touch('touchEnd');
    await sleep(450);
  }
  await h.waitSay(/Llegó ella|llenar el aro/, 4000);
  await sleep(300);
  await h.shot('llega');
  await sleep(1500);
  await gesto('chiquitos arriba', 6, 1100, { x: piv.x - 60, y: piv.y - piv.r * 3 }, 26);
  await gesto('a un lado de la manivela', 6, 1600, { x: piv.x + piv.r * 0.6, y: piv.y }, 30);
  await gesto('agarrada', 6, 900);
  await h.shot('bailan');
  // Muy rápido (se marean): por CDP no se alcanza a girar tan rápido, así que esto lo mueve la página misma,
  // a 60 cuadros por segundo, con eventos de puntero sobre la zona de arrastre.
  await page.eval(`(() => {
    const z = document.querySelector('.d22-zone');
    const r = document.querySelector('.d22');
    const o = r.getBoundingClientRect();
    const p = r.__bot.piv();
    let a = Math.PI / 2;
    const ev = (type) => z.dispatchEvent(new PointerEvent(type, { pointerId: 77, bubbles: true, pointerType: 'touch', isPrimary: true, clientX: o.left + p.x + Math.cos(a) * 70, clientY: o.top + p.y + Math.sin(a) * 70 }));
    ev('pointerdown');
    const t0 = performance.now();
    let last = t0;
    const step = (now) => {
      a += Math.min(1.1, (22 * (now - last)) / 1000);
      last = now;
      ev('pointermove');
      if (now - t0 < 1500) requestAnimationFrame(step);
      else ev('pointerup');
    };
    requestAnimationFrame(step);
    return true;
  })()`);
  await sleep(1400);
  await h.shot('mareados');
  await sleep(700);
  await page.touch('touchStart', ...pt());
  // al ritmo justo hasta llenar el aro; ahí suelta y la caja toca sola
  for (let i = 0; i < 50 && !/Cuerda llena|bailan solos/.test(await h.say()); i++) await spin(6, 300);
  await page.touch('touchEnd');
  await sleep(2200);
  await h.shot('sola');
  await h.waitSay(/Bailamos/, 20000);
  await sleep(2900);
  await h.shot('juntos');
  await h.waitFor('.d22-big', 15000);
  await sleep(700);
  await h.shot('corazon');
}
