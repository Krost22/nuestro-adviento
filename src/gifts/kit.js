// Kit común de los minijuegos: la capa del regalo, los toques, el sonido, las partículas,
// los permisos de movimiento y la tarjeta final. Cada regalo es un módulo:
//   export default async function (k) { … }
// y usa solo lo que trae `k`. Al cerrarlo se limpia todo (eventos, animaciones, sonido, cámara).
//
// Además de lo básico, `k` trae el kit AAA (PLAN-AAA.md, sección 4), cada parte en src/gifts/kit/:
//   k.fx (partículas) · k.juice (jugo y momento firma) · k.time (cámara lenta) · k.quality · k.onPause
//   k.haptic (vibraciones con nombre) · k.material · k.music · k.combo (sonido) · k.teach · k.assist
//   k.acts (actos) · k.souvenir (recuerdo para el 24) · k.tilt (inclinar) · k.craft (texturas) · k.piece
import { gsap } from 'gsap';
import './gifts.css';
import { rand, clamp } from './kit/util.js';
import { installTime } from './kit/tiempo.js';
import { installFx } from './kit/fx.js';
import { installJuice } from './kit/jugo.js';
import { installHaptics } from './kit/vibracion.js';
import { installSound } from './kit/sonido.js';
import { installHelp } from './kit/ayuda.js';
import { installActs, actKey } from './kit/actos.js';
import { installSensors } from './kit/sensores.js';
import { installCraft } from './kit/manualidad.js';
import { installPiece } from './kit/pieza.js';
import { guardarRecuerdo, miniatura } from './kit/recuerdos.js';

export { rand, clamp };
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
let motionChoice = null; // 'motion' | 'finger': se recuerda mientras la página siga abierta
const photoCache = new Map();

// ---------- Fotos de prueba (mientras llegan las de verdad) ----------
const PALETTES = [
  ['#ffb38a', '#e8507f'],
  ['#8fd3ff', '#3a6fd8'],
  ['#ffd98a', '#f28aa8'],
  ['#c7b2ff', '#5b3c9e'],
  ['#a8ecc4', '#2f8f6b'],
  ['#ffc2d6', '#8a2a55'],
  ['#ffe7a3', '#f08a4b'],
];
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif';

export function photo(label = 'Foto', emoji = '📷', { w = 600, h = 800, caption = true } = {}) {
  const key = `${label}|${emoji}|${w}|${h}|${caption}`;
  if (photoCache.has(key)) return photoCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  let s = 7;
  for (const ch of label + emoji) s = (s * 31 + ch.codePointAt(0)) >>> 0;
  const [a, b] = PALETTES[s % PALETTES.length];
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff';
  for (let i = 0; i < 14; i++) {
    c.globalAlpha = 0.06 + rnd() * 0.12;
    c.beginPath();
    c.arc(rnd() * w, rnd() * h, 20 + rnd() * Math.min(w, h) * 0.18, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `${Math.round(Math.min(w, h) * 0.38)}px ${EMOJI_FONT}`;
  c.shadowColor = 'rgba(0,0,0,.25)';
  c.shadowBlur = 24;
  c.fillText(emoji, w / 2, h * (caption ? 0.45 : 0.5));
  c.shadowBlur = 0;
  if (caption) {
    const fs = Math.round(w * 0.042);
    c.font = `700 ${fs}px Manrope, system-ui, sans-serif`;
    const text = `FOTO DE PRUEBA · ${label}`.toUpperCase();
    const tw = Math.min(w * 0.9, c.measureText(text).width + fs * 1.6);
    c.fillStyle = 'rgba(20,8,14,.45)';
    roundRect(c, (w - tw) / 2, h * 0.86 - fs, tw, fs * 2, fs);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(text, w / 2, h * 0.86, w * 0.86);
  }
  const url = cv.toDataURL('image/jpeg', 0.86);
  photoCache.set(key, url);
  return url;
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Dibujo pixel art a partir de filas de letras: cada letra es un color de `colors` ('.' = vacío).
export function pixelArt(rows, colors, scale = 4) {
  const cv = document.createElement('canvas');
  cv.width = rows[0].length * scale;
  cv.height = rows.length * scale;
  const c = cv.getContext('2d');
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (!colors[ch]) return;
      c.fillStyle = colors[ch];
      c.fillRect(x * scale, y * scale, scale, scale);
    })
  );
  return cv;
}

// ---------- La capa del regalo ----------
// opts:
//   audio        motor de sonido compartido
//   letter       letra secreta del día (sale en la tarjeta final)
//   nextHint     pista del regalo de mañana (sale en la tarjeta final)
//   exitLabel    texto del botón de salir de la tarjeta final
//   notes        mostrar las notas para el autor (solo en el laboratorio; ella nunca las ve)
//   onFinish(slot)  al salir la tarjeta final; slot es un hueco para agregar cosas
//   onReplay, onExit
export function openGift(host, def, opts = {}) {
  const { audio = null, letter = '', nextHint = '', exitLabel = 'Volver', notes = false, onFinish, onReplay, onExit } = opts;
  const root = document.createElement('div');
  root.className = `gl d${String(def.day).padStart(2, '0')}`;
  host.appendChild(root);

  let alive = true;
  const cleanups = [];
  const tweens = [];

  // Todo lo que suena en el regalo pasa por este bus: al cerrar se corta, aunque haya notas programadas.
  let bus = null;
  const ctx = audio?.ctx ?? null;
  if (ctx && audio.sfx) {
    bus = ctx.createGain();
    bus.connect(audio.sfx);
    if (audio.reverb) {
      const wet = ctx.createGain();
      wet.gain.value = 0.22;
      bus.connect(wet).connect(audio.reverb);
    }
  }

  const k = { root, def, day: def.day, gsap, rand, clamp, photo, pixelArt, roundRect, letter, isTouch };
  Object.defineProperty(k, 'alive', { get: () => alive });

  k.cleanup = (fn) => cleanups.push(fn);
  k.el = (tag = 'div', cls = '', parent = root, html = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    parent.appendChild(e);
    return e;
  };
  k.css = (text) => k.el('style', '', root).append(text);
  k.on = (target, type, fn, o) => {
    target.addEventListener(type, fn, o);
    cleanups.push(() => target.removeEventListener(type, fn, o));
  };
  // Si el regalo se cierra mientras espera, la promesa nunca se cumple y el juego se queda quieto.
  k.wait = (ms) =>
    new Promise((resolve) => {
      const id = setTimeout(() => alive && resolve(), ms);
      cleanups.push(() => clearTimeout(id));
    });
  k.size = () => ({ w: root.clientWidth, h: root.clientHeight });
  k.pt = (e, el = root) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  k.center = (el) => {
    const r = el.getBoundingClientRect();
    const o = root.getBoundingClientRect();
    return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height };
  };

  // Animaciones con GSAP que se cancelan al cerrar.
  const keep = (t) => (tweens.push(t), t);
  k.to = (t, v) => keep(gsap.to(t, v));
  k.from = (t, v) => keep(gsap.from(t, v));
  k.fromTo = (t, a, b) => keep(gsap.fromTo(t, a, b));
  k.set = (t, v) => gsap.set(t, v);
  k.tl = (v) => keep(gsap.timeline(v));
  k.tween = (fn) => keep(fn(gsap));

  // El tiempo del regalo (cámara lenta, pausa de impacto), la calidad automática y la pausa al salir.
  installTime(k);

  // Bucle por tiempo (igual a 30, 60 o 120 cuadros por segundo). fn(dt, t) en segundos.
  // dt y t siguen la escala de k.time: en cámara lenta todo va más despacio, también lo de los bucles.
  k.loop = (fn) => {
    let last = performance.now();
    let clock = last / 1000;
    let id = 0;
    let run = true;
    let failed = false;
    const tick = (now) => {
      if (!run || !alive) return;
      // se pide el cuadro siguiente antes de correr fn: si fn falla una vez, el bucle no se muere para siempre
      id = requestAnimationFrame(tick);
      // (el primer cuadro puede traer una hora un pelito anterior a `last`: nunca hacia atrás)
      const real = Math.max(0, (now - last) / 1000);
      last = now;
      const scale = k.time.scale;
      try {
        if (window.__labTurbo && real > 0.05) {
          // Modo de prueba (?turbo=1): si el navegador va a pocos cuadros, se simulan los que faltan
          let left = Math.min(real, 1);
          while (left > 0 && run && alive) {
            const s = Math.min(1 / 60, left);
            left -= s;
            clock += s * scale;
            fn(s * scale, clock);
          }
        } else {
          const dt = Math.min(0.05, real) * scale;
          clock += dt;
          fn(dt, clock);
        }
      } catch (err) {
        if (!failed) console.error(err); // se avisa una vez (las pruebas lo cuentan como error)
        failed = true;
      }
    };
    id = requestAnimationFrame(tick);
    const stop = () => {
      run = false;
      cancelAnimationFrame(id);
    };
    cleanups.push(stop);
    return stop;
  };

  // Lienzo 2D que llena a su padre, nítido en pantallas de alta densidad.
  k.canvas = (parent = root, { fixed = false, cls = '' } = {}) => {
    const cv = k.el('canvas', `g-canvas ${cls}`, parent);
    const c = cv.getContext('2d');
    const o = { cv, ctx: c, w: 0, h: 0, dpr: 1, onResize: null };
    const fit = () => {
      const r = parent.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (Math.abs(r.width - o.w) < 1 && Math.abs(r.height - o.h) < 1) return;
      o.w = r.width;
      o.h = r.height;
      o.dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(o.w * o.dpr);
      cv.height = Math.round(o.h * o.dpr);
      c.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      o.onResize?.();
    };
    fit();
    if (!fixed) {
      const ro = new ResizeObserver(fit);
      ro.observe(parent);
      cleanups.push(() => ro.disconnect());
    }
    return o;
  };

  // Arrastrar con un dedo (o el mouse). start puede devolver false para ignorar ese toque.
  k.drag = (el, { start, move, end } = {}) => {
    let id = null;
    k.on(el, 'pointerdown', (e) => {
      if (id !== null) return;
      if (start && start(k.pt(e), e) === false) return;
      id = e.pointerId;
      try {
        el.setPointerCapture(id);
      } catch {
        // sin captura: igual funciona
      }
      e.preventDefault();
    });
    k.on(el, 'pointermove', (e) => {
      if (e.pointerId !== id) return;
      const evs = e.getCoalescedEvents?.() ?? [];
      if (evs.length > 1) evs.forEach((ev) => move?.(k.pt(ev), ev));
      else move?.(k.pt(e), e);
    });
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      end?.(k.pt(e), e);
    };
    k.on(el, 'pointerup', up);
    k.on(el, 'pointercancel', up);
  };

  // Promesa que se cumple al tocar el elemento.
  k.tap = (el) => new Promise((resolve) => k.on(el, 'click', (e) => alive && resolve(e), { once: true }));

  // ---------- Sonido ----------
  k.sfx = (name, o) => alive && audio?.play(name, o);
  k.audioTime = () => (ctx && ctx.state === 'running' ? ctx.currentTime : null);

  // ---------- Ritmo (mejora 16 de PLAN-AAA.md) ----------
  // k.beat({ bpm }) da un reloj para juegos de ritmo:
  //   b.clock()   el reloj donde se programan las notas (el del audio si suena; si no, el del celular)
  //   b.now()     lo que ella está oyendo en este instante, en ese mismo reloj (ya descuenta la latencia de salida)
  //   b.tap(e)    lo que ella oía cuando tocó (el evento), menos su desfase de dedo y audífonos
  //   b.calibrar(toques, golpes)   ajusta ese desfase con unos toques al ritmo (calibración escondida); se guarda
  const LAT_KEY = 'adviento:latencia';
  const heard = (perf) => {
    if (ctx && ctx.state === 'running') {
      const ts = ctx.getOutputTimestamp?.();
      if (ts && ts.performanceTime > 0 && ts.contextTime > 0) return ts.contextTime + (perf - ts.performanceTime) / 1000;
      return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - (performance.now() - perf) / 1000;
    }
    return perf / 1000;
  };
  k.beat = ({ bpm = 100 } = {}) => {
    let offset = 0;
    try {
      offset = Number(localStorage.getItem(LAT_KEY)) || 0;
    } catch {
      // sin almacenamiento: desfase 0
    }
    return {
      spb: 60 / bpm,
      get offset() {
        return offset;
      },
      clock: () => (ctx && ctx.state === 'running' ? ctx.currentTime : performance.now() / 1000),
      now: () => heard(performance.now()),
      tap: (e) => heard(e?.timeStamp > 0 ? e.timeStamp : performance.now()) - offset,
      calibrar(taps, beats) {
        const d = taps.map((t, i) => t + offset - beats[i]).sort((x, y) => x - y);
        if (d.length < 3) return offset;
        offset = Math.max(-0.08, Math.min(0.3, d[Math.floor(d.length / 2)]));
        try {
          localStorage.setItem(LAT_KEY, offset.toFixed(3));
        } catch {
          // sin almacenamiento
        }
        return offset;
      },
    };
  };
  k.note = (m, { type = 'triangle', dur = 0.25, gain = 0.1, when = 0, attack = 0.006, glide = 0 } = {}) => {
    if (!bus || audio.muted || !alive) return;
    // una nota en silencio no se toca (la rampa exponencial no acepta llegar a 0 y lanzaría un error)
    if (!(gain > 0) || !Number.isFinite(m) || !(dur > 0)) return;
    const t = Math.max(ctx.currentTime + 0.005, when || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(midi(m), t);
    if (glide) o.frequency.exponentialRampToValueAtTime(midi(m + glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + attack + dur + 0.05);
  };
  // Lengüeta de caja de música
  k.tine = (m, { when = 0, gain = 0.1, decay = 1.6 } = {}) => {
    k.note(m, { type: 'sine', dur: decay, gain: gain * 0.75, when, attack: 0.002 });
    k.note(m + 0.03, { type: 'sine', dur: decay * 0.9, gain: gain * 0.3, when, attack: 0.002 });
    k.note(m + 12, { type: 'sine', dur: decay * 0.45, gain: gain * 0.18, when, attack: 0.002 });
    k.note(m + 29.2, { type: 'sine', dur: decay * 0.2, gain: gain * 0.07, when, attack: 0.002 });
  };
  // Ruido continuo (raspar, barrer, viento) cuyo volumen y tono se mueven en vivo, por ejemplo con la velocidad del dedo.
  // Devuelve { set(volumen, frecuencia?), stop() }. Sin sonido disponible, no hace nada.
  k.noiseLoop = ({ type = 'bandpass', f = 3000, q = 1.2 } = {}) => {
    if (!bus) return { set() {}, stop() {} };
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(fl).connect(g).connect(bus);
    src.start();
    let on = true;
    const stop = () => {
      if (!on) return;
      on = false;
      try {
        src.stop();
      } catch {
        // ya estaba parado
      }
      g.disconnect();
    };
    cleanups.push(stop);
    return {
      set(gain, freq) {
        // (un NaN aquí lanzaría un error dentro del bucle del juego y lo dejaría quieto)
        if (!on || !Number.isFinite(gain)) return;
        g.gain.setTargetAtTime(audio.muted ? 0 : gain, ctx.currentTime, 0.03);
        if (Number.isFinite(freq) && freq > 0) fl.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
      },
      stop,
    };
  };
  // Sonido de videojuego viejo
  k.chip =(m, { dur = 0.09, gain = 0.06, when = 0, glide = 0 } = {}) => k.note(m, { type: 'square', dur, gain, when, glide, attack: 0.002 });

  // ---------- Textos y ayudas ----------
  let sayEl = null;
  k.say = (text, { keep: stay = true } = {}) => {
    if (!sayEl) sayEl = k.el('div', 'g-say');
    sayEl.innerHTML = text;
    gsap.fromTo(sayEl, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: true });
    if (!stay) gsap.to(sayEl, { opacity: 0, delay: 2.4, duration: 0.4 });
  };
  k.hush = () => sayEl && gsap.to(sayEl, { opacity: 0, duration: 0.3, overwrite: true });

  // Manito que muestra el gesto. Devuelve una función para quitarla.
  k.hand = (x, y, { dx = 0, dy = 0, icon = '👆', delay = 0 } = {}) => {
    const h = k.el('div', 'g-hand', root, icon);
    gsap.set(h, { left: x, top: y, opacity: 0 });
    const t = keep(
      gsap.timeline({ repeat: -1, delay, repeatDelay: 0.5 })
        .to(h, { opacity: 1, duration: 0.25 })
        .to(h, { x: dx, y: dy, duration: 0.9, ease: 'power1.inOut' })
        .to(h, { opacity: 0, duration: 0.25 })
        .set(h, { x: 0, y: 0 })
    );
    return () => {
      t.kill();
      h.remove();
    };
  };

  // ---------- Kit AAA ----------
  // Partículas en lienzo (k.fx; k.burst y k.rain ahora van por aquí), vibraciones con nombre (k.haptic; k.buzz
  // también), jugo, sonido por material, música en capas, combos, enseñanza, ayuda invisible, actos,
  // inclinar, texturas hechas a mano y la pieza real.
  installFx(k);
  installHaptics(k);
  installJuice(k);
  installSound(k, { ctx, bus, audio });
  installHelp(k);
  installActs(k);
  installCraft(k);
  installPiece(k);

  // Recuerdo para el día 24: una miniatura de lo que ella hizo hoy (un lienzo, una imagen o su dirección).
  // También sale en la tarjeta final. Devuelve la dirección de la miniatura (o null si no se pudo).
  let souvenirUrl = null;
  k.souvenir = async (src, { label = def.title } = {}) => {
    try {
      const blob = await miniatura(src, 320);
      if (souvenirUrl) URL.revokeObjectURL(souvenirUrl);
      souvenirUrl = URL.createObjectURL(blob);
      await guardarRecuerdo(def.day, blob, label);
      return souvenirUrl;
    } catch (err) {
      console.warn('No se pudo guardar el recuerdo', err);
      return null;
    }
  };
  cleanups.push(() => souvenirUrl && setTimeout(() => URL.revokeObjectURL(souvenirUrl), 1000));

  // Recuerdo armado: la foto de la pieza del día (si llega a tiempo) sobre un fondo de su color, con una
  // línea escrita a mano abajo. `dibujo(c, lado)` pinta antes lo que ella hizo (su trazo, su puntaje…).
  //   await k.souvenirCard({ linea: 'Tú 31 ⭐ · Yo 30 ⭐', fondo: ['#2a1d4a', '#5b3c9e'], dibujo })
  k.souvenirCard = async ({ linea = '', fondo = ['#fff3e6', '#f3d7b0'], tinta = '#3b2230', pieza = true, dibujo = null, label } = {}) => {
    const S = 320;
    const cv = document.createElement('canvas');
    cv.width = S;
    cv.height = S;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, fondo[0]);
    g.addColorStop(1, fondo[1] ?? fondo[0]);
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    try {
      dibujo?.(c, S);
    } catch (err) {
      console.warn('Recuerdo sin dibujo', err);
    }
    if (pieza) {
      try {
        const ph = await Promise.race([k.piece.photo(), new Promise((r) => setTimeout(() => r(null), 1800))]);
        if (ph?.url) {
          const im = new Image();
          await new Promise((r) => {
            im.onload = r;
            im.onerror = r;
            im.src = ph.url;
          });
          if (im.naturalWidth) {
            const side = S * 0.44;
            const s = Math.min(side / im.naturalWidth, side / im.naturalHeight);
            const w = im.naturalWidth * s;
            const h = im.naturalHeight * s;
            c.drawImage(im, S - w - 12, S - h - (linea ? 52 : 12), w, h);
          }
        }
      } catch {
        // sin foto de la pieza
      }
    }
    if (linea) {
      c.fillStyle = 'rgba(255,250,242,.92)';
      roundRect(c, 14, S - 48, S - 28, 36, 18);
      c.fill();
      c.fillStyle = tinta;
      c.font = '700 22px Caveat, "Segoe Print", cursive';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(linea, S / 2, S - 30, S - 44);
    }
    if (!alive) return null;
    return k.souvenir(cv, { label });
  };

  // ---------- Movimiento (inclinar y agitar) ----------
  // Pregunta una vez. En computador, o si no hay sensor o no da permiso, se juega con el dedo.
  k.askMotion = async (why) => {
    if (motionChoice) return motionChoice;
    if (!isTouch() || !('DeviceOrientationEvent' in window)) return 'finger';
    const sheet = k.el(
      'div',
      'g-sheet',
      root,
      `<p>${why}</p><button class="g-btn primary" data-a="yes">📱 Activar movimiento</button><button class="g-btn ghost" data-a="no">Mejor con el dedo</button>`
    );
    k.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.out' });
    const choice = await new Promise((resolve) => {
      sheet.querySelector('[data-a="no"]').addEventListener('click', () => resolve('finger'), { once: true });
      sheet.querySelector('[data-a="yes"]').addEventListener(
        'click',
        async () => {
          let ok = true;
          try {
            const asks = [];
            if (typeof DeviceOrientationEvent.requestPermission === 'function') asks.push(DeviceOrientationEvent.requestPermission());
            if (typeof window.DeviceMotionEvent?.requestPermission === 'function') asks.push(DeviceMotionEvent.requestPermission());
            const res = await Promise.all(asks);
            ok = res.every((r) => r === 'granted');
          } catch {
            ok = false;
          }
          if (ok) ok = await sensorAlive();
          resolve(ok ? 'motion' : 'finger');
        },
        { once: true }
      );
    });
    sheet.remove();
    motionChoice = choice;
    if (choice === 'finger') k.say('Listo: con el dedo 👆', { keep: false });
    return choice;
  };
  const sensorAlive = () =>
    new Promise((resolve) => {
      const on = (e) => {
        if (e.beta == null && e.gamma == null) return;
        window.removeEventListener('deviceorientation', on);
        resolve(true);
      };
      window.addEventListener('deviceorientation', on);
      setTimeout(() => {
        window.removeEventListener('deviceorientation', on);
        resolve(false);
      }, 900);
    });
  k.onTilt = (fn) => k.on(window, 'deviceorientation', (e) => e.beta != null && fn({ beta: e.beta, gamma: e.gamma }));
  k.onShake = (fn) => {
    let last = null;
    k.on(window, 'devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x == null) return;
      if (last) fn(Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z));
      last = { x: a.x, y: a.y, z: a.z };
    });
  };
  // Inclinar con centro calibrado, zona muerta y suavizado (k.tilt)
  installSensors(k);

  // Pantalla encendida mientras juega (días largos)
  k.keepAwake = async () => {
    try {
      const lock = await navigator.wakeLock?.request('screen');
      if (lock) cleanups.push(() => lock.release().catch(() => {}));
    } catch {
      // no pasa nada
    }
  };

  // Guardar una imagen: menú de compartir en el celular, descarga en el computador.
  k.saveImage = async (canvas, name = 'nuestro-adviento.png') => {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    if (!blob) return;
    const file = new File([blob], name, { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Nuestro Adviento' });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  // ---------- Tarjeta final ----------
  let finished = false;
  k.finish = async ({ emoji = '🎁', title = '¡Listo!', message = '', note = '', actions = [] } = {}) => {
    if (finished || !alive) return;
    finished = true;
    k.hush();
    // Terminó: la próxima vez empieza desde el primer acto, y la música queda suave debajo de la tarjeta
    try {
      localStorage.removeItem(actKey(def.day));
    } catch {
      // sin almacenamiento
    }
    const music = k.music.current;
    if (music?.playing) music.level(Math.min(2, music.layer));
    const end = k.el('div', 'g-end');
    const card = k.el('div', 'g-end-card', end);
    card.innerHTML = `
      ${souvenirUrl ? `<div class="g-end-souvenir"><img alt="" src="${souvenirUrl}"></div>` : `<div class="g-end-emoji">${emoji}</div>`}
      <h2>${title}</h2>
      ${message ? `<p class="g-end-msg">${message}</p>` : ''}
      ${note && notes ? `<p class="g-end-note">${note}</p>` : ''}
      ${letter ? `<div class="g-letter"><span>${letter === '♥' ? 'Hoy, en vez de letra' : 'Letra secreta de hoy'}</span><b>${letter}</b></div>` : ''}
      ${letter && def.day <= 3 ? '<p class="g-letter-why">Cada día ganas una. El 24, todas juntas te dicen dónde buscar 🤫</p>' : ''}
      ${nextHint ? `<div class="g-next"><span>Pista para mañana</span><p></p></div>` : ''}
      <div class="g-end-actions"></div>
      <div class="g-end-lab"></div>
      <div class="g-end-btns">
        <button class="g-btn ghost" data-a="replay">Jugar otra vez</button>
        <button class="g-btn primary" data-a="exit"></button>
      </div>`;
    card.querySelector('[data-a="exit"]').textContent = exitLabel;
    if (nextHint) card.querySelector('.g-next p').textContent = nextHint;
    const acts = card.querySelector('.g-end-actions');
    for (const a of actions) {
      const b = k.el('button', 'g-btn soft', acts, a.label);
      b.addEventListener('click', a.fn);
    }
    card.querySelector('[data-a="replay"]').addEventListener('click', () => onReplay?.());
    card.querySelector('[data-a="exit"]').addEventListener('click', () => onExit?.());
    onFinish?.(card.querySelector('.g-end-lab'));
    k.sfx('cardIn');
    k.fromTo(end, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    k.fromTo(card, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' });
  };

  k.close = () => {
    if (!alive) return;
    alive = false;
    cleanups.splice(0).reverse().forEach((fn) => {
      try {
        fn();
      } catch {
        // seguir limpiando
      }
    });
    tweens.forEach((t) => t.kill());
    gsap.killTweensOf(root.querySelectorAll('*'));
    if (bus) {
      try {
        bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
        setTimeout(() => bus.disconnect(), 250);
      } catch {
        // ya estaba cerrado
      }
    }
    root.remove();
  };

  k.start = async (fn) => {
    try {
      await fn(k);
    } catch (err) {
      if (!alive) return;
      console.error(err);
      k.el('pre', 'g-error', root, String(err?.stack || err));
    }
  };

  return k;
}
