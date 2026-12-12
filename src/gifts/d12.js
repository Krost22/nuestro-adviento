// Día 12 · Tráela a la orilla — inclinar
// Un mensaje que viaja hasta ti. La botella de la colección (amor en una botella) flota desde el primer segundo.
// Cuatro actos (PLAN-AAA.md, día 12):
//   1) Mar abierto al atardecer: la botella flota con vaivén; se mueve inclinando (centro calibrado) o con el dedo.
//   2) Los arrecifes: corrientes visibles (líneas de espuma) y medusas que brillan cuando oscurece.
//   3) La tormenta: llovizna y relámpagos suaves; después la calma y unos delfines que la acompañan.
//   4) La orilla: llega y aparecen huellas en la arena de alguien que la esperaba (momento firma).
//      Ella jala el corcho (tensión y ¡pop! con espuma) y desenrolla la carta escrita a mano. Al final, la
//      botella en 3D.
// Sin frustración: las rocas empujan suave y, si va atascada, las corrientes la ayudan.
// Secreto: tocar una medusa la ilumina y canta una nota.

// La carta que llegó por el mar (aprobada por Eduardo el 11 dic).
const CARTA = `Hola, mi amor:

Te escribo desde el mar, dentro de una botella que flotó mucho para llegar a ti.

Cada día contigo es mi lugar favorito, aunque no siempre lo diga. Gracias por cruzar conmigo tantas olas y tantas calmas.

Cierra los ojos un segundo: ahí estoy yo, sonriendo.

Te ama tu amorcito`;

const K1 = 6; // aceleración por grado de inclinación (px/s²)
const RADIO = 20; // radio de la botella para chocar con las rocas

export default async function (k) {
  const { clamp } = k;
  const cv = k.canvas();
  const c = cv.ctx;
  const BT = Math.max(70, Math.round(cv.h * 0.12)); // arriba de la botella grande
  const PT = Math.round(cv.h * 0.16); // arriba de la carta

  k.css(`
    .d12 { background:#2d1f5c; }
    .d12-hud { position:absolute; left:14px; right:14px; top:62px; z-index:2; pointer-events:none; text-align:center;
      font:600 12px var(--mono); color:rgba(255,255,255,.9); text-shadow:0 1px 3px rgba(0,0,0,.6); }
    .d12-hud .bar { height:6px; margin-bottom:6px; border-radius:4px; background:rgba(255,255,255,.25); overflow:hidden; }
    .d12-hud i { display:block; height:100%; transform-origin:0 50%; transform:scaleX(0); background:linear-gradient(90deg,#ffd166,#ff8fb4); }
    .d12-beach { position:absolute; inset:0; z-index:3; opacity:0; background:linear-gradient(180deg,#ffb27a 0%,#f6c39b 34%,#f3d7b0 60%); }
    .d12-sand { position:absolute; left:0; right:0; bottom:0; height:26%; background:linear-gradient(180deg,#f6dcaa,#e0b07c); box-shadow:0 -4px 0 #fff4e2; }
    .d12-bottle { position:absolute; left:50%; top:${BT}px; width:160px; height:440px; margin-left:-80px; }
    .d12-bottle svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
    .d12-bottle::after { content:''; position:absolute; left:-10px; right:-10px; bottom:-16px; height:16px; border-radius:50%; background:rgba(90,40,20,.28); filter:blur(3px); }
    .d12-cork { position:absolute; left:56px; top:50px; width:48px; height:38px; border-radius:9px;
      background:repeating-linear-gradient(90deg,#d9a46c 0 4px,#b98050 4px 7px); box-shadow:inset 0 -4px 0 rgba(0,0,0,.18), 0 4px 8px rgba(0,0,0,.3);
      cursor:grab; touch-action:none; }
    .d12-cork::before { content:''; position:absolute; inset:-14px; }
    .d12-paper { position:absolute; left:0; right:0; margin:0 auto; top:${PT}px; width:min(320px, calc(100% - 28px)); height:46px; z-index:12;
      overflow:hidden; border-radius:10px; transform-origin:50% 0; font-size:21px; line-height:32px; touch-action:none;
      background:#fffaf2 repeating-linear-gradient(180deg, transparent 0 31px, rgba(194,24,91,.12) 31px 32px); }
    .d12-paper p { margin:0; padding:18px 22px; white-space:pre-wrap; font:700 24px/32px var(--hand); color:#3b2230; }
    .d12-foot { position:absolute; width:14px; height:24px; margin:-12px -7px; border-radius:50% 50% 45% 45%; opacity:0; background:rgba(150,100,60,.55);
      box-shadow: 0 -15px 0 -4px rgba(150,100,60,.5); }
    .d12-medal { position:absolute; z-index:14; border-radius:50%; overflow:hidden; touch-action:none;
      background: radial-gradient(circle at 50% 40%, #fff6ea, #f3d7b0 75%); box-shadow:0 0 0 6px #fffaf2, 0 0 0 8px #e0b07c, 0 16px 34px rgba(90,40,20,.35); }
  `);

  // ---------- El viaje: tres tramos de mar, cada uno con lo suyo ----------
  // Cada mapa: rocas [x, y, radio], medusas [x, y, vaivén, velocidad] y estrellas de mar [x, y] (fracciones de la pantalla).
  const TRAMOS = ['Mar abierto', 'Los arrecifes', 'La bahía'];
  const MAPAS = [
    { rocks: [[0.22, 0.52, 24], [0.76, 0.6, 30], [0.45, 0.78, 22]], jelly: [], stars: [[0.5, 0.5], [0.18, 0.72], [0.8, 0.84]] },
    {
      rocks: [[0.16, 0.16, 26], [0.52, 0.2, 22], [0.86, 0.3, 28], [0.3, 0.46, 30], [0.7, 0.56, 24], [0.14, 0.72, 22], [0.54, 0.8, 28], [0.9, 0.84, 20]],
      jelly: [[0.5, 0.36, 0.3, 0.9]],
      stars: [[0.33, 0.1], [0.88, 0.5], [0.32, 0.66]],
    },
    { rocks: [[0.25, 0.14, 22], [0.75, 0.3, 26], [0.4, 0.5, 20]], jelly: [[0.5, 0.22, 0.34, 1.1], [0.5, 0.42, 0.3, -0.8], [0.5, 0.6, 0.26, 1.3]], stars: [[0.55, 0.1], [0.2, 0.34], [0.82, 0.5]] },
  ];
  const TOTAL = MAPAS.reduce((n, m) => n + m.stars.length, 0);
  let stage = 0;
  let rocks = [];
  let jelly = [];
  let stars = [];
  let got = 0;
  const lastStage = () => stage === TRAMOS.length - 1;
  const horizon = () => (stage === 0 ? cv.h * 0.3 : -40); // solo el primer tramo tiene cielo
  const shore = () => (lastStage() ? cv.h * 0.8 : cv.h + 80); // solo el último tiene playa
  const loadStage = (n) => {
    stage = n;
    const m = MAPAS[n];
    rocks = m.rocks.map(([fx, fy, r]) => ({ x: fx * cv.w, y: fy * cv.h, r, hit: -9 }));
    jelly = m.jelly.map(([fx, fy, range, sp]) => ({ cx: fx * cv.w, x: fx * cv.w, y: fy * cv.h, range: range * cv.w, sp, r: 17, hit: -9 }));
    stars = m.stars.map(([fx, fy]) => ({ x: fx * cv.w, y: fy * cv.h, got: false, p: Math.random() * 6 }));
  };
  loadStage(0);
  const calm = () => k.quality.reduceMotion;
  const music = k.music({ key: 'D', mode: 'mayor', bpm: 76, style: 'noche', level: 1 });
  const acts = k.acts(['Mar abierto', 'Los arrecifes', 'La tormenta', 'La orilla']);
  acts.go(0, { barrido: false });
  // la botella de la colección (su foto, que se mece en el agua)
  let bottleImg = null;
  k.piece
    .photo()
    .then((ph) => {
      if (!ph) return;
      const im = new Image();
      im.onload = () => (bottleImg = im);
      im.src = ph.url;
    })
    .catch(() => {});
  // las olas: su ruido sube con el viento
  const sea = k.noiseLoop({ type: 'lowpass', f: 700, q: 0.5 });
  sea.set(0.02);
  // tormenta (acto 3) y delfines
  let storm = 0;
  let flashT = 3;
  let flash = 0;
  const dolphins = [];
  let calmSaid = false;
  let stuckT = 0;
  let bestY = 0;
  const bot = { x: cv.w / 2, y: cv.h * 0.4, vx: 0, vy: 0 };
  const pose = { rot: 0 };
  let phase = 'sea'; // 'sea' | 'beach'
  let landed = false;
  let mode = null; // 'motion' | 'finger', se sabe después de preguntar
  let arriveRes;
  const arrived = new Promise((r) => (arriveRes = r));
  const wipe = { a: 0 }; // espuma que cubre la pantalla al pasar de tramo
  let gust = 0; // viento en contra: segundos que le quedan
  let nextGust = 6;
  let gustSaid = false;

  const hud = k.el('div', 'd12-hud', k.root, '<div class="bar"><i></i></div><span></span>');
  const hudBar = hud.querySelector('i');
  const hudTxt = hud.querySelector('span');
  const setHud = () => {
    const top = Math.max(horizon(), 0);
    const bottom = lastStage() ? shore() : cv.h - 40;
    const p = (stage + clamp((bot.y - top) / (bottom - top), 0, 1)) / TRAMOS.length;
    hudBar.style.transform = `scaleX(${p})`;
    hudTxt.textContent = `Tramo ${stage + 1} de ${TRAMOS.length} · ${TRAMOS[stage]} · ⭐ ${got}/${TOTAL}`;
  };

  // Control con el dedo (si no hay movimiento): la botella sigue al dedo con un resorte
  let tilt = null;
  let tx = bot.x;
  let ty = bot.y;
  let fingerOn = false;

  k.on(k.root, 'pointerdown', (e) => {
    if (phase !== 'sea' || mode === 'motion') return;
    fingerOn = true;
    const p = k.pt(e);
    tx = p.x;
    ty = p.y;
  });
  k.on(k.root, 'pointermove', (e) => {
    if (!fingerOn || phase !== 'sea') return;
    const p = k.pt(e);
    tx = p.x;
    ty = p.y;
  });
  const soltar = () => {
    fingerOn = false;
    tx = bot.x;
    ty = bot.y;
  };
  k.on(k.root, 'pointerup', soltar);
  k.on(k.root, 'pointercancel', soltar);

  const nextStage = () => {
    loadStage(stage + 1);
    acts.go(stage, { barrido: false });
    music.level(stage + 1);
    if (stage === 2) {
      storm = 1;
      k.say('Llovizna… aguanta, ya pasa 🌧️', { keep: false });
    }
    bot.y = 34;
    bot.vy = 70;
    if (!fingerOn) ty = bot.y + 60;
    wipe.a = 1;
    k.to(wipe, { a: 0, duration: 0.8, ease: 'power1.out' });
    k.sfx('waves', { gain: 0.6 });
    k.buzz(15);
    k.say(`Tramo ${stage + 1} de ${TRAMOS.length}: ${TRAMOS[stage].toLowerCase()} 🌊`, { keep: false });
    nextGust = 5;
  };
  // Choque redondo: empuja la botella hacia afuera y rebota (bounce: qué tanto)
  const bump = (o, radius, bounce, t, sound) => {
    const dx = bot.x - o.x;
    const dy = bot.y - o.y;
    const d = Math.hypot(dx, dy) || 0.001;
    const min = RADIO + radius;
    if (d >= min) return;
    const nx = dx / d;
    const ny = dy / d;
    bot.x = o.x + nx * min;
    bot.y = o.y + ny * min;
    const vn = bot.vx * nx + bot.vy * ny;
    if (vn < 0) {
      bot.vx -= bounce * vn * nx;
      bot.vy -= bounce * vn * ny;
    }
    if (t - o.hit > 0.4) {
      o.hit = t;
      k.material(sound).play(0.6, { pan: (bot.x / cv.w) * 2 - 1 });
      k.haptic('golpe');
      k.assist.fail();
    }
  };

  const fisica = (dt, t) => {
    const W = cv.w;
    const H = cv.h;
    const hz = horizon();
    const orilla = shore();

    let ax;
    let ay;
    if (mode === 'motion') {
      ax = (tilt?.x ?? 0) * K1 * 30; // inclinar a la izquierda o a la derecha
      ay = (tilt?.y ?? 0) * K1 * 30; // inclinar hacia ti la trae hacia abajo
    } else {
      ax = (tx - bot.x) * 2.6 - bot.vx * 3.2;
      ay = (ty - bot.y) * 2.6 - bot.vy * 3.2;
    }
    ax += Math.sin(t * 0.9 + bot.y * 0.02) * 14; // las olas la empujan de lado
    ay += Math.sin(t * 0.6 + bot.x * 0.03) * 3;
    // En los arrecifes hay corrientes que empujan de lado, por franjas
    if (stage === 1) ax += Math.sin((bot.y / H) * Math.PI * 3) * 46;
    // De vez en cuando sopla viento en contra
    nextGust -= dt;
    if (nextGust <= 0) {
      gust = 1.7;
      nextGust = 7 + Math.random() * 4;
      k.sfx('gust', { gain: 0.6 });
      if (!gustSaid) {
        gustSaid = true;
        k.say('¡Viento en contra! Aguanta 💨', { keep: false });
      }
    }
    if (gust > 0) {
      gust -= dt;
      ay -= 150;
    }
    sea.set(0.02 + (gust > 0 ? 0.04 : 0) + storm * 0.03, 600 + (gust > 0 ? 500 : 0));
    // si va atascada, las corrientes la ayudan (ayuda invisible)
    if (bot.y > bestY + 8) {
      bestY = bot.y;
      stuckT = 0;
      k.assist.progress();
    } else stuckT += dt;
    if (stuckT > 7 || k.assist.level >= 2) ay += 70;
    // la tormenta pasa a mitad de la bahía: llega la calma y los delfines
    if (stage === 2 && storm > 0 && bot.y > H * 0.5) {
      storm = Math.max(0, storm - dt * 0.6);
      if (!calmSaid) {
        calmSaid = true;
        k.say('Ya pasó… unos delfines la acompañan 🐬', { keep: false });
        music.sting('paso');
        for (let i = 0; i < 3; i++) dolphins.push({ t: -i * 1.2, side: i % 2 ? 1 : -1 });
      }
    }

    bot.vx = (bot.vx + ax * dt) * Math.exp(-0.8 * dt); // inercia y roce
    bot.vy = (bot.vy + ay * dt) * Math.exp(-0.8 * dt);
    const sp = Math.hypot(bot.vx, bot.vy);
    const tope = mode === 'motion' ? 160 : 125; // va despacio, flotando: el viaje dura
    if (sp > tope) {
      bot.vx *= tope / sp;
      bot.vy *= tope / sp;
    }
    bot.x += bot.vx * dt;
    bot.y += bot.vy * dt;

    // Bordes del mar
    if (bot.x < RADIO) {
      bot.x = RADIO;
      bot.vx = Math.abs(bot.vx) * 0.5;
    }
    if (bot.x > W - RADIO) {
      bot.x = W - RADIO;
      bot.vx = -Math.abs(bot.vx) * 0.5;
    }
    const techo = Math.max(hz + RADIO, 16);
    if (bot.y < techo) {
      bot.y = techo;
      bot.vy = Math.abs(bot.vy) * 0.5;
    }

    for (const r of rocks) bump(r, r.r * 0.9, 0.9, t, 'vidrio');
    for (const j of jelly) {
      j.x = j.cx + Math.sin(t * j.sp) * j.range;
      bump(j, j.r, 1.2, t, 'goma');
    }
    for (const s of stars) {
      if (s.got || Math.hypot(bot.x - s.x, bot.y - s.y) > 30) continue;
      s.got = true;
      got++;
      k.combo.hit();
      k.haptic('toque');
      k.fx.emit('estrella', s.x, s.y, { n: 7, size: 16, spread: 50, up: 50, colors: ['#ffb86b', '#ffd27a'] });
    }
    setHud();

    if (!lastStage() && bot.y > H - 40) {
      bestY = 0;
      nextStage();
    }
    else if (lastStage() && bot.y >= orilla - 6) {
      landed = true;
      arriveRes();
    }
  };

  // ---------- Dibujo del mar ----------
  const MAR = [
    ['#4f7fae', '#1f4670'],
    ['#1f456f', '#0f2645'],
    ['#24527e', '#3f8fa6'],
  ];
  const dibujar = (t) => {
    const W = cv.w;
    const H = cv.h;
    const hz = horizon();
    const orilla = shore();
    c.clearRect(0, 0, W, H);
    let g;

    if (stage === 0) {
      // Cielo y sol
      g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, '#2d1f5c');
      g.addColorStop(0.55, '#b5507e');
      g.addColorStop(1, '#ffb27a');
      c.fillStyle = g;
      c.fillRect(0, 0, W, hz + 1);
      c.fillStyle = '#ffe2a8';
      c.beginPath();
      c.arc(W * 0.68, hz, 36, Math.PI, 0);
      c.fill();
    }

    // Mar
    const top = Math.max(hz, 0);
    g = c.createLinearGradient(0, top, 0, Math.min(orilla, H));
    if (stage === 0) g.addColorStop(0, '#f3a07a');
    g.addColorStop(stage === 0 ? 0.18 : 0, MAR[stage][0]);
    g.addColorStop(1, MAR[stage][1]);
    c.fillStyle = g;
    c.fillRect(0, top, W, H - top);

    if (stage === 0) {
      // Reflejo del sol
      const sx = W * 0.68;
      for (let i = 0; i < 9; i++) {
        c.fillStyle = `rgba(255,226,168,${0.5 - i * 0.04})`;
        c.fillRect(sx - (50 - i * 4) / 2 + Math.sin(t * 2 + i) * 5, hz + 8 + i * 9 + i * i * 0.5, 50 - i * 4, 2.5);
      }
    }

    // Olas que se mueven
    c.lineWidth = 1.4;
    const fondo = Math.min(orilla, H + 20);
    for (let i = 0; i < 12; i++) {
      const f = (i + 1) / 13;
      const y0 = top + (fondo - top) * (stage === 0 ? Math.pow(f, 1.5) : f);
      const amp = 1 + f * 4;
      c.strokeStyle = `rgba(255,255,255,${0.12 + f * 0.18})`;
      c.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const y = y0 + Math.sin(x * 0.03 + t * (1 + f) + i * 1.7) * amp;
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }

    // Corrientes de los arrecifes: rayitas que corren hacia donde empujan
    if (stage === 1) {
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let i = 0; i < 18; i++) {
        const y = ((i + 0.5) / 18) * H;
        const dir = Math.sin((y / H) * Math.PI * 3);
        if (Math.abs(dir) < 0.35) continue;
        const x = (((t * 70 * dir + i * 97) % (W + 80)) + W + 80) % (W + 80) - 40;
        c.strokeStyle = `rgba(255,255,255,${0.12 + Math.abs(dir) * 0.2})`;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 26 * Math.sign(dir), y);
        c.stroke();
      }
    }

    // Estrellas de mar para recoger
    c.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const s of stars) {
      if (s.got) continue;
      c.save();
      c.translate(s.x, s.y + Math.sin(t * 2 + s.p) * 3);
      c.rotate(Math.sin(t + s.p) * 0.3);
      c.fillStyle = 'rgba(255,230,150,.28)';
      c.beginPath();
      c.arc(0, 0, 19 + Math.sin(t * 3 + s.p) * 2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ff9f5a';
      c.strokeStyle = '#d9703a';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let a = 0; a < 10; a++) {
        const r = a % 2 ? 5 : 12;
        const an = -Math.PI / 2 + (a * Math.PI) / 5;
        if (a === 0) c.moveTo(Math.cos(an) * r, Math.sin(an) * r);
        else c.lineTo(Math.cos(an) * r, Math.sin(an) * r);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    // Rocas oscuras con espuma
    for (const r of rocks) {
      c.fillStyle = '#2b2233';
      c.beginPath();
      c.ellipse(r.x, r.y, r.r, r.r * 0.8, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.16)';
      c.beginPath();
      c.ellipse(r.x - r.r * 0.3, r.y - r.r * 0.3, r.r * 0.45, r.r * 0.22, -0.4, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(r.x, r.y + r.r * 0.2, r.r * 1.1 + Math.sin(t * 2 + r.x) * 2, r.r * 0.9, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Medusas que van y vienen (rebotan suave)
    for (const j of jelly) {
      const pulse = 1 + Math.sin(t * 3 + j.cx) * 0.08;
      const lit = Math.max(0.45, j.glow ?? 0);
      j.glow = Math.max(0, (j.glow ?? 0) - 0.01);
      c.save();
      c.translate(j.x, j.y);
      c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(0, 0, 0, 0, 0, 44);
      gl.addColorStop(0, `rgba(255,150,220,${(0.45 * lit).toFixed(2)})`);
      gl.addColorStop(1, 'rgba(255,150,220,0)');
      c.fillStyle = gl;
      c.fillRect(-44, -44, 88, 88);
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = 'rgba(255,170,210,.7)';
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(i * 5, 4);
        c.quadraticCurveTo(i * 5 + Math.sin(t * 4 + i) * 4, 14, i * 5 + Math.sin(t * 3 + i * 2) * 3, 24);
        c.stroke();
      }
      c.fillStyle = 'rgba(255,150,200,.82)';
      c.beginPath();
      c.ellipse(0, 0, j.r * pulse, j.r * 0.8 / pulse, 0, Math.PI, 0);
      c.lineTo(j.r * pulse, 5);
      c.quadraticCurveTo(0, 10, -j.r * pulse, 5);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.ellipse(-5, -7, 5, 2.5, -0.4, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    if (lastStage()) {
      // Arena con espuma en la orilla
      const orillaY = (x) => orilla + Math.sin(x * 0.012 + t * 0.6) * 3 + Math.sin(x * 0.05 - t * 1.1) * 1.5;
      const trazo = (dy) => {
        c.beginPath();
        for (let x = 0; x <= W + 8; x += 8) {
          const y = orillaY(x) + dy;
          if (x === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      };
      trazo(0);
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.closePath();
      g = c.createLinearGradient(0, orilla, 0, H);
      g.addColorStop(0, '#f6dcaa');
      g.addColorStop(1, '#e0b07c');
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 5;
      trazo(-3);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 3;
      trazo(-10);
      c.stroke();
    }

    // Botella: se mece con las olas, o se acuesta al llegar
    const bob = landed ? 0 : Math.sin(t * 2.1 + bot.x * 0.05) * 3;
    const rot = landed ? pose.rot : Math.sin(t * 1.7 + bot.x * 0.02) * 0.14 + clamp(bot.vx * 0.0012, -0.25, 0.25);
    c.save();
    c.translate(bot.x, bot.y + bob);
    c.rotate(rot);
    c.scale(1.25, 1.25);
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath();
    c.ellipse(0, 14, 16, 5, 0, 0, Math.PI * 2);
    c.fill();
    if (bottleImg) {
      const bh = 46;
      const bw = (bh * bottleImg.width) / bottleImg.height;
      c.drawImage(bottleImg, -bw / 2, -bh / 2 - 2, bw, bh);
      c.restore();
    } else {
    c.fillStyle = '#3f9e6a';
    k.roundRect(c, -8, -8, 16, 32, 6);
    c.fill();
    c.fillStyle = '#2a7050';
    c.fillRect(-3, -18, 6, 12);
    c.fillStyle = '#c9925a';
    c.fillRect(-3.5, -22, 7, 5);
    c.fillStyle = '#fff3d6';
    c.fillRect(-4, 0, 8, 10);
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(-6, -4, 2, 22);
    c.restore();
    }
    // delfines que saltan al lado de la botella
    for (const d of dolphins) {
      const was = d.t;
      d.t += 1 / 60;
      if (d.t < 0 || d.t > 1.6) continue;
      if (was < 0) k.material('agua').play(0.5);
      const p = d.t / 1.6;
      const dx = bot.x + d.side * (60 + p * 40);
      const dy = bot.y + 20 - Math.sin(p * Math.PI) * 60;
      c.save();
      c.translate(dx, dy);
      c.rotate(-d.side * (Math.PI / 2) * (p - 0.5) * 1.6);
      c.scale(d.side, 1);
      c.fillStyle = '#7fa6c9';
      c.beginPath();
      c.moveTo(-16, 0);
      c.bezierCurveTo(-8, -10, 10, -10, 16, -2);
      c.lineTo(22, -7);
      c.lineTo(20, 2);
      c.lineTo(16, 1);
      c.bezierCurveTo(8, 6, -6, 6, -16, 0);
      c.fill();
      c.restore();
    }
    // la tormenta: llovizna y relámpagos suaves
    if (storm > 0) {
      c.strokeStyle = `rgba(220,235,255,${(0.35 * storm).toFixed(2)})`;
      c.lineWidth = 1.2;
      for (let i = 0; i < 40; i++) {
        const x = (i * 53 + t * 90) % W;
        const y = (i * 97 + t * 620) % H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 4, y + 14);
        c.stroke();
      }
      flashT -= 1 / 60;
      if (flashT <= 0) {
        flashT = 2.5 + Math.random() * 3;
        flash = 1;
        k.wait(500).then(() => k.note(31, { type: 'sine', dur: 1.4, gain: 0.05 * storm }));
        k.haptic('suave');
      }
      if (flash > 0) {
        c.fillStyle = `rgba(235,240,255,${(flash * 0.35 * (calm() ? 0.4 : 1)).toFixed(2)})`;
        c.fillRect(0, 0, W, H);
        flash = Math.max(0, flash - 0.06);
      }
    }

    // Viento en contra: rayas que suben
    if (gust > 0) {
      c.strokeStyle = `rgba(255,255,255,${Math.min(0.5, gust * 0.6)})`;
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const x = (i * 71 + 30) % W;
        const y = H - (((t * 460 + i * 137) % (H + 80)) - 40);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 5, y - 34);
        c.stroke();
      }
    }
    // Espuma al pasar de tramo
    if (wipe.a > 0) {
      c.fillStyle = `rgba(255,255,255,${wipe.a})`;
      c.fillRect(0, 0, W, H);
    }
  };

  // Un solo bucle: física (mientras flota y ya se sabe cómo se controla) y dibujo
  const stopSea = k.loop((dt, t) => {
    if (phase === 'beach') return;
    if (!landed && mode) fisica(dt, t);
    dibujar(t);
  });
  setHud();
  // Para las pruebas automáticas
  k.root.__bot = { bottle: () => ({ x: bot.x, y: bot.y }), phase: () => phase, rocks: () => rocks.map((r) => ({ x: r.x, y: r.y, r: r.r })) };

  // ---------- Control ----------
  // Secreto: tocar una medusa la ilumina y canta una nota
  k.on(k.root, 'pointerdown', (e) => {
    const p = k.pt(e);
    for (const j of jelly)
      if (Math.hypot(p.x - j.x, p.y - j.y) < 34) {
        j.glow = 1.4;
        k.tine(76 + [0, 4, 7, 12][Math.floor(Math.random() * 4)], { gain: 0.08 });
        k.haptic('toque');
      }
  });
  mode = await k.askMotion('Vas a traer la botella inclinando el celular.');
  if (mode === 'motion') {
    k.say('Sostén el celular como te quede cómodo… 📱');
    tilt = k.tilt({ zonaMuerta: 4, rango: 28, suavizado: 0.18 });
    await k.wait(900);
    k.say('Inclínalo hacia ti para traerla a la orilla 🌊');
  } else k.say('Arrastra con el dedo para traerla a la orilla 🌊');
  k.juice.verb(mode === 'motion' ? '¡Inclina!' : '¡Arrastra!');

  // ---------- Llega a la arena ----------
  await arrived;
  acts.go(3, { barrido: false });
  k.sfx('waves');
  k.haptic('golpe');
  k.to(pose, { rot: Math.PI / 2, duration: 0.8, ease: 'power2.out' });
  k.to(bot, { y: cv.h * 0.8 + 6, duration: 0.8, ease: 'power2.out' });
  await k.wait(1100);
  phase = 'beach';
  stopSea();
  hud.remove();

  // Escena de pie: la botella grande y el corcho
  const beach = k.el(
    'div',
    'd12-beach',
    k.root,
    `<div class="d12-sand"></div>
     <div class="d12-bottle">
       <svg viewBox="0 0 160 440" aria-hidden="true">
         <defs>
           <linearGradient id="d12g" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#5fc08f"/>
             <stop offset=".45" stop-color="#2f8f5f"/>
             <stop offset="1" stop-color="#1b5a3b"/>
           </linearGradient>
         </defs>
         <path d="M62 130 L62 96 L98 96 L98 130 C98 150 144 170 144 215 L144 390 Q144 420 114 420 L46 420 Q16 420 16 390 L16 215 C16 170 62 150 62 130 Z" fill="url(#d12g)" stroke="#14432d" stroke-width="2"/>
         <rect x="62" y="96" width="36" height="8" rx="3" fill="#14432d" opacity=".5"/>
         <rect x="56" y="250" width="48" height="92" rx="6" fill="#fff3d6"/>
         <rect x="56" y="282" width="48" height="6" fill="#d6336c"/>
         <rect x="26" y="232" width="9" height="150" rx="4.5" fill="#fff" opacity=".35"/>
       </svg>
       <div class="d12-cork"></div>
     </div>`
  );
  const bottleEl = beach.querySelector('.d12-bottle');
  const cork = beach.querySelector('.d12-cork');
  k.to(beach, { opacity: 1, duration: 0.9 });
  sea.set(0.012, 500);
  // Momento firma: huellas en la arena de alguien que la esperaba
  await k.wait(900);
  const steps = [];
  for (let i = 0; i < 9; i++) {
    const fp = k.el('div', 'd12-foot', beach);
    const x = cv.w * (0.1 + i * 0.045) + (i % 2 ? 10 : -10);
    const y = cv.h * (0.97 - i * 0.022);
    Object.assign(fp.style, { left: `${x}px`, top: `${y}px`, transform: `rotate(${-60 + i * 2}deg)` });
    steps.push(fp);
  }
  const bc = k.center(bottleEl);
  const firma = k.juice.firma({ x: bc.x, y: bc.y, color: '#ffc58a', kinds: ['corazon', 'brillo'] });
  steps.forEach((fp, i) =>
    k.wait(120 + i * 140).then(() => {
      k.to(fp, { opacity: 0.55, duration: 0.3 });
      k.material('tierra').play(0.3);
    })
  );
  await firma;
  k.say('Alguien la estaba esperando 💗', { keep: false });
  await k.wait(1800);
  k.say('Jala el corcho hacia arriba');

  // Corcho: se mueve el 35% del dedo y tiembla
  const cs = { y: 0, r: 0 };
  const pintar = () => (cork.style.transform = `translate(0px, ${cs.y}px) rotate(${cs.r}deg)`);
  let popped = false;
  let back = null;
  let sy = 0;
  let popRes;
  const sacado = new Promise((r) => (popRes = r));

  const pop = () => {
    popped = true;
    k.sfx('bottle');
    k.haptic('golpe');
    const cc = k.center(cork);
    k.fx.emit('gota', cc.x, cc.y + 10, { n: 18, size: 14, colors: ['#ffffff', '#e9fbff'], spread: 60, up: 140 });
    k.say('¡Pop!', { keep: false });
    const c0 = k.center(cork);
    k.burst(c0.x, c0.y, { chars: ['✨', '💨', '✦'], n: 14, spread: 110, up: 90, size: 20 });
    k.to(cs, {
      y: -380,
      r: 540,
      duration: 0.8,
      ease: 'power2.in',
      onUpdate: pintar,
      onComplete: () => (cork.style.display = 'none'),
    });
    popRes();
  };

  k.drag(cork, {
    start: (p) => {
      if (popped) return false;
      back?.kill();
      sy = p.y;
    },
    move: (p) => {
      if (popped) return;
      const subida = Math.max(0, sy - p.y);
      const tiron = subida * 0.35;
      cs.y = -tiron + (tiron > 1 ? (Math.random() - 0.5) * 3 : 0);
      cs.r = tiron > 1 ? (Math.random() - 0.5) * 5 : 0;
      pintar();
      // la tensión: el corcho cruje más entre más jala
      if (tiron > 6 && Math.random() < 0.25) k.material('madera').play(clamp(tiron / 40, 0.1, 0.6));
      if (tiron > 6 && Math.random() < 0.15) k.haptic('suave');
      if (tiron > 40) pop();
    },
    end: () => {
      if (popped) return;
      back = k.to(cs, { y: 0, r: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', onUpdate: pintar });
    },
  });

  await sacado;
  await k.wait(500);
  k.hush();
  k.to(bottleEl, { opacity: 0.2, duration: 0.5 });

  // Sale el rollito de papel y va al centro
  const paper = k.el('div', 'g-paper d12-paper', k.root, '<p></p>');
  paper.querySelector('p').textContent = CARTA;
  k.fromTo(paper, { scaleX: 0.4, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.4)' });
  k.sfx('swish');
  k.say('Desliza hacia abajo para desenrollarlo');

  // Desenrollar: el papel se alarga con el dedo
  const MAXH = Math.min(cv.h * 0.66, 520);
  const span = MAXH - 46;
  const u = { v: 0 };
  const alto = () => (paper.style.height = `${46 + u.v * span}px`);
  alto();
  let dsy = 0;
  let ubase = 0;
  let listo = false;
  let finRes;
  const desenrollada = new Promise((r) => (finRes = r));
  const completar = () => {
    if (listo) return;
    listo = true;
    k.to(u, { v: 1, duration: 0.35, ease: 'power2.out', onUpdate: alto, onComplete: () => finRes() });
  };

  k.drag(paper, {
    start: (p) => {
      if (listo) return false;
      dsy = p.y;
      ubase = u.v;
    },
    move: (p) => {
      if (listo) return;
      u.v = clamp(ubase + (p.y - dsy) / span, 0, 1);
      alto();
      if (Math.random() < 0.06) k.sfx('rustle', { gain: 0.25 });
      if (u.v >= 0.85) completar(); // más del 85%: queda completo
    },
  });

  await desenrollada;
  k.say('Llegó por el mar 💌', { keep: false });
  k.sfx('wish');
  music.sting('final');
  await k.wait(2600);
  // la botella de la colección en 3D
  const MD = Math.min(cv.w * 0.42, 170);
  const medal = k.el('div', 'd12-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, right: '14px', bottom: '24px' });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.5, pitch: 0.15, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.fromTo(medal, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(1.7)' });
    k.say('Es la de tu colección: tócala 💌');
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
  // Recuerdo para el 24: la carta
  const sv = document.createElement('canvas');
  sv.width = 300;
  sv.height = 300;
  const g = sv.getContext('2d');
  g.fillStyle = '#f3d7b0';
  g.fillRect(0, 0, 300, 300);
  g.fillStyle = '#fffaf2';
  g.fillRect(40, 30, 220, 240);
  g.fillStyle = '#3b2230';
  g.font = '700 20px Caveat, cursive';
  CARTA.split('\n').slice(0, 9).forEach((ln, i) => g.fillText(ln.slice(0, 26), 56, 64 + i * 24));
  k.souvenir(sv, { label: 'Tráela a la orilla' });

  k.finish({
    emoji: '💌',
    title: 'Llegó por el mar',
    message: `Cruzó el mar abierto, los arrecifes y la bahía, y llegó justo a tu orilla.\nEstrellas de mar: ${got} de ${TOTAL} ⭐`,
    note: 'Cuatro actos: mar abierto con la botella de la colección, los arrecifes con corrientes y medusas que brillan, la tormenta con relámpagos suaves y los delfines, y la orilla con las huellas de quien la esperaba, el corcho y la carta; al final la botella 3D. Inclinar con centro calibrado (o con el dedo). Secreto: tocar una medusa. Falta tu carta de verdad.',
  });
}
