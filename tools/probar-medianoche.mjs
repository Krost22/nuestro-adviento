// Prueba la medianoche: simula el reloj del celular Y la hora del servidor a las 23:59:45 (Colombia) del 30 de noviembre
// y revisa que, sin tocar nada, la página se recargue a las 00:00 y el regalo 1 quede desbloqueado.
//   node tools/probar-medianoche.mjs [url]     (por defecto http://localhost:5173/)
import fs from 'node:fs';
import { launch, sleep } from './cdp.mjs';

const URL = process.argv[2] || 'http://localhost:5173/';
// 2026-12-01 00:00:00 en Colombia = 2026-12-01T05:00:00Z; arrancamos 15 s antes
const TARGET = Date.parse('2026-12-01T05:00:00Z') - 15e3;
const SHIFT = TARGET - Date.now();
const fake = `(() => {
  const RealDate = Date, SHIFT = ${SHIFT};
  const now = () => RealDate.now() + SHIFT;
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(now()); }
    static now() { return now(); }
  }
  window.Date = FakeDate;
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    if (init && init.method === 'HEAD') {
      const r = await realFetch(input, init);
      const h = new Headers(r.headers); h.set('date', new RealDate(now()).toUTCString());
      return new Response(null, { status: r.status, headers: h });
    }
    return realFetch(input, init);
  };
})();`;

const { page, close } = await launch({ port: 9460 });
let fallos = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + msg); if (!c) fallos++; };
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: fake });
  await page.goto(URL, 1000);
  const texto = () => page.eval('document.body.innerText');
  const reloj = () => page.eval('new Date().toISOString()');
  for (let i = 0; i < 80 && !/primer regalo|diciembre ·/i.test(await texto()); i++) await sleep(250);
  console.log('reloj simulado:', await reloj());
  const antes = await texto();
  ok(/Mañana se abre el primer regalo/.test(antes), 'antes de medianoche: "Mañana se abre el primer regalo"');
  const cdAntes = await page.eval("document.getElementById('countdown').innerText");
  console.log('contador:', JSON.stringify(cdAntes));
  ok(/El regalo 1 se abre en\s*00:00:\d\d/.test(cdAntes), 'el contador cuenta hacia el regalo 1');
  await page.eval('window.__marca = 1');
  // esperar a que pase la medianoche (15 s + margen)
  let recargo = false;
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    const m = await page.eval('window.__marca === 1').catch(() => false);
    if (!m) { recargo = true; break; }
  }
  ok(recargo, 'la página se recargó sola después de las 00:00');
  for (let i = 0; i < 80 && !/diciembre ·|primer regalo/i.test(await texto().catch(() => '')); i++) await sleep(250);
  console.log('reloj simulado:', await reloj());
  const despues = await texto();
  ok(/1 de diciembre/.test(despues), 'después de medianoche: muestra "1 de diciembre"');
  ok(!/Mañana se abre el primer regalo/.test(despues), 'ya no dice "Mañana se abre el primer regalo"');
  const cdDespues = await page.eval("document.getElementById('countdown').innerText");
  console.log('contador:', JSON.stringify(cdDespues));
  ok(/El regalo 2 se abre en\s*23:59:\d\d/.test(cdDespues), 'después: el contador ya cuenta hacia el regalo 2');
  if (process.env.CAPTURA) { const { data } = await page.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(process.env.CAPTURA, Buffer.from(data, 'base64')); }
  const estado = await page.eval('window.__adviento ? JSON.stringify({ hoy: window.__adviento.calendar?.currentDay }) : "(sin __adviento)"').catch(() => '?');
  console.log('estado:', estado);
} finally {
  await close();
}
process.exit(fallos ? 1 : 0);
