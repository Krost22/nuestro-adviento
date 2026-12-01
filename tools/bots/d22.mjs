// Bot del día 22 (Dale cuerda): gira la manivela en círculos alrededor de su eje. La primera vuelta trae a la
// novia; después un rato muy rápido (se marean) y luego al ritmo justo hasta que se juntan.
// El ángulo sale del reloj (no de los pasos), así la velocidad es la misma aunque el navegador vaya lento.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Gira la manivela/, 30000);
  await sleep(800);
  await h.shot('inicio');
  const piv = await page.eval(`(() => { const r = document.querySelector('.d22'); const o = r.getBoundingClientRect(); const p = r.__bot.piv(); return { x: p.x + o.left, y: p.y + o.top }; })()`);
  const R = 70;
  let a = Math.PI / 2; // empieza debajo de la manivela (dentro de la zona de arrastre)
  const pt = () => [piv.x + Math.cos(a) * R, piv.y + Math.sin(a) * R];
  await page.touch('touchStart', ...pt());
  const spin = async (rate, ms, cap = 0.9) => {
    const t0 = Date.now();
    let last = t0;
    while (Date.now() - t0 < ms) {
      const now = Date.now();
      a += Math.min(cap, (rate * (now - last)) / 1000); // pasos de menos de 1,2 rad (más grande no cuenta)
      last = now;
      await page.touch('touchMove', ...pt());
      await sleep(12);
    }
  };
  await spin(6.5, 2600); // la primera vuelta: llega ella
  await h.shot('llega');
  await spin(6.5, 2500);
  await h.shot('bailan');
  // Muy rápido (se marean): por CDP no se alcanza a girar tan rápido, así que esto lo mueve la página misma,
  // a 60 cuadros por segundo, con eventos de puntero sobre la zona de arrastre.
  await page.touch('touchEnd');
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
      a += Math.min(1.1, (24 * (now - last)) / 1000);
      last = now;
      ev('pointermove');
      if (now - t0 < 2400) requestAnimationFrame(step);
      else ev('pointerup');
    };
    requestAnimationFrame(step);
    return true;
  })()`);
  await sleep(1900);
  await h.shot('mareados');
  await sleep(700);
  await page.touch('touchStart', ...pt());
  // al ritmo justo hasta que se juntan
  for (let i = 0; i < 50 && !/Bailamos/.test(await h.say()); i++) await spin(6.5, 500);
  await page.touch('touchEnd');
  await sleep(2900);
  await h.shot('juntos');
  await h.waitFor('.d22-big', 15000);
  await sleep(700);
  await h.shot('corazon');
}
