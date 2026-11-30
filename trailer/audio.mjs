// Sonido del tráiler, todo sintetizado (sin samples): efectos en los momentos clave (FILM.cues, alineados por su pico)
// y "Jingle Bells" (dominio público) arreglada aquí en celesta, glockenspiel, bajo pulsado y cascabeles de trineo.
//   node audio.mjs   → out/audio.wav y out/audio.m4a (-16 LUFS, pico -1 dBTP)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
mkdirSync(OUT, { recursive: true });
const SR = 48000;
const html = readFileSync(path.join(HERE, 'film.html'), 'utf8');
const DUR = Number(/duration:\s*([\d.]+)/.exec(html)[1]);
const N = Math.round(DUR * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const FX_L = new Float32Array(N), FX_R = new Float32Array(N); // envío a la reverb

// ---------- utilidades
function rng(seed) {
  let s = seed | 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
// biquad RBJ
function biquad(x, type, f, q = 0.707) {
  const w = (2 * Math.PI * f) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
  else if (type === 'hp') [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2];
  else [b0, b1, b2] = [al, 0, -al]; // bp
  [a0, a1, a2] = [1 + al, -2 * c, 1 - al];
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const band = (x, lo, hi) => biquad(biquad(x, 'hp', lo), 'lp', hi);
const norm = (x) => {
  let m = 1e-9;
  for (const v of x) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < x.length; i++) x[i] /= m;
  return x;
};
// pone una señal mono en la mezcla; pico en tPeak si peak = true
function place(sig, t, gain, { pan = 0, peak = false, send = 0.25 } = {}) {
  let off = 0;
  if (peak) {
    let m = 0;
    for (let i = 0; i < sig.length; i++) if (Math.abs(sig[i]) > m) { m = Math.abs(sig[i]); off = i; }
  }
  const j0 = Math.round(t * SR) - off;
  const gl = gain * Math.sqrt((1 - pan) / 2) * 1.414, gr = gain * Math.sqrt((1 + pan) / 2) * 1.414;
  for (let i = 0; i < sig.length; i++) {
    const j = j0 + i;
    if (j < 0 || j >= N) continue;
    L[j] += sig[i] * gl; R[j] += sig[i] * gr;
    FX_L[j] += sig[i] * gl * send; FX_R[j] += sig[i] * gr * send;
  }
}

// ---------- efectos (como los de motion.py)
function sfx(kind, { dur, seed = 1, pitch = 1 } = {}) {
  const D = { tick: 0.05, click: 0.12, pop: 0.16, thud: 0.35, whoosh: 0.55, swipe: 0.28, riser: 1.4, chime: 1.4, box: 0.6, tap: 0.4, lid: 0.35, air: 0.9 };
  const n = Math.round(SR * (dur || D[kind]));
  const r = rng(seed * 7919);
  const z = new Float32Array(n).map(() => r() * 2 - 1);
  const s = new Float32Array(n);
  const T = (i) => i / SR;
  const sweep = (f0, f1, k = 1) => {
    let ph = 0;
    return Array.from({ length: n }, (_, i) => {
      const f = f0 * (f1 / f0) ** ((i / n) ** k);
      ph += (2 * Math.PI * f) / SR;
      return Math.sin(ph);
    });
  };
  if (kind === 'tick') {
    const hz = band(z, 3000, 9000);
    for (let i = 0; i < n; i++) s[i] = Math.sin(2 * Math.PI * 2600 * pitch * T(i)) * Math.exp(-T(i) / 0.004) + 0.3 * hz[i] * Math.exp(-T(i) / 0.002);
  } else if (kind === 'pop') {
    const sw = sweep(380 * pitch, 1150 * pitch, 0.5);
    for (let i = 0; i < n; i++) s[i] = sw[i] * Math.min(1, T(i) / 0.002) * Math.exp(-T(i) / 0.045);
  } else if (kind === 'thud') {
    const sw = sweep(110 * pitch, 50 * pitch), hz = band(z, 200, 2000);
    for (let i = 0; i < n; i++) s[i] = sw[i] * Math.exp(-T(i) / 0.07) + 0.25 * hz[i] * Math.exp(-T(i) / 0.006);
  } else if (kind === 'whoosh' || kind === 'swipe') {
    const [lo, hi] = kind === 'whoosh' ? [250, 2500] : [900, 7000];
    const dark = band(z, lo * 0.4, lo * 2), bright = band(z, lo, hi);
    for (let i = 0; i < n; i++) {
      const u = i / n, e = Math.sin(Math.PI * u ** 0.8) ** 2;
      s[i] = (dark[i] * (1 - e) + bright[i] * e) * e;
    }
  } else if (kind === 'riser') {
    const hz = band(z, 600, 9000), sw = sweep(180 * pitch, 1400 * pitch, 1.6);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      s[i] = (hz[i] * u ** 2.5 + 0.35 * sw[i]) * Math.min(1, u * 6) * u ** 1.5;
    }
  } else if (kind === 'box' || kind === 'tap') {
    // cartón sobre madera: modos de la caja (síntesis modal) + el golpe seco del borde + algo que tintinea adentro
    const k = kind === 'box' ? 1 : 1.45;
    const modes = [[72, 0.11, 1], [118, 0.07, 0.75], [187, 0.05, 0.55], [305, 0.032, 0.4], [520, 0.02, 0.28], [860, 0.012, 0.18], [1390, 0.007, 0.1]];
    for (const [f, d, amp] of modes) {
      const ff = f * k * pitch * (1 + (r() - 0.5) * 0.04), dd = d / (kind === 'tap' ? 1.6 : 1), ph = r() * 6.28;
      for (let i = 0; i < n; i++) s[i] += amp * Math.sin(2 * Math.PI * ff * T(i) + ph) * Math.exp(-T(i) / dd);
    }
    const knock = band(z, 350, 3500);
    for (let i = 0; i < n; i++) s[i] = s[i] * Math.min(1, T(i) / 0.0015) + 0.55 * knock[i] * Math.exp(-T(i) / 0.006);
    // el cascabel de adentro rebota un instante después
    const j = sleigh(seed + 11, 0.3, 0.03), off = Math.round(0.018 * SR), jg = kind === 'box' ? 0.1 : 0.16;
    for (let i = 0; i + off < n && i < j.length; i++) s[i + off] += jg * j[i];
  } else if (kind === 'lid') {
    // la tapa se despega: roce de cartón que crece y el "fup" de aire al soltarse (pico ~ a los 0,12 s)
    const fr = band(z, 1200, 6000), puff = biquad(biquad(z, 'lp', 520), 'lp', 520);
    const tp = 0.12;
    for (let i = 0; i < n; i++) {
      const t = T(i);
      const rub = t < tp ? (t / tp) ** 2.5 : Math.exp(-(t - tp) / 0.015);
      const p = t < tp ? 0 : Math.min(1, (t - tp) / 0.004) * Math.exp(-(t - tp) / 0.05);
      s[i] = 0.35 * fr[i] * rub + 3.2 * puff[i] * p + 0.5 * Math.sin(2 * Math.PI * 240 * (t - tp)) * p * Math.exp(-(t - tp) / 0.02);
    }
  } else if (kind === 'air') {
    // la tapa se aleja: aire suave que pasa y se va (sin barrido de tono)
    const lo = biquad(band(z, 180, 1400), 'lp', 1400), hi = band(z, 700, 3200);
    for (let i = 0; i < n; i++) {
      const u = i / n, e = Math.min(1, u / 0.12) ** 2 * Math.exp(-Math.max(0, u - 0.12) * 4.5);
      s[i] = (lo[i] * (1 - u) + 0.5 * hi[i] * (1 - u) ** 2) * e;
    }
  } else if (kind === 'chime') {
    [[1318.5, 0], [1975.5, 0.05], [2637.0, 0.1], [3951.1, 0.15]].forEach(([f, d0], k) => {
      for (let i = Math.round(d0 * SR); i < n; i++) {
        const tt = T(i) - d0;
        s[i] += 0.9 ** k * Math.sin(2 * Math.PI * f * pitch * tt + 1.3 * Math.sin(2 * Math.PI * 3 * tt)) * Math.exp(-tt / 0.45) * Math.min(1, tt / 0.003);
      }
    });
  }
  for (let i = 0; i < n; i++) s[i] *= Math.min(1, (n - i) / (0.004 * SR));
  return norm(s);
}
const GAIN = { tick: 0.22, pop: 0.3, thud: 0.45, whoosh: 0.3, swipe: 0.2, riser: 0.26, chime: 0.24, box: 0.5, tap: 0.3, lid: 0.3, air: 0.16 };

// cues de FILM (se leen del html: [t, 'tipo', ganancia, {opciones}])
const FILM_CUES = (() => {
  const src = html.slice(html.indexOf('const cues = ['), html.indexOf('const FILM = {'));
  const GAMES = { length: 8 }, PHOTOS = { length: 6, forEach: (fn) => Array.from({ length: 6 }).forEach((_, i) => fn(null, i)) };
  const T4 = Number(/const T4 = ([\d.]+)/.exec(html)[1]), STEP = Number(/STEP = ([\d.]+)/.exec(html)[1]);
  const P0 = Number(/const P0 = ([\d.]+)/.exec(html)[1]), PSTEP = Number(/PSTEP = ([\d.]+)/.exec(html)[1]);
  return new Function('GAMES', 'PHOTOS', 'T4', 'STEP', 'P0', 'PSTEP', src + '; return cues;')(GAMES, PHOTOS, T4, STEP, P0, PSTEP);
})();
FILM_CUES.forEach(([t, kind, g = 1, o = {}], i) => {
  place(sfx(kind, { dur: o.dur, seed: o.seed ?? i + 1, pitch: o.pitch ?? 1 }), t, (GAIN[kind] ?? 0.3) * g * 0.9, { pan: o.pan ?? 0, peak: true, send: 0.3 });
});

// ---------- la música: "Jingle Bells" (Pierpont, 1857, dominio público) en celesta, con cascabeles de trineo
// Fa mayor, negra = 0,45 s (133 BPM): cada compás dura 1,8 s y los cambios de escena caen en 4,2 · 7,8 · 11,4 · 15 · 18,6 · 22,2.
// En la invitación (22,2) se frena (ritardando) y aterriza en Fa en 24,32 con un arpegio y una sacudida de cascabeles.
const Q = 0.45, T0 = 4.2;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);
function bell(f, dur = 2.2, bright = 1) {
  const n = Math.round(dur * SR), s = new Float32Array(n);
  const parts = [[1, 1, 1.1], [2.0, 0.28 * bright, 0.5], [3.01, 0.12 * bright, 0.3], [5.4, 0.06 * bright, 0.12]];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const [h, a, d] of parts) v += a * Math.sin(2 * Math.PI * f * h * t) * Math.exp(-t / d);
    s[i] = v * Math.min(1, t / 0.002) * Math.min(1, (n - i) / (0.02 * SR));
  }
  return s;
}
// glockenspiel: barra metálica (parciales 1 · 2,76 · 5,4), brillante y corta
function glock(f, dur = 1.6) {
  const n = Math.round(dur * SR), s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    s[i] = (Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.7) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t / 0.18) + 0.12 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t / 0.06)) * Math.min(1, t / 0.001) * Math.min(1, (n - i) / (0.02 * SR));
  }
  return s;
}
function pad(notes, dur, gain) {
  const n = Math.round(dur * SR), s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.5) * Math.min(1, (dur - t) / 0.7);
    let v = 0;
    for (const m of notes) for (const det of [-0.004, 0.004]) v += Math.sin(2 * Math.PI * midi(m) * (1 + det) * t + Math.sin(t * 4.1) * 0.3);
    s[i] = (v / (notes.length * 2)) * env * gain;
  }
  return s;
}
// bajo pulsado (pizzicato redondo)
function bass(m, dur = 0.5, dec = 0.22) {
  const n = Math.round(dur * SR), s = new Float32Array(n), f = midi(m);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    s[i] = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.06)) * Math.min(1, t / 0.004) * Math.exp(-t / dec) * Math.min(1, (n - i) / (0.01 * SR));
  }
  return s;
}
// cascabeles de trineo: un racimo de 7 cascabelitos (parciales inarmónicos agudos) que suenan casi a la vez + el roce
function sleigh(seed, len = 0.22, spread = 0.018) {
  const r = rng(seed * 131 + 7), n = Math.round(len * SR), s = new Float32Array(n);
  for (let b = 0; b < 7; b++) {
    const f = 3400 + r() * 3600, d0 = r() * spread, dec = 0.04 + r() * 0.07, a = 0.6 + r() * 0.4;
    const ph = r() * 6.28;
    for (let i = Math.round(d0 * SR); i < n; i++) {
      const t = i / SR - d0;
      const e = Math.exp(-t / dec) * Math.min(1, t / 0.0006);
      s[i] += a * e * (Math.sin(2 * Math.PI * f * t + ph) + 0.6 * Math.sin(2 * Math.PI * f * 1.47 * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.09 * t));
    }
  }
  const z = band(new Float32Array(n).map(() => r() * 2 - 1), 6000, 14000);
  for (let i = 0; i < n; i++) s[i] += 2.2 * z[i] * Math.exp(-i / SR / 0.03) * Math.min(1, i / (0.003 * SR));
  return norm(s);
}
const r = rng(5);
const at = (q) => T0 + q * Q;

// melodía [negra de inicio, duración en negras, nota]: estribillo, compases 1–8 y 13–14
const A = 81, Bb = 82, G = 79, F5 = 77, C6 = 84;
const MEL = [
  [0, 1, A], [1, 1, A], [2, 2, A],
  [4, 1, A], [5, 1, A], [6, 2, A],
  [8, 1, A], [9, 1, C6], [10, 1.5, F5], [11.5, 0.5, G],
  [12, 4, A],
  [16, 1, Bb], [17, 1, Bb], [18, 1.5, Bb], [19.5, 0.5, Bb],
  [20, 1, Bb], [21, 1, A], [22, 1, A], [23, 0.5, A], [23.5, 0.5, A],
  [24, 1, A], [25, 1, G], [26, 1, G], [27, 1, A],
  [28, 2, G], [30, 2, C6],
  [32, 1, Bb], [33, 1, Bb], [34, 1.5, Bb], [35.5, 0.5, Bb],
  [36, 1, Bb], [37, 1, A], [38, 1, A], [39, 0.5, A], [39.5, 0.5, A],
];
for (const [q, d, m] of MEL) {
  const t = at(q) + (r() - 0.5) * 0.006;
  const dur = Math.max(1.2, d * Q + 1);
  place(bell(midi(m), dur, 1), t, 0.11, { pan: -0.08, send: 0.4 });
  place(glock(midi(m + 12), 1.2), t, 0.03, { pan: 0.15, send: 0.45 });
}
// ritardando final: "o-pen sleigh" → Fa
const RIT = [[22.2, C6], [22.7, C6], [23.22, Bb], [23.76, G]];
RIT.forEach(([t, m]) => {
  place(bell(midi(m), 2.0, 1), t, 0.11, { pan: -0.08, send: 0.5 });
  place(glock(midi(m + 12), 1.4), t, 0.03, { pan: 0.15, send: 0.5 });
});
const FIN = 24.32;
place(bell(midi(F5), 3.6, 1), FIN, 0.12, { send: 0.6 });

// armonía por negras: [desde, hasta, acorde]; bajo en 1 y 3, acorde en 2 y 4
const CH = { F: [53, 57, 60], Bb: [53, 58, 62], G7: [53, 59, 62], C7: [52, 58, 60] };
const ROOT = { F: [41, 48], Bb: [46, 41], G7: [43, 50], C7: [48, 43] };
const HARM = [[0, 16, 'F'], [16, 20, 'Bb'], [20, 24, 'F'], [24, 28, 'G7'], [28, 32, 'C7'], [32, 36, 'Bb'], [36, 40, 'F']];
for (const [q0, q1, name] of HARM) {
  place(pad(CH[name].map((m) => m + 12), (q1 - q0) * Q + 0.5, 1), at(q0), 0.05, { send: 0.5 });
  for (let q = q0; q < q1; q++) {
    const k = q % 4;
    if (k === 0 || k === 2) place(bass(ROOT[name][k / 2]), at(q), 0.15, { send: 0.08 });
    else CH[name].forEach((m, i) => place(bell(midi(m + 12), 0.5, 0.4), at(q) + i * 0.004, 0.028, { pan: 0.25, send: 0.25 }));
  }
}
place(pad(CH.C7.map((m) => m + 12), FIN - 22.2 + 0.4, 1), 22.2, 0.06, { send: 0.6 });
place(bass(48, 2.0, 0.8), 22.2, 0.13, { send: 0.1 });
place(pad(CH.F.map((m) => m + 12).concat(65), DUR - FIN, 1), FIN, 0.06, { send: 0.6 });
place(bass(41, 2.6, 1.1), FIN, 0.15, { send: 0.1 });
// cierre: arpegio hacia arriba sobre el Fa
[65, 69, 72, 77, 81, 84, 89].forEach((m, i) => place(glock(midi(m + 12), 2.4), FIN + 0.12 + i * 0.07, 0.03, { pan: (i - 3) * 0.12, send: 0.65 }));

// cascabeles: corcheas con acento en 2 y 4, desde el título hasta la invitación
for (let e = 0; at(e / 2) < 22.2 - 0.01; e++) {
  const q = e / 2, beat = Math.floor(q) % 4;
  const g = e % 2 ? 0.45 : beat === 1 || beat === 3 ? 1 : 0.7;
  place(sleigh(e + 1), at(q) + (r() - 0.5) * 0.008, 0.055 * g, { pan: 0.35, send: 0.2 });
}
// redoble de cascabeles: crece en la intro hasta la luz, y otro al aterrizar en Fa
function roll(t0, t1, g0, g1, seed) {
  for (let t = t0, k = 0; t < t1; t += 0.035 + (k % 3) * 0.006, k++) {
    const u = (t - t0) / (t1 - t0);
    place(sleigh(seed + k, 0.18, 0.01), t, (g0 + (g1 - g0) * u ** 1.5) * (0.75 + 0.25 * Math.sin(k * 1.7)), { pan: Math.sin(k) * 0.4, send: 0.35 });
  }
}
roll(0.9, 2.7, 0.003, 0.014, 300);
// "Para ti ♥": dos notitas de celesta
[[0.98, 89], [1.26, 93]].forEach(([t, m], i) => place(bell(midi(m), 1.8, 0.5), t, 0.04 - i * 0.008, { pan: 0.15 - i * 0.3, send: 0.6 }));
roll(FIN, FIN + 1.4, 0.03, 0.0, 600);
// la luz (2,75–4,2): glissando de celesta hacia arriba, destellos de glockenspiel con las chispas y un coro suave "aah" en Do
function voice(f, dur, gain) {
  const n = Math.round(dur * SR), s = new Float32Array(n);
  const F = [[800, 80, 1], [1150, 90, 0.5], [2900, 120, 0.12]]; // formantes de la "a"
  const form = (h) => F.reduce((acc, [fc, bw, a]) => acc + a * Math.exp(-(((h - fc) / bw) ** 2) / 2), 0.02);
  for (let k = 1; k * f < 4200; k++) {
    const amp = form(k * f) / k ** 0.3, ph = k * 1.7;
    for (let i = 0; i < n; i++) {
      const t = i / SR, vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t + f * 0.01) * Math.min(1, t / 0.6);
      s[i] += amp * Math.sin(2 * Math.PI * k * f * vib * t + ph);
    }
  }
  for (let i = 0; i < n; i++) { const t = i / SR; s[i] *= gain * Math.min(1, t / 0.9) ** 2 * Math.min(1, (dur - t) / 0.5); }
  return s;
}
[60, 64, 67, 72].forEach((m, i) => [-0.003, 0.004].forEach((d, j) => place(voice(midi(m) * (1 + d), 1.75, 1), 2.6 + i * 0.05, 0.016, { pan: (i - 1.5) * 0.3 * (j ? 1 : -1), send: 0.8 })));
[72, 74, 76, 77, 79, 81, 84, 86, 88, 89, 91, 93, 96].forEach((m, i) => place(bell(midi(m), 1.6, 0.6), 2.76 + i * 0.045 * (1 - i * 0.03), 0.032 + i * 0.002, { pan: (i / 12 - 0.5) * 0.6, send: 0.6 }));
{ const rs = rng(77); for (let k = 0; k < 14; k++) { const t = 3.1 + rs() * 0.95, m = [84, 88, 91, 96, 100, 103][Math.floor(rs() * 6)]; place(glock(midi(m + 12), 1.0), t, 0.012 + rs() * 0.012, { pan: (rs() - 0.5) * 1.2, send: 0.7 }); } }

// ---------- reverb (Freeverb sencillo: 8 combs + 4 allpass por canal)
function reverb(x, spread) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => Math.round(((d + spread) * SR) / 44100));
  const aps = [556, 441, 341, 225].map((d) => Math.round(((d + spread) * SR) / 44100));
  const out = new Float32Array(x.length);
  for (const d of combs) {
    const buf = new Float32Array(d);
    let idx = 0, store = 0;
    for (let i = 0; i < x.length; i++) {
      const y = buf[idx];
      store = y * 0.8 + store * 0.2; // damping
      buf[idx] = x[i] * 0.015 + store * 0.84;
      out[i] += y;
      idx = (idx + 1) % d;
    }
  }
  for (const d of aps) {
    const buf = new Float32Array(d);
    let idx = 0;
    for (let i = 0; i < out.length; i++) {
      const b = buf[idx], v = out[i];
      out[i] = -v + b;
      buf[idx] = v + b * 0.5;
      idx = (idx + 1) % d;
    }
  }
  return out;
}
const wl = reverb(FX_L, 0), wr = reverb(FX_R, 23);
for (let i = 0; i < N; i++) {
  L[i] += wl[i] * 0.9;
  R[i] += wr[i] * 0.9;
}
// sin clic al final
const fade = Math.round(1.2 * SR);
for (let i = 0; i < fade; i++) {
  const g = (1 - i / fade) ** 1.5;
  L[N - fade + i] *= g;
  R[N - fade + i] *= g;
}

// ---------- WAV y normalización
const raw = path.join(OUT, '_raw.wav');
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
let peak = 1e-9;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round((L[i] / peak) * 0.9 * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round((R[i] / peak) * 0.9 * 32767), 46 + i * 4);
}
writeFileSync(raw, buf);
const ff = (args) => spawnSync('ffmpeg', ['-hide_banner', ...args], { encoding: 'utf8' });
const meas = ff(['-i', raw, '-af', 'loudnorm=I=-16:TP=-1:LRA=11:print_format=json', '-f', 'null', '-']).stderr;
const j = JSON.parse(meas.slice(meas.lastIndexOf('{'), meas.lastIndexOf('}') + 1));
const af = `loudnorm=I=-16:TP=-1:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
ff(['-v', 'error', '-y', '-i', raw, '-af', af, '-ar', String(SR), path.join(OUT, 'audio.wav')]);
ff(['-v', 'error', '-y', '-i', path.join(OUT, 'audio.wav'), '-c:a', 'aac', '-b:a', '192k', path.join(OUT, 'audio.m4a')]);
console.log(`OK audio.wav (${DUR}s, ${FILM_CUES.length} efectos, entrada ${j.input_i} LUFS → -16)`);
