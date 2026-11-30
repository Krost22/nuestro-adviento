// Prueba del menú de prueba (engranaje) en la ventana principal: contraseña, fecha simulada y abrir un regalo.
//   npm run dev   (en otra terminal)
//   node tools/probar-menu.mjs
import { launch, sleep } from './cdp.mjs';
const SERVER = 'http://localhost:5173';
const OUT = 'tools/capturas/menu-';
const { page, close } = await launch({ port: 9390, width: 390, height: 844, mobile: true });
const waitBtn = async () => { for (let i = 0; i < 40 && !(await page.eval(`!!document.querySelector('.dbg-btn')`)); i++) await sleep(500); };
const ok = (c, m) => console.log(c ? '✅' : '❌', m);
try {
  await page.goto(SERVER + '/', 1000);
  await page.eval(`sessionStorage.clear(); localStorage.clear(); true`);
  await page.goto(SERVER + '/', 1000);
  // esperar a que se pueda entrar
  for (let i = 0; i < 120 && !(await page.eval(`!!document.querySelector('#loader.can-enter')`)); i++) await sleep(500);
  await page.eval(`document.querySelector('#btn-enter-quiet').click(); true`);
  await sleep(4500);
  await waitBtn();
  await page.eval(`document.querySelector('.dbg-btn').click(); true`);
  await sleep(400);
  await page.eval(`(() => { const i = document.querySelector('.dbg input'); i.value = 'nope'; i.form.requestSubmit(); return true; })()`);
  await sleep(300);
  ok(/no es la contraseña/.test(await page.eval(`document.querySelector('.dbg-err').textContent`)), 'contraseña mala rechazada');
  await page.eval(`(() => { const i = document.querySelector('.dbg input'); i.value = 'admin'; i.form.requestSubmit(); return true; })()`);
  await sleep(400);
  ok(await page.eval(`!!document.querySelector('.dbg-days')`), 'contraseña buena abre el menú');
  await page.shot(OUT + 'abierto.png');
  // desbloquear todos (recarga con 24 de diciembre)
  await page.eval(`document.querySelector('[data-a="todos"]').click(); true`);
  await sleep(1500);
  for (let i = 0; i < 120 && !(await page.eval(`!!document.querySelector('#loader.can-enter')`)); i++) await sleep(500);
  await page.eval(`document.querySelector('#btn-enter-quiet').click(); true`);
  await sleep(4500);
  const tag = await page.eval(`document.querySelector('.dbg-tag')?.textContent || ''`);
  ok(/24 de diciembre/.test(tag), 'fecha simulada: ' + tag);
  // probar el regalo 7 desde el menú
  await waitBtn();
  await page.eval(`document.querySelector('.dbg-btn').click(); true`);
  await sleep(400);
  await page.eval(`document.querySelector('.dbg-days [data-d="7"]').click(); true`);
  for (let i = 0; i < 40 && !(await page.eval(`!document.querySelector('#play').classList.contains('hidden')`)); i++) await sleep(500);
  await sleep(2500);
  ok(await page.eval(`!document.querySelector('#play').classList.contains('hidden')`), 'abre el regalo 7');
  await page.shot(OUT + 'regalo.png');
  // salir del modo prueba
  await page.eval(`document.querySelector('#play [data-a="close"]').click(); true`);
  await sleep(4000);
  await waitBtn();
  await page.eval(`document.querySelector('.dbg-btn').click(); true`);
  await sleep(400);
  await page.eval(`document.querySelector('[data-a="salir"]').click(); true`);
  await sleep(1500);
  ok(await page.eval(`sessionStorage.getItem('adviento:prueba') === null`), 'salir del modo prueba');
  const errs = page.logs.filter((l) => !/favicon|fonts/.test(l.text));
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + errs.map((e) => e.text).join(' | ').slice(0, 400) : ''));
} finally {
  await close();
}
