// Pruebas automáticas de los regalos (mejora 9 de PLAN-AAA.md).
// Abre cada día en un Chrome sin ventana, como un celular, y revisa que no haya errores. Si el día tiene
// un "bot" en tools/bots/dNN.mjs, lo juega completo hasta la tarjeta final.
//
//   npm run dev                       (en otra terminal: el servidor tiene que estar prendido)
//   npm run probar                    los 24, en 390 × 844
//   npm run probar -- 1 2 5-8         solo esos días
//   npm run probar -- 1 --tamaños=360x640,390x844,1280x800 --lento --quieto --capturas
//
//   --tamaños=AxB,…   pantallas a probar (las de más de 700 de ancho se prueban como computador)
//   --lento           procesador 4 veces más lento (como un celular viejo)
//   --quieto          con "reducir movimiento" activado
//   --sin-gpu         sin tarjeta de video (todo va mucho más lento)
//   --capturas        guarda una captura de cada prueba en tools/capturas/
//   --servidor=URL    por defecto http://localhost:5173
//   --app             en la página de verdad (el cuarto 3D y su reproductor) en vez del laboratorio
//   --puerto=N        puerto del Chrome de prueba (para correr varias a la vez: 9400, 9420…)
//   --sonido          entra con el sonido prendido (como la mayoría la va a usar)
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, sleep } from './cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return def;
  return a.includes('=') ? a.split('=').slice(1).join('=') : true;
};
const days = [];
for (const a of args.filter((x) => !x.startsWith('--'))) {
  const m = a.match(/^(\d+)(?:-(\d+))?$/);
  if (!m) continue;
  for (let d = +m[1]; d <= +(m[2] ?? m[1]); d++) if (d >= 1 && d <= 24) days.push(d);
}
const DAYS = days.length ? days : Array.from({ length: 24 }, (_, i) => i + 1);
const SIZES = String(opt('tamaños', opt('tamanos', '390x844')))
  .split(',')
  .map((s) => s.split('x').map(Number))
  .filter(([w, h]) => w && h);
const SERVER = opt('servidor', 'http://localhost:5173');
const SLOW = !!opt('lento');
const QUIET = !!opt('quieto');
const GPU = !opt('sin-gpu');
const SHOTS = !!opt('capturas');
const APP = !!opt('app');
const SOUND = !!opt('sonido');
const NOISE = /favicon|DevTools|GPU stall|fonts\.g|X3595|gradient instruction|Program Info Log/i;

try {
  await fetch(SERVER, { method: 'HEAD' });
} catch {
  console.error(`No responde ${SERVER}. Prende el servidor con «npm run dev» en otra terminal.`);
  process.exit(1);
}

const results = [];
let port = Number(opt('puerto', 9400));
for (const [W, H] of SIZES) {
  const mobile = W <= 700;
  const { page, close } = await launch({ port: port++, width: W, height: H, mobile, gpu: GPU, reducedMotion: QUIET, cpuSlowdown: SLOW ? 4 : 1 });
  for (const day of DAYS) {
    const t0 = Date.now();
    page.logs.length = 0;
    const tag = `${String(day).padStart(2, '0')} ${W}x${H}${APP ? ' app' : ''}${SOUND ? ' sonido' : ''}${SLOW ? ' lento' : ''}${QUIET ? ' quieto' : ''}`;
    let ok = true;
    let note = '';
    try {
      if (APP) {
        // el cuarto de verdad: entrar, esperar a que termine la intro y abrir el día (aunque todavía no toque)
        await page.goto(`${SERVER}/`, 1500);
        for (let i = 0; i < 80 && !(await page.eval(`!!document.querySelector('#btn-enter-quiet') && !!window.__adviento`).catch(() => false)); i++) await sleep(250);
        await page.eval(`document.querySelector('${SOUND ? '#btn-enter' : '#btn-enter-quiet'}')?.click()`);
        for (let i = 0; i < 120 && !(await page.eval(`!!document.querySelector('.gl')`).catch(() => false)); i++) {
          await page.eval(`void window.__adviento?.openDay(${day}, { force: true })`).catch(() => {});
          await sleep(500);
        }
      } else {
        await page.goto(`${SERVER}/laboratorio.html?dia=${day}${QUIET ? '&quieto=1' : ''}`, 1500);
        for (let i = 0; i < 40 && !(await page.eval(`!!document.querySelector('.lab-enter [data-a="off"]')`).catch(() => false)); i++) await sleep(250);
        await page.eval(`document.querySelector('.lab-enter [data-a="${SOUND ? 'on' : 'off'}"]')?.click()`);
      }
      for (let i = 0; i < 60 && !(await page.eval(`!!window.__regalo && !!document.querySelector('.gl')`).catch(() => false)); i++) await sleep(250);
      const botFile = path.join(HERE, 'bots', `d${String(day).padStart(2, '0')}.mjs`);
      if (existsSync(botFile)) {
        const bot = (await import(pathToFileURL(botFile).href)).default;
        const h = helpers(page, W, H, tag.replace(/ /g, '-'));
        await Promise.race([bot(h), sleep((SLOW ? 300 : 150) * 1000).then(() => Promise.reject(new Error('el bot se demoró demasiado')))]);
        if (!(await h.waitEnd(20000))) throw new Error('no llegó a la tarjeta final');
        await sleep(1300); // que la tarjeta termine de entrar (para la captura)
        note = 'jugado completo';
      } else {
        await sleep(SLOW ? 9000 : 5000);
        note = 'abre y arranca (sin bot)';
      }
      const err = await page.eval(`document.querySelector('.g-error')?.textContent?.slice(0, 300) ?? null`);
      if (err) throw new Error(err);
    } catch (e) {
      ok = false;
      note = e.message.split('\n')[0].slice(0, 160);
    }
    const bad = page.logs.filter((l) => !NOISE.test(l.text));
    if (bad.length) {
      ok = false;
      note += ` · ${bad.length} error(es) en la consola: ${bad[0].text.slice(0, 160)}`;
    }
    if (SHOTS || !ok) await page.shot(path.join(HERE, 'capturas', `d${tag.replace(/ /g, '-')}.png`));
    const secs = ((Date.now() - t0) / 1000).toFixed(0);
    results.push({ ok, tag, note, secs });
    console.log(`${ok ? '✅' : '❌'} día ${tag} · ${secs} s · ${note}`);
  }
  await close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} de ${results.length} pruebas bien.${failed.length ? ' Las capturas de las que fallaron están en tools/capturas/.' : ''}`);
process.exit(failed.length ? 1 : 0);

// Ayudas para los bots: todo en coordenadas de la pantalla.
function helpers(page, W, H, tag) {
  const h = {
    page,
    W,
    H,
    sleep,
    // Captura de un momento clave (solo con --capturas): tools/capturas/d<día>-<tamaño>-<nombre>.png
    shot: (name) => (SHOTS ? page.shot(path.join(HERE, 'capturas', `d${tag}-${name}.png`)) : Promise.resolve()),
    log: (...a) => process.env.VERBOSO && console.log('   ', ...a),
    say: () => page.eval(`document.querySelector('.g-say')?.textContent ?? ''`),
    // Rectángulo de un elemento (el i-ésimo que coincida)
    rect: (sel, i = 0) => page.eval(`(() => { const r = document.querySelectorAll(${JSON.stringify(sel)})[${i}]?.getBoundingClientRect(); return r && { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; })()`),
    // Posición de un elemento según su left/top (la manito, marcas), pasada a la pantalla
    spot: (sel) => page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const g = document.querySelector('.gl')?.getBoundingClientRect(); return e && g && { x: parseFloat(e.style.left) + g.left, y: parseFloat(e.style.top) + g.top }; })()`),
    root: () => page.eval(`(() => { const r = document.querySelector('.gl').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`),
    async waitSay(re, ms = 15000) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        const s = await h.say();
        if (re.test(s)) return s;
        await sleep(200);
      }
      throw new Error(`no apareció ${re} (dice: «${await h.say()}»)`);
    },
    async waitFor(sel, ms = 15000) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        if (await page.eval(`!!document.querySelector(${JSON.stringify(sel)})`)) return true;
        await sleep(200);
      }
      return false;
    },
    waitEnd: (ms = 20000) => h.waitFor('.g-end', ms),
    // Zigzag que barre un rectángulo con el dedo (para raspar, barrer, colorear)
    async zigzag(r, { rows = 9, cols = 8, pad = 0.12, step = 14 } = {}) {
      await page.touch('touchStart', r.x + r.w * pad, r.y + r.h * pad);
      for (let i = 0; i < rows; i++) {
        const y = r.y + r.h * (pad + ((1 - 2 * pad) * i) / Math.max(1, rows - 1));
        for (let j = 0; j <= cols; j++) {
          const t = i % 2 ? 1 - j / cols : j / cols;
          await page.touch('touchMove', r.x + r.w * (pad + (1 - 2 * pad) * t), y);
          await sleep(step);
        }
      }
      await page.touch('touchEnd');
    },
    // Círculos alrededor de un centro
    async circles(cx, cy, rx, ry, { turns = 1, steps = 40, step = 18 } = {}) {
      const pts = [];
      for (let i = 0; i <= steps * turns; i++) {
        const a = -Math.PI / 2 + (i / steps) * Math.PI * 2;
        pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      await page.drag(pts, step);
    },
    // Línea recta de a hasta b
    async line(a, b, { steps = 24, step = 16 } = {}) {
      const pts = [];
      for (let i = 0; i <= steps; i++) pts.push([a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps]);
      await page.drag(pts, step);
    },
    click: (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.click()`),
  };
  return h;
}
