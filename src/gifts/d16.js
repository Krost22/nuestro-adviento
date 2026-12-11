// Día 16 · Arma el pesebre (empieza la Novena) — arrastrar; pieza: pesebre (hecha en código)
// Cuatro actos (PLAN-AAA.md, día 16):
//   1) El pesebre vacío, de noche. Las figuras son de fieltro, como la pieza.
//   2) Cada figura se levanta, planea y encaja con un "toc" de madera y una campanita; dice su frase y suma una
//      voz a la caja de música.
//   3) Las ovejitas se salen y ella las arrea de vuelta. Después sube la estrella a la punta del techo.
//   4) La estrella se enciende, la luz baja hasta el pesebre, suena "Noche de paz" completa con armonía, cae
//      nieve y arranca la Novena.
// Sin frustración: imán grande (crece con la ayuda invisible) y las ovejas vuelven solas si ella no las arrea.
// Secreto: tocar la mula 3 veces la hace rebuznar.

// PROVISIONAL (16a–16f en TEXTOS-PENDIENTES.md): la frase que sale al encajar cada figura.
const FRASES = {
  mula: 'La mula: por cargar lo que hace falta',
  maria: 'María: por tu ternura con todos',
  jose: 'José: por cuidarnos sin hacer ruido',
  buey: 'El buey: por tu paciencia de cada día',
  pastor: 'El pastor: por ir a ver al Niño',
  oveja: 'La oveja: por cada abrazo que das',
};

// "Noche de paz" (dominio público), la primera estrofa completa: [nota MIDI, pulsos]. Compases de 3 pulsos.
const MELODIA = [
  [67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3],
  [72, 1.5], [67, 0.5], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 6],
];
// La armonía: un acorde por compás (bajo y acorde para el coro)
const C = [48, [55, 60, 64]];
const F = [53, [57, 60, 65]];
const G = [43, [55, 59, 62]];
const G7 = [43, [53, 59, 62]];
const ACORDES = [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G7, C, C, C, G7, C, C];
const PULSO = 0.5; // segundos por pulso

// ---------- Figuras de fieltro (SVG; cada color se rellena con textura de fieltro) ----------
const humano = (tunica, manto, cubierta, extra = '') => `
  <path d="M13 62 L17 30 L35 30 L39 62Z" fill="${tunica}"/>
  <path d="M9 62 L14 28 Q26 22 38 28 L43 62 L36 62 L33 40 L19 40 L16 62Z" fill="${manto}"/>
  <circle cx="26" cy="16" r="8.5" fill="#f1c79a"/>
  ${cubierta}${extra}`;
const MULA = `
  <path d="M6 44 Q1 50 4 57" stroke="#5e4c40" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="22" cy="47" rx="18" ry="11" fill="#9a8676"/>
  <rect x="8" y="52" width="5" height="11" rx="2" fill="#7d6a5c"/><rect x="29" y="52" width="5" height="11" rx="2" fill="#7d6a5c"/>
  <path d="M31 44 L36 24 L45 25 L42 47Z" fill="#9a8676"/>
  <ellipse cx="40" cy="11" rx="2.6" ry="7.5" fill="#7d6a5c" transform="rotate(-16 40 11)"/>
  <ellipse cx="46" cy="10" rx="2.6" ry="7.5" fill="#7d6a5c" transform="rotate(12 46 10)"/>
  <ellipse cx="43" cy="23" rx="7" ry="9" fill="#9a8676"/>
  <ellipse cx="45" cy="30" rx="5.5" ry="4.5" fill="#cdbcab"/>
  <circle cx="44" cy="20" r="1.4" fill="#2a1a12"/>`;
const BUEY = `
  <path d="M5 42 Q1 50 4 56" stroke="#4a2c18" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="22" cy="46" rx="19" ry="13" fill="#8a5a36"/>
  <ellipse cx="17" cy="42" rx="7" ry="5" fill="#f3e6d2"/>
  <rect x="7" y="52" width="6" height="11" rx="2" fill="#6b4226"/><rect x="29" y="52" width="6" height="11" rx="2" fill="#6b4226"/>
  <path d="M31 22 Q29 12 36 14" stroke="#f2e2bf" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M47 22 Q50 12 43 14" stroke="#f2e2bf" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="39" cy="28" rx="9" ry="10" fill="#8a5a36"/>
  <ellipse cx="39" cy="35" rx="7" ry="5" fill="#f3e6d2"/>
  <circle cx="35.5" cy="25" r="1.4" fill="#2a1a12"/><circle cx="42.5" cy="25" r="1.4" fill="#2a1a12"/>`;
const OVEJA = `
  <rect x="12" y="50" width="4" height="12" rx="2" fill="#3b302c"/><rect x="30" y="50" width="4" height="12" rx="2" fill="#3b302c"/>
  <circle cx="14" cy="42" r="9" fill="#f4ecdc"/><circle cx="25" cy="38" r="10" fill="#f4ecdc"/>
  <circle cx="34" cy="44" r="9" fill="#f4ecdc"/><circle cx="22" cy="48" r="9" fill="#f4ecdc"/>
  <ellipse cx="42" cy="34" rx="6.5" ry="8" fill="#3b302c"/>
  <ellipse cx="37" cy="30" rx="3.5" ry="2" fill="#3b302c" transform="rotate(-25 37 30)"/>
  <circle cx="43.5" cy="32" r="1.3" fill="#f4ecdc"/>`;

// dx: separación desde el centro del pesebre. front: va adelante, fuera del pesebre.
const FIGURAS = [
  { id: 'mula', dx: -99, svg: MULA },
  {
    id: 'maria',
    dx: -36,
    svg: humano('#f5f2fb', '#8fbbe6', '<path d="M16.5 17 Q17 5 26 5.5 Q35 5 35.5 17 L35.5 21 Q26 14 16.5 21Z" fill="#c9e2fb"/>'),
  },
  {
    id: 'jose',
    dx: 36,
    svg: humano(
      '#c08650',
      '#7a4b26',
      '<path d="M17 14 Q26 3 35 14 L35 12 Q26 6 17 12Z" fill="#4a2e18"/>',
      '<path d="M45 26 L45 64" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/>'
    ),
  },
  { id: 'buey', dx: 99, svg: BUEY },
  {
    id: 'pastor',
    dx: -60,
    front: true,
    svg: humano(
      '#5f9e6a',
      '#3f7a52',
      '<path d="M16 18 Q26 2 36 18 L36 13 Q26 6 16 13Z" fill="#2f5e40"/>',
      '<path d="M46 64 L46 30 Q46 22 51 24" fill="none" stroke="#8a5f32" stroke-width="3" stroke-linecap="round"/>'
    ),
  },
  { id: 'oveja', dx: 60, front: true, svg: OVEJA },
];
// Cuántas capas suenan en la caja de música según las figuras puestas
const CAPAS = [1, 1, 2, 2, 3, 4];

export default async function (k) {
  const { rand } = k;
  const { w: W, h: H } = k.size();
  const cx = W / 2;

  // Medidas: el pesebre se ajusta al ancho y el resto sigue el alto
  const SW = Math.min(W * 0.8, 300);
  const SX = cx - SW / 2;
  const RT = H * 0.28; // punta del techo
  const ROOF = 56;
  const HUT_T = RT + ROOF;
  const HUT_H = 150;
  const HUT_B = HUT_T + HUT_H;
  const BACK_Y = HUT_T + 80; // centro de las figuras de atrás
  const FRONT_Y = HUT_B + 4; // centro de las de adelante
  const STAR_Y = RT - 22; // la estrella va en la punta del techo
  const CABLE_Y = H * 0.16;
  const X0 = W * 0.16;
  const X1 = W * 0.84;
  const sagY = (t) => CABLE_Y + 72 * t * (1 - t); // punto de la guirnalda (curva cuadrática)
  const TRAY_Y = H * 0.82;
  const FIG_W = 56;
  const FIG_H = 66;
  const TRAY_S = 0.78;
  const LIFT = 26; // la figura va un poco arriba del dedo
  const iman = () => k.assist.pick(60, 76, 92, 112);

  // Textura de fieltro: cada color del SVG se rellena con un patrón hecho a mano
  const patrones = new Map();
  const fieltro = (svg) =>
    svg.replace(/fill="(#[0-9a-fA-F]{6})"/g, (_, col) => {
      const id = `d16f${col.slice(1)}`;
      if (!patrones.has(id)) {
        const url = k.craft.css('fieltro', col).match(/url\((.*?)\)/)?.[1];
        patrones.set(
          id,
          url ? `<pattern id="${id}" patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="16" fill="${col}"/><image href="${url}" width="16" height="16"/></pattern>` : ''
        );
      }
      return patrones.get(id) ? `fill="url(#${id})"` : `fill="${col}"`;
    });
  const svgs = FIGURAS.map((f) => fieltro(f.svg));
  const defs = `<svg width="0" height="0" style="position:absolute"><defs>${[...patrones.values()].join('')}</defs></svg>`;
  const figHTML = (i) => `<svg viewBox="0 0 52 64" aria-hidden="true">${svgs[i]}</svg>`;

  k.css(`
    .d16 { background: linear-gradient(180deg, #0a1233 0%, #17286a 58%, #2b2f6e 100%); }
    .d16-st { position:absolute; border-radius:50%; background:#fff; pointer-events:none; }
    .d16-glow { position:absolute; left:${cx - 90}px; top:${STAR_Y - 90}px; width:180px; height:180px; border-radius:50%; pointer-events:none; opacity:0;
      background:radial-gradient(circle, rgba(255,240,180,.6) 0%, rgba(255,240,180,0) 66%); }
    .d16-rays { position:absolute; left:${cx - 130}px; top:${STAR_Y - 130}px; width:260px; height:260px; border-radius:50%; opacity:0; pointer-events:none;
      background:repeating-conic-gradient(from 0deg, rgba(255,230,140,.55) 0deg 6deg, rgba(255,230,140,0) 6deg 30deg);
      -webkit-mask-image:radial-gradient(circle, #000 12%, transparent 70%); mask-image:radial-gradient(circle, #000 12%, transparent 70%); }
    .d16-beam { position:absolute; left:${SX - 20}px; top:${STAR_Y}px; width:${SW + 40}px; height:${FRONT_Y + 40 - STAR_Y}px; pointer-events:none; opacity:0; z-index:8;
      clip-path:polygon(47% 0, 53% 0, 100% 100%, 0 100%); mix-blend-mode:screen;
      background:linear-gradient(180deg, rgba(255,236,170,.75), rgba(255,236,170,.08)); }
    .d16-star { position:absolute; left:0; top:0; width:60px; height:60px; text-align:center; touch-action:none; z-index:20;
      font:52px/60px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif; filter:drop-shadow(0 0 8px rgba(255,220,120,.7)); }
    .d16-cable { position:absolute; left:0; top:0; width:${W}px; height:${H}px; pointer-events:none; }
    .d16-bulb { position:absolute; width:14px; height:14px; border-radius:50%; background:#3d3658; transition:background .5s, box-shadow .5s; }
    .d16-bulb.on { background:#ffe58a; box-shadow:0 0 12px 5px rgba(255,220,120,.85); }
    .d16-roof { position:absolute; left:${SX}px; top:${RT}px; width:0; height:0;
      border-left:${SW / 2}px solid transparent; border-right:${SW / 2}px solid transparent; border-bottom:${ROOF}px solid #8b5a2e; }
    .d16-hut { position:absolute; left:${SX}px; top:${HUT_T}px; width:${SW}px; height:${HUT_H}px;
      background:repeating-linear-gradient(90deg, rgba(0,0,0,.16) 0 2px, transparent 2px 30px), linear-gradient(180deg,#7a4b2a,#5a3620); }
    .d16-paja { position:absolute; left:${SX}px; top:${HUT_B - 34}px; width:${SW}px; height:34px;
      background:repeating-linear-gradient(80deg, #ecc96c 0 4px, #c99f3e 4px 7px); box-shadow:inset 0 4px 0 #f6dd8c; }
    .d16-post { position:absolute; top:${HUT_T - 6}px; width:12px; height:${HUT_H + 14}px; border-radius:3px; background:linear-gradient(90deg,#4a2a16,#7a4b2a); }
    .d16-tag { position:absolute; left:${cx - 40}px; top:${HUT_T + 10}px; width:80px; padding:3px 0; border-radius:8px; border:1px solid #c79a4a;
      background:#23150c; color:#ffe2a0; font:700 15px/1.3 var(--mono); text-align:center; }
    .d16-cuna { position:absolute; left:${cx - 42}px; top:${HUT_B - 54}px; width:84px; height:40px; border-radius:6px 6px 14px 14px;
      background:linear-gradient(#e9c66a 0 10px, #9a6236 10px, #5e3a1e); box-shadow:0 2px 0 rgba(0,0,0,.25); }
    .d16-fig { position:absolute; left:0; top:0; width:${FIG_W}px; height:${FIG_H}px; display:flex; align-items:center; justify-content:center; touch-action:none; }
    .d16-fig svg { width:${FIG_W}px; height:${FIG_H}px; overflow:visible; filter:drop-shadow(0 3px 3px rgba(0,0,0,.35)); transition:filter .2s; }
    .d16-fig.alza svg { filter:drop-shadow(0 14px 8px rgba(0,0,0,.35)); }
    .d16-ghost { filter:brightness(0); opacity:.26; pointer-events:none; }
    .d16-ovejita { position:absolute; left:0; top:0; width:34px; height:40px; touch-action:none; z-index:15; }
    .d16-ovejita svg { width:34px; height:40px; overflow:visible; filter:drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
    .d16-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #2b3b8a, #0a1233 75%); box-shadow:0 0 0 4px rgba(255,230,170,.8), 0 0 40px rgba(255,210,140,.55); }
  `);
  k.el('div', '', k.root, defs);

  const music = k.music({ key: 'C', mode: 'mayor', bpm: 60, style: 'caja', level: 0 });
  const acts = k.acts(['El pesebre', 'Las figuras', 'Las ovejitas y la estrella', 'La Novena']);
  acts.go(0, { barrido: false });

  // ---------- Cielo ----------
  for (let i = 0; i < 40; i++) {
    const s = k.el('div', 'd16-st', k.root);
    const d = rand(1.5, 3.5);
    Object.assign(s.style, { left: `${rand(0, W)}px`, top: `${rand(0, H * 0.75)}px`, width: `${d}px`, height: `${d}px` });
    k.fromTo(s, { opacity: 0.15 }, { opacity: 1, duration: rand(1.2, 2.8), delay: rand(0, 2), yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  // ---------- Guirnalda con 6 bombillos apagados ----------
  k.el(
    'div',
    '',
    k.root,
    `<svg class="d16-cable" viewBox="0 0 ${W} ${H}"><path d="M${X0} ${CABLE_Y} Q${cx} ${CABLE_Y + 36} ${X1} ${CABLE_Y}" fill="none" stroke="#9b8a5e" stroke-width="2"/></svg>`
  );
  const bulbs = [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((t) => {
    const b = k.el('div', 'd16-bulb', k.root);
    b.style.left = `${X0 + (X1 - X0) * t - 7}px`;
    b.style.top = `${sagY(t) - 7}px`;
    return b;
  });

  // ---------- Pesebre ----------
  const glow = k.el('div', 'd16-glow', k.root);
  const rays = k.el('div', 'd16-rays', k.root);
  k.el('div', 'd16-roof', k.root);
  k.el('div', 'd16-hut', k.root);
  k.el('div', 'd16-paja', k.root);
  k.el('div', 'd16-post', k.root).style.left = `${SX - 6}px`;
  k.el('div', 'd16-post', k.root).style.left = `${SX + SW - 6}px`;
  k.el('div', 'd16-tag', k.root, '24 dic');
  k.el('div', 'd16-cuna', k.root);
  const beam = k.el('div', 'd16-beam', k.root);

  // ---------- Sombras y figuras ----------
  const place = (el, x, y, s) => k.set(el, s == null ? { x: x - FIG_W / 2, y: y - FIG_H / 2 } : { x: x - FIG_W / 2, y: y - FIG_H / 2, scale: s });
  const slotOf = (f) => ({ x: cx + f.dx, y: f.front ? FRONT_Y : BACK_Y });
  const trayX = (i) => ((W - 24) / FIGURAS.length) * (i + 0.5) + 12;
  const trayOrder = FIGURAS.map((_, i) => i).sort(() => Math.random() - 0.5);

  FIGURAS.forEach((f, i) => {
    const g = k.el('div', 'd16-fig d16-ghost', k.root, figHTML(i));
    g.style.zIndex = 2;
    const s = slotOf(f);
    place(g, s.x, s.y, 1);
  });

  const piezas = FIGURAS.map((f, i) => {
    const el = k.el('div', 'd16-fig', k.root, figHTML(i));
    const home = { x: trayX(trayOrder[i]), y: TRAY_Y };
    el.style.zIndex = 10;
    place(el, home.x, home.y, TRAY_S);
    return { f, el, home, slot: slotOf(f), locked: false };
  });

  k.say('El pesebre está vacío esta noche… 🌙', { keep: false });
  await k.wait(1600);
  await acts.go(1, { titulo: '¡Arma el pesebre!' });
  k.say('Lleva cada figura a su sombra en el pesebre', { keep: false });

  let placed = 0;
  let todasListas = null;
  const alTerminar = new Promise((r) => (todasListas = r));
  let z = 30;
  const siguiente = () => piezas.find((p) => !p.locked);

  // Secreto: la mula rebuzna si la tocan 3 veces ya puesta
  let toquesMula = 0;
  const rebuzno = (p) => {
    const t = k.audioTime() ?? 0;
    k.note(64, { type: 'sawtooth', dur: 0.32, gain: 0.05, glide: 10, when: t });
    k.note(74, { type: 'sawtooth', dur: 0.4, gain: 0.05, glide: -14, when: t + 0.34 });
    k.note(64, { type: 'sawtooth', dur: 0.32, gain: 0.04, glide: 10, when: t + 0.8 });
    k.note(74, { type: 'sawtooth', dur: 0.45, gain: 0.04, glide: -14, when: t + 1.14 });
    k.juice.wobble(p.el);
    k.juice.float('¡Iii-aaa!', p.slot.x, p.slot.y - 46, { color: '#fff3d6', size: 22 });
    k.haptic('golpe');
  };

  let lesson = null;
  const encaja = (p) => {
    if (p.locked) return;
    p.locked = true;
    p.el.classList.remove('alza');
    p.el.style.zIndex = p.f.front ? 7 : 6;
    k.to(p.el, {
      x: p.slot.x - FIG_W / 2,
      y: p.slot.y - FIG_H / 2,
      scale: 1,
      duration: 0.28,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        // "toc" de madera, un aplastón y polvito de paja
        k.fromTo(p.el, { scaleX: 1.16, scaleY: 0.84 }, { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'back.out(3)' });
        k.material('madera').play(0.6);
        k.fx.emit('punto', p.slot.x, p.slot.y + FIG_H / 2 - 4, { n: 7, size: 7, spread: 26, up: 16, life: 0.6, gravity: 220, colors: ['#ecc96c', '#c99f3e', '#f6dd8c'] });
      },
    });
    k.wait(220).then(() => k.material('campana').play(0.35));
    k.haptic('clic');
    bulbs[placed].classList.add('on');
    k.fx.emit('brillo', p.slot.x, p.slot.y - 30, { n: 4, size: 14, spread: 30, up: 28, life: 0.8, colors: ['#ffe58a', '#ffffff'] });
    k.say(FRASES[p.f.id], { keep: false });
    music.level(CAPAS[placed]);
    if (placed > 0) music.sting('paso');
    lesson?.progress();
    placed++;
    if (p.f.id === 'mula') k.on(p.el, 'pointerdown', () => ++toquesMula === 3 && rebuzno(p));
    if (placed === piezas.length) todasListas();
  };
  lesson = k.teach({
    verbo: '¡Arrastra!',
    mano: () => {
      const p = siguiente();
      return p && { x: p.home.x, y: p.home.y, dx: p.slot.x - p.home.x, dy: p.slot.y - p.home.y };
    },
    // a los 20 s sin avanzar, la figura que sigue se pone sola
    alAtascarse: () => {
      const p = siguiente();
      if (p) encaja(p);
    },
  });

  for (const p of piezas) {
    k.drag(p.el, {
      start: (pt) => {
        if (p.locked) return false;
        p.el.style.zIndex = ++z;
        p.el.classList.add('alza');
        k.to(p.el, { scale: 1.12, duration: 0.18, ease: 'back.out(2)', overwrite: 'auto' });
        place(p.el, pt.x, pt.y - LIFT);
        k.material('tela').play(0.3);
        k.haptic('toque');
        return undefined;
      },
      move: (pt) => {
        if (p.locked) return;
        // imán: cerca de su sombra, la figura se deja llevar hacia ella
        const r = iman();
        const d = Math.hypot(pt.x - p.slot.x, pt.y - LIFT - p.slot.y);
        const f = d < r ? 0.4 * (1 - d / r) : 0;
        place(p.el, pt.x + (p.slot.x - pt.x) * f, pt.y - LIFT + (p.slot.y - pt.y + LIFT) * f);
      },
      end: (pt) => {
        if (p.locked) return;
        if (Math.hypot(pt.x - p.slot.x, pt.y - LIFT - p.slot.y) < iman()) encaja(p);
        else {
          k.assist.fail();
          p.el.classList.remove('alza');
          p.el.style.zIndex = 10;
          k.to(p.el, { x: p.home.x - FIG_W / 2, y: p.home.y - FIG_H / 2, scale: TRAY_S, duration: 0.4, ease: 'back.out(1.4)', overwrite: 'auto' });
        }
      },
    });
  }

  await alTerminar;
  lesson?.done();
  lesson = null;
  music.sting('logro');
  await k.wait(1400);

  // ---------- Acto 3: las ovejitas se salen ----------
  await acts.go(2, { titulo: '¡Las ovejitas!' });
  const oveja = piezas.find((p) => p.f.id === 'oveja');
  const corral = { x: oveja.slot.x, y: oveja.slot.y + 6 };
  const ovSvg = `<svg viewBox="0 0 52 64" aria-hidden="true">${svgs[FIGURAS.findIndex((f) => f.id === 'oveja')]}</svg>`;
  const spots = [
    [W * 0.14, H * 0.74],
    [W * 0.86, H * 0.7],
    [W * 0.3, H * 0.92],
  ];
  const mueve = (o) => k.set(o.el, { x: o.x - 17, y: o.y - 20 });
  const ovejitas = spots.map(([x, y], i) => {
    const el = k.el('div', 'd16-ovejita', k.root, ovSvg);
    const o = { el, x: corral.x, y: corral.y, home: false, dragging: false, i };
    k.set(el, { x: o.x - 17, y: o.y - 20, scale: 0.4 });
    k.to(el, { scale: 1, duration: 0.3, delay: 0.15 * i });
    k.to(o, { x, y, duration: 1, delay: 0.15 * i, ease: 'power2.out', onUpdate: () => mueve(o) });
    return o;
  });
  k.material('lana').play(0.5);
  k.note(76, { type: 'triangle', dur: 0.18, gain: 0.05, glide: -3 });
  k.say('¡Se salieron las ovejitas! Arréalas de vuelta con la oveja 🐑', { keep: false });
  let enCasa = 0;
  let todasEnCasa = null;
  const ovejasListas = new Promise((r) => (todasEnCasa = r));
  const vuelve = (o) => {
    if (o.home) return;
    o.home = true;
    const tx = corral.x - 26 + o.i * 26;
    const ty = corral.y + 18;
    k.to(o, { x: tx, y: ty, duration: 0.7, ease: 'power2.inOut', overwrite: true, onUpdate: () => mueve(o) });
    k.to(o.el, { scale: 0.8, duration: 0.7 });
    k.note(79 + o.i * 2, { type: 'triangle', dur: 0.16, gain: 0.05, glide: -2 });
    k.combo.hit({ gain: 0.08 });
    k.haptic('clic');
    lesson?.progress();
    if (++enCasa === ovejitas.length) todasEnCasa();
  };
  for (const o of ovejitas) {
    k.drag(o.el, {
      start: () => {
        if (o.home) return false;
        o.dragging = true;
        k.material('lana').play(0.3);
        return undefined;
      },
      move: (pt) => {
        if (o.home) return;
        o.x = pt.x;
        o.y = pt.y;
        mueve(o);
      },
      end: () => {
        o.dragging = false;
        if (o.home) return;
        if (Math.hypot(o.x - corral.x, o.y - corral.y) < iman() + 20) vuelve(o);
        else k.assist.fail();
      },
    });
  }
  // las que andan sueltas dan saltitos de vez en cuando
  let pasto = 0;
  k.loop((dt) => {
    pasto += dt;
    if (pasto < 1.4) return;
    pasto = 0;
    for (const o of ovejitas) {
      if (o.home || o.dragging) continue;
      const nx = Math.min(W - 20, Math.max(20, o.x + rand(-26, 26)));
      const ny = Math.min(H - 24, Math.max(H * 0.6, o.y + rand(-14, 14)));
      k.to(o, { x: nx, y: ny, duration: 0.45, ease: 'power1.out', overwrite: true, onUpdate: () => mueve(o) });
    }
  });
  lesson = k.teach({
    mano: () => {
      const o = ovejitas.find((v) => !v.home);
      return o && { x: o.x, y: o.y, dx: corral.x - o.x, dy: corral.y - o.y };
    },
    // si ella no las arrea, vuelven solas
    alAtascarse: () => ovejitas.forEach((o, i) => k.wait(i * 300).then(() => vuelve(o))),
  });
  await ovejasListas;
  lesson?.done();
  lesson = null;
  await k.wait(700);

  // ---------- La estrella sube a la punta ----------
  const star = k.el('div', 'd16-star', k.root, '⭐');
  const starHome = { x: W / 2, y: TRAY_Y };
  const setStar = (x, y) => k.set(star, { x: x - 30, y: y - 30 });
  setStar(starHome.x, starHome.y);
  k.fromTo(star, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
  k.say('Falta la estrella: súbela a la punta del techo ⭐', { keep: false });
  let starOk = null;
  const starLista = new Promise((r) => (starOk = r));
  let starDone = false;
  const ponEstrella = () => {
    if (starDone) return;
    starDone = true;
    k.to(star, { x: cx - 30, y: STAR_Y - 30, scale: 1.1, duration: 0.35, ease: 'back.out(2)', overwrite: true, onComplete: starOk });
  };
  k.drag(star, {
    start: () => (starDone ? false : undefined),
    move: (pt) => !starDone && setStar(pt.x, pt.y - 20),
    end: (pt) => {
      if (starDone) return;
      if (Math.hypot(pt.x - cx, pt.y - 20 - STAR_Y) < iman() + 10) ponEstrella();
      else {
        k.assist.fail();
        k.to(star, { x: starHome.x - 30, y: starHome.y - 30, duration: 0.4, ease: 'back.out(1.4)' });
      }
    },
  });
  lesson = k.teach({
    verbo: '¡Súbela!',
    mano: () => ({ x: starHome.x, y: starHome.y, dx: cx - starHome.x, dy: STAR_Y - starHome.y }),
    alAtascarse: ponEstrella,
  });
  await starLista;
  lesson?.done();
  lesson = null;

  // ---------- Momento firma: la estrella se enciende y la luz baja hasta el pesebre ----------
  await acts.go(3, { titulo: 'Empieza la Novena' });
  k.hush();
  music.stop();
  k.juice.firma({ x: cx, y: STAR_Y, color: '#ffe58a', kinds: ['estrella', 'brillo'] });
  k.sfx('sparkleUp');
  k.haptic('exito');
  k.to(glow, { opacity: 1, scale: 1.6, duration: 1.2, ease: 'power2.out' });
  k.fromTo(rays, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' });
  k.to(rays, { rotation: 360, duration: 28, repeat: -1, ease: 'none' });
  await k.wait(900);
  k.fromTo(
    beam,
    { opacity: 0, clipPath: 'polygon(47% 0%, 53% 0%, 53% 0%, 47% 0%)' },
    { opacity: 1, clipPath: 'polygon(47% 0%, 53% 0%, 100% 100%, 0% 100%)', duration: 1.6, ease: 'power2.inOut' }
  );
  k.wait(1200).then(() => k.juice.sweep({ color: 'rgba(255,236,170,.45)', duration: 1.1 }));
  for (const p of piezas) k.wait(1400).then(() => k.fromTo(p.el, { filter: 'brightness(1)' }, { filter: 'brightness(1.35)', duration: 0.8, yoyo: true, repeat: 1 }));
  await k.wait(1800);
  k.say('Empieza la Novena 🌟');

  // "Noche de paz" completa, con bajo y coro, y nieve
  const total = MELODIA.reduce((s, [, p]) => s + p, 0) * PULSO;
  const t0 = k.audioTime();
  const nieve = () => k.fx.rain('copo', { n: 22, dur: 6, size: 18, colors: ['#ffffff', '#e8f0ff'] });
  nieve();
  const nevando = setInterval(() => k.alive && nieve(), 5000);
  k.cleanup(() => clearInterval(nevando));
  if (t0 !== null) {
    let t = t0 + 0.3;
    for (const [m, p] of MELODIA) {
      k.tine(m, { when: t, gain: 0.12 });
      t += p * PULSO;
    }
    ACORDES.forEach(([bajo, acorde], i) => {
      const when = t0 + 0.3 + i * 3 * PULSO;
      k.tine(bajo, { when, gain: 0.07, decay: 2.2 });
      if (i % 2 === 0 && i < ACORDES.length - 2) k.coro?.(acorde, { when, dur: 6 * PULSO, gain: 0.035 });
    });
    k.coro?.(ACORDES[ACORDES.length - 1][1], { when: t0 + 0.3 + (ACORDES.length - 2) * 3 * PULSO, dur: 4, gain: 0.04 });
    await k.wait(total * 1000 + 1200);
  } else {
    // Sin audio programable: una nota tras otra
    for (const [m, p] of MELODIA) {
      k.tine(m, { gain: 0.12 });
      await k.wait(p * PULSO * 1000);
    }
    await k.wait(1200);
  }
  clearInterval(nevando);

  // ---------- La pieza: el pesebre de la colección ----------
  const medal = k.el('div', 'd16-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.4, pitch: 0.18, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('Tu pesebre ya está en la colección 🌟');
    await k.wait(3800);
    k.to(medal, { opacity: 0, duration: 0.5 });
  } else medal.remove();

  // Recuerdo para el 24: el pesebre con su estrella
  await k.souvenirCard({
    linea: 'Armamos el pesebre · 16 dic',
    fondo: ['#0a1233', '#2b2f6e'],
    pieza: true,
    dibujo: (g, S) => {
      g.fillStyle = 'rgba(255,236,170,.25)';
      g.beginPath();
      g.moveTo(S * 0.3, S * 0.22);
      g.lineTo(S * 0.34, S * 0.22);
      g.lineTo(S * 0.6, S * 0.74);
      g.lineTo(S * 0.04, S * 0.74);
      g.fill();
      g.fillStyle = '#8b5a2e';
      g.beginPath();
      g.moveTo(S * 0.06, S * 0.42);
      g.lineTo(S * 0.32, S * 0.26);
      g.lineTo(S * 0.58, S * 0.42);
      g.fill();
      g.fillStyle = '#6a4024';
      g.fillRect(S * 0.08, S * 0.42, S * 0.48, S * 0.3);
      g.fillStyle = '#ecc96c';
      g.fillRect(S * 0.08, S * 0.64, S * 0.48, S * 0.08);
      g.font = `${S * 0.14}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('⭐', S * 0.32, S * 0.2);
    },
  });

  k.finish({
    emoji: '🌟',
    title: 'Empieza la Novena',
    message: 'Las seis figuras ya están en su lugar.',
    note: 'Cuatro actos: el pesebre vacío de noche; las seis figuras de fieltro que encajan con un toc de madera y una campanita y van sumando voces a la caja de música; las ovejitas que se salen (y vuelven solas si no las arrea) y la estrella que ella sube a la punta; y la luz que baja al pesebre con "Noche de paz" completa, con bajo y coro, mientras nieva. Secreto: tocar la mula 3 veces la hace rebuznar. Faltan las frases reales de cada figura (16a–16f). En el calendario: cada día hasta el 24 llega una figura nueva al pesebre del cuarto, y el Niño Dios llega en Nochebuena.',
  });
}
