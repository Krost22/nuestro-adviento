// Día 10 · Al ritmo de nuestra canción — tocar con dos pulgares
// Estar en sintonía. Un tocadiscos con el vinilo yin-yang. Cuatro actos (PLAN-AAA.md, día 10):
//   1) La aguja: ella pone la aguja y le da 4 toquecitos al ritmo para que arranque (es la calibración escondida
//      de la latencia: los audífonos Bluetooth atrasan el sonido).
//   2) La canción: los primeros compases van en un solo carril y después en los dos. Las rachas suman
//      instrumentos.
//   3) El abrazo: el puente trae notas largas en los dos carriles a la vez: mantener los dos pulgares es un abrazo.
//   4) El coro: todo suena; al final el disco se parte en las dos manillas 3D, que giran y se juntan con un clic.
// Sin frustración: la ventana es generosa (±120 ms); una nota fallada la toca suavecito "el otro lado", así la
// canción nunca se calla; la velocidad no sube; tras varios fallos seguidos entra la ayuda automática.
// Secreto: girar el disco al revés lo rebobina, con sonido de DJ.

// La canción es ORIGINAL (compuesta para este regalo, no es la grabación ni la melodía de otra canción), con la onda
// de rock and roll de «You're the One That I Want»: La menor, 108 bpm, batería, palmas, bajo caminante y guitarra.
// PENDIENTE: los letreros que salen durante la canción y el mensaje final (TEXTOS-PENDIENTES.md, día 10).
const TEXTO_CANCION = 'Nuestra canción · inspirada en «You’re the One That I Want»';
const LETREROS = [
  { compas: 1, texto: '(aquí va un pedazo de nuestra canción)' },
  { compas: 5, texto: 'Frase 1 de la canción' },
  { compas: 9, texto: 'Frase 2 de la canción' },
  { compas: 17, texto: 'Ahora los dos pulgares: un abrazo 🤍🖤' },
  { compas: 21, texto: 'Frase 3 de la canción' },
];
const TITULO_FINAL = 'Me encanta esa canción porque me recuerda a nosotros';
const FRASE_FINAL = 'Cada nota que acertaste es un pedacito de nosotros 💖';
// El botón de la tarjeta final abre la canción de verdad en Apple Music
const APPLE_MUSIC = 'https://music.apple.com/co/album/youre-the-one-that-i-want/1440844625?i=1440844700';

// ---------- La canción ----------
// Para cambiar la melodía, cambia solo este bloque: el instrumental, los carriles y el puente se acomodan solos.
//   Cada compás es una lista de notas [nota MIDI, pulsos]; los pulsos de un compás suman 4.
//   Nota MIDI: 60 = Do, 62 = Re, 64 = Mi, 65 = Fa, 67 = Sol, 69 = La, 71 = Si, 72 = Do de arriba (+12 = una octava).
//   null en vez de nota = silencio.
//   ESTROFA: los primeros compases (los 4 primeros van en un solo carril) · PUENTE: notas largas a dos pulgares
//   ([grave, aguda], una por compás) · CORO: el final, con todo sonando.
//   PROGRESION: un acorde por compás, de la lista ACORDES (tantos como compases tengan ESTROFA + PUENTE + CORO).
const BPM = 108;
const ESTROFA = [
  // La pregunta (un solo carril)
  [[69, 1], [72, 1], [76, 1.5], [74, 0.5]],
  [[72, 1], [69, 0.5], [67, 0.5], [69, 2]],
  [[65, 1], [69, 1], [72, 1], [74, 1]],
  [[71, 1.5], [68, 0.5], [64, 2]],
  // La respuesta (ya en los dos carriles)
  [[76, 1], [76, 0.5], [74, 0.5], [72, 1], [69, 1]],
  [[72, 0.5], [74, 0.5], [76, 1], [null, 1], [81, 1]],
  [[79, 1], [77, 1], [76, 1], [72, 1]],
  [[74, 1], [71, 1], [68, 1], [71, 1]],
  // Subiendo
  [[69, 1], [72, 1], [77, 2]],
  [[76, 0.5], [77, 0.5], [76, 1], [72, 2]],
  [[67, 1], [72, 1], [76, 2]],
  [[74, 0.5], [76, 0.5], [74, 1], [72, 1], [67, 1]],
  [[69, 1], [74, 1], [77, 1], [74, 1]],
  [[72, 1], [74, 1], [77, 1.5], [76, 0.5]],
  [[76, 1], [71, 1], [68, 1], [71, 1]],
  [[76, 2], [71, 1], [68, 1]],
];
const PUENTE = [
  [53, 69],
  [55, 71],
  [57, 72],
  [52, 68],
];
const CORO = [
  [[72, 1], [72, 0.5], [74, 0.5], [76, 1], [79, 1]],
  [[79, 1.5], [76, 0.5], [74, 2]],
  [[72, 1], [76, 1], [81, 1], [79, 0.5], [76, 0.5]],
  [[77, 1.5], [76, 0.5], [72, 2]],
  [[72, 0.5], [74, 0.5], [76, 1], [79, 1], [81, 1]],
  [[79, 1], [77, 0.5], [76, 0.5], [74, 2]],
  [[71, 1], [74, 1], [76, 1], [80, 1]],
  [[81, 4]],
];
const PROGRESION = 'Am Am F E Am Am F E F F C C Dm Dm E E F G Am E C G Am F C G E Am'.split(' ');
// bajo: raíz grave · paso: los cuatro pasos del bajo caminante (semitonos sobre la raíz) · guitarra: el acorde
const ACORDES = {
  Am: { bajo: 45, paso: [0, 3, 7, 9], guitarra: [57, 64, 69, 72] },
  C: { bajo: 48, paso: [0, 4, 7, 9], guitarra: [55, 60, 64, 67] },
  Dm: { bajo: 50, paso: [0, 3, 7, 9], guitarra: [57, 62, 65, 69] },
  E: { bajo: 40, paso: [0, 4, 7, 10], guitarra: [56, 59, 64, 68] },
  F: { bajo: 41, paso: [0, 4, 7, 9], guitarra: [57, 60, 65, 69] },
  G: { bajo: 43, paso: [0, 4, 7, 9], guitarra: [55, 59, 62, 67] },
};
const PUENTE_DESDE = ESTROFA.length; // compás donde empieza el puente
const CORO_DESDE = PUENTE_DESDE + PUENTE.length;
if (import.meta.env?.DEV) {
  [...ESTROFA, ...CORO].forEach((compas, i) => {
    const suma = compas.reduce((s, [, p]) => s + p, 0);
    if (suma !== 4) console.warn(`Día 10: el compás ${i + 1} de la melodía suma ${suma} pulsos (deberían ser 4)`);
  });
  if (PROGRESION.length !== CORO_DESDE + CORO.length) console.warn('Día 10: PROGRESION no tiene un acorde por compás');
  for (const a of PROGRESION) if (!ACORDES[a]) console.warn(`Día 10: falta el acorde ${a} en ACORDES`);
}

const PULSO = 60 / BPM;
const OCTAVA = 12;
const VIAJE = 1.7; // segundos que tarda una nota en llegar a la línea
const VENTANA = 0.12;
const PERFECTO = 0.05;

const YY = `<g transform="scale(.6)"><circle r="50" fill="#fffaf5"/><path d="M0 -50 A50 50 0 0 0 0 50 Z" fill="#151515"/><circle cy="-25" r="25" fill="#fffaf5"/><circle cy="25" r="25" fill="#151515"/><circle cy="-25" r="8" fill="#151515"/><circle cy="25" r="8" fill="#fffaf5"/></g>`;

// Arma las notas: más aguda → derecha (1, yang), más grave → izquierda (0, yin), igual → alterna.
function armarNotas() {
  const notas = [];
  let pulso = 0;
  let previa = null;
  let carril = 1;
  const melodia = (mel, compas0, unCarril = false) =>
    mel.forEach((compas, i) =>
      compas.forEach(([m, p]) => {
        if (m === null) {
          pulso += p;
          return;
        }
        if (unCarril) carril = 1;
        else if (previa === null || m > previa) carril = 1;
        else if (m < previa) carril = 0;
        else carril = 1 - carril;
        notas.push({ m, pulso, carril, compas: compas0 + i, largo: 0 });
        pulso += p;
        previa = m;
      })
    );
  melodia(ESTROFA.slice(0, 4), 0, true);
  melodia(ESTROFA.slice(4), 4);
  PUENTE.forEach(([lo, hi], i) => {
    notas.push({ m: lo, pulso, carril: 0, compas: PUENTE_DESDE + i, largo: 3.5 });
    notas.push({ m: hi, pulso, carril: 1, compas: PUENTE_DESDE + i, largo: 3.5 });
    pulso += 4;
  });
  previa = null;
  melodia(CORO, CORO_DESDE);
  return notas.map((n) => ({ ...n, estado: 'espera', t: 0, fin: 0, caida: 0 }));
}

export default async function (k) {
  const { clamp, rand } = k;
  const NOTAS = armarNotas();
  const TOTAL = NOTAS.length;
  const BARS = PROGRESION.length;

  const { w: W, h: H } = k.size();
  const TT = Math.round(H * 0.3);
  const DD = Math.min(TT - 50, 190);
  const DCX = W * 0.4;
  const DY = 8;
  const CY = DY + DD / 2;
  const PX = W - 40;
  const PY = 58;
  const AL = Math.hypot(DCX - PX, CY - PY) - 70;
  const PLAY = (Math.atan2(-(CY - PY), -(DCX - PX)) * 180) / Math.PI;
  const REST = PLAY + 25;
  const HIT_Y = H - 140;
  const SPEED = (HIT_Y - TT) / VIAJE;
  const LANE_X = [W * 0.27, W * 0.73];
  const PADS = 120;

  const cv = k.canvas();
  const c = cv.ctx;

  k.css(`
    .d10 { background: linear-gradient(180deg, #fbeef5 0%, #efd7ea 60%, #e2c4e6 100%); color:#3b2230; }
    .d10 .g-say { top:${TT + 10}px; }
    .d10-deck { position:absolute; left:0; right:0; top:0; height:${TT}px; z-index:4; overflow:hidden;
      background:${k.craft.css('madera', '#5a3d2e', 60)}; border-radius:0 0 26px 26px; box-shadow:0 8px 24px rgba(40,20,40,.35), inset 0 -6px 0 rgba(0,0,0,.25); }
    .d10-disc { position:absolute; left:${DCX - DD / 2}px; top:${DY}px; width:${DD}px; height:${DD}px; border-radius:50%; touch-action:none;
      background: conic-gradient(from 20deg, rgba(255,255,255,.08), transparent 15%, rgba(255,255,255,.06) 30%, transparent 45%, rgba(255,255,255,.08) 62%, transparent 80%),
        repeating-radial-gradient(circle at 50% 50%, #121212 0 2px, #262626 3px 4px);
      box-shadow:0 0 0 5px #17111a, 0 10px 22px rgba(0,0,0,.5); }
    .d10-lbl { position:absolute; left:${DD / 2 - 80}px; top:${DD / 2 - 80}px; width:160px; height:160px; pointer-events:none; }
    .d10-pivot { position:absolute; left:${PX - 14}px; top:${PY - 14}px; width:28px; height:28px; border-radius:50%;
      background:#8d8498; box-shadow:inset 0 0 0 5px #5c5366; }
    .d10-arm { position:absolute; left:${PX - AL}px; top:${PY - 5}px; width:${AL}px; height:10px; border-radius:6px;
      background:linear-gradient(90deg, #e6e6f0, #9a98ab); transform-origin:100% 50%; pointer-events:none; }
    .d10-arm::after { content:''; position:absolute; left:-9px; top:-5px; width:18px; height:20px; border-radius:4px; background:#c9c6d6; }
    .d10-cap { position:absolute; left:0; right:0; bottom:8px; text-align:center; font:600 12px var(--sans); color:rgba(255,246,241,.72); pointer-events:none; }
    .d10-rings { position:absolute; left:${DCX - 80}px; top:${CY - 80}px; width:160px; height:160px; z-index:6; opacity:0; pointer-events:none; }
    .d10-rings svg { width:100%; height:100%; overflow:visible; }
    .d10-hud { position:absolute; right:14px; top:${TT + 50}px; z-index:5; font:700 15px var(--sans); color:#7a2a55; text-align:right; pointer-events:none; }
    .d10-hud b { font-size:20px; color:#c2185b; }
    .d10-pad { position:absolute; bottom:0; width:50%; height:${PADS}px; z-index:2; display:grid; place-items:center;
      font-size:58px; line-height:1; pointer-events:none; }
    .d10-pad.l { left:0; background:#2a1520; color:#fff6f1; border-top-right-radius:22px; }
    .d10-pad.r { right:0; background:#fff6f1; color:#2a1520; border-top-left-radius:22px; }
    .d10-sign { position:absolute; left:16px; right:16px; top:52%; margin-top:-26px; z-index:9; padding:12px 16px; border-radius:18px;
      background:rgba(42,21,32,.8); color:#fff; font:700 17px/1.35 var(--sans); text-align:center; opacity:0; pointer-events:none; }
    .d10-count { position:absolute; left:0; right:0; top:${TT}px; bottom:${PADS}px; z-index:8; display:grid; place-items:center; font:800 96px var(--sans); color:#c2185b; pointer-events:none; }
    .d10-medal { position:absolute; z-index:7; border-radius:50%; overflow:hidden; touch-action:none;
      background: radial-gradient(circle at 50% 40%, #fff6fa, #e9c7d9 75%); box-shadow:0 0 0 5px #17111a, 0 12px 28px rgba(0,0,0,.45); }
  `);

  // ---------- Actos y mensajes ----------
  const acts = k.acts(['La aguja', 'La canción', 'El abrazo', 'El coro'], { arriba: false });
  acts.go(0, { barrido: false });
  let standing = '';
  let sayTok = 0;
  const tell = (text) => {
    standing = text;
    sayTok++;
    k.say(text);
  };
  const blurt = (text) => {
    const tok = ++sayTok;
    k.say(text, { keep: false });
    k.wait(2900).then(() => k.alive && tok === sayTok && standing && k.say(standing));
  };

  // ---------- Tocadiscos ----------
  const deck = k.el('div', 'd10-deck', k.root);
  const disc = k.el('div', 'd10-disc', deck, `<svg class="d10-lbl" viewBox="-80 -80 160 160">${YY}</svg>`);
  k.el('div', 'd10-pivot', deck);
  const brazo = k.el('div', 'd10-arm', deck);
  k.el('div', 'd10-cap', deck, TEXTO_CANCION);
  k.set(brazo, { rotation: REST });
  const anillos = k.el(
    'div',
    'd10-rings',
    k.root,
    `<svg viewBox="-80 -80 160 160"><defs><clipPath id="d10-cl"><rect x="-80" y="-80" width="80" height="160"/></clipPath><clipPath id="d10-cr"><rect x="0" y="-80" width="80" height="160"/></clipPath></defs>
      <g class="hl" clip-path="url(#d10-cl)">${YY}</g><g class="hr" clip-path="url(#d10-cr)">${YY}</g></svg>`
  );
  const hl = anillos.querySelector('.hl');
  const hr = anillos.querySelector('.hr');

  // el crepitar del vinilo
  const crackle = k.noiseLoop({ type: 'highpass', f: 5200, q: 0.6 });
  let crackT = 0;

  const padL = k.el('div', 'd10-pad l', k.root, '☯');
  const padR = k.el('div', 'd10-pad r', k.root, '☯');
  const signs = LETREROS.map((s) => ({ ...s, shown: false, el: k.el('div', 'd10-sign', k.root, s.texto) }));
  const hud = k.el('div', 'd10-hud', k.root);
  let aciertos = 0;
  let racha = 0;
  let fallosSeguidos = 0;
  let auto = 0; // notas que toca la ayuda automática
  const pintaHud = () => (hud.innerHTML = `<b>${aciertos}</b> / ${TOTAL} notas${racha >= 4 ? `<br>racha <b>${racha}</b>` : ''}`);
  pintaHud();

  // ---------- Reloj ----------
  const beat = k.beat({ bpm: BPM });
  let T0 = Infinity; // primer pulso de la canción (en el reloj del beat)
  let tEnd = Infinity;
  let phase = 'aguja'; // aguja → calibra → cancion → fin
  const pops = [];
  const flash = [0, 0];
  const held = [null, null]; // qué dedo tiene cada carril
  const spin = { v: 0, ang: 0 };
  let hug = 0;
  let onEnd;
  const ended = new Promise((r) => (onEnd = r));

  // ---------- Calibración escondida: 4 toquecitos al ritmo ----------
  let ticks = [];
  const tapsCal = [];
  const beatsCal = [];

  // ---------- Tocar ----------
  const flashPad = (carril) => k.fromTo(carril ? padR : padL, { scale: 0.94 }, { scale: 1, duration: 0.18, ease: 'power2.out' });
  const acierta = (n, d, auto2 = false) => {
    n.estado = n.largo ? 'sostiene' : 'acierto';
    aciertos++;
    racha++;
    fallosSeguidos = 0;
    k.combo.hit({ gain: 0 });
    const perfecto = d < PERFECTO;
    k.tine(n.m + OCTAVA, { gain: auto2 ? 0.06 : 0.13 });
    k.haptic(n.largo ? 'clic' : 'toque');
    flash[n.carril] = 1;
    k.fx.emit('brillo', LANE_X[n.carril], HIT_Y, { n: perfecto ? 9 : 5, size: 18, spread: 50, up: 50 });
    pops.push({ x: LANE_X[n.carril], y: HIT_Y - 34, texto: auto2 ? '♪' : perfecto ? '¡Perfecto!' : '¡Bien!', t: 0, color: perfecto ? '#c2185b' : '#7a2a55' });
    pintaHud();
  };
  const golpe = (carril, tTap) => {
    flashPad(carril);
    if (phase === 'calibra') {
      // toques al ritmo de la aguja: se emparejan con el tic más cercano
      let best = null;
      for (const t of ticks) if (!best || Math.abs(tTap - t) < Math.abs(tTap - best)) best = t;
      if (best != null && Math.abs(tTap - best) < 0.3 && !beatsCal.includes(best)) {
        tapsCal.push(tTap);
        beatsCal.push(best);
        flash[carril] = 1;
        k.material('madera').play(0.5);
        k.haptic('toque');
        calLesson?.progress();
      }
      return;
    }
    if (phase !== 'cancion') return;
    let mejor = null;
    let mejorD = Infinity;
    for (const n of NOTAS) {
      if (n.carril !== carril || n.estado !== 'espera') continue;
      const d = Math.abs(tTap - n.t);
      if (d < mejorD) {
        mejorD = d;
        mejor = n;
      }
    }
    if (mejor && mejorD < VENTANA * (1 + k.assist.level * 0.2)) acierta(mejor, mejorD);
    else flash[carril] = Math.max(flash[carril], 0.3); // toque sin nota: sin castigo
  };
  const suelta = (carril) => {
    held[carril] = null;
    for (const n of NOTAS) if (n.carril === carril && n.estado === 'sostiene') n.estado = 'acierto';
  };

  k.on(k.root, 'pointerdown', (e) => {
    const p = k.pt(e);
    if (p.y < TT) return;
    const carril = p.x < W / 2 ? 0 : 1;
    held[carril] = e.pointerId;
    golpe(carril, beat.tap(e));
  });
  const up = (e) => {
    for (const l of [0, 1]) if (held[l] === e.pointerId) suelta(l);
  };
  k.on(k.root, 'pointerup', up);
  k.on(k.root, 'pointercancel', up);
  k.on(window, 'keydown', (e) => {
    if (e.repeat) return;
    const tecla = String(e.key).toLowerCase();
    const l = tecla === 'f' ? 0 : tecla === 'j' ? 1 : -1;
    if (l < 0) return;
    held[l] = 'tecla';
    golpe(l, beat.tap(e));
  });
  k.on(window, 'keyup', (e) => {
    const tecla = String(e.key).toLowerCase();
    if (tecla === 'f') suelta(0);
    if (tecla === 'j') suelta(1);
  });

  // ---------- Secreto: girar el disco al revés lo rebobina ----------
  let lastAng = null;
  let back = 0;
  const angOf = (p) => (Math.atan2(p.y - CY, p.x - DCX) * 180) / Math.PI;
  k.drag(disc, {
    start: (p) => {
      lastAng = angOf(p);
      back = 0;
    },
    move: (p) => {
      const a = angOf(p);
      let d = a - lastAng;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      lastAng = a;
      spin.ang += d;
      if (d < 0) back -= d;
      if (Math.abs(d) > 2) k.material('goma').play(clamp(Math.abs(d) / 30, 0.1, 0.5));
      if (back > 300) {
        back = -1e9;
        // sonido de DJ: la música baja en picada y vuelve
        k.note(76, { type: 'sawtooth', dur: 0.6, gain: 0.04, glide: -24 });
        k.note(64, { type: 'triangle', dur: 0.6, gain: 0.05, glide: -24, when: (k.audioTime() ?? 0) + 0.05 });
        k.to(spin, { ang: spin.ang - 720, duration: 0.8, ease: 'power2.out' });
        blurt('¡Rebobinando! 🎧 Wiki-wiki');
      }
    },
  });

  // ---------- Acompañamiento: se programa compás a compás según la racha ----------
  // Rock and roll: bajo caminante, bombo y caja, guitarra en el 2 y el 4. Con racha de 6 entran las palmas y el
  // platillo en corcheas; con racha de 12, los adornos de guitarra. En el coro suena todo.
  let nextBar = 0;
  // (los acordes largos van al centro: el paneo se suelta a los 2,5 s y los cortaría)
  const rasgueo = (notas, t, gain, decay = 0.35) => notas.forEach((m, j) => k.cuerda(m, { when: t + j * 0.012, gain, decay, brillo: 0.55, pan: decay < 1 ? 0.25 : 0 }));
  const programaCompas = (i, b0) => {
    const ac = ACORDES[PROGRESION[i]];
    const lleno = i >= CORO_DESDE;
    const puente = i >= PUENTE_DESDE && i < CORO_DESDE;
    const ultimo = i === BARS - 1;
    const en = (pulso) => b0 + pulso * PULSO;
    if (ultimo) {
      // el final: un solo golpe de todo y que suene
      k.bateria('crash', { when: en(0), gain: 1.2 });
      k.bateria('bombo', { when: en(0), gain: 1.2 });
      k.cuerda(ac.bajo, { when: en(0), gain: 0.2, decay: 2.4, brillo: 0.2 });
      rasgueo(ac.guitarra, en(0), 0.1, 2.4);
      k.coro(ac.guitarra.slice(0, 3), { when: en(0), dur: 4 * PULSO, gain: 0.05 });
      return;
    }
    if (puente) {
      // el abrazo: todo se calma; bajo largo, platillo abierto y un coro suave
      k.cuerda(ac.bajo, { when: en(0), gain: 0.18, decay: 2.2, brillo: 0.2 });
      k.bateria('bombo', { when: en(0), gain: 0.8 });
      k.bateria('abierto', { when: en(0), gain: 0.8 });
      for (const p of [1, 2, 3]) k.bateria('platillo', { when: en(p), gain: 0.7 });
      rasgueo(ac.guitarra, en(0), 0.06, 1.6);
      k.coro(ac.guitarra.slice(0, 3), { when: en(0), dur: 4 * PULSO, gain: 0.04 });
      // redoble antes del coro
      if (i === CORO_DESDE - 1) for (let s = 0; s < 4; s++) k.bateria('caja', { when: en(3 + s * 0.25), gain: 0.5 + s * 0.2 });
      return;
    }
    // base (siempre): bajo caminante, bombo en el 1 y el 3, caja y guitarra en el 2 y el 4
    ac.paso.forEach((sube, p) => {
      k.cuerda(ac.bajo + sube, { when: en(p), gain: 0.17, decay: 0.7, brillo: 0.2 });
      k.note(ac.bajo + sube, { type: 'triangle', dur: PULSO * 0.8, gain: 0.05, when: en(p) });
    });
    for (const p of [0, 2]) k.bateria('bombo', { when: en(p) });
    for (const p of [1, 3]) {
      k.bateria('caja', { when: en(p), gain: lleno ? 1 : 0.7 });
      rasgueo(ac.guitarra, en(p), 0.07);
    }
    if (i === CORO_DESDE) k.bateria('crash', { when: en(0) });
    // ritmo: palmas y platillo en corcheas
    if (racha >= 6 || lleno) {
      for (let s = 0; s < 8; s++) k.bateria('platillo', { when: en(s / 2), gain: s % 2 ? 0.6 : 1 });
      for (const p of [1, 3]) k.bateria('palmas', { when: en(p), gain: 0.8 });
    }
    // adornos de guitarra: una subidita al final de cada dos compases
    if ((racha >= 12 || lleno) && i % 2 === 1) [0, 1, 2].forEach((j) => k.cuerda(ac.guitarra[j + 1] + 12, { when: en(2.5 + j * 0.5), gain: 0.08, decay: 0.5, brillo: 0.7, pan: -0.3 }));
    if (lleno && i % 2 === 0) k.coro(ac.guitarra.slice(0, 3).map((m) => m - 12), { when: en(0), dur: 8 * PULSO, gain: 0.03 });
    // redoble al final de la estrofa, antes del puente
    if (i === PUENTE_DESDE - 1) for (let s = 0; s < 4; s++) k.bateria('caja', { when: en(3 + s * 0.25), gain: 0.4 + s * 0.15 });
  };
  // la voz suave de "el otro lado": toca cada nota bajito, así la canción nunca se calla
  const programaGuia = () => {
    for (const n of NOTAS) k.note(n.m, { type: 'sine', dur: n.largo ? n.largo * PULSO : 0.35, gain: 0.022, when: n.t });
  };

  // ---------- Bucle ----------
  const dibujaNota = (n, y, alpha) => {
    const x = LANE_X[n.carril];
    c.save();
    c.globalAlpha = alpha;
    if (n.largo) {
      const len = n.largo * PULSO * SPEED;
      const top = Math.max(TT, y - len);
      c.fillStyle = n.carril ? 'rgba(255,248,242,.85)' : 'rgba(28,17,25,.75)';
      c.strokeStyle = n.carril ? '#2a1520' : '#f6e9f0';
      c.lineWidth = 2;
      k.roundRect(c, x - 11, top, 22, Math.max(0, y - top), 11);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.arc(x, y, 19, 0, Math.PI * 2);
    c.fillStyle = n.carril ? '#fff8f2' : '#1c1119';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = n.carril ? '#2a1520' : '#f6e9f0';
    c.stroke();
    c.fillStyle = n.carril ? '#2a1520' : '#f6e9f0';
    c.beginPath();
    c.arc(x, y + (n.carril ? 9 : -9), 3.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  };

  k.loop((dt) => {
    const now = beat.now();
    c.clearRect(0, 0, cv.w, cv.h);
    spin.ang = (spin.ang + spin.v * dt) % 360;
    disc.style.transform = `rotate(${spin.ang}deg)`;
    flash[0] = Math.max(0, flash[0] - dt * 3);
    flash[1] = Math.max(0, flash[1] - dt * 3);
    // crepitar del vinilo, a ratos
    crackT -= dt;
    if (spin.v > 50 && crackT <= 0) {
      crackT = rand(0.03, 0.25);
      crackle.set(rand(0.004, 0.014));
    } else if (spin.v <= 50) crackle.set(0);

    // guías y línea de golpe
    c.lineWidth = 2;
    for (const x of LANE_X) {
      c.strokeStyle = 'rgba(59,34,48,.12)';
      c.beginPath();
      c.moveTo(x, TT);
      c.lineTo(x, HIT_Y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(59,34,48,.35)';
    c.beginPath();
    c.moveTo(0, HIT_Y);
    c.lineTo(W, HIT_Y);
    c.stroke();
    // el abrazo: los dos pulgares sosteniendo a la vez
    const sost = [0, 1].map((l) => NOTAS.some((n) => n.carril === l && n.estado === 'sostiene'));
    const abrazando = sost[0] && sost[1];
    hug += ((abrazando ? 1 : 0) - hug) * Math.min(1, dt * 5);
    if (hug > 0.02) {
      const g = c.createRadialGradient(W / 2, HIT_Y, 10, W / 2, HIT_Y, W * 0.5);
      g.addColorStop(0, `rgba(255,170,210,${0.5 * hug})`);
      g.addColorStop(1, 'rgba(255,170,210,0)');
      c.fillStyle = g;
      c.fillRect(0, TT, W, H - TT);
      if (abrazando && Math.random() < 0.15) k.fx.emit('corazon', W / 2 + rand(-40, 40), HIT_Y - 10, { n: 1, size: 18, spread: 20, up: 80 });
    }
    if (abrazando && !hugPurr) {
      hugPurr = k.haptic.loop('latido');
      if (!hugSaid) {
        hugSaid = true;
        blurt('Así… un abrazo 🤍🖤');
      }
    }
    if (!abrazando && hugPurr) {
      hugPurr();
      hugPurr = null;
    }
    for (let i = 0; i < 2; i++) {
      const x = LANE_X[i];
      if (flash[i] > 0) {
        c.fillStyle = i ? `rgba(255,255,255,${flash[i] * 0.55})` : `rgba(42,21,32,${flash[i] * 0.35})`;
        c.beginPath();
        c.arc(x, HIT_Y, 34, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = 'rgba(59,34,48,.45)';
      c.beginPath();
      c.arc(x, HIT_Y, 24, 0, Math.PI * 2);
      c.stroke();
    }
    // los tics de la aguja (calibración): un anillo que se cierra en cada pulso
    if (phase === 'calibra') {
      for (const t of ticks) {
        const f = (t - now) / (PULSO * 2);
        if (f < -0.1 || f > 1) continue;
        c.strokeStyle = `rgba(194,24,91,${(1 - Math.abs(f)) * 0.8})`;
        c.lineWidth = 3;
        for (const x of LANE_X) {
          c.beginPath();
          c.arc(x, HIT_Y, 24 + Math.max(0, f) * 60, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }

    if (phase === 'cancion') {
      // compases del acompañamiento, con anticipación
      while (nextBar < BARS && T0 + nextBar * 4 * PULSO < beat.clock() + 0.6) {
        programaCompas(nextBar, T0 + nextBar * 4 * PULSO);
        nextBar++;
        if (nextBar === 1) acts.go(1, { barrido: false });
        if (nextBar === PUENTE_DESDE + 1) acts.go(2, { barrido: false });
        if (nextBar === CORO_DESDE + 1) acts.go(3, { barrido: false });
      }
      for (const n of NOTAS) {
        // la ayuda automática toca la nota justo a tiempo
        if (n.estado === 'espera' && auto > 0 && now >= n.t) {
          auto--;
          acierta(n, 0, true);
          if (n.largo) n.estado = 'acierto';
        }
        if (n.estado === 'espera' && now - n.t > VENTANA) {
          n.estado = 'fallo';
          n.caida = 0;
          racha = 0;
          k.combo.reset();
          fallosSeguidos++;
          k.assist.fail();
          if (fallosSeguidos >= 6 && auto === 0) {
            auto = 6;
            fallosSeguidos = 0;
            blurt('Te ayudo un poquito 💗');
          }
          pintaHud();
        }
        if (n.estado === 'sostiene' && now >= n.t + n.largo * PULSO) {
          n.estado = 'acierto';
          k.tine(n.m + 24, { gain: 0.05 });
        }
      }
      for (const s of signs) {
        if (!s.shown && now >= T0 + (s.compas - 1) * 4 * PULSO) {
          s.shown = true;
          k.fromTo(s.el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
          k.to(s.el, { opacity: 0, delay: 3.2, duration: 0.6 });
        }
      }
      if (now >= tEnd) {
        phase = 'fin';
        onEnd();
      }
    }

    for (const n of NOTAS) {
      const faltan = n.t - now;
      if (n.estado === 'espera') {
        if (faltan > VIAJE || faltan < -VENTANA) continue;
        dibujaNota(n, HIT_Y - faltan * SPEED, 1);
      } else if (n.estado === 'sostiene') {
        // la cola se va consumiendo mientras la sostiene
        const rest = n.t + n.largo * PULSO - now;
        dibujaNota({ ...n, largo: Math.max(0, rest / PULSO) }, HIT_Y, 1);
        flash[n.carril] = Math.max(flash[n.carril], 0.6);
      } else if (n.estado === 'fallo') {
        n.caida += dt;
        const alpha = 1 - n.caida / 0.5;
        if (alpha > 0) dibujaNota(n, HIT_Y - faltan * SPEED, alpha * 0.6);
      }
    }
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t += dt;
      c.save();
      c.globalAlpha = Math.max(0, 1 - p.t);
      c.fillStyle = p.color;
      c.font = '800 18px Manrope, system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(p.texto, p.x, p.y - p.t * 40);
      c.restore();
      if (p.t > 1) pops.splice(i, 1);
    }
  });
  let hugPurr = null;
  let hugSaid = false;
  let calLesson = null;

  // Para las pruebas automáticas: carriles que hay que tocar ya
  k.root.__bot = {
    due: (ahead = 0.03) => {
      const now = beat.now();
      if (phase === 'calibra') return ticks.filter((t) => t - now < ahead && t - now > -0.05 && !beatsCal.includes(t)).length ? [0] : [];
      if (phase !== 'cancion') return [];
      return [...new Set(NOTAS.filter((n) => n.estado === 'espera' && n.t - now < ahead && n.t - now > -0.08).map((n) => n.carril))];
    },
    holding: () => NOTAS.some((n) => n.estado === 'sostiene'),
    phase: () => phase,
    disc: () => ({ x: DCX, y: CY }),
  };

  // ---------- Acto 1: la aguja ----------
  tell('Toca el disco para poner la aguja 💿');
  const needle = k.teach({ verbo: '¡Toca!', objeto: disc, mano: { x: DCX, y: CY, icon: '👆', dy: -10 } });
  await k.tap(disc);
  needle.done();
  k.hush();
  k.keepAwake();
  k.to(brazo, { rotation: PLAY, duration: 0.9, ease: 'power2.inOut', overwrite: true });
  k.material('plastico').play(0.5);
  await k.wait(900);
  k.material('vidrio').play(0.3);
  k.haptic('clic');
  k.to(spin, { v: 200, duration: 1.2, ease: 'power1.in', overwrite: true });
  // la calibración: 8 tics de la aguja; ella toca con ellos (cuentan desde el segundo)
  tell('Dale toquecitos abajo con cada tic 🎵');
  phase = 'calibra';
  const tc0 = beat.clock() + 1.2;
  ticks = [...Array(8)].map((_, i) => tc0 + i * PULSO);
  if (k.audioTime() !== null) ticks.forEach((t, i) => k.note(i % 4 ? 84 : 96, { type: 'square', dur: 0.03, gain: i % 4 ? 0.03 : 0.045, when: t }));
  else ticks.forEach((t, i) => k.wait((t - beat.clock()) * 1000).then(() => k.material('madera').play(i % 4 ? 0.3 : 0.6)));
  calLesson = k.teach({ verbo: '¡Al ritmo!', mano: { x: LANE_X[0], y: HIT_Y + 30, icon: '👆', dy: -12 }, tiempos: [2, 6, 20] });
  // la canción arranca justo después: 8 tics + un compás para que las notas viajen
  T0 = tc0 + 12 * PULSO;
  for (const n of NOTAS) n.t = T0 + n.pulso * PULSO;
  tEnd = T0 + (NOTAS[NOTAS.length - 1].pulso + 4) * PULSO + 0.6;
  await k.wait((tc0 + 8 * PULSO - beat.clock()) * 1000 + 120);
  calLesson.done();
  const off = beat.calibrar(tapsCal, beatsCal);
  console.info(`Día 10: desfase calibrado ${Math.round(off * 1000)} ms con ${tapsCal.length} toques`);
  for (const n of NOTAS) n.t = T0 + n.pulso * PULSO;
  phase = 'cancion';
  if (k.audioTime() !== null) programaGuia();
  k.hush();
  standing = '';
  const cuenta = k.el('div', 'd10-count', k.root);
  for (const n of ['3', '2', '1']) {
    cuenta.textContent = n;
    k.fromTo(cuenta, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
    await k.wait(PULSO * 1000);
  }
  cuenta.remove();
  k.say('Toca abajo cuando la nota llegue a la línea: ☯ oscuro a la izquierda, claro a la derecha', { keep: false });

  await ended;

  // ---------- Final: el disco se parte en las dos manillas 3D, que se juntan con un clic ----------
  k.to(spin, { v: 0, duration: 1.6, ease: 'power2.out', overwrite: true });
  k.to(brazo, { rotation: REST, duration: 0.9, ease: 'power2.inOut' });
  crackle.set(0);
  const firma = k.juice.firma({ x: DCX, y: CY, color: '#ffc2dc', kinds: ['corazon', 'brillo'] });
  k.to(disc, { opacity: 0, duration: 0.5, delay: 0.3 });
  k.to(anillos, { opacity: 1, duration: 0.3 });
  k.to(hl, { attr: { transform: 'translate(-40 0)' }, duration: 0.7, ease: 'power2.out' });
  k.to(hr, { attr: { transform: 'translate(40 0)' }, duration: 0.7, ease: 'power2.out' });
  k.sfx('charm');
  await firma;
  const MD = Math.min(DD + 30, W * 0.6);
  const medal = k.el('div', 'd10-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${DCX - MD / 2}px`, top: `${CY - MD / 2 + 6}px` });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.3, distance: 0.9 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.to(anillos, { opacity: 0, duration: 0.4 });
    k.fromTo(medal, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.7)' });
    await k.wait(700);
    viewer.tap();
    await k.wait(900);
    k.material('metal').play(0.9);
    k.haptic('clic');
    k.fx.emit('corazon', DCX, CY, { n: 12, size: 22, spread: 110, up: 90 });
    tell('Las manillas de tu colección: tócalas 💞');
    await new Promise((resolve) => {
      let done = false;
      k.on(medal, 'pointerdown', (e) => {
        e.stopPropagation();
        if (done) return;
        done = true;
        k.wait(1500).then(resolve);
      });
      k.wait(6000).then(resolve);
    });
  } else medal.remove();

  // Recuerdo para el 24: el yin-yang con sus notas acertadas
  const sv = document.createElement('canvas');
  sv.width = sv.height = 300;
  const g = sv.getContext('2d');
  g.fillStyle = '#fbeef5';
  g.fillRect(0, 0, 300, 300);
  const im = new Image();
  await new Promise((r) => {
    im.onload = r;
    im.onerror = r;
    im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 160">${YY}</svg>`)}`;
  });
  g.drawImage(im, 50, 30, 200, 200);
  g.fillStyle = '#c2185b';
  g.font = '800 30px Manrope, sans-serif';
  g.textAlign = 'center';
  g.fillText(`${aciertos} / ${TOTAL} ♪`, 150, 270);
  k.souvenir(sv, { label: 'Al ritmo de nuestra canción' });

  k.finish({
    emoji: '🎶',
    title: TITULO_FINAL,
    message: `Tocaste ${aciertos} de ${TOTAL} notas\n${FRASE_FINAL}`,
    actions: [{ label: '🎵 Escucharla en Apple Music', fn: () => window.open(APPLE_MUSIC, '_blank', 'noopener') }],
    note: `Cuatro actos: poner la aguja y 4 toquecitos al ritmo (calibración escondida; desfase medido: ${Math.round(beat.offset * 1000)} ms), la canción en un carril y luego en dos, el puente con notas largas a dos pulgares (un abrazo) y el coro con las manillas 3D. Las notas falladas las toca bajito "el otro lado"; tras 6 fallos seguidos entra la ayuda. Secreto: girar el disco al revés. La canción es original, inspirada en «You’re the One That I Want».`,
  });
}
