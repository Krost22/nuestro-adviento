// Día 8 · ¿Dónde fue? — tocar (arrastrar el pin)
// Nuestra historia tiene lugares. Cuatro actos (PLAN-AAA.md, día 8):
//   1) El mapa: Cartagena pintada a mano (papel viejo, acuarela, murallas, el mar con olas y barquitos) y la
//      Torre del Reloj de la colección en su sitio.
//   2) Los recuerdos: sale una postal con la foto; ella arrastra el pin, que brilla más entre más cerca
//      (frío o caliente). Al soltarlo cae con rebote, suena un "tac" y sale una onda en el mapa. Al segundo
//      intento, el pin se acomoda solo con un "¡casi!".
//   3) El giro: el último recuerdo es futuro, "¿A dónde vamos después?". El mapa se desenrolla y ella pone el
//      pin del próximo viaje.
//   4) El recorrido: el coche de caballos va por todos los lugares en orden tendiendo el hilo rojo, y al
//      alejarse la cámara el hilo dibuja un corazón sobre la ciudad (momento firma). La Torre da la hora.
// Secreto: tocar el mar 5 veces hace saltar un delfín.

// PROVISIONAL: los lugares (x, y en el mapa de 400 × 600), en el orden de su historia.
const LUGARES = [
  { name: 'Torre del Reloj', x: 258, y: 300, emoji: '🕰️', memo: 'Donde nos vimos la primera vez', fecha: 'feb 2025' },
  { name: 'La muralla, al atardecer', x: 160, y: 222, emoji: '🌅', memo: 'El atardecer en que no paramos de hablar', fecha: 'mar 2025' },
  { name: 'Plaza de la Trinidad, Getsemaní', x: 283, y: 352, emoji: '🫓', memo: 'Las arepas de la plaza a medianoche', fecha: 'abr 2025' },
  { name: 'Castillo de San Felipe', x: 342, y: 300, emoji: '🏰', memo: 'La foto en la que salimos todos sudados', fecha: 'jun 2025' },
  { name: 'Playa de Bocagrande', x: 84, y: 500, emoji: '🏖️', memo: 'El día del viento loco', fecha: 'ago 2025' },
];
// PROVISIONAL: los viajes soñados (x, y en el mapa del mundo de 400 × 600)
const SUENOS = [
  { name: 'La nieve, en la Patagonia', x: 150, y: 470 },
  { name: 'París', x: 268, y: 168 },
  { name: 'San Andrés', x: 118, y: 262 },
  { name: 'Japón', x: 360, y: 210 },
];
// PROVISIONAL: la hora que da la Torre (una fecha especial: el día 14 a las 8)
const HORA = { h: 8, m: 14, dice: 'Las 8 y 14: el día que empezó todo' };

const MAPA = `
  <defs>
    <filter id="d08ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
    <radialGradient id="d08sea" cx="30%" cy="30%" r="90%"><stop offset="0" stop-color="#9fd8ea"/><stop offset=".6" stop-color="#7cc3dd"/><stop offset="1" stop-color="#5aa9c8"/></radialGradient>
    <pattern id="d08paper" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="none"/><circle cx="12" cy="18" r="1" fill="rgba(120,80,40,.08)"/><circle cx="44" cy="40" r="1.4" fill="rgba(120,80,40,.06)"/><path d="M0 30 q15 -3 30 0 t30 0" stroke="rgba(120,80,40,.04)" fill="none"/></pattern>
  </defs>
  <rect width="400" height="600" fill="url(#d08sea)"/>
  <g class="sea" opacity=".6">${[...Array(16)].map((_, i) => `<path d="M${(i * 53) % 260} ${30 + i * 36} q8 -6 16 0 t16 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</g>
  <g filter="url(#d08ink)">
    <path d="M268 0 L400 0 L400 600 L318 600 C300 540 330 480 312 430 C296 392 318 350 306 316 C294 276 312 220 292 170 C280 120 284 60 268 0 Z" fill="#efe0bf" stroke="#b89a6a" stroke-width="2"/>
    <path d="M152 330 C126 380 96 440 66 520 L46 592 L78 597 C104 524 136 452 178 346 Z" fill="#f4e7cc" stroke="#b89a6a" stroke-width="2"/>
    <path d="M246 318 L292 300 L322 336 L304 388 L254 380 Z" fill="#f9c9d5" stroke="#d99aab" stroke-width="2"/>
    <path d="M150 214 L198 172 L262 184 L284 238 L272 298 L216 330 L162 302 L140 258 Z" fill="#f7d7a3" stroke="#a87a4e" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="352" cy="150" rx="38" ry="26" fill="#9cc79a" stroke="#6f9a6d" stroke-width="2"/>
    <circle cx="342" cy="300" r="26" fill="#d9c18f" stroke="#a88a55" stroke-width="2"/>
  </g>
  ${[[150, 214], [198, 172], [262, 184], [284, 238], [272, 298], [216, 330], [162, 302], [140, 258]]
    .map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#a87a4e" transform="rotate(45 ${x} ${y})"/>`)
    .join('')}
  <g opacity=".75">${[...Array(18)].map((_, i) => `<rect x="${168 + (i % 6) * 16}" y="${206 + Math.floor(i / 6) * 28}" width="10" height="8" rx="1.5" fill="${['#f2a08f', '#f4cf6a', '#8fd3c8', '#b9a4dd'][i % 4]}"/>`).join('')}</g>
  <g fill="#5d8a4f" opacity=".8">${[[60, 560], [90, 470], [120, 400], [330, 520], [360, 440]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/><circle cx="${x + 6}" cy="${y - 3}" r="4"/>`).join('')}</g>
  <path d="M342 285 l-8 10 h16z M334 295 h16 v10 h-16z" fill="#a8783e"/>
  <g class="boats">
    <g class="boat" transform="translate(70 300)"><path d="M-12 0 h24 l-5 6 h-14z" fill="#8a4b3a"/><path d="M0 -16 v16 h-10z" fill="#fff"/><path d="M2 -12 v12 h8z" fill="#ffd1dc"/></g>
    <g class="boat" transform="translate(200 470)"><path d="M-10 0 h20 l-4 5 h-12z" fill="#2f6f8c"/><path d="M0 -13 v13 h-8z" fill="#fff"/></g>
  </g>
  <g font-family="Caveat, cursive" fill="#5a3a2a" font-weight="700">
    <text x="205" y="262" font-size="22" text-anchor="middle">Centro</text>
    <text x="290" y="404" font-size="18" text-anchor="middle">Getsemaní</text>
    <text x="102" y="455" font-size="19" text-anchor="middle" transform="rotate(-62 102 455)">Bocagrande</text>
    <text x="350" y="342" font-size="17" text-anchor="middle">San Felipe</text>
    <text x="352" y="186" font-size="17" text-anchor="middle">La Popa</text>
    <text x="80" y="150" font-size="26" text-anchor="middle" fill="#2c6f8c" font-style="italic">Mar Caribe</text>
  </g>
  <g transform="translate(40 60)"><circle r="16" fill="rgba(255,255,255,.6)"/><path d="M0 -12 L5 4 L0 0 L-5 4 Z" fill="#c2185b"/><text y="-17" font-size="11" text-anchor="middle" font-family="DM Mono" fill="#2c6f8c">N</text></g>
  <g class="tower"></g>
  <g class="dolphin" opacity="0"><path d="M-14 0 C-8 -10 8 -10 14 -2 L20 -6 L18 2 L14 1 C8 6 -6 6 -14 0Z" fill="#6f8fb0"/><path d="M-2 -7 l4 -6 l2 6z" fill="#6f8fb0"/></g>
  <g class="route"></g><g class="ripples"></g><g class="pins"></g><g class="cart"></g>
  <rect width="400" height="600" fill="url(#d08paper)" pointer-events="none"/>
`;
const MUNDO = `
  <rect width="400" height="600" fill="#f3e4c4"/>
  <rect width="400" height="600" fill="url(#d08sea2)" opacity=".55"/>
  <defs><radialGradient id="d08sea2" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#a9dcec"/><stop offset="1" stop-color="#6fb5d0"/></radialGradient></defs>
  <g fill="#e8d3a6" stroke="#a87a4e" stroke-width="2">
    <path d="M60 120 C110 90 170 110 160 160 C150 200 120 230 140 260 C150 300 120 330 130 370 C140 420 170 450 160 520 C150 560 130 570 120 540 C100 480 110 420 90 380 C70 330 40 280 50 220 C55 180 40 150 60 120Z"/>
    <path d="M230 100 C270 80 320 90 330 130 C340 170 300 180 280 220 C270 250 300 300 280 340 C260 380 240 360 230 320 C220 280 240 250 230 220 C220 180 200 130 230 100Z"/>
    <path d="M300 120 C340 110 380 140 385 190 C390 240 360 250 340 240 C320 230 300 200 300 170Z"/>
  </g>
  <g font-family="Caveat, cursive" font-weight="700" fill="#5a3a2a">
    <text x="200" y="50" font-size="30" text-anchor="middle">¿A dónde vamos después?</text>
  </g>
  <g class="dreams"></g><g class="route2"></g><g class="pins2"></g>
`;

export default async function (k) {
  const { rand, clamp } = k;
  const { w, h } = k.size();
  const NS = 'http://www.w3.org/2000/svg';
  const calm = () => k.quality.reduceMotion;
  const qH = Math.min(132, h * 0.17);
  const mapTop = qH + 70;
  const mapBottom = h - 40;

  k.css(`
    .d08 { color:#3b2230; overflow:hidden; background: ${k.craft.css('papel', '#e9d7b0', 60)}; }
    .d08 .g-say { background:rgba(70,40,20,.68); }
    .d08-map, .d08-world { position:absolute; left:8px; right:8px; top:${mapTop}px; height:${mapBottom - mapTop}px; width:calc(100% - 16px);
      border-radius:6px; box-shadow: 0 10px 26px rgba(70,40,20,.3), inset 0 0 0 2px rgba(120,80,40,.25); touch-action:none; background:#86cde6; }
    .d08-world { clip-path: inset(0 100% 0 0); }
    .d08-card { position:absolute; left:14px; right:14px; top:58px; height:${qH}px; z-index:5; display:flex; gap:12px; align-items:center; padding:9px;
      border-radius:6px; background:#fffaf0; box-shadow:0 10px 26px rgba(70,40,20,.3); transform-origin:50% 0; }
    .d08-card::after { content:''; position:absolute; right:10px; top:8px; width:30px; height:36px; border:2px dashed #d99aab; border-radius:3px; opacity:.7; }
    .d08-card img { height:100%; aspect-ratio:1; flex:none; border-radius:3px; object-fit:cover; box-shadow:0 2px 5px rgba(0,0,0,.2); }
    .d08-card .t { min-width:0; padding-right:34px; }
    .d08-card small { display:block; font:600 11px var(--mono); letter-spacing:.12em; color:#a0435f; }
    .d08-card b { display:block; margin:3px 0 2px; font:700 21px/1.05 var(--hand); }
    .d08-card p { margin:0; font-size:14px; line-height:1.25; color:rgba(59,34,48,.8); }
    .d08-pin { position:absolute; left:0; top:0; z-index:8; width:34px; height:44px; margin:-44px 0 0 -17px; touch-action:none; cursor:grab; }
    .d08-pin svg { width:100%; height:100%; overflow:visible; filter:drop-shadow(0 4px 3px rgba(0,0,0,.3)); }
    .d08-pin .halo { transition: opacity .15s; }
    .d08-tray { position:absolute; z-index:7; right:18px; width:60px; height:60px; margin-top:-30px; border-radius:50%;
      background:rgba(255,250,240,.85); box-shadow:0 4px 12px rgba(70,40,20,.3), inset 0 0 0 2px #e2b8c4; pointer-events:none; }
    .d08-medal { position:absolute; z-index:9; border-radius:50%; overflow:hidden; touch-action:none;
      background: radial-gradient(circle at 50% 38%, #fff, #f0e2c2 72%); box-shadow:0 0 0 6px #fffaf0, 0 0 0 8px #c9a46a, 0 16px 34px rgba(70,40,20,.4); }
  `);

  // ---------- Música, actos, mensajes ----------
  const music = k.music({ key: 'C', mode: 'mayor', bpm: 90, style: 'caja', level: 1 });
  const acts = k.acts(['El mapa', 'Los recuerdos', 'Después', 'El recorrido']);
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

  // ---------- El mapa ----------
  const mkSvg = (cls, html) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 400 600');
    s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    s.classList.add(cls);
    s.innerHTML = html;
    k.root.appendChild(s);
    return s;
  };
  const svg = mkSvg('d08-map', MAPA);
  const $ = (sel, root = svg) => root.querySelector(sel);
  const pinsG = $('.pins');
  const routeG = $('.route');
  const ripplesG = $('.ripples');
  // la cámara del mapa: el viewBox se acerca y se aleja con suavidad
  const camV = { x: 0, y: 0, w: 400, h: 600 };
  const applyCam = (s = svg, v = camV) => s.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  const zoomTo = (x, y, z, dur = 1) => k.to(camV, { x: x - 200 / z, y: y - 300 / z, w: 400 / z, h: 600 / z, duration: calm() ? dur * 0.5 : dur, ease: 'power2.inOut', onUpdate: () => applyCam() });
  k.fromTo(svg, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' });
  k.material('papel').play(0.6);
  // olas y barquitos que se mecen
  k.to($('.sea'), { x: 10, duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  svg.querySelectorAll('.boat').forEach((b, i) => k.to(b, { rotation: i ? 6 : -6, svgOrigin: '0 0', duration: 1.6 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  // la Torre del Reloj de la colección, en su sitio
  const towerG = $('.tower');
  k.piece
    .photo()
    .then((ph) => {
      if (!k.alive || !ph) return;
      const tw = 34;
      const th = (tw * ph.h) / ph.w;
      towerG.innerHTML = `<ellipse cx="258" cy="${300}" rx="13" ry="4" fill="rgba(70,40,20,.3)"/><image href="${ph.url}" x="${258 - tw / 2}" y="${300 - th + 3}" width="${tw}" height="${th}"/>`;
      k.from(towerG, { opacity: 0, y: -10, duration: 0.6 });
    })
    .catch(() => {});

  const toMap = (sx, sy, s = svg) => {
    const p = s.createSVGPoint();
    const o = k.root.getBoundingClientRect();
    p.x = sx + o.left;
    p.y = sy + o.top;
    return p.matrixTransform(s.getScreenCTM().inverse());
  };
  const toScreen = (x, y, s = svg) => {
    const p = s.createSVGPoint();
    p.x = x;
    p.y = y;
    const r = p.matrixTransform(s.getScreenCTM());
    const o = k.root.getBoundingClientRect();
    return { x: r.x - o.left, y: r.y - o.top };
  };

  // Secreto: 5 toques al mar → un delfín salta
  let seaTaps = [];
  const isLand = (el) => el.closest('[filter]') || el.tagName === 'text' || el.tagName === 'image';
  k.on(svg, 'pointerdown', (e) => {
    if (isLand(e.target) || dragging) return;
    const now = performance.now();
    seaTaps = seaTaps.filter((t) => now - t < 3000);
    seaTaps.push(now);
    const p = toMap(k.pt(e).x, k.pt(e).y);
    ripple(p.x, p.y, '#ffffff');
    k.material('agua').play(0.4);
    if (seaTaps.length >= 5) {
      seaTaps = [];
      const d = $('.dolphin');
      k.set(d, { opacity: 1, attr: { transform: `translate(${p.x - 30} ${p.y}) rotate(-40)` } });
      const o = { t: 0 };
      k.to(o, {
        t: 1,
        duration: 1.3,
        ease: 'none',
        onUpdate: () => d.setAttribute('transform', `translate(${p.x - 30 + o.t * 60} ${p.y - Math.sin(o.t * Math.PI) * 50}) rotate(${-40 + o.t * 80})`),
        onComplete: () => {
          k.set(d, { opacity: 0 });
          ripple(p.x + 30, p.y, '#ffffff');
          k.material('agua').play(1);
        },
      });
      k.sfx('boop');
      blurt('¡Un delfín! 🐬');
    }
  });
  const ripple = (x, y, color = '#c2185b', g = ripplesG) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', color);
    c.setAttribute('stroke-width', '2');
    c.setAttribute('r', '2');
    c.setAttribute('opacity', '0.9');
    g.appendChild(c);
    k.to(c, { attr: { r: 26, opacity: 0 }, duration: 0.8, ease: 'power2.out', onComplete: () => c.remove() });
  };
  const PIN = (color, label = '') =>
    `<path d="M0 0 C-4 -8 -12 -12 -12 -20 A12 12 0 1 1 12 -20 C12 -12 4 -8 0 0Z" fill="${color}" stroke="#fff" stroke-width="2.5"/><text y="-15.5" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${label}</text>`;
  const placePin = (x, y, color, label, g = pinsG) => {
    const p = document.createElementNS(NS, 'g');
    p.setAttribute('transform', `translate(${x} ${y})`);
    p.innerHTML = `<g class="drop">${PIN(color, label)}</g>`;
    g.appendChild(p);
    k.from(p.querySelector('.drop'), { y: -30, duration: 0.5, ease: 'bounce.out' });
    return p;
  };

  // ---------- El pin que se arrastra (frío o caliente) ----------
  const trayY = mapBottom - 40;
  const tray = k.el('div', 'd08-tray');
  tray.style.top = `${trayY}px`;
  const pinEl = k.el(
    'div',
    'd08-pin',
    k.root,
    `<svg viewBox="-17 -44 34 44"><circle class="halo" cx="0" cy="-20" r="22" fill="rgba(255,214,120,.8)" opacity="0"/>${PIN('#e2477f', '♥')}</svg>`
  );
  const halo = pinEl.querySelector('.halo');
  const home = { x: w - 48, y: trayY + 22 };
  k.set(pinEl, { x: home.x, y: home.y });
  let dragging = false;
  let target = null; // { x, y } en el mapa
  let onDrop = null;
  let curSvg = svg;
  let tickT = 0;
  const OFF = 34; // la punta del pin queda arriba del dedo, para verla
  k.drag(pinEl, {
    start: () => {
      if (!onDrop) return false;
      dragging = true;
      k.material('metal').play(0.3);
      k.haptic('toque');
      lesson?.progress();
    },
    move: (p) => {
      k.set(pinEl, { x: p.x, y: p.y - OFF, rotation: 0 });
      if (!target) return;
      const m = toMap(p.x, p.y - OFF, curSvg);
      const d = Math.hypot(m.x - target.x, m.y - target.y);
      const heat = clamp(1 - d / 220, 0, 1);
      halo.setAttribute('opacity', (heat * heat).toFixed(2));
      halo.setAttribute('r', (16 + heat * 14).toFixed(1));
      // un latido que se acelera entre más cerca (caliente)
      const now = performance.now();
      if (now - tickT > 620 - heat * 470) {
        tickT = now;
        k.tine(72 + Math.round(heat * 12), { gain: 0.02 + heat * 0.04, decay: 0.5 });
        if (heat > 0.7) k.haptic('suave');
      }
    },
    end: (p) => {
      dragging = false;
      halo.setAttribute('opacity', '0');
      const m = toMap(p.x, p.y - OFF, curSvg);
      const fn = onDrop;
      fn?.(m, p);
    },
  });
  const pinHome = () => k.to(pinEl, { x: home.x, y: home.y, rotation: 0, duration: 0.45, ease: 'back.out(1.6)' });
  // Esperar a que suelte el pin; devuelve dónde (en el mapa)
  const waitDrop = () =>
    new Promise((resolve) => {
      onDrop = (m, p) => {
        onDrop = null;
        resolve({ m, p });
      };
    });
  // el pin cae con rebote donde lo soltó
  const dropAt = async (m, g = pinsG, s = svg, color = '#e2477f', label = '♥') => {
    k.set(pinEl, { opacity: 0 });
    const pin = placePin(m.x, m.y, color, label, g);
    await k.wait(260);
    k.material('madera').play(0.7);
    k.haptic('clic');
    ripple(m.x, m.y, color, s === svg ? ripplesG : g);
    return pin;
  };

  // Para las pruebas automáticas: dónde está el pin y a dónde va
  k.root.__bot = { pin: () => k.center(pinEl), target: () => target && toScreen(target.x, target.y, curSvg), dream: (i) => toScreen(SUENOS[i].x, SUENOS[i].y, curSvg), off: OFF, medal: () => document.querySelector('.d08-medal') && k.center(document.querySelector('.d08-medal')) };

  // ---------- La postal ----------
  const card = k.el('div', 'd08-card');
  card.style.opacity = '0';
  const showCard = (html) => {
    card.innerHTML = html;
    k.material('papel').play(0.5);
    return k.fromTo(card, { opacity: 0, rotationX: -70, y: -20 }, { opacity: 1, rotationX: 0, y: 0, duration: 0.6, ease: 'back.out(1.4)' });
  };
  const photo = (L) => L.src ?? k.photo(L.memo, L.emoji, { w: 300, h: 300, caption: false });

  // ---------- Acto 2: los recuerdos ----------
  await k.wait(700);
  await acts.go(1, { barrido: false });
  let lesson = null;
  const placed = [];
  for (let i = 0; i < LUGARES.length; i++) {
    const L = LUGARES[i];
    await showCard(`<img src="${photo(L)}" alt=""><div class="t"><small>RECUERDO ${i + 1} DE ${LUGARES.length}</small><b>¿Dónde fue esto?</b><p>«${L.memo}»</p></div>`);
    tell('Arrastra el pin hasta donde fue 📍');
    k.set(pinEl, { opacity: 1 });
    pinHome();
    target = { x: L.x, y: L.y };
    if (i === 0)
      lesson = k.teach({
        verbo: '¡Arrastra!',
        objeto: pinEl,
        mano: () => ({ x: home.x, y: home.y, icon: '👆', dx: -w * 0.35, dy: -h * 0.2 }),
        alAtascarse: () => onDrop?.({ x: L.x + 8, y: L.y + 6 }, null),
      });
    let tries = 0;
    let at = null;
    while (!at) {
      const { m } = await waitDrop();
      tries++;
      const d = Math.hypot(m.x - L.x, m.y - L.y);
      if (d < 46 * (1 + k.assist.level * 0.3)) at = m;
      else if (tries >= 2) {
        // al segundo intento el pin se acomoda solo: "¡casi!"
        k.set(pinEl, { opacity: 0 });
        const pin = placePin(m.x, m.y, '#e2477f', '♥');
        blurt('¡Casi! Era aquí 😉');
        await k.to(pin, { attr: { transform: `translate(${L.x} ${L.y})` }, duration: 0.7, ease: 'power2.inOut' });
        pin.remove();
        at = { x: L.x, y: L.y };
      } else {
        k.assist.fail();
        k.material('papel').play(0.3);
        blurt(d < 120 ? '¡Tibio! Más cerquita 🔥' : 'Frío, frío… ❄️ prueba otra vez');
        pinHome();
      }
    }
    lesson?.done();
    k.assist.progress();
    // el pin se clava en el lugar exacto
    await dropAt({ x: L.x, y: L.y });
    placed.push({ x: L.x, y: L.y });
    k.combo.hit();
    k.fx.emit('corazon', toScreen(L.x, L.y).x, toScreen(L.x, L.y).y - 20, { n: 8, size: 16, spread: 50, up: 60 });
    k.haptic('exito');
    music.level(Math.min(4, 1 + Math.ceil((i + 1) / 2)));
    // el hilo rojo va del lugar anterior a este
    if (i > 0) {
      const a = LUGARES[i - 1];
      const ln = document.createElementNS(NS, 'path');
      const mx = (a.x + L.x) / 2 + (L.y - a.y) * 0.2;
      const my = (a.y + L.y) / 2 - (L.x - a.x) * 0.2;
      ln.setAttribute('d', `M${a.x} ${a.y} Q${mx} ${my} ${L.x} ${L.y}`);
      ln.setAttribute('fill', 'none');
      ln.setAttribute('stroke', '#d3243d');
      ln.setAttribute('stroke-width', '2');
      ln.setAttribute('stroke-dasharray', '3 5');
      ln.setAttribute('opacity', '.7');
      routeG.appendChild(ln);
    }
    // se acerca al lugar y la postal dice dónde fue
    zoomTo(L.x, L.y, 1.6, 0.9);
    await showCard(`<img src="${photo(L)}" alt=""><div class="t"><small>${L.fecha.toUpperCase()}</small><b>${L.name}</b><p>«${L.memo}»</p></div>`);
    await k.wait(2200);
    zoomTo(200, 300, 1, 0.8);
    await k.wait(500);
  }
  target = null;

  // ---------- Acto 3: ¿a dónde vamos después? ----------
  await acts.go(2, { titulo: 'El futuro' });
  k.to(card, { opacity: 0, y: -20, duration: 0.4 });
  tell('El último recuerdo todavía no ha pasado… 🌍');
  const world = mkSvg('d08-world', MUNDO);
  const dreamsG = $('.dreams', world);
  SUENOS.forEach((s) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<circle cx="${s.x}" cy="${s.y}" r="9" fill="rgba(226,71,127,.25)" stroke="#e2477f" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${s.x}" y="${s.y + 24}" font-family="Caveat, cursive" font-weight="700" font-size="17" fill="#5a3a2a" text-anchor="middle">${s.name}</text>`;
    dreamsG.appendChild(g);
  });
  // el mapa se desenrolla como un pergamino
  k.material('papel').play(1);
  k.sfx('swish');
  await k.to(world, { clipPath: 'inset(0 0% 0 0)', duration: calm() ? 0.6 : 1.3, ease: 'power2.inOut' });
  curSvg = world;
  tell('¿A dónde vamos después? Pon el pin 📍');
  k.set(pinEl, { opacity: 1 });
  pinHome();
  const dlesson = k.teach({
    verbo: '¡Escoge!',
    objeto: pinEl,
    mano: () => ({ x: home.x, y: home.y, icon: '👆', dx: -w * 0.4, dy: -h * 0.25 }),
    alAtascarse: () => onDrop?.({ x: SUENOS[0].x, y: SUENOS[0].y }, null),
  });
  const { m: dm } = await waitDrop();
  dlesson.done();
  const dream = SUENOS.reduce((a, b) => (Math.hypot(b.x - dm.x, b.y - dm.y) < Math.hypot(a.x - dm.x, a.y - dm.y) ? b : a));
  await dropAt({ x: dream.x, y: dream.y }, $('.pins2', world), world, '#f5b82e', '✈');
  k.fx.emit('estrella', toScreen(dream.x, dream.y, world).x, toScreen(dream.x, dream.y, world).y - 20, { n: 12, size: 18, spread: 70, up: 70 });
  music.sting('logro');
  k.haptic('exito');
  tell(`¡${dream.name}! Prometido ✈️`);
  await k.wait(2600);
  // el mapa se vuelve a enrollar
  k.material('papel').play(0.8);
  await k.to(world, { clipPath: 'inset(0 0 0 100%)', duration: 1, ease: 'power2.inOut' });
  world.remove();
  curSvg = svg;
  pinEl.remove();
  tray.remove();

  // ---------- Acto 4: el recorrido y el corazón ----------
  await acts.go(3, { barrido: false });
  standing = '';
  sayTok++;
  k.hush();
  // el coche de caballos (en coordenadas del mapa)
  const cartG = $('.cart');
  cartG.innerHTML = `<g class="c"><ellipse cx="0" cy="6" rx="16" ry="3" fill="rgba(0,0,0,.2)"/>
    <path d="M2 -8 h12 v8 h-12z" fill="#c2185b"/><path d="M0 -12 h16 l-2 4 h-12z" fill="#7a1f45"/>
    <circle cx="5" cy="2" r="4" fill="none" stroke="#3a2418" stroke-width="1.6"/><circle cx="13" cy="2" r="4" fill="none" stroke="#3a2418" stroke-width="1.6"/>
    <path d="M-16 -4 h12 l3 -6 l4 -1 l-1 4 l-3 3 v6 h-2 v-4 h-8 v4 h-2 v-4 h-1z" fill="#f2efe6" stroke="#8a7a6a" stroke-width=".8"/>
    <path d="M-2 -10 l-4 4" stroke="#3a2418" stroke-width="1.2"/></g>`;
  const cart = cartG.firstChild;
  const tour = document.createElementNS(NS, 'path');
  const P = LUGARES.map((L) => [L.x, L.y]);
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length; i++) {
    const [ax, ay] = P[i - 1];
    const [bx, by] = P[i];
    d += ` Q${(ax + bx) / 2 + (by - ay) * 0.2} ${(ay + by) / 2 - (bx - ax) * 0.2} ${bx} ${by}`;
  }
  tour.setAttribute('d', d);
  tour.setAttribute('fill', 'none');
  tour.setAttribute('stroke', '#d3243d');
  tour.setAttribute('stroke-width', '3');
  tour.setAttribute('stroke-linecap', 'round');
  routeG.innerHTML = '';
  routeG.appendChild(tour);
  const len = tour.getTotalLength();
  tour.style.strokeDasharray = `${len}`;
  tour.style.strokeDashoffset = `${len}`;
  zoomTo(220, 330, 1.25, 1);
  const hoof = k.wait(0);
  void hoof;
  let hoofOn = true;
  const hooves = async () => {
    let i = 0;
    while (hoofOn && k.alive) {
      k.material('madera').play(i % 2 ? 0.35 : 0.5);
      i++;
      await k.wait(170);
    }
  };
  hooves();
  const o = { s: 0 };
  let nextStop = 1;
  await k.to(o, {
    s: 1,
    duration: calm() ? 4 : 7,
    ease: 'none',
    onUpdate: () => {
      const L = o.s * len;
      tour.style.strokeDashoffset = `${len - L}`;
      const p = tour.getPointAtLength(L);
      const p2 = tour.getPointAtLength(Math.min(len, L + 1));
      cart.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${p2.x < p.x ? 1 : -1} 1)`);
      // en cada lugar, campanita y corazones
      if (nextStop < P.length) {
        const [sx, sy] = P[nextStop];
        if (Math.hypot(p.x - sx, p.y - sy) < 4) {
          nextStop++;
          k.material('campana').play(0.6);
          const sp = toScreen(sx, sy);
          k.fx.emit('corazon', sp.x, sp.y - 16, { n: 5, size: 14, spread: 30, up: 40 });
        }
      }
    },
  });
  hoofOn = false;
  // Momento firma: la cámara se aleja y el hilo dibuja un corazón sobre la ciudad
  const cx = 222;
  const cy = 300;
  const hs = 9.5;
  let hd = '';
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.06) {
    const x = cx + 16 * Math.sin(a) ** 3 * hs;
    const y = cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * hs;
    hd += `${hd ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  const hp = document.createElementNS(NS, 'path');
  hp.setAttribute('d', hd + 'Z');
  hp.setAttribute('fill', 'rgba(211,36,61,.06)');
  hp.setAttribute('stroke', '#d3243d');
  hp.setAttribute('stroke-width', '3.5');
  hp.setAttribute('stroke-linejoin', 'round');
  routeG.appendChild(hp);
  const hl = hp.getTotalLength();
  hp.style.strokeDasharray = `${hl}`;
  hp.style.strokeDashoffset = `${hl}`;
  zoomTo(220, 310, 0.92, 2.2);
  const sc = toScreen(cx, cy);
  const firma = k.juice.firma({ x: sc.x, y: sc.y, color: '#ff8fb1', kinds: ['corazon', 'chispa'] });
  k.to(hp.style, { strokeDashoffset: 0, duration: calm() ? 1.2 : 2.4, ease: 'power1.inOut' });
  k.material('lana').play(0.8);
  await firma;
  await k.wait(1300);
  music.sting('final');

  // La Torre del Reloj da la hora (en 3D, de la colección)
  const MD = Math.min(w * 0.5, 200);
  const medal = k.el('div', 'd08-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${w / 2 - MD / 2}px`, top: `${Math.max(70, mapTop - 20)}px` });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.3, pitch: 0.1, distance: 0.9 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.fromTo(medal, { scale: 0, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.7)' });
    viewer.tap();
  } else medal.remove();
  const strikes = HORA.h > 12 ? HORA.h - 12 : HORA.h;
  for (let i = 0; i < strikes; i++) k.sfx('dong', { delay: 0.6 + i * 0.75, gain: i === strikes - 1 ? 1 : 0.8 });
  tell(HORA.dice);
  await k.wait(1200 + strikes * 750);
  if (viewer) tell('Tócala: es la de tu colección 🕰️');
  if (viewer)
    await new Promise((resolve) => {
      let done = false;
      k.on(medal, 'pointerdown', (e) => {
        e.stopPropagation();
        if (done) return;
        done = true;
        k.sfx('dong', { gain: 0.6 });
        k.wait(1500).then(resolve);
      });
      k.wait(6000).then(resolve);
    });

  // Recuerdo para el 24: el mapa con el recorrido y el corazón
  try {
    zoomTo(200, 300, 1, 0.01);
    const xml = new XMLSerializer().serializeToString(svg).replace('d08-map', '');
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    const im = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const sv = document.createElement('canvas');
    sv.width = 300;
    sv.height = 450;
    sv.getContext('2d').drawImage(im, 0, 0, 300, 450);
    k.souvenir(sv, { label: '¿Dónde fue?' });
  } catch (err) {
    console.warn('Sin recuerdo del mapa', err);
  }

  k.finish({
    emoji: '🗺️',
    title: 'Nuestro mapa',
    message: `Cada rincón de esta ciudad ya tiene algo de nosotros.\nY el próximo: ${dream.name}.`,
    note: 'Cuatro actos: el mapa pintado con la Torre de la colección, los recuerdos con el pin (frío o caliente; al segundo intento se acomoda solo), el próximo viaje en el mapa del mundo, y el coche de caballos tendiendo el hilo rojo que termina en un corazón; la Torre da la hora. Secreto: tocar el mar 5 veces. Para la versión final: de 5 a 8 lugares con foto, recuerdo y fecha, los viajes soñados y la hora especial.',
  });
}
