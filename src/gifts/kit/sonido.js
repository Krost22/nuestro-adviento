// Sonido del regalo (sección 2.6 de PLAN-AAA.md). Todo se sintetiza y pasa por el bus del regalo,
// así que al cerrarlo se corta solo.
//
//   k.material('papel').play(fuerza 0–1, { pan })   golpe de un material, nunca idéntico dos veces
//   k.material('lana').loop()                        roce continuo: .set(volumen, frecuencia?)
//   k.combo.hit() / k.combo.reset()                  aciertos seguidos que suben en la escala del día
//   const m = k.music({ key: 'D', mode: 'mayor', bpm: 96, style: 'navidad' })
//     m.level(n)      cuántas capas suenan (0–4): base, ritmo, melodía, brillo
//     m.sting(tipo)   remate en la tonalidad: 'logro' · 'paso' · 'giro' · 'final'
//     m.duck(a, seg)  baja la música (voz, momento firma) y vuelve
//     m.stop()
//   Estilos: 'caja' (caja de música) · 'navidad' (con cascabeles) · 'juguete' · 'noche' · 'pixel'
//            · 'serenata' (guitarra de cuerdas, bajo de bolero, maracas y bongó) · 'playa' (steel pan y calipso)
//   k.coro([midi…], { when, dur, gain, vocal })   un coro que canta "aah" (momentos firma)
//   k.music({ …, onStep(paso, compás, t, acorde, x) })   para sumar instrumentos propios a tiempo con la música:
//     x.cuerda / x.tine / x.pan / x.bell / x.pluck / x.bass / x.pad / x.flauta / x.coro / x.shaker / x.jingle /
//     x.block / x.kick / x.bongo (todos reciben primero el tiempo t), x.eighth (una corchea en segundos)
//   k.cuerda(midi, { when, gain, decay, brillo, pan })   una cuerda de guitarra pulsada (Karplus-Strong)
//   k.bateria(tipo, { when, gain, pan })   batería: 'bombo' · 'caja' · 'palmas' · 'platillo' · 'abierto' · 'crash' · 'aro'
import { rand, clamp } from './util.js';

const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const KEYS = { C: 60, 'C#': 61, Db: 61, D: 62, 'D#': 63, Eb: 63, E: 64, F: 65, 'F#': 66, Gb: 66, G: 67, 'G#': 68, Ab: 68, A: 57, 'A#': 58, Bb: 58, B: 59 };
const MODES = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10] };
const PENTA = { mayor: [0, 2, 4, 7, 9], menor: [0, 3, 5, 7, 10] };

export function installSound(k, { ctx, bus, audio }) {
  const ready = () => !!bus && !audio?.muted && k.alive && ctx.state === 'running';
  let noiseBuf = audio?.noiseBuf ?? null;
  if (ctx && !noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // ---------- Primitivas ----------
  const env = (param, t, attack, peak, decay) => {
    param.value = 0;
    param.setValueAtTime(0.0001, t);
    param.linearRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    param.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  };
  const noise = (dest, t, { type = 'bandpass', f = 1000, f2 = 0, q = 1, dur = 0.08, gain = 0.1, attack = 0.002 }) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bq = ctx.createBiquadFilter();
    bq.type = type;
    bq.frequency.setValueAtTime(f, t);
    if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + attack + dur);
    bq.Q.value = q;
    const g = ctx.createGain();
    env(g.gain, t, attack, gain, dur);
    src.connect(bq).connect(g).connect(dest);
    src.start(t, Math.random() * Math.max(0.01, noiseBuf.duration - dur - 0.2));
    src.stop(t + attack + dur + 0.05);
  };
  const tone = (dest, t, { type = 'sine', f = 440, f2 = 0, glide = 0.05, dur = 0.2, gain = 0.1, attack = 0.003, lp = 0 }) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
    const g = ctx.createGain();
    env(g.gain, t, attack, gain, dur);
    let node = o;
    if (lp) {
      const bq = ctx.createBiquadFilter();
      bq.type = 'lowpass';
      bq.frequency.value = lp;
      o.connect(bq);
      node = bq;
    }
    node.connect(g).connect(dest);
    o.start(t);
    o.stop(t + attack + dur + 0.05);
  };
  const out = (pan) => {
    if (!pan || !ctx.createStereoPanner) return bus;
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(pan, -0.9, 0.9);
    p.connect(bus);
    setTimeout(() => p.disconnect(), 2500);
    return p;
  };

  // ---------- La cuerda de guitarra (Karplus-Strong) ----------
  // Un ruido corto que da vueltas por una línea de retardo y se va suavizando: suena a cuerda pulsada.
  // Cada nota se calcula una vez (unos ms) y se guarda; el tono exacto se corrige con playbackRate.
  const strings = new Map();
  const stringBuf = (m, decay, brillo) => {
    const key = Math.round(m) + '|' + decay.toFixed(1) + '|' + brillo.toFixed(1);
    let hit = strings.get(key);
    if (hit) return hit;
    const sr = ctx.sampleRate;
    const f = midiHz(Math.round(m));
    const N = Math.max(2, Math.round(sr / f - 0.5));
    const len = Math.floor(sr * decay);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const ring = new Float32Array(N);
    let prev = 0;
    const soft = 0.2 + brillo * 0.75;
    for (let i = 0; i < N; i++) {
      prev += (Math.random() * 2 - 1 - prev) * soft;
      ring[i] = prev;
    }
    // la ataque cae -60 dB en `decay` segundos, además del suavizado propio de la cuerda
    const loss = Math.pow(0.001, 1 / (decay * f));
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const a = ring[idx];
      const nx = idx + 1 === N ? 0 : idx + 1;
      d[i] = a;
      ring[idx] = loss * 0.5 * (a + ring[nx]);
      idx = nx;
    }
    const fade = Math.min(len, Math.floor(sr * 0.04));
    for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade;
    hit = { buf, rate: f / (sr / (N + 0.5)) };
    strings.set(key, hit);
    return hit;
  };
  k.cleanup?.(() => strings.clear());
  const string = (d, t, m, gain = 0.1, decay = 1.8, brillo = 0.5) => {
    const { buf, rate } = stringBuf(m, decay, brillo);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate * Math.pow(2, (m - Math.round(m)) / 12);
    // la caja de la guitarra: un poco de cuerpo en los graves y sin chillido arriba
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 210;
    body.Q.value = 1.1;
    body.gain.value = 5;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400 + brillo * 2600;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(body).connect(lp).connect(g).connect(d);
    src.start(t);
    src.stop(t + buf.duration + 0.02);
  };

  // ---------- Instrumentos (para la música y los remates) ----------
  const inst = {
    cuerda(d, t, m, gain = 0.1, decay = 1.8, brillo = 0.5) {
      string(d, t, m, gain, decay, brillo);
    },
    // steel pan: el golpe baja un poquito de tono y deja dos parciales brillantes
    pan(d, t, m, gain = 0.07, decay = 0.85) {
      const f = midiHz(m);
      tone(d, t, { f: f * 1.012, f2: f, glide: 0.04, dur: decay, gain, attack: 0.003 });
      tone(d, t, { f: f * 2.01, dur: decay * 0.6, gain: gain * 0.42, attack: 0.002 });
      tone(d, t, { f: f * 3.03, dur: decay * 0.28, gain: gain * 0.16, attack: 0.002 });
    },
    // flauta: seno con vibrato y un soplo al empezar
    flauta(d, t, m, gain = 0.05, dur = 0.5) {
      const f = midiHz(m);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rand(4.8, 5.6);
      const lg = ctx.createGain();
      lg.gain.value = f * 0.007;
      lfo.connect(lg).connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.05);
      g.gain.setValueAtTime(gain, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(d);
      o.start(t);
      lfo.start(t);
      o.stop(t + dur + 0.05);
      lfo.stop(t + dur + 0.05);
      noise(d, t, { f: f * 2, q: 2, dur: 0.07, gain: gain * 0.35, attack: 0.02 });
    },
    bongo(d, t, gain = 0.06, high = true) {
      const f = high ? rand(390, 420) : rand(270, 290);
      tone(d, t, { f: f * 1.25, f2: f, glide: 0.03, dur: 0.11, gain, attack: 0.001 });
      noise(d, t, { f: f * 4, q: 2, dur: 0.015, gain: gain * 0.5 });
    },
    tine(d, t, m, gain = 0.1, decay = 1.6) {
      const f = midiHz(m);
      for (const [mult, amp, dk] of [
        [1, 0.72, 1],
        [1.0016, 0.3, 0.9],
        [2, 0.16, 0.5],
        [5.4, 0.06, 0.25],
      ])
        tone(d, t, { f: f * mult, dur: decay * dk, gain: gain * amp, attack: 0.002 });
      noise(d, t, { type: 'highpass', f: 6000, dur: 0.012, gain: gain * 0.2 });
    },
    pluck(d, t, m, gain = 0.08, decay = 0.55) {
      tone(d, t, { type: 'triangle', f: midiHz(m), dur: decay, gain, attack: 0.003, lp: 2600 });
    },
    chip(d, t, m, gain = 0.045, dur = 0.12) {
      tone(d, t, { type: 'square', f: midiHz(m), dur, gain, attack: 0.002, lp: 5000 });
    },
    bass(d, t, m, gain = 0.12, dur = 0.55, type = 'triangle') {
      tone(d, t, { type, f: midiHz(m), dur, gain, attack: 0.008, lp: 700 });
    },
    pad(d, t, notes, gain = 0.025, dur = 2) {
      for (const m of notes) tone(d, t, { f: midiHz(m), dur, gain, attack: 0.45 });
    },
    kick(d, t, gain = 0.12) {
      tone(d, t, { f: 120, f2: 45, glide: 0.1, dur: 0.14, gain, attack: 0.002 });
    },
    shaker(d, t, gain = 0.022) {
      noise(d, t, { type: 'highpass', f: 7000, dur: 0.035, gain, attack: 0.006 });
    },
    jingle(d, t, gain = 0.03) {
      noise(d, t, { type: 'highpass', f: 8200, dur: 0.07, gain, attack: 0.004 });
      for (let i = 0; i < 3; i++) tone(d, t + rand(0, 0.03), { f: rand(4200, 6200), dur: rand(0.05, 0.12), gain: gain * 0.5, attack: 0.001 });
    },
    block(d, t, gain = 0.05) {
      tone(d, t, { type: 'triangle', f: 780, f2: 600, glide: 0.02, dur: 0.05, gain, attack: 0.001 });
      noise(d, t, { f: 1600, q: 3, dur: 0.012, gain: gain * 0.6 });
    },
    hat(d, t, gain = 0.02) {
      noise(d, t, { type: 'highpass', f: 9000, dur: 0.02, gain, attack: 0.001 });
    },
    bell(d, t, m, gain = 0.035) {
      tone(d, t, { f: midiHz(m), dur: 0.8, gain, attack: 0.002 });
      tone(d, t, { f: midiHz(m) * 2.76, dur: 0.25, gain: gain * 0.35, attack: 0.001 });
    },
  };

  // ---------- Materiales ----------
  // Cada uno con su variación al azar: tono, volumen y textura cambian un poco en cada golpe.
  const MAT = {
    papel(d, t, v) {
      const n = 2 + Math.round(v * 2);
      for (let i = 0; i < n; i++) noise(d, t + i * rand(0.018, 0.045), { f: rand(2200, 4200), q: 0.9, dur: rand(0.03, 0.07), gain: 0.05 + v * 0.07 });
    },
    carton(d, t, v) {
      noise(d, t, { type: 'lowpass', f: 500 + v * 400, dur: 0.07, gain: 0.08 + v * 0.1 });
      noise(d, t + 0.004, { f: 1800, q: 1.5, dur: 0.018, gain: 0.04 + v * 0.05 });
    },
    madera(d, t, v) {
      const f = rand(240, 320);
      tone(d, t, { type: 'triangle', f: f * 1.6, f2: f, glide: 0.02, dur: 0.07, gain: 0.09 + v * 0.1 });
      noise(d, t, { f: 1400, q: 2, dur: 0.02, gain: 0.05 + v * 0.06 });
    },
    vidrio(d, t, v) {
      const f = rand(2300, 3300);
      tone(d, t, { f, dur: 0.35 + v * 0.3, gain: 0.03 + v * 0.04 });
      tone(d, t, { f: f * 2.76, dur: 0.18, gain: 0.015 + v * 0.02 });
      noise(d, t, { type: 'highpass', f: 5000, dur: 0.012, gain: 0.03 });
    },
    metal(d, t, v) {
      const f = rand(900, 1400);
      tone(d, t, { type: 'triangle', f, dur: 0.22 + v * 0.2, gain: 0.04 + v * 0.05 });
      tone(d, t, { f: f * 2.41, dur: 0.12, gain: 0.02 + v * 0.03 });
      noise(d, t, { f: 3500, q: 3, dur: 0.015, gain: 0.04 });
    },
    lana(d, t, v) {
      noise(d, t, { type: 'lowpass', f: 1100, f2: 500, dur: 0.12 + v * 0.1, gain: 0.05 + v * 0.07, attack: 0.03 });
    },
    tela(d, t, v) {
      noise(d, t, { f: 1600, f2: 900, q: 0.6, dur: 0.15 + v * 0.1, gain: 0.04 + v * 0.05, attack: 0.025 });
    },
    agua(d, t, v) {
      const f = rand(500, 800);
      tone(d, t, { f, f2: f * rand(1.8, 2.4), glide: 0.045, dur: 0.07, gain: 0.05 + v * 0.07 });
      noise(d, t + 0.01, { f: 2500, q: 1, dur: 0.02, gain: 0.015 });
    },
    cera(d, t, v) {
      const n = 3 + Math.round(v * 3);
      for (let i = 0; i < n; i++) noise(d, t + rand(0, 0.06), { f: rand(2400, 4200), q: 2.5, dur: 0.008, gain: 0.05 + v * 0.06 });
    },
    plastico(d, t, v) {
      noise(d, t, { f: 3000, q: 3, dur: 0.012, gain: 0.05 + v * 0.05 });
      tone(d, t, { f: rand(1600, 2000), dur: 0.02, gain: 0.03 + v * 0.03 });
    },
    ceramica(d, t, v) {
      const f = rand(1300, 1800);
      tone(d, t, { f, dur: 0.12 + v * 0.1, gain: 0.04 + v * 0.05 });
      tone(d, t, { f: f * 2.2, dur: 0.06, gain: 0.02 });
      noise(d, t, { f: 2600, q: 2, dur: 0.012, gain: 0.04 });
    },
    hojas(d, t, v) {
      for (let i = 0; i < 3; i++) noise(d, t + rand(0, 0.08), { type: 'highpass', f: rand(2500, 4500), dur: rand(0.03, 0.08), gain: 0.025 + v * 0.03 });
    },
    tierra(d, t, v) {
      noise(d, t, { type: 'lowpass', f: 320, dur: 0.1, gain: 0.08 + v * 0.1 });
    },
    campana(d, t, v) {
      inst.bell(d, t, 79 + [0, 2, 4, 7, 9, 12][Math.floor(rand(0, 6))], 0.04 + v * 0.05);
    },
    goma(d, t, v) {
      tone(d, t, { f: 180, f2: 320, glide: 0.06, dur: 0.1, gain: 0.06 + v * 0.06 });
    },
    // chirrido corto de bisagra (persianas, puertas): clics resonantes que suben de tono
    bisagra(d, t, v) {
      const n = 7 + Math.round(v * 5);
      const f0 = rand(380, 520);
      for (let i = 0; i < n; i++) noise(d, t + i * rand(0.018, 0.03), { f: f0 * (1 + i * 0.06), q: 9, dur: 0.016, gain: (0.035 + v * 0.03) * (1 - i / (n * 1.4)) });
      tone(d, t, { type: 'triangle', f: f0 * 0.9, f2: f0 * 1.35, glide: n * 0.024, dur: n * 0.024, gain: 0.012 + v * 0.012, lp: 1800 });
    },
    pop(d, t, v) {
      tone(d, t, { f: 700, f2: 300, glide: 0.06, dur: 0.08, gain: 0.08 + v * 0.06 });
      noise(d, t, { type: 'highpass', f: 2500, dur: 0.02, gain: 0.04 });
    },
  };
  const LOOPS = {
    papel: ['bandpass', 3000, 0.8],
    carton: ['lowpass', 900, 0.7],
    madera: ['bandpass', 900, 1.2],
    vidrio: ['highpass', 4000, 0.7],
    metal: ['bandpass', 3400, 1.4],
    lana: ['lowpass', 900, 0.6],
    tela: ['bandpass', 1400, 0.6],
    agua: ['bandpass', 1200, 0.5],
    tierra: ['lowpass', 400, 0.7],
    hojas: ['highpass', 3000, 0.7],
  };
  k.material = (name) => {
    const fn = MAT[name] ?? MAT.papel;
    return {
      play(v = 0.6, { pan = 0, delay = 0 } = {}) {
        if (!ready()) return;
        fn(out(pan), ctx.currentTime + 0.005 + delay, clamp(v, 0, 1) * rand(0.9, 1.1));
      },
      loop(o = {}) {
        const [type, f, q] = LOOPS[name] ?? LOOPS.papel;
        return k.noiseLoop({ type, f, q, ...o });
      },
    };
  };
  k.material.names = Object.keys(MAT);

  // ---------- Música del día ----------
  function createMusic({ key = 'C', mode = 'mayor', bpm = 92, style = 'caja', progression = null, level = 1, volume = 0.32, onStep = null } = {}) {
    const root = KEYS[key] ?? 60;
    const scale = MODES[mode] ?? MODES.mayor;
    const penta = PENTA[mode] ?? PENTA.mayor;
    const prog = progression ?? (mode === 'menor' ? [0, 5, 2, 6] : [0, 5, 3, 4]);
    const dummy = { root, mode, level() {}, sting() {}, duck() {}, stop() {}, get playing() { return false; } };
    if (!ctx || !bus) return dummy;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(bus);
    master.gain.setTargetAtTime(volume, ctx.currentTime, 0.4);
    const LAYER_GAIN = [0.9, 0.6, 0.8, 0.5];
    const layers = LAYER_GAIN.map(() => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(master);
      return g;
    });
    let lvl = 0;
    const setLevel = (n, fade = 1.2) => {
      lvl = clamp(Math.round(n), 0, 4);
      layers.forEach((g, i) => g.gain.setTargetAtTime(i < lvl ? LAYER_GAIN[i] : 0, ctx.currentTime, fade / 3));
    };
    setLevel(level, 0.6);

    const deg = (dgr, oct = 0) => {
      const n = scale.length;
      const o = Math.floor(dgr / n);
      return root + scale[((dgr % n) + n) % n] + 12 * (o + oct);
    };
    const chord = (bar) => {
      const d = prog[bar % prog.length];
      return [deg(d), deg(d + 2), deg(d + 4)];
    };
    const swing = { navidad: 0.08, juguete: 0.12, serenata: 0.05, playa: 0.07 }[style] ?? 0;
    const eighth = 60 / bpm / 2;
    let step = 0;
    let next = ctx.currentTime + 0.12;
    let alive = true;
    // instrumentos extra del juego, por el mismo volumen de la música (se bajan y se apagan con ella)
    const xp = {
      eighth,
      root,
      deg,
      cuerda: (t, m, g = 0.1, d = 1.6, b = 0.5) => inst.cuerda(master, t, m, g, d, b),
      tine: (t, m, g = 0.08, d = 1.4) => inst.tine(master, t, m, g, d),
      pan: (t, m, g = 0.06, d = 0.8) => inst.pan(master, t, m, g, d),
      bell: (t, m, g = 0.035) => inst.bell(master, t, m, g),
      pluck: (t, m, g = 0.07, d = 0.5) => inst.pluck(master, t, m, g, d),
      bass: (t, m, g = 0.1, d = 0.5) => inst.bass(master, t, m, g, d),
      pad: (t, notes, g = 0.02, d = 2) => inst.pad(master, t, notes, g, d),
      flauta: (t, m, g = 0.05, d = 0.5) => inst.flauta(master, t, m, g, d),
      coro: (t, notes, d = 2, g = 0.05, vocal = 'a') => choirTo(master, t, notes, { dur: d, gain: g, vocal }),
      shaker: (t, g = 0.02) => inst.shaker(master, t, g),
      jingle: (t, g = 0.03) => inst.jingle(master, t, g),
      block: (t, g = 0.04) => inst.block(master, t, g),
      kick: (t, g = 0.08) => inst.kick(master, t, g),
      bongo: (t, g = 0.05, high = true) => inst.bongo(master, t, g, high),
    };

    function play(s8, bar, t) {
      const ch = chord(bar);
      const [L0, L1, L2, L3] = layers;
      // Capa 0: la base (bajo y colchón)
      if (style === 'pixel') {
        if (s8 % 2 === 0) inst.chip(L0, t, ch[0] - 12 + (s8 % 4 ? 12 : 0), 0.04, eighth * 0.9);
      } else {
        if (style === 'playa') {
          // bajo de calipso: 1, 2y y 3
          if (s8 === 0) inst.bass(L0, t, ch[0] - 24, 0.12, eighth * 2.5);
          if (s8 === 3) inst.bass(L0, t, ch[2] - 24, 0.08, eighth * 1.5);
          if (s8 === 4) inst.bass(L0, t, ch[0] - 24, 0.1, eighth * 3);
          if (s8 === 0) inst.pad(L0, t, ch.map((m) => m - 12), 0.012, eighth * 8);
        } else if (style === 'serenata') {
          // bajo de bolero: tónica en el 1, quinta en el 3 y un pasito antes del siguiente acorde
          if (s8 === 0) inst.cuerda(L0, t, ch[0] - 24, 0.16, 1.6, 0.25);
          if (s8 === 4) inst.cuerda(L0, t, ch[2] - 24, 0.12, 1.2, 0.25);
          if (s8 === 0) inst.pad(L0, t, ch.map((m) => m - 12), 0.012, eighth * 8);
        } else if (s8 === 0) {
          inst.bass(L0, t, ch[0] - 24, 0.12, eighth * 3.5, style === 'noche' ? 'sine' : 'triangle');
          inst.pad(L0, t, ch.map((m) => m - 12), style === 'noche' ? 0.03 : 0.018, eighth * 8);
        }
        if (s8 === 4 && style !== 'serenata' && style !== 'playa') inst.bass(L0, t, (style === 'juguete' ? ch[2] : ch[0]) - 24, 0.09, eighth * 3);
        if (style === 'juguete' && s8 === 6) inst.bass(L0, t, ch[0] - 12, 0.06, eighth);
      }
      // Capa 1: el ritmo
      if (style === 'pixel') {
        inst.hat(L1, t, 0.016);
        if (s8 % 4 === 0) inst.kick(L1, t, 0.1);
      } else if (style === 'noche') {
        if (s8 === 3 || s8 === 7) inst.shaker(L1, t, 0.014);
      } else if (style === 'playa') {
        inst.shaker(L1, t, s8 % 2 ? 0.015 : 0.022);
        if (s8 === 3 || s8 === 6) inst.block(L1, t, 0.038);
        if (s8 === 0) inst.kick(L1, t, 0.06);
      } else if (style === 'serenata') {
        // maracas en corcheas y el bongó del bolero (1, 2y, 3, 4)
        inst.shaker(L1, t, s8 % 2 ? 0.014 : 0.02);
        if (s8 === 0 || s8 === 3 || s8 === 4 || s8 === 6) inst.bongo(L1, t, s8 === 3 ? 0.05 : 0.035, s8 !== 4);
      } else {
        if (s8 % 4 === 0) inst.kick(L1, t, 0.07);
        if (s8 % 2 === 1) inst.shaker(L1, t, 0.02);
        if (style === 'navidad' && (s8 === 2 || s8 === 6)) inst.jingle(L1, t, 0.03);
        if (style === 'juguete' && (s8 === 2 || s8 === 6)) inst.block(L1, t, 0.05);
      }
      // Capa 2: la melodía (arpegio del acorde)
      const ARP = style === 'noche' ? [0, -1, 2, -1, 1, -1, 3, -1] : [0, 1, 2, 1, 3, 2, 1, 2];
      const a = ARP[s8];
      if (a >= 0) {
        const m = (a === 3 ? ch[0] + 12 : ch[a]) + 12;
        if (style === 'pixel') inst.chip(L2, t, m, 0.035, eighth * 0.7);
        else if (style === 'juguete') inst.pluck(L2, t, m, 0.075, 0.4);
        else if (style === 'serenata') inst.cuerda(L2, t + rand(0, 0.012), m - 12, 0.1, 1.5, 0.55);
        else if (style === 'playa') inst.pan(L2, t, m, 0.065, 0.8);
        else inst.tine(L2, t, m, 0.075, 1.3);
      }
      // Capa 3: el brillo (campanitas sueltas en la pentatónica)
      if (style !== 'pixel' && s8 % 2 === 1 && Math.random() < (style === 'noche' ? 0.22 : 0.3)) {
        inst.bell(L3, t + rand(0, 0.02), root + 24 + penta[Math.floor(rand(0, penta.length))] + (Math.random() < 0.3 ? 12 : 0), 0.028);
      }
      if (style === 'pixel' && s8 === 7 && bar % 2 === 1) inst.chip(L3, t, ch[2] + 24, 0.025, 0.08);
    }

    const timer = setInterval(() => {
      if (!alive || !k.alive) return;
      if (ctx.state !== 'running') {
        next = ctx.currentTime + 0.12;
        return;
      }
      while (next < ctx.currentTime + 0.16) {
        if (!audio?.muted) {
          play(step % 8, Math.floor(step / 8), next);
          if (onStep) {
            try {
              onStep(step % 8, Math.floor(step / 8), next, chord(Math.floor(step / 8)), xp);
            } catch (err) {
              console.error(err);
            }
          }
        }
        next += eighth * (swing ? (step % 2 ? 1 - swing : 1 + swing) : 1);
        step++;
      }
    }, 40);

    const music = {
      root,
      mode,
      key,
      get playing() {
        return alive;
      },
      get layer() {
        return lvl;
      },
      level: setLevel,
      // Remates en la tonalidad (van directo al volumen general: se oyen aunque no haya capas)
      sting(type = 'logro') {
        if (!ready()) return;
        const t = ctx.currentTime + 0.01;
        const top = (dgr, oct = 1) => deg(dgr, oct);
        if (type === 'logro') [0, 2, 4, 7].forEach((d, i) => inst.tine(master, t + i * 0.07, top(d) + 12, 0.12, 1.4));
        else if (type === 'paso') inst.tine(master, t, top(4) + 12, 0.1, 1.2);
        else if (type === 'giro') {
          [7, 6, 4].forEach((d, i) => inst.pluck(master, t + i * 0.12, top(d) + 12, 0.08, 0.5));
          inst.kick(master, t + 0.36, 0.12);
        } else if (type === 'final') {
          const V = [deg(4), deg(6), deg(8)];
          const I = [deg(0), deg(2), deg(4), deg(7)];
          V.forEach((m, i) => inst.tine(master, t + i * 0.05, m + 12, 0.09, 1.2));
          I.forEach((m, i) => inst.tine(master, t + 0.42 + i * 0.06, m + 12, 0.11, 2.2));
          inst.bell(master, t + 0.7, deg(0) + 36, 0.05);
        }
      },
      duck(to = 0.3, seconds = 1.5) {
        if (!alive) return;
        const g = master.gain;
        const now = ctx.currentTime;
        g.cancelScheduledValues(now);
        g.setTargetAtTime(volume * to, now, 0.06);
        g.setTargetAtTime(volume, now + seconds, 0.45);
      },
      stop(fade = 0.8) {
        if (!alive) return;
        alive = false;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
        setTimeout(() => {
          clearInterval(timer);
          master.disconnect();
        }, fade * 1000 + 300);
        if (k.music.current === music) k.music.current = null;
      },
    };
    k.cleanup(() => {
      alive = false;
      clearInterval(timer);
      try {
        master.disconnect();
      } catch {
        // ya estaba suelto
      }
    });
    return music;
  }

  k.music = (opts) => {
    k.music.current?.stop(0.4);
    const m = createMusic(opts);
    k.music.current = m;
    return m;
  };
  k.music.current = null;

  // Una cuerda de guitarra suelta (la serenata del día 5, la canción del 10)
  k.cuerda = (m, { when = 0, gain = 0.12, decay = 1.8, brillo = 0.5, pan = 0 } = {}) => {
    if (!ready()) return;
    string(out(pan), Math.max(ctx.currentTime + 0.005, when || 0), m, gain, decay, brillo);
  };

  // Batería sintetizada (la canción del día 10). tipo: 'bombo' · 'caja' · 'palmas' · 'platillo' (cerrado)
  // · 'abierto' · 'crash' · 'aro'. gain multiplica el volumen de cada golpe (1 = normal).
  k.bateria = (tipo, { when = 0, gain = 1, pan = 0 } = {}) => {
    if (!ready()) return;
    const d = out(pan);
    const t = Math.max(ctx.currentTime + 0.005, when || 0);
    const g = gain;
    switch (tipo) {
      case 'bombo':
        tone(d, t, { f: 130, f2: 48, glide: 0.09, dur: 0.18, gain: 0.16 * g, attack: 0.002 });
        noise(d, t, { type: 'lowpass', f: 900, dur: 0.012, gain: 0.05 * g });
        break;
      case 'caja':
        tone(d, t, { type: 'triangle', f: 210, f2: 160, glide: 0.04, dur: 0.07, gain: 0.05 * g, attack: 0.001 });
        noise(d, t, { f: 2200, q: 0.7, dur: 0.14, gain: 0.07 * g, attack: 0.001 });
        break;
      case 'palmas':
        // tres manos que no caen exactamente juntas y la sala que responde
        for (let i = 0; i < 3; i++) noise(d, t + i * 0.011, { f: 1250, q: 1.4, dur: 0.012, gain: 0.07 * g, attack: 0.001 });
        noise(d, t + 0.033, { f: 1250, q: 1.1, dur: 0.09, gain: 0.06 * g, attack: 0.001 });
        break;
      case 'platillo':
        noise(d, t, { type: 'highpass', f: 8500, dur: 0.03, gain: 0.022 * g, attack: 0.001 });
        break;
      case 'abierto':
        noise(d, t, { type: 'highpass', f: 7500, dur: 0.22, gain: 0.02 * g, attack: 0.002 });
        break;
      case 'crash':
        noise(d, t, { type: 'highpass', f: 5000, dur: 1.4, gain: 0.03 * g, attack: 0.002 });
        noise(d, t, { f: 3200, q: 0.6, dur: 0.5, gain: 0.015 * g, attack: 0.002 });
        break;
      case 'aro':
        tone(d, t, { type: 'triangle', f: 820, f2: 640, glide: 0.02, dur: 0.04, gain: 0.04 * g, attack: 0.001 });
        noise(d, t, { f: 1800, q: 3, dur: 0.012, gain: 0.03 * g });
        break;
    }
  };

  // Un coro que canta "aah": sierras desafinadas apenas, con vibrato, pasadas por los formantes de la vocal
  const VOWELS = { a: [800, 1150, 2900], o: [450, 800, 2830], u: [325, 700, 2530], e: [400, 1700, 2600] };
  k.coro = (notes, { when = 0, dur = 3, gain = 0.07, vocal = 'a' } = {}) => {
    if (!ready()) return;
    choirTo(bus, Math.max(ctx.currentTime + 0.01, when || 0), notes, { dur, gain, vocal });
  };
  function choirTo(dest, t, notes, { dur = 3, gain = 0.07, vocal = 'a' } = {}) {
    const sum = ctx.createGain();
    const outG = ctx.createGain();
    outG.gain.setValueAtTime(0.0001, t);
    outG.gain.linearRampToValueAtTime(gain, t + Math.min(0.7, dur * 0.3));
    outG.gain.setValueAtTime(gain, t + dur * 0.7);
    outG.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    (VOWELS[vocal] ?? VOWELS.a).forEach((fr, i) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = fr;
      bp.Q.value = 5 + i * 2;
      const g = ctx.createGain();
      g.gain.value = [2.2, 1.2, 0.6][i];
      sum.connect(bp).connect(g).connect(outG);
    });
    outG.connect(dest);
    const voices = [];
    for (const m of notes)
      for (let v = 0; v < 3; v++) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        const f = midiHz(m) * (1 + (v - 1) * 0.0045);
        o.frequency.value = f;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = rand(4.6, 5.8);
        const lg = ctx.createGain();
        lg.gain.value = f * 0.006;
        lfo.connect(lg).connect(o.frequency);
        const vg = ctx.createGain();
        vg.gain.value = 0.22 / Math.sqrt(notes.length);
        o.connect(vg).connect(sum);
        o.start(t + rand(0, 0.06));
        lfo.start(t);
        o.stop(t + dur + 0.1);
        lfo.stop(t + dur + 0.1);
        voices.push(o);
      }
    setTimeout(() => {
      try {
        outG.disconnect();
      } catch {
        // ya estaba suelto
      }
    }, (dur + 0.5) * 1000 + (t - ctx.currentTime) * 1000);
  }

  // ---------- Combos en escala ----------
  // Aciertos seguidos suben por la pentatónica de la música del día (o de Do mayor): nunca suena mal.
  let combo = 0;
  k.combo = {
    hit({ gain = 0.11 } = {}) {
      const cur = k.music.current;
      const base = (cur?.root ?? 60) + 12;
      const p = PENTA[cur?.mode ?? 'mayor'] ?? PENTA.mayor;
      const i = combo++;
      const m = base + 12 * Math.min(2, Math.floor(i / p.length)) + p[i % p.length];
      k.tine(m, { gain });
      if (i && (i + 1) % 5 === 0) k.tine(m + 12, { gain: gain * 0.6, when: (k.audioTime() ?? 0) + 0.09 });
      return combo;
    },
    reset() {
      combo = 0;
    },
    get count() {
      return combo;
    },
  };
}
