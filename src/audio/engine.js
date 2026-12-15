// Motor de sonido: todo se sintetiza en vivo con Web Audio (no hay archivos de audio).
// - Música: "Noche de paz" en caja de música, y los villancicos de la radio (songs.js).
// - Ambiente: murmullo del cuarto, viento afuera y chasquidos de vela.
// - Efectos: uno para cada interacción, con paneo izquierda/derecha y reverberación de cuarto.

import { SONGS, eventsOf } from './songs.js';

const MUTE_KEY = 'adviento-2026:sonido';
const RADIO_KEY = 'adviento-2026:radio';
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const rand = (a, b) => a + Math.random() * (b - a);
const MUSIC_LEVEL = 0.36; // volumen de la caja de música (los efectos van más arriba)
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === 'off';
    } catch {
      this.muted = false;
    }
    // Canción de la radio: su número en songs.js, o -1 si está apagada. Se recuerda para la próxima vez.
    this.song = 0;
    try {
      const n = parseInt(localStorage.getItem(RADIO_KEY) ?? '0', 10);
      if (n >= -1 && n < SONGS.length) this.song = n;
    } catch {
      // sin almacenamiento
    }
  }

  get ready() {
    return !!this.ctx;
  }

  // Tiene que llamarse dentro de un toque o clic (los navegadores lo exigen).
  unlock(withSound = !this.muted) {
    if (!this.ctx) this.#init();
    if (!this.ctx) return;
    this.setMuted(!withSound, 0.08);
  }

  // fade: segundos para subir o bajar el volumen.
  setMuted(muted, fade = muted ? 0.25 : 0.35) {
    this.muted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? 'off' : 'on');
    } catch {
      // sin almacenamiento: no pasa nada
    }
    if (!this.ctx) return;
    clearTimeout(this.sleepTimer);
    try {
      // En iPhone, "playback" hace que suene aunque el teléfono esté en modo silencio.
      if (navigator.audioSession) navigator.audioSession.type = muted ? 'auto' : 'playback';
    } catch {
      // navegador sin esa opción
    }
    if (!muted && !document.hidden) this.ctx.resume().catch(() => {});
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : 1, now + fade);
    // En silencio el audio se duerme del todo (no gasta batería); al volver sigue donde iba.
    if (muted) this.sleepTimer = setTimeout(() => this.muted && this.ctx.suspend().catch(() => {}), (fade + 0.15) * 1000);
  }

  // ---------- Montaje ----------
  #init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;
    this.master.connect(comp).connect(ctx.destination);

    // Reverberación de un cuarto acogedor (respuesta generada, sin archivos)
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.#impulse(2.4, 3.2);
    this.reverb.connect(this.master);

    const bus = (gain) => {
      const g = ctx.createGain();
      g.gain.value = gain;
      g.connect(this.master);
      return g;
    };
    this.sfx = bus(0.8);
    this.music = bus(MUSIC_LEVEL);
    this.amb = bus(0.55);
    this.noiseBuf = this.#whiteNoise(2);
    this.brownBuf = this.#brownNoise(4);

    // Safari antiguo solo "desbloquea" el audio si algo suena dentro del toque: un instante de silencio.
    const unlockSrc = ctx.createBufferSource();
    unlockSrc.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    unlockSrc.connect(ctx.destination);
    unlockSrc.start();

    // Pestaña oculta: se pausa todo. Al volver, sigue (si no está en silencio).
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx.suspend().catch(() => {});
      else if (!this.muted) ctx.resume().catch(() => {});
    });
    this.#startAmbience();
    this.#startMusic();
  }

  #impulse(seconds, decay) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    const sr = ctx.sampleRate;
    // Reflexiones tempranas (las paredes cercanas), distintas en cada oído
    const taps = [0.007, 0.011, 0.017, 0.023, 0.031, 0.041, 0.053];
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Cola que se apaga y se va oscureciendo: los agudos se pierden antes que los graves,
        // como en un cuarto con cortinas y alfombra.
        const k = 0.55 - 0.5 * Math.min(1, t * 2.2);
        lp += k * ((Math.random() * 2 - 1) - lp);
        const fadeIn = Math.min(1, i / (sr * 0.012));
        d[i] = lp * Math.pow(1 - t, decay) * fadeIn * 0.9;
      }
      taps.forEach((tap, j) => {
        const at = Math.floor((tap + ch * 0.0023 + j * 0.0007) * sr);
        if (at < len) d[at] += (j % 2 ? -0.5 : 0.55) * Math.pow(0.82, j);
      });
    }
    return buf;
  }

  #whiteNoise(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  #brownNoise(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    return buf;
  }

  // Salida de un sonido: volumen, paneo y envío a la reverberación.
  #route(dest, { pan = 0, wet = 0.25, gain = 1 } = {}) {
    const ctx = this.ctx;
    const input = ctx.createGain();
    input.gain.value = gain;
    let node = input;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      input.connect(p);
      node = p;
    }
    node.connect(dest);
    if (wet > 0) {
      const send = ctx.createGain();
      send.gain.value = wet;
      node.connect(send).connect(this.reverb);
    }
    return input;
  }

  // ---------- Instrumentos ----------
  #env(param, t, { attack = 0.005, peak = 0.2, decay = 0.3, hold = 0 }) {
    // Empieza en 0 (no en 1, que es el valor por defecto): si no, a veces se cuela una muestra
    // de ruido a todo volumen justo antes de arrancar y suena un "tac" fuerte.
    param.value = 0;
    param.setValueAtTime(0.0001, t);
    param.linearRampToValueAtTime(peak, t + attack);
    if (hold) param.setValueAtTime(peak, t + attack + hold);
    param.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
  }

  #tone(out, t, { type = 'sine', f = 440, f2 = null, glide = 0.1, dur = 0.3, gain = 0.2, attack = 0.005, vib = 0, vibRate = 6, filter = null }) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
    if (vib) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = vibRate;
      depth.gain.value = vib;
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + attack + dur + 0.05);
    }
    const g = ctx.createGain();
    this.#env(g.gain, t, { attack, peak: gain, decay: dur });
    let node = o;
    if (filter) {
      const bq = ctx.createBiquadFilter();
      bq.type = filter.type ?? 'lowpass';
      bq.frequency.value = filter.f;
      bq.Q.value = filter.q ?? 0.8;
      o.connect(bq);
      node = bq;
    }
    node.connect(g).connect(out);
    o.start(t);
    o.stop(t + attack + dur + 0.05);
  }

  // Campana FM (brillos, campanitas, cascabeles)
  #bell(out, t, f, { decay = 1.6, gain = 0.12, ratio = 3.5, index = 2 } = {}) {
    const ctx = this.ctx;
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    car.frequency.value = f;
    mod.frequency.value = f * ratio;
    modGain.gain.setValueAtTime(f * index, t);
    modGain.gain.exponentialRampToValueAtTime(Math.max(1, f * 0.02), t + decay * 0.7);
    mod.connect(modGain).connect(car.frequency);
    const g = ctx.createGain();
    this.#env(g.gain, t, { attack: 0.003, peak: gain, decay });
    car.connect(g).connect(out);
    car.start(t);
    mod.start(t);
    car.stop(t + decay + 0.1);
    mod.stop(t + decay + 0.1);
  }

  // Lengüeta de caja de música: fundamental + armónicos metálicos + golpecito
  // (Dos fundamentales un poquito desafinadas: la nota "late" suave, como una lengüeta de metal real.)
  #tine(out, t, f, { decay = 2.2, gain = 0.12 } = {}) {
    for (const [mult, amp, dk] of [[1, 0.72, 1], [1.0016, 0.32, 0.9], [2.0, 0.18, 0.5], [5.4, 0.08, 0.25], [8.9, 0.04, 0.12]]) {
      this.#tone(out, t, { f: f * mult, dur: decay * dk, gain: gain * amp, attack: 0.002 });
    }
    this.#noise(out, t, { dur: 0.015, gain: gain * 0.25, type: 'highpass', f: 6000 });
  }

  // Acordeón: dos lengüetas un poquito desafinadas y una octava abajo
  #reed(out, t, f, { dur = 0.5, gain = 0.05 } = {}) {
    const ctx = this.ctx;
    const bq = ctx.createBiquadFilter();
    bq.type = 'lowpass';
    bq.frequency.setValueAtTime(1500, t);
    bq.frequency.linearRampToValueAtTime(2900, t + 0.06);
    const g = ctx.createGain();
    this.#env(g.gain, t, { attack: 0.025, peak: gain, hold: Math.max(0.02, dur - 0.09), decay: 0.1 });
    bq.connect(g).connect(out);
    for (const [type, mult, amp, cents] of [['sawtooth', 1, 0.5, -8], ['sawtooth', 1, 0.5, 8], ['square', 0.5, 0.22, 0]]) {
      const o = ctx.createOscillator();
      const a = ctx.createGain();
      o.type = type;
      o.frequency.value = f * mult;
      o.detune.value = cents;
      a.gain.value = amp;
      o.connect(a).connect(bq);
      o.start(t);
      o.stop(t + dur + 0.2);
    }
  }

  // Cuerda pulsada suave (acompañamiento)
  #pluck(out, t, f, { gain = 0.06, decay = 0.9 } = {}) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    const bq = ctx.createBiquadFilter();
    bq.type = 'lowpass';
    bq.frequency.setValueAtTime(5000, t);
    bq.frequency.exponentialRampToValueAtTime(600, t + 0.25);
    const g = ctx.createGain();
    this.#env(g.gain, t, { attack: 0.004, peak: gain, decay });
    o.connect(bq).connect(g).connect(out);
    o.start(t);
    o.stop(t + decay + 0.05);
  }

  #noise(out, t, { dur = 0.3, gain = 0.2, type = 'bandpass', f = 1000, f2 = null, q = 1, attack = 0.004, buffer = null }) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buffer ?? this.noiseBuf;
    src.loop = true;
    const bq = ctx.createBiquadFilter();
    bq.type = type;
    bq.frequency.setValueAtTime(f, t);
    if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + attack + dur);
    bq.Q.value = q;
    const g = ctx.createGain();
    this.#env(g.gain, t, { attack, peak: gain, decay: dur });
    src.connect(bq).connect(g).connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + attack + dur + 0.05);
  }

  #thud(out, t, { f = 85, gain = 0.5 } = {}) {
    this.#tone(out, t, { f: f * 1.9, f2: f, glide: 0.07, dur: 0.32, gain, attack: 0.002 });
    this.#noise(out, t, { dur: 0.1, gain: gain * 0.5, type: 'lowpass', f: 420 });
  }

  #pop(out, t, { f = 420, gain = 0.3 } = {}) {
    this.#tone(out, t, { f: f * 1.6, f2: f * 0.6, glide: 0.06, dur: 0.09, gain, attack: 0.002 });
    this.#noise(out, t, { dur: 0.025, gain: gain * 0.5, type: 'highpass', f: 2500 });
  }

  #click(out, t, { f = 1800, gain = 0.12 } = {}) {
    this.#tone(out, t, { f, f2: f * 0.55, glide: 0.02, dur: 0.04, gain, attack: 0.001 });
    this.#noise(out, t, { dur: 0.012, gain: gain * 0.6, type: 'highpass', f: 4000 });
  }

  #sparkle(out, t, { count = 7, gain = 0.06, from = 6, spread = 0.07 } = {}) {
    for (let i = 0; i < count; i++) this.#bell(out, t + i * spread + rand(0, 0.02), midi(PENTA[Math.min(PENTA.length - 1, from + i)] + 12), { decay: 0.7, gain, ratio: 3.01, index: 1.2 });
  }

  #jingle(out, t, { count = 10, gain = 0.05, dur = 0.6 } = {}) {
    for (let i = 0; i < count; i++) this.#bell(out, t + rand(0, dur), rand(3200, 6200), { decay: rand(0.15, 0.35), gain, ratio: 1.41, index: 4 });
    this.#noise(out, t, { dur, gain: gain * 1.2, type: 'highpass', f: 6500, attack: 0.02 });
  }

  #creak(out, t, { gain = 0.07, dur = 0.9, f = 150 } = {}) {
    this.#tone(out, t, { type: 'sawtooth', f, f2: f * 0.82, glide: dur, dur, gain, attack: 0.08, vib: f * 0.12, vibRate: 7, filter: { type: 'bandpass', f: 900, q: 6 } });
  }

  #whoosh(out, t, { dur = 0.7, gain = 0.15, from = 300, to = 2000 } = {}) {
    this.#noise(out, t, { dur, gain, type: 'bandpass', f: from, f2: to, q: 0.9, attack: dur * 0.4 });
  }

  // ---------- Biblioteca de efectos ----------
  // play('nombre', { pan: -1..1, delay: segundos, gain })
  play(name, { pan = 0, delay = 0, gain = 1 } = {}) {
    if (!this.ctx || this.muted) return;
    const fn = this.#sounds[name];
    if (!fn) return;
    const t = this.ctx.currentTime + delay + 0.01;
    fn(t, this.#route(this.sfx, { pan, gain, wet: fn.wet ?? 0.28 }));
  }

  #sounds = {
    // Interfaz
    click: (t, o) => this.#click(o, t, { f: 1500, gain: 0.09 }),
    // Radio: se mueve la perilla entre emisoras (estática y un silbidito), y se apaga
    radioTune: (t, o) => {
      this.#click(o, t, { f: 1200, gain: 0.1 });
      this.#noise(o, t + 0.02, { dur: 0.5, gain: 0.13, type: 'bandpass', f: 900, f2: 3600, q: 1.1, attack: 0.03 });
      this.#tone(o, t + 0.06, { f: 520, f2: 1900, glide: 0.3, dur: 0.34, gain: 0.03, attack: 0.05, vib: 30, vibRate: 11 });
      for (let i = 0; i < 7; i++) this.#noise(o, t + rand(0.05, 0.5), { dur: 0.012, gain: 0.1, type: 'highpass', f: rand(2500, 5000) });
    },
    radioOff: (t, o) => {
      this.#click(o, t, { f: 900, gain: 0.14 });
      this.#tone(o, t + 0.01, { f: 900, f2: 120, glide: 0.25, dur: 0.3, gain: 0.04 });
      this.#noise(o, t, { dur: 0.18, gain: 0.08, type: 'bandpass', f: 2200, f2: 500, q: 1 });
    },
    // Frasco: salta el corcho, sale el papelito, y se vuelve a tapar
    cork: (t, o) => {
      this.#noise(o, t, { dur: 0.06, gain: 0.12, type: 'bandpass', f: 700, q: 2 });
      this.#pop(o, t + 0.12, { f: 560, gain: 0.34 });
      this.#tone(o, t + 0.13, { f: 1500, f2: 1100, glide: 0.2, dur: 0.35, gain: 0.04 });
    },
    noteOut: (t, o) => {
      this.#whoosh(o, t, { dur: 0.6, gain: 0.07, from: 500, to: 2400 });
      [76, 79, 84, 88].forEach((n, i) => this.#tine(o, t + 0.05 + i * 0.1, midi(n), { gain: 0.05, decay: 1.8 }));
    },
    corkIn: (t, o) => {
      this.#thud(o, t, { f: 190, gain: 0.12 });
      this.#noise(o, t, { dur: 0.1, gain: 0.1, type: 'bandpass', f: 900, f2: 500, q: 2 });
    },
    stocking: (t, o) => {
      this.#noise(o, t, { dur: 0.2, gain: 0.12, type: 'bandpass', f: 500, f2: 900, q: 0.8, attack: 0.04 });
      this.#jingle(o, t + 0.04, { count: 9, gain: 0.035, dur: 0.5 });
      [79, 83, 86].forEach((n, i) => this.#tine(o, t + 0.12 + i * 0.09, midi(n), { gain: 0.05, decay: 1.4 }));
    },
    hover: (t, o) => this.#tone(o, t, { f: 2600, dur: 0.05, gain: 0.025, attack: 0.002 }),
    soundOn: (t, o) => [79, 84].forEach((n, i) => this.#tine(o, t + i * 0.1, midi(n), { gain: 0.07, decay: 1.6 })),
    enter: (t, o) => {
      [60, 64, 67, 72, 76].forEach((n, i) => this.#tine(o, t + i * 0.09, midi(n + 12), { gain: 0.09, decay: 2.6 }));
      this.#whoosh(o, t, { dur: 1.6, gain: 0.06, from: 300, to: 1800 });
    },
    travel: (t, o) => this.#whoosh(o, t, { dur: 1.9, gain: 0.24, from: 260, to: 1300 }),

    // Caja y regalos
    giftOpen: (t, o) => {
      this.#pop(o, t, { f: 520, gain: 0.32 });
      [72, 76, 79, 84].forEach((n, i) => this.#bell(o, t + 0.05 + i * 0.07, midi(n + 12), { decay: 1.4, gain: 0.07, ratio: 3.01, index: 1.4 }));
      this.#sparkle(o, t + 0.25, { count: 6, gain: 0.04, from: 5 });
    },
    cardIn: (t, o) => {
      this.#whoosh(o, t, { dur: 0.6, gain: 0.07, from: 800, to: 3000 });
      [79, 84, 88].forEach((n, i) => this.#tine(o, t + 0.1 + i * 0.12, midi(n), { gain: 0.06, decay: 2 }));
    },
    save: (t, o) => {
      this.#whoosh(o, t, { dur: 0.5, gain: 0.08, from: 2500, to: 600 });
      this.#tine(o, t + 0.08, midi(84), { gain: 0.07 });
      this.#tine(o, t + 0.2, midi(91), { gain: 0.06 });
    },
    locked: (t, o) => {
      for (let i = 0; i < 4; i++) this.#noise(o, t + i * 0.06, { dur: 0.03, gain: 0.24, type: 'bandpass', f: rand(700, 1100), q: 5 });
      this.#tone(o, t + 0.05, { type: 'triangle', f: 220, f2: 180, glide: 0.2, dur: 0.25, gain: 0.11 });
    },
    reveal: (t, o) => {
      this.#bell(o, t, 3150, { decay: 1.0, gain: 0.07, ratio: 2.76, index: 1.1 });
      this.#whoosh(o, t, { dur: 0.6, gain: 0.06, from: 600, to: 3200 });
      this.#pop(o, t + 0.35, { f: 380, gain: 0.25 });
      this.#sparkle(o, t + 0.4, { count: 5, gain: 0.045, from: 4 });
    },
    confetti: (t, o) => {
      this.#noise(o, t, { dur: 0.25, gain: 0.24, type: 'highpass', f: 1500, attack: 0.002 });
      this.#thud(o, t, { f: 110, gain: 0.2 });
      for (let i = 0; i < 14; i++) this.#noise(o, t + 0.1 + rand(0, 0.7), { dur: 0.01, gain: 0.08, type: 'highpass', f: 5000 });
    },

    // Mesa
    blow: (t, o) => {
      this.#noise(o, t, { dur: 0.42, gain: 0.32, type: 'bandpass', f: 1600, f2: 650, q: 0.7, attack: 0.07 });
      this.#noise(o, t + 0.12, { dur: 0.2, gain: 0.12, type: 'lowpass', f: 300 });
    },
    relight: (t, o) => {
      for (let i = 0; i < 6; i++) this.#noise(o, t + rand(0, 0.12), { dur: 0.008, gain: 0.12, type: 'highpass', f: 4500 });
      this.#noise(o, t + 0.05, { dur: 0.4, gain: 0.16, type: 'lowpass', f: 180, f2: 1000, attack: 0.04 });
    },
    squish: (t, o) => {
      this.#noise(o, t, { dur: 0.22, gain: 0.22, type: 'lowpass', f: 900, f2: 280 });
      this.#tone(o, t + 0.02, { f: 300, f2: 170, glide: 0.2, dur: 0.3, gain: 0.16, vib: 25, vibRate: 18 });
    },
    clink: (t, o) => {
      this.#bell(o, t, 2380, { decay: 0.5, gain: 0.1, ratio: 1.47, index: 1.3 });
      this.#bell(o, t + 0.01, 3520, { decay: 0.4, gain: 0.06, ratio: 1.47, index: 1 });
      [0.12, 0.2, 0.3].forEach((d, i) => this.#pop(o, t + d, { f: 600 + i * 120, gain: 0.12 }));
    },
    dance: (t, o) => [72, 76, 79, 76, 84].forEach((n, i) => this.#pluck(o, t + i * 0.11, midi(n), { gain: 0.1, decay: 0.5 })),
    coin: (t, o) => {
      this.#bell(o, t, 1975, { decay: 0.6, gain: 0.08, ratio: 2.4, index: 1.6 });
      this.#bell(o, t + 0.09, 2637, { decay: 0.9, gain: 0.08, ratio: 2.4, index: 1.6 });
    },
    swirl: (t, o) => {
      this.#tone(o, t, { type: 'triangle', f: 700, f2: 1400, glide: 0.5, dur: 0.7, gain: 0.09, vib: 25, vibRate: 9 });
      this.#sparkle(o, t + 0.3, { count: 4, gain: 0.035, from: 7 });
    },
    paper: (t, o) => {
      for (const [d, g] of [[0, 0.16], [0.08, 0.1], [0.18, 0.13], [0.3, 0.07]]) this.#noise(o, t + d, { dur: rand(0.07, 0.12), gain: g, type: 'bandpass', f: rand(2000, 3200), q: 0.7 });
      this.#whoosh(o, t + 0.1, { dur: 0.6, gain: 0.07, from: 400, to: 1500 });
    },
    scribble: (t, o) => {
      for (let i = 0; i < 9; i++) this.#noise(o, t + 0.3 + i * 0.06, { dur: 0.05, gain: 0.13, type: 'bandpass', f: rand(2500, 4200), q: 2 });
    },
    spool: (t, o) => {
      for (let i = 0; i < 16; i++) this.#click(o, t + i * 0.055 + i * i * 0.0025, { f: 2200, gain: 0.05 });
      this.#tone(o, t, { type: 'triangle', f: 180, f2: 90, glide: 1.2, dur: 1.2, gain: 0.04 });
    },
    tag: (t, o) => {
      this.#noise(o, t, { dur: 0.08, gain: 0.12, type: 'bandpass', f: 2600, q: 1 });
      this.#tine(o, t + 0.25, midi(91), { gain: 0.07 });
      this.#tine(o, t + 0.37, midi(96), { gain: 0.06 });
    },
    rustle: (t, o) => {
      for (let i = 0; i < 10; i++) this.#noise(o, t + rand(0, 0.7), { dur: rand(0.05, 0.12), gain: rand(0.05, 0.12), type: 'highpass', f: rand(2200, 4000) });
    },
    roll: (t, o) => {
      for (let i = 0; i < 7; i++) this.#tone(o, t + i * 0.07, { f: rand(380, 520), f2: 300, glide: 0.03, dur: 0.05, gain: 0.08 });
      this.#thud(o, t + 0.62, { f: 140, gain: 0.14 });
    },
    jingle: (t, o) => this.#jingle(o, t, { count: 7, gain: 0.04, dur: 0.4 }),
    chase: (t, o) => this.#sparkle(o, t, { count: 9, gain: 0.04, from: 0, spread: 0.09 }),

    // Cuarto
    creak: (t, o) => {
      [0, 1.0, 2.0, 3.0].forEach((d, i) => this.#creak(o, t + d, { gain: 0.17 * Math.pow(0.65, i), dur: 0.8, f: 150 - i * 6 }));
    },
    wish: (t, o) => {
      this.#whoosh(o, t, { dur: 1.3, gain: 0.12, from: 5500, to: 1200 });
      for (let i = 0; i < 10; i++) this.#bell(o, t + 0.15 + i * 0.08, midi(PENTA[12 - i] + 12), { decay: 0.9, gain: 0.035, ratio: 3.01, index: 1 });
      [84, 88, 91].forEach((n) => this.#tine(o, t + 1.1, midi(n), { gain: 0.05, decay: 3 }));
    },
    swish: (t, o) => this.#noise(o, t, { dur: 0.9, gain: 0.21, type: 'lowpass', f: 450, f2: 1600, attack: 0.3 }),
    fwip: (t, o) => this.#noise(o, t, { dur: 0.18, gain: 0.22, type: 'bandpass', f: 1400, f2: 3800, q: 1.2, attack: 0.03 }),
    switch: (t, o) => {
      this.#click(o, t, { f: 1300, gain: 0.16 });
      this.#click(o, t + 0.045, { f: 900, gain: 0.1 });
    },
    painting: (t, o) => {
      this.#creak(o, t, { gain: 0.09, dur: 0.5, f: 220 });
      this.#creak(o, t + 0.6, { gain: 0.055, dur: 0.4, f: 200 });
      this.#tone(o, t + 0.02, { f: 600, f2: 450, glide: 0.04, dur: 0.06, gain: 0.09 });
    },
    tree: (t, o) => {
      this.#jingle(o, t, { count: 16, gain: 0.045, dur: 1.0 });
      this.#sounds.rustle(t, o);
    },
    rattle: (t, o) => {
      for (let i = 0; i < 9; i++) this.#noise(o, t + i * 0.06 + rand(0, 0.02), { dur: 0.03, gain: rand(0.08, 0.16), type: 'bandpass', f: rand(700, 1500), q: 3 });
      this.#thud(o, t + 0.55, { f: 120, gain: 0.12 });
    },
    windup: (t, o) => {
      for (let i = 0; i < 8; i++) this.#click(o, t + i * 0.09, { f: 2400, gain: 0.05 });
      [67, 69, 67, 64, 67, 69, 67, 64].forEach((n, i) => this.#tine(o, t + 0.8 + i * 0.28, midi(n + 12), { gain: 0.07 }));
    },

    // Piezas de la colección
    boop: (t, o) => {
      this.#tone(o, t, { f: 600, f2: 900, glide: 0.08, dur: 0.12, gain: 0.1 });
      this.#tone(o, t + 0.16, { f: 700, f2: 1050, glide: 0.08, dur: 0.15, gain: 0.1 });
    },
    meow: (t, o) => {
      this.#tone(o, t, { type: 'sawtooth', f: 520, f2: 760, glide: 0.18, dur: 0.45, gain: 0.26, attack: 0.04, vib: 14, vibRate: 7, filter: { type: 'bandpass', f: 1300, q: 3 } });
      this.#tone(o, t + 0.22, { type: 'sawtooth', f: 760, f2: 470, glide: 0.25, dur: 0.3, gain: 0.19, filter: { type: 'bandpass', f: 1000, q: 3 } });
    },
    // Ladrido de perrito pequeño: dos «¡guau!» cortos y agudos
    bark: (t, o) => {
      for (const [d, f, g] of [[0, 820, 0.24], [0.2, 900, 0.2]]) {
        this.#tone(o, t + d, { type: 'sawtooth', f, f2: f * 0.62, glide: 0.11, dur: 0.13, gain: g, attack: 0.008, filter: { type: 'bandpass', f: 1450, q: 2.2 } });
        this.#tone(o, t + d, { type: 'square', f: f * 0.5, f2: f * 0.33, glide: 0.1, dur: 0.1, gain: g * 0.35, attack: 0.005, filter: { type: 'lowpass', f: 1200 } });
        this.#noise(o, t + d, { dur: 0.05, gain: g * 0.4, type: 'bandpass', f: 2200, q: 1.5 });
      }
    },
    windowsOn: (t, o) => {
      this.#click(o, t, { f: 1100, gain: 0.08 });
      [79, 84, 88].forEach((n, i) => this.#bell(o, t + 0.05 + i * 0.05, midi(n), { decay: 1, gain: 0.05, ratio: 3.01, index: 1 }));
    },
    flicker: (t, o) => {
      for (let i = 0; i < 5; i++) this.#tone(o, t + i * 0.09, { type: 'square', f: 120, dur: 0.05, gain: 0.06, filter: { f: 1800 } });
      this.#bell(o, t + 0.5, 1800, { decay: 0.6, gain: 0.08, ratio: 2, index: 1 });
    },
    gust: (t, o) => this.#noise(o, t, { dur: 1.3, gain: 0.25, type: 'lowpass', f: 300, f2: 1300, attack: 0.5 }),
    flare: (t, o) => this.#noise(o, t, { dur: 0.5, gain: 0.4, type: 'lowpass', f: 200, f2: 1300, attack: 0.05 }),
    dong: (t, o) => {
      this.#bell(o, t, midi(55), { decay: 4, gain: 0.16, ratio: 2.0, index: 3 });
      this.#bell(o, t, midi(67), { decay: 3, gain: 0.06, ratio: 2.76, index: 1.5 });
    },
    chiptune: (t, o) => {
      [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => this.#tone(o, t + i * 0.05, { type: 'square', f: midi(n), dur: 0.05, gain: 0.06 }));
      this.#tone(o, t + 0.42, { type: 'square', f: midi(83), dur: 0.07, gain: 0.075 });
      this.#tone(o, t + 0.5, { type: 'square', f: midi(88), dur: 0.35, gain: 0.075 });
    },
    waves: (t, o) => {
      this.#noise(o, t, { dur: 1.0, gain: 0.14, type: 'lowpass', f: 350, f2: 900, attack: 0.4 });
      this.#noise(o, t + 0.9, { dur: 1.0, gain: 0.1, type: 'lowpass', f: 300, f2: 800, attack: 0.4 });
      this.#bell(o, t + 0.3, 1400, { decay: 1.2, gain: 0.05, ratio: 2.4, index: 2 });
    },
    heartbeat: (t, o) => {
      for (const d of [0, 0.22, 0.75, 0.97]) this.#thud(o, t + d, { f: 60, gain: d % 0.75 ? 0.22 : 0.3 });
      [60, 64, 67].forEach((n) => this.#tone(o, t + 0.1, { type: 'triangle', f: midi(n), dur: 1.4, gain: 0.03, attack: 0.3 }));
    },
    foghorn: (t, o) => this.#tone(o, t, { type: 'sawtooth', f: 98, f2: 92, glide: 1.4, dur: 1.4, gain: 0.08, attack: 0.3, filter: { f: 450 } }),
    carnival: (t, o) => [72, 76, 79, 84, 79, 76, 72].forEach((n, i) => this.#tone(o, t + i * 0.13, { type: 'triangle', f: midi(n), dur: 0.18, gain: 0.085, vib: 6, vibRate: 7 })),
    angelic: (t, o) => {
      [72, 76, 79, 84].forEach((n) => this.#tone(o, t, { type: 'sine', f: midi(n), dur: 2.2, gain: 0.035, attack: 0.5, vib: 3, vibRate: 5 }));
      this.#sparkle(o, t + 0.4, { count: 5, gain: 0.035, from: 7 });
    },
    novena: (t, o) => {
      // el pesebre: el comienzo de "Noche de paz" en caja de música, con un coro muy suave detrás
      [[0, 67], [0.6, 69], [0.8, 67], [1.2, 64], [2.4, 67], [3.0, 69], [3.2, 67], [3.6, 64]].forEach(([d, n]) => this.#tine(o, t + 0.15 + d, midi(n + 12), { gain: 0.075, decay: 2 }));
      [48, 60, 64, 67].forEach((n) => this.#tone(o, t + 0.15, { type: 'sine', f: midi(n), dur: 4.6, gain: 0.026, attack: 0.7, vib: 3, vibRate: 5 }));
      this.#sparkle(o, t + 0.1, { count: 5, gain: 0.03, from: 7 });
    },
    crunch: (t, o) => {
      for (let i = 0; i < 6; i++) this.#noise(o, t + i * 0.04 + rand(0, 0.02), { dur: 0.025, gain: 0.14, type: 'bandpass', f: rand(2000, 4500), q: 2 });
      this.#sparkle(o, t + 0.25, { count: 4, gain: 0.03, from: 6 });
    },
    sparkleUp: (t, o) => this.#sparkle(o, t, { count: 8, gain: 0.045, from: 3 }),
    carousel: (t, o) => [67, 72, 76, 72, 79, 76, 72].forEach((n, i) => this.#tone(o, t + i * 0.16, { type: 'triangle', f: midi(n), dur: 0.22, gain: 0.085, vib: 5, vibRate: 6 })),
    chord: (t, o) => {
      [60, 64, 67, 72].forEach((n) => this.#tone(o, t, { type: 'triangle', f: midi(n), dur: 1.8, gain: 0.04, attack: 0.15 }));
      this.#tine(o, t + 0.1, midi(84), { gain: 0.06 });
    },
    // Piezas hechas con los modelos 3D
    bottle: (t, o) => {
      // la botella que llegó flotando: una ola, el vidrio que tintinea y el corcho
      this.#noise(o, t, { dur: 1.0, gain: 0.12, type: 'lowpass', f: 350, f2: 900, attack: 0.4 });
      this.#bell(o, t + 0.15, 2100, { decay: 0.7, gain: 0.07, ratio: 1.47, index: 1.2 });
      this.#pop(o, t + 0.55, { f: 520, gain: 0.2 });
    },
    bloom: (t, o) => {
      // la flor crece: notas que suben y un brillo
      [72, 76, 79, 84].forEach((n, i) => this.#pluck(o, t + i * 0.09, midi(n), { gain: 0.09, decay: 0.7 }));
      this.#sparkle(o, t + 0.3, { count: 4, gain: 0.035, from: 6 });
    },
    baubles: (t, o) => {
      // bolas de vidrio que se tocan entre sí
      [2640, 3140, 2350, 3520].forEach((f, i) => this.#bell(o, t + i * 0.11 + rand(0, 0.03), f, { decay: 0.9, gain: 0.06, ratio: 1.47, index: 1.1 }));
      this.#jingle(o, t + 0.1, { count: 5, gain: 0.03, dur: 0.5 });
    },
    charm: (t, o) => {
      // las manillas giran: un zumbido suave y dos campanitas
      this.#whoosh(o, t, { dur: 1.2, gain: 0.07, from: 500, to: 1900 });
      this.#bell(o, t + 0.2, midi(88), { decay: 1.2, gain: 0.06, ratio: 3.01, index: 0.9 });
      this.#bell(o, t + 1.0, midi(93), { decay: 1.4, gain: 0.06, ratio: 3.01, index: 0.9 });
    },
    giggle: (t, o) => {
      // la matera se ríe: "ji-ji-ji-ji" que sube y baja
      [[0, 880], [0.11, 990], [0.22, 940], [0.33, 1050], [0.47, 1180]].forEach(([d, f]) =>
        this.#tone(o, t + d, { type: 'triangle', f, f2: f * 1.25, glide: 0.05, dur: 0.08, gain: 0.07, vib: 30, vibRate: 22 })
      );
      this.#sparkle(o, t + 0.5, { count: 4, gain: 0.03, from: 7 });
    },
    blossom: (t, o) => {
      // late el corazón de la matera y se abre la flor
      for (const d of [0, 0.25]) this.#thud(o, t + d, { f: 64, gain: 0.2 });
      [72, 76, 79, 84, 88].forEach((n, i) => this.#pluck(o, t + 0.45 + i * 0.09, midi(n), { gain: 0.08, decay: 0.8 }));
      this.#sparkle(o, t + 0.8, { count: 5, gain: 0.035, from: 6 });
    },
    heartSend: (t, o) => {
      // un reloj manda un latido (aviso + dos golpes), vuela, y el otro lo recibe igual
      this.#bell(o, t, midi(91), { decay: 0.5, gain: 0.05, ratio: 2, index: 0.6 });
      for (const d of [0.1, 0.32, 0.85, 1.07]) this.#thud(o, t + d, { f: 62, gain: 0.22 });
      this.#tone(o, t + 0.42, { f: 900, f2: 1500, glide: 0.35, dur: 0.35, gain: 0.03 });
      this.#bell(o, t + 0.8, midi(96), { decay: 0.6, gain: 0.05, ratio: 2, index: 0.6 });
      [60, 64, 67].forEach((n) => this.#tone(o, t + 1.15, { type: 'triangle', f: midi(n), dur: 1.4, gain: 0.03, attack: 0.3 }));
    },
    inflate: (t, o) => {
      // toma aire, flota, lo suelta ("pfff") y cae rebotando
      this.#tone(o, t, { type: 'triangle', f: 220, f2: 520, glide: 0.45, dur: 0.5, gain: 0.08, attack: 0.05, vib: 8, vibRate: 9 });
      this.#noise(o, t, { dur: 0.45, gain: 0.07, type: 'bandpass', f: 600, f2: 1500, q: 1.2, attack: 0.2 });
      this.#sparkle(o, t + 0.6, { count: 4, gain: 0.025, from: 4, spread: 0.12 });
      this.#noise(o, t + 1.95, { dur: 0.35, gain: 0.15, type: 'bandpass', f: 1800, f2: 700, q: 0.9, attack: 0.02 });
      this.#tone(o, t + 1.95, { type: 'triangle', f: 600, f2: 260, glide: 0.3, dur: 0.3, gain: 0.06 });
      this.#tone(o, t + 2.22, { f: 300, f2: 520, glide: 0.06, dur: 0.12, gain: 0.08 });
      this.#tone(o, t + 2.44, { f: 260, f2: 420, glide: 0.05, dur: 0.1, gain: 0.05 });
    },
    levitate: (t, o) => {
      // un "uu" chiquito, zumbido mágico que sube y un aterrizaje suave
      this.#tone(o, t, { f: 520, f2: 760, glide: 0.12, dur: 0.18, gain: 0.07 });
      this.#whoosh(o, t + 0.1, { dur: 1.6, gain: 0.07, from: 300, to: 1500 });
      [67, 71, 74, 79].forEach((n) => this.#tone(o, t + 0.15, { type: 'sine', f: midi(n), dur: 2.2, gain: 0.025, attack: 0.6, vib: 4, vibRate: 5 }));
      this.#sparkle(o, t + 0.5, { count: 6, gain: 0.03, from: 5, spread: 0.15 });
      this.#thud(o, t + 2.95, { f: 90, gain: 0.1 });
    },

    console: (t, o) => {
      // la Switch: se prende, suena la partida (cada salto y su corazón, a tiempo con src/collection/consoleScreen.js) y el remate
      const sq = (at, n, dur, gain = 0.045) => this.#tone(o, t + at, { type: 'square', f: midi(n), dur, gain });
      this.#click(o, t, { f: 1800, gain: 0.12 });
      [76, 83].forEach((n, i) => sq(0.06 + i * 0.08, n, 0.07));
      [60, 67, 64, 67, 62, 69, 65, 69, 64, 71, 67, 71, 65, 72, 69, 72, 67, 74].forEach((n, i) => this.#tone(o, t + 0.35 + i * 0.2, { type: 'triangle', f: midi(n), dur: 0.15, gain: 0.07 }));
      [0.85, 1.95, 3.05].forEach((at, i) => {
        this.#tone(o, t + at, { type: 'square', f: 300, f2: 640, glide: 0.16, dur: 0.18, gain: 0.04 });
        sq(at + 0.36, 83 + i * 2, 0.06);
        sq(at + 0.43, 88 + i * 2, 0.22);
      });
      [72, 76, 79, 84, 88].forEach((n, i) => sq(4.05 + i * 0.08, n, 0.09));
      this.#sparkle(o, t + 4.4, { count: 5, gain: 0.03, from: 6 });
      this.#click(o, t + 5.6, { f: 1200, gain: 0.08 });
    },

    // Gran final
    // Los muñecos y el hilo rojo
    hello: (t, o) => {
      // "¡hola!": dos silabitas que suben
      this.#tone(o, t, { f: 640, f2: 980, glide: 0.08, dur: 0.11, gain: 0.11 });
      this.#tone(o, t + 0.14, { f: 820, f2: 1240, glide: 0.1, dur: 0.16, gain: 0.11 });
      this.#sparkle(o, t + 0.22, { count: 3, gain: 0.03, from: 8 });
    },
    tug: (t, o) => {
      // jalar el hilo: un tirón de lana y la cuerda que vibra
      this.#noise(o, t, { dur: 0.12, gain: 0.16, type: 'bandpass', f: 500, f2: 1800, q: 1.4, attack: 0.02 });
      this.#pluck(o, t + 0.03, midi(43), { gain: 0.14, decay: 0.5 });
    },
    hope: (t, o) => {
      // la cúpula vacía responde: alguien va a llegar
      this.#bell(o, t, midi(88), { decay: 1.8, gain: 0.05, ratio: 3.01, index: 0.8 });
      this.#bell(o, t + 0.18, midi(91), { decay: 1.6, gain: 0.04, ratio: 3.01, index: 0.8 });
      this.#sparkle(o, t + 0.3, { count: 5, gain: 0.03, from: 5 });
    },
    unspool: (t, o) => {
      // el hilo sale de su mano y se va desenrollando
      this.#whoosh(o, t, { dur: 1.6, gain: 0.06, from: 1600, to: 500 });
      [84, 81, 79, 76, 74, 72].forEach((n, i) => this.#pluck(o, t + i * 0.24, midi(n), { gain: 0.06, decay: 0.9 }));
    },
    find: (t, o) => {
      // el hilo busca al otro muñeco
      [72, 74, 76, 79, 81, 84].forEach((n, i) => this.#pluck(o, t + i * 0.22, midi(n), { gain: 0.06, decay: 0.8 }));
      this.#whoosh(o, t + 0.2, { dur: 1.2, gain: 0.05, from: 500, to: 1800 });
    },
    tie: (t, o) => {
      // se amarra: un nudito y un acorde
      this.#click(o, t, { f: 900, gain: 0.08 });
      this.#pluck(o, t + 0.02, midi(55), { gain: 0.12, decay: 0.6 });
      [72, 76, 79, 84].forEach((n, i) => this.#tine(o, t + 0.12 + i * 0.07, midi(n), { gain: 0.06, decay: 2.2 }));
    },
    rise: (t, o) => {
      // el hilo sube y se vuelve un corazón
      this.#whoosh(o, t, { dur: 2.3, gain: 0.07, from: 300, to: 2600 });
      for (let i = 0; i < 12; i++) this.#tine(o, t + i * 0.19, midi(PENTA[i]), { gain: 0.045, decay: 1.4 });
    },
    bow: (t, o) => {
      // el moñito queda amarrado entre los dos
      this.#noise(o, t, { dur: 0.14, gain: 0.12, type: 'bandpass', f: 1300, f2: 3000, q: 1.2, attack: 0.02 });
      this.#pluck(o, t + 0.05, midi(48), { gain: 0.12, decay: 0.8 });
      [60, 64, 67, 72].forEach((n) => this.#tone(o, t + 0.1, { type: 'triangle', f: midi(n), dur: 2.2, gain: 0.035, attack: 0.2 }));
      this.#sparkle(o, t + 0.2, { count: 7, gain: 0.04, from: 5 });
    },
    // Juntan las cabecitas (un besito)
    kiss: (t, o) => {
      this.#tone(o, t, { f: 700, f2: 1400, glide: 0.07, dur: 0.1, gain: 0.11 });
      this.#noise(o, t + 0.06, { dur: 0.03, gain: 0.12, type: 'bandpass', f: 2200, q: 2 });
    },
    rocket: (t, o) => {
      this.#tone(o, t, { f: 700, f2: 2400, glide: 0.8, dur: 0.85, gain: 0.03, attack: 0.05 });
      this.#noise(o, t, { dur: 0.8, gain: 0.05, type: 'highpass', f: 3000, attack: 0.1 });
    },
    boom: (t, o) => {
      this.#noise(o, t, { dur: 0.9, gain: 0.32, type: 'lowpass', f: 900, f2: 150 });
      this.#tone(o, t, { f: 70, f2: 40, glide: 0.4, dur: 0.6, gain: 0.25 });
      for (let i = 0; i < 18; i++) this.#noise(o, t + 0.3 + rand(0, 1.2), { dur: 0.012, gain: rand(0.03, 0.08), type: 'highpass', f: 5000 });
    },
    heart: (t, o) => {
      [60, 64, 67, 72, 76].forEach((n) => this.#tone(o, t, { type: 'triangle', f: midi(n), dur: 3, gain: 0.035, attack: 0.4, vib: 3, vibRate: 5 }));
      [84, 88, 91, 96].forEach((n, i) => this.#tine(o, t + 0.2 + i * 0.15, midi(n), { gain: 0.07, decay: 2.8 }));
    },
  };

  // Secuencias sincronizadas con las animaciones (los tiempos salen de GiftBox).
  boxOpen() {
    if (!this.ctx || this.muted) return;
    const o = this.#route(this.sfx, { wet: 0.3 });
    const t = this.ctx.currentTime + 0.02;
    this.#noise(o, t, { dur: 0.22, gain: 0.14, type: 'bandpass', f: 1200, f2: 2600, q: 1.2, attack: 0.08 }); // el moño se tensa
    this.#noise(o, t + 0.25, { dur: 0.55, gain: 0.16, type: 'bandpass', f: 2600, f2: 700, q: 0.9, attack: 0.05 }); // se desata
    this.#whoosh(o, t + 0.7, { dur: 0.5, gain: 0.08, from: 900, to: 2200 }); // las cintas se deslizan
    this.#pop(o, t + 1.25, { f: 300, gain: 0.3 }); // la tapa salta
    this.#whoosh(o, t + 1.28, { dur: 1.1, gain: 0.12, from: 250, to: 1400 }); // vuela
    this.#thud(o, t + 2.55, { f: 120, gain: 0.18 }); // se recuesta atrás
    for (let i = 0; i < 4; i++) {
      // cada pared cae y rebota
      const w = t + 1.6 + i * 0.1 + 0.36;
      this.#thud(o, w, { f: 80 + i * 6, gain: 0.32 });
      this.#thud(o, w + 0.37, { f: 95 + i * 6, gain: 0.12 });
      this.#thud(o, w + 0.55, { f: 110 + i * 6, gain: 0.05 });
    }
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => this.#tine(o, t + 2.32 + k * 0.1, midi(PENTA[k] + 12), { gain: 0.06, decay: 1.6 })); // suben los cajoncitos
    this.#sounds.confetti(t + 2.42, o);
    [72, 76, 79].forEach((n) => this.#bell(o, t + 2.5, midi(n + 12), { decay: 2, gain: 0.05, ratio: 3.01, index: 1.2 }));
  }

  boxClose() {
    if (!this.ctx || this.muted) return;
    const o = this.#route(this.sfx, { wet: 0.3 });
    const t = this.ctx.currentTime + 0.02;
    [7, 6, 5, 4, 3, 2].forEach((k, i) => this.#tine(o, t + i * 0.06, midi(PENTA[k] + 12), { gain: 0.045, decay: 1 }));
    this.#whoosh(o, t + 0.35, { dur: 0.7, gain: 0.08, from: 1400, to: 400 });
    this.#whoosh(o, t + 1.0, { dur: 0.7, gain: 0.1, from: 1600, to: 300 });
    this.#thud(o, t + 1.75, { f: 100, gain: 0.2 });
    this.#noise(o, t + 1.85, { dur: 0.25, gain: 0.1, type: 'bandpass', f: 900, f2: 2400, q: 1.2, attack: 0.08 });
  }

  // Pasitos de los muñecos al caminar
  steps({ count = 4, interval = 0.35, pan = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const o = this.#route(this.sfx, { pan, wet: 0.25 });
    const t0 = this.ctx.currentTime + 0.05;
    for (let i = 0; i < count; i++) {
      const t = t0 + interval * (i + 0.5);
      this.#pop(o, t, { f: 240 + (i % 2) * 40, gain: 0.1 });
      this.#tine(o, t, midi(PENTA[i + 2]), { gain: 0.03, decay: 0.7 });
    }
  }

  // Algo que viaja por el hilo de un muñeco al otro: notas que pasan de un lado al otro de los audífonos.
  // glow = el pulso de luz del final (más brillante, con un tono que sube).
  travel({ from = 0, to = 0, duration = 1, glow = false } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + 0.02;
    const notes = glow ? 10 : 8;
    for (let i = 0; i < notes; i++) {
      const f = i / (notes - 1);
      const o = this.#route(this.sfx, { pan: from + (to - from) * f, wet: 0.35 });
      const n = PENTA[Math.min(PENTA.length - 1, i + (glow ? 2 : 0))];
      if (glow) this.#tine(o, t0 + f * duration, midi(n), { gain: 0.07, decay: 1.8 });
      else this.#pluck(o, t0 + f * duration, midi(n - 12), { gain: 0.09, decay: 0.7 });
    }
    if (glow) {
      const o = this.#route(this.sfx, { pan: (from + to) / 2, wet: 0.5 });
      this.#tone(o, t0, { f: midi(60), f2: midi(72), glide: duration, dur: duration + 0.6, gain: 0.05, attack: duration * 0.5, vib: 4, vibRate: 5 });
      this.#sparkle(o, t0 + duration * 0.9, { count: 6, gain: 0.04, from: 6 });
    }
  }

  // Ola del final: cada pieza que salta toca una nota; la escala sube y vuelve a bajar.
  waveNote(i, { pan = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const k = i % 24;
    const n = PENTA[k <= 12 ? k : 24 - k];
    this.#tine(this.#route(this.sfx, { pan, wet: 0.4 }), this.ctx.currentTime + 0.01, midi(n), { gain: 0.11, decay: 2.2 });
  }

  // Mientras hay un regalo abierto se calla la música del cuarto y el ambiente queda muy bajito
  // (cada regalo trae sus propios sonidos y algunos su propia música).
  giftMode(on, seconds = 0.8) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [g, level] of [
      [this.music.gain, on ? 0 : MUSIC_LEVEL],
      [this.amb.gain, on ? 0.12 : 0.55],
    ]) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(level, now + seconds);
    }
  }

  // Bajar la música un rato (para que se luzca el final)
  duckMusic(level = 0.25, seconds = 1.5) {
    if (!this.ctx) return;
    const g = this.music.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(MUSIC_LEVEL * level, now + seconds);
  }

  // ---------- Música: las canciones de songs.js ----------
  #startMusic() {
    // Compuerta propia: baja a cero al cambiar de canción (así también se apaga su eco).
    this.gate = this.ctx.createGain();
    this.gate.gain.value = 1;
    this.gate.connect(this.#route(this.music, { wet: 0.45 }));
    this.#cue(2.5);
    setInterval(() => this.#schedule(), 60);
  }

  // Deja lista la canción actual para que empiece dentro de `delay` segundos.
  #cue(delay) {
    const song = SONGS[this.song];
    this.track = song ? { song, ...eventsOf(song), beat: 60 / song.bpm, index: 0, start: this.ctx.currentTime + delay } : null;
  }

  #schedule() {
    const tr = this.track;
    if (!tr || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    for (;;) {
      const ev = tr.events[tr.index];
      const time = tr.start + ev.beat * tr.beat;
      if (time > now + 0.35) break;
      if (time > now - 0.05) this.#playEvent(tr, ev, time);
      if (++tr.index >= tr.events.length) {
        tr.index = 0;
        tr.start += tr.beats * tr.beat;
      }
    }
  }

  #playEvent({ song, beat }, ev, time) {
    const out = this.gate;
    if (ev.kind === 'melody') {
      const f = midi(ev.n);
      const sec = ev.d * beat;
      if (song.voice === 'campanas') {
        this.#bell(out, time, f, { decay: Math.min(3, 1 + sec), gain: 0.075, ratio: 3.01, index: 1.1 });
        this.#tone(out, time, { f, dur: Math.min(2.2, 0.6 + sec), gain: 0.045 });
      } else if (song.voice === 'acordeon') this.#reed(out, time, f, { dur: sec * 0.94, gain: 0.07 });
      else this.#tine(out, time, f, { gain: 0.11, decay: Math.min(3.2, 1.2 + ev.d * 0.6) });
    } else if (ev.kind === 'acc') this.#pluck(out, time, midi(ev.n), { gain: ev.gain * (song.voice === 'acordeon' ? 1.5 : 1), decay: 1.2 });
    else if (ev.kind === 'pad') {
      if (song.voice === 'acordeon') return;
      ev.ch.forEach((n) => this.#tone(out, time, { type: 'triangle', f: midi(n), dur: beat * song.beats * 1.07, gain: 0.012, attack: Math.min(0.9, beat), filter: { f: 1200 } }));
    } else if (song.perc === 'guacharaca') {
      // raspado largo en el tiempo y dos cortos en el contratiempo
      const s = (d, dur, gain, f) => this.#noise(out, time + d * beat, { dur, gain, type: 'bandpass', f, f2: f * 1.5, q: 1.4, attack: dur * 0.5 });
      s(0, 0.09, ev.k % 2 ? 0.03 : 0.045, 3800);
      s(0.5, 0.035, 0.028, 5200);
      s(0.75, 0.03, 0.02, 5600);
    } else if (song.perc === 'cascabel') {
      for (let i = 0; i < 3; i++) this.#bell(out, time + rand(0, 0.015), rand(4200, 6800), { decay: 0.12, gain: ev.k ? 0.008 : 0.014, ratio: 1.41, index: 3 });
    }
  }

  // Cambia la canción de la radio (-1 = apagada).
  setSong(n) {
    this.song = n;
    try {
      localStorage.setItem(RADIO_KEY, String(n));
    } catch {
      // sin almacenamiento
    }
    if (!this.gate) return;
    const now = this.ctx.currentTime;
    const g = this.gate.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 0.18);
    this.track = null;
    clearTimeout(this.songTimer);
    if (n < 0) return;
    this.songTimer = setTimeout(() => {
      this.#cue(0.15);
      const t = this.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(1, t + 0.1);
    }, 750);
  }

  // Por dónde va la canción, en tiempos (null si no está sonando): para moverse al ritmo.
  get musicBeat() {
    if (!this.track || this.muted || this.ctx.state !== 'running') return null;
    const b = (this.ctx.currentTime - this.track.start) / this.track.beat;
    return b >= 0 ? b : null;
  }

  // ---------- Ambiente: cuarto, viento y velas ----------
  #startAmbience() {
    const ctx = this.ctx;
    const room = ctx.createBufferSource();
    room.buffer = this.brownBuf;
    room.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.05;
    room.connect(lp).connect(roomGain).connect(this.amb);
    room.start();

    // Viento suave afuera (sube y baja muy despacio)
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuf;
    wind.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 520;
    bp.Q.value = 0.7;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.012;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.01;
    lfo.connect(lfoDepth).connect(windGain.gain);
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.045;
    const lfo2Depth = ctx.createGain();
    lfo2Depth.gain.value = 220;
    lfo2.connect(lfo2Depth).connect(bp.frequency);
    wind.connect(bp).connect(windGain).connect(this.amb);
    wind.start();
    lfo.start();
    lfo2.start();

    // Chasquidos de vela, de vez en cuando
    const crackle = () => {
      if (this.ctx.state === 'running' && !this.muted) {
        const o = this.#route(this.amb, { pan: rand(-0.6, 0.6), wet: 0.2 });
        const t = this.ctx.currentTime + 0.01;
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) this.#noise(o, t + i * rand(0.02, 0.06), { dur: 0.01, gain: rand(0.02, 0.05), type: 'highpass', f: rand(2500, 5000) });
      }
      setTimeout(crackle, rand(1800, 5200));
    };
    setTimeout(crackle, 3000);
  }
}
