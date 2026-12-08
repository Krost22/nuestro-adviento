// Día 9 · Lluvia de perritos — arrastrar
// Alegría pura. Caen perritos (canela como Yoshi, blanquitos con mancha y negros) y ella los atrapa con una
// canasta que sigue al dedo. Cuatro oleadas de 15 s (PLAN-AAA.md, día 9):
//   1) Llovizna: perritos con paragüitas que se mecen.
//   2) ¡Baño!: entran los huesitos (valen 3) y los jabones (los asustan: a nadie le gusta el baño). El primer
//      jabón cae en cámara lenta.
//   3) Lluvia dorada: perritos dorados (valen 5) y la música al doble.
//   4) El gigante: cae Yoshi, la pieza 3D de la colección, y la canasta se estira para recibirlo (momento firma).
// Cada perrito sube una nota (combo) y los atrapados se apilan: una montaña de perritos.
// Sin frustración: la canasta crece si se le escapan muchos, caen menos jabones si va atrás, el puntaje nunca
// baja de cero y tu récord solo aparece si ella lo supera.
// Secreto: tres perritos negros seguidos prenden el modo noche, con ojos que brillan.

// Tu récord y el premio si te gana (solo se nombran si lo supera); si no, el reto para que vuelva a intentarlo.
const RECORD = 134;
const PREMIO = 'Te voy a dar besitos toda la vida';
const RETO = 'Inténtalo de nuevo a ver si me ganas jeje';
const OLA = 15; // segundos por oleada

export default async function (k) {
  const { rand, clamp } = k;
  const cv = k.canvas();
  const c = cv.ctx;
  const calm = () => k.quality.reduceMotion;

  k.css(`
    .d09 { background: linear-gradient(180deg, #ffe6ef 0%, #ffd2e1 55%, #f6b8cd 100%); color:#3b2230; }
    .d09.night { background: linear-gradient(180deg, #141436 0%, #26204e 60%, #3a2c5c 100%); }
    .d09 .g-say { top:56px; }
    .d09-hud { position:absolute; left:14px; right:14px; top:12px; z-index:5; display:flex; align-items:center; gap:12px; pointer-events:none; }
    .d09-score { font:800 34px var(--sans); color:#c2185b; min-width:64px; }
    .d09.night .d09-score { color:#ffd27a; }
    .d09-time { flex:1; height:10px; border-radius:6px; background:rgba(194,24,91,.15); overflow:hidden; }
    .d09-time i { display:block; height:100%; background:linear-gradient(90deg,#ff8fb4,#e2477f); transform-origin:0 50%; }
    .d09-combo { font:800 15px var(--sans); color:#e2477f; min-width:54px; text-align:right; opacity:0; }
    .d09-start { position:absolute; inset:0; z-index:8; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:24px; text-align:center; }
    .d09-start h2 { margin:0; font:400 40px var(--serif); }
    .d09-start p { margin:0; font-size:16px; line-height:1.5; max-width:300px; }
    .d09-count { position:absolute; inset:0; z-index:8; display:grid; place-items:center; font:800 90px var(--sans); color:#c2185b; pointer-events:none; }
  `);

  // ---------- Dibujos ----------
  // El primero es como Yoshi: canela, orejas grandes con la punta doblada y su collar rojo.
  const DOGS = [
    { fur: '#c07a3e', ear: '#a85f2a', inner: '#e2a98a', muzzle: '#eccb9c', collar: '#c4202c', black: false },
    { fur: '#fbf6f0', ear: '#c98b5a', inner: '#f2c4b4', muzzle: '#fffaf4', patch: '#d49a68', collar: '#4aa3df', black: false },
    { fur: '#3e363b', ear: '#2c2629', inner: '#6b5560', muzzle: '#5a4f55', collar: '#f2a93b', black: true },
  ];
  const GOLD = { fur: '#ffd257', ear: '#f0b32e', inner: '#fff1b8', muzzle: '#fff4cc', collar: '#e2477f', black: false, gold: true };
  const YOSHI = DOGS[0];
  let night = 0;
  const drawDog = (x, y, s, dog, scared, rot, umbrella = 0, t = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    if (umbrella > 0) {
      // paragüita
      c.save();
      c.rotate(Math.sin(t * 3) * 0.15);
      c.strokeStyle = '#7a4a2c';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, -14);
      c.lineTo(0, -44);
      c.stroke();
      c.fillStyle = ['#ff8fb4', '#8fd3ff', '#ffd166'][Math.floor(umbrella * 10) % 3];
      c.beginPath();
      c.moveTo(-24, -42);
      c.quadraticCurveTo(0, -70, 24, -42);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo(18 - i * 12, -46, 12 - i * 12, -42);
      c.fill();
      c.restore();
    }
    if (dog.gold) {
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(255,214,90,.35)';
      c.beginPath();
      c.arc(0, 0, 30 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    // orejas grandes, paradas, con la puntica doblada hacia adelante (y un respingo cuando se asustan)
    const perk = scared ? -0.25 : Math.sin(t * 5) * 0.04;
    for (const sx of [-1, 1]) {
      c.save();
      c.translate(sx * 9, -10);
      c.rotate(sx * perk);
      c.fillStyle = dog.ear;
      c.beginPath();
      c.moveTo(-sx * 4, 0);
      c.quadraticCurveTo(sx * 2, -19, sx * 12, -20);
      c.quadraticCurveTo(sx * 15, -8, sx * 10, 5);
      c.closePath();
      c.fill();
      c.fillStyle = dog.inner;
      c.beginPath();
      c.moveTo(-sx * 1, -1);
      c.quadraticCurveTo(sx * 3, -14, sx * 9, -15);
      c.quadraticCurveTo(sx * 10, -6, sx * 7, 2);
      c.closePath();
      c.fill();
      // la punta doblada
      c.fillStyle = dog.fur;
      c.beginPath();
      c.moveTo(sx * 4, -18);
      c.quadraticCurveTo(sx * 12, -24, sx * 14, -15);
      c.quadraticCurveTo(sx * 9, -13, sx * 4, -18);
      c.fill();
      c.restore();
    }
    // cabeza
    c.fillStyle = dog.fur;
    c.beginPath();
    c.ellipse(0, 0, 17, 15.5, 0, 0, Math.PI * 2);
    c.fill();
    if (dog.patch) {
      c.fillStyle = dog.patch;
      c.beginPath();
      c.ellipse(7, -3, 7.5, 6.5, 0.3, 0, Math.PI * 2);
      c.fill();
    }
    // hocico claro y collar
    c.fillStyle = dog.muzzle;
    c.beginPath();
    c.ellipse(0, 6.5, 8.5, 6.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = dog.collar;
    c.beginPath();
    if (c.roundRect) c.roundRect(-10, 13, 20, 4, 2);
    else c.rect(-10, 13, 20, 4);
    c.fill();
    c.fillStyle = '#ffd257';
    c.beginPath();
    c.arc(0, 18.5, 2, 0, Math.PI * 2);
    c.fill();
    if (night > 0) {
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(255,230,120,.5)';
      c.beginPath();
      c.arc(-6.5, -2, 7, 0, Math.PI * 2);
      c.arc(6.5, -2, 7, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    // ojos grandes y brillantes (asustado: redonditos con la pupila chiquita)
    if (scared) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(-6.5, -2, 4.4, 0, Math.PI * 2);
      c.arc(6.5, -2, 4.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#1a100c';
      c.beginPath();
      c.arc(-6.5, -2, 1.8, 0, Math.PI * 2);
      c.arc(6.5, -2, 1.8, 0, Math.PI * 2);
      c.fill();
    } else {
      if (dog.black && night <= 0) {
        // en el pelo negro, un bordecito claro para que se vean los ojitos
        c.fillStyle = 'rgba(255,240,230,.75)';
        c.beginPath();
        c.ellipse(-6.5, -2, 4.3, 4.8, 0, 0, Math.PI * 2);
        c.ellipse(6.5, -2, 4.3, 4.8, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = night > 0 ? '#ffe27a' : '#1a100c';
      c.beginPath();
      c.ellipse(-6.5, -2, 3.4, 3.9, 0, 0, Math.PI * 2);
      c.ellipse(6.5, -2, 3.4, 3.9, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(-7.6, -3.4, 1.3, 0, Math.PI * 2);
      c.arc(5.4, -3.4, 1.3, 0, Math.PI * 2);
      c.fill();
    }
    // nariz negra y boquita
    c.fillStyle = '#1b1514';
    c.beginPath();
    c.ellipse(0, 3.4, 3.4, 2.5, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = dog.black ? 'rgba(255,255,255,.55)' : 'rgba(60,30,25,.6)';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(0, 5.5);
    c.lineTo(0, 7.5);
    c.quadraticCurveTo(-2.5, 10, -5, 8.5);
    c.moveTo(0, 7.5);
    c.quadraticCurveTo(2.5, 10, 5, 8.5);
    c.stroke();
    if (!scared) {
      // lengüita afuera
      c.fillStyle = '#ef7d8f';
      c.beginPath();
      c.ellipse(0, 10.5, 2.4, 3, 0, 0, Math.PI);
      c.fill();
    }
    c.restore();
  };
  const drawBone = (x, y, s, rot) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    c.fillStyle = '#f3e6cf';
    c.strokeStyle = '#c9ae86';
    c.lineWidth = 1.4;
    c.beginPath();
    c.rect(-11, -4, 22, 8);
    for (const [bx, by] of [[-12, -4], [-12, 4], [12, -4], [12, 4]]) {
      c.moveTo(bx + 5.5, by);
      c.arc(bx, by, 5.5, 0, Math.PI * 2);
    }
    c.stroke();
    c.fill();
    c.fillStyle = '#e2477f'; // cintita rosada, como el juguete de Yoshi
    c.fillRect(-2, -4.5, 4, 9);
    c.restore();
  };
  const drawSoap = (x, y, s, rot, t = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot * 0.4);
    c.scale(s, s);
    c.fillStyle = '#8fd3ff';
    c.beginPath();
    if (c.roundRect) c.roundRect(-15, -9, 30, 18, 6);
    else c.rect(-15, -9, 30, 18);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.fillRect(-10, -6, 12, 3);
    // burbujitas que suben
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.8 + i * 0.25) % 1;
      c.beginPath();
      c.arc(-10 + i * 7, -12 - p * 18, 2.5 + i * 0.8, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  };

  // ---------- Música, actos, HUD ----------
  const MUSIC = { key: 'F', mode: 'mayor', bpm: 116, style: 'juguete' };
  let music = k.music({ ...MUSIC, level: 1 });
  const acts = k.acts(['Llovizna', 'Baño', 'Lluvia dorada', 'Yoshi']);
  const hud = k.el('div', 'd09-hud', k.root, `<div class="d09-score">0</div><div class="d09-time"><i></i></div><div class="d09-combo"></div>`);
  const scoreEl = hud.querySelector('.d09-score');
  const timeEl = hud.querySelector('.d09-time i');
  const comboEl = hud.querySelector('.d09-combo');

  const start = k.el(
    'div',
    'd09-start',
    k.root,
    `<h2>Lluvia de perritos</h2><p>Atrapa los perritos con la canasta: sigue tu dedo por donde sea.</p><p>Los huesitos valen 3. Los jabones los asustan (¡baño no!)… y alguien muy especial cae al final 👀</p>`
  );
  const go = k.el('button', 'g-btn primary', start, '¡Empezar!');

  // ---------- Estado ----------
  const basket = { x: cv.w / 2, tx: cv.w / 2, shake: 0, squash: 0, stretch: 0 };
  const items = [];
  const pops = [];
  const pile = []; // la montaña de perritos atrapados
  let score = 0;
  let elapsed = 0;
  let running = false;
  let spawnT = 0;
  let scaredT = 0;
  let wave = -1;
  let missed = 0;
  let firstSoap = true;
  let blacks = 0;
  let giant = null;
  let goldenFast = false;
  let giantImg = null;
  let catchGiant = () => {};
  let onEnd;
  const ended = new Promise((r) => (onEnd = r));

  k.on(k.root, 'pointerdown', (e) => (basket.tx = k.pt(e).x));
  k.on(k.root, 'pointermove', (e) => (basket.tx = k.pt(e).x));

  const addScore = (n) => {
    score = Math.max(0, score + n);
    scoreEl.textContent = score;
    k.juice.pop(scoreEl, { scale: 1.18, duration: 0.3 });
  };
  const showCombo = (n) => {
    comboEl.textContent = n >= 3 ? `×${n}` : '';
    comboEl.style.opacity = n >= 3 ? 1 : 0;
  };
  // dos montañas, una en cada esquina: filas de 6, 5, 4, 3, 2, 1 (21 perritos cada una)
  let piled = 0;
  const pileAdd = (dog) => {
    piled++;
    const n = pile.length;
    if (n >= 42) return;
    const side = n < 21 ? 0 : 1;
    let left = n % 21;
    let row = 0;
    while (left >= 6 - row) {
      left -= 6 - row;
      row++;
    }
    pile.push({ dog, row, col: left, side, rot: rand(-0.3, 0.3), born: performance.now() });
  };

  const nextWave = (n) => {
    wave = n;
    if (n === 0) acts.go(0, { barrido: false, titulo: 'Llovizna' });
    if (n === 1) {
      acts.go(1, { barrido: false, titulo: '¡Hora del baño!' });
      music.level(2);
    }
    if (n === 2) {
      acts.go(2, { barrido: false, titulo: '¡Lluvia dorada!' });
      // la música al doble
      goldenFast = true;
      music = k.music({ ...MUSIC, bpm: MUSIC.bpm * 2, level: 4 });
      music.sting('giro');
      k.juice.flash('#ffe27a', { alpha: 0.25 });
    }
    if (n === 3) {
      acts.go(3, { barrido: false, titulo: '¡Ahí viene Yoshi!' });
      goldenFast = false;
      music = k.music({ ...MUSIC, level: 3 });
    }
  };

  const spawn = (W) => {
    const prog = clamp(elapsed / (OLA * 4), 0, 1);
    const behind = score < elapsed * 0.9; // va atrás: caen menos jabones
    let kind = 'dog';
    const r = Math.random();
    if (wave >= 1) {
      const soap = behind ? 0.06 : 0.12;
      if (r < soap) kind = 'soap';
      else if (r < soap + 0.13) kind = 'bone';
    }
    let dog = DOGS[Math.floor(Math.random() * 3)];
    if (wave === 2 && Math.random() < 0.3) dog = GOLD;
    const umbrella = wave === 0 || (kind === 'dog' && Math.random() < 0.15) ? rand(0.01, 0.99) : 0;
    const base = umbrella ? 120 : 160;
    const vy = (base + prog * 140) * (goldenFast ? 1.25 : 1);
    items.push({ kind, x: rand(30, W - 30), y: -40, vy, rot: rand(-0.4, 0.4), vr: rand(-1.5, 1.5), dog, t: rand(0, 6), umbrella });
    if (kind === 'soap' && firstSoap) {
      firstSoap = false;
      // el primero cae en cámara lenta, para enseñar
      k.juice.slowmo(0.35, 1.4);
      k.say('¡Jabón! Esquívalo: a los perritos no les gusta el baño 🛁', { keep: false });
    }
  };

  k.loop((dt, t) => {
    const W = cv.w;
    const H = cv.h;
    const by = H - 92;
    const grow = 1 + Math.min(0.45, missed * 0.045) + basket.stretch;
    const bw = Math.min(110, W * 0.28) * grow;
    if (giant && !giant.caught) basket.tx += (giant.x - basket.tx) * Math.min(1, dt * 2.5); // ayuda: se va debajo del gigante
    basket.x += (basket.tx - basket.x) * Math.min(1, dt * 18);
    basket.x = clamp(basket.x, bw / 2, W - bw / 2);
    basket.shake = Math.max(0, basket.shake - dt * 3);
    basket.squash = Math.max(0, basket.squash - dt * 4);
    scaredT = Math.max(0, scaredT - dt);
    missed = Math.max(0, missed - dt * 0.12);
    if (night > 0) {
      night -= dt;
      if (night <= 0) k.root.classList.remove('night');
    }

    if (running) {
      elapsed += dt;
      const w = Math.min(3, Math.floor(elapsed / OLA));
      if (w !== wave) nextWave(w);
      // el gigante: a mitad de la última oleada
      if (wave === 3 && !giant && elapsed > OLA * 3 + 4) {
        giant = { x: W / 2, y: -140, vy: 70, t: 0, caught: false };
        k.say('¡Viene Yoshi! Recíbelo 🐶', { keep: false });
        k.to(basket, { stretch: 0.9, duration: 1.4, ease: 'elastic.out(1, 0.5)' });
        k.sfx('bark');
      }
      if (!giant) {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = 1 / ([1.0, 1.4, 2.1, 1.6][wave] ?? 1.4);
          spawn(W);
        }
      }
    }

    c.clearRect(0, 0, W, H);
    // piso
    c.fillStyle = night > 0 ? 'rgba(255,255,255,.06)' : 'rgba(194,24,91,.08)';
    c.fillRect(0, H - 54, W, 54);
    // la montaña de perritos
    const ps = Math.min(1, W / 420);
    for (const p of pile) {
      const pop = Math.min(1, (performance.now() - p.born) / 300);
      const dx = 18 * ps + p.col * 21 * ps + p.row * 10.5 * ps;
      const x = p.side ? W - dx : dx;
      const y = H - 30 - p.row * 16 * ps;
      drawDog(x, y, 0.56 * ps * (0.6 + 0.4 * pop), p.dog, false, p.rot, 0, t);
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += dt;
      if (!it.landed) it.y += it.vy * dt;
      it.rot += it.vr * dt * (it.umbrella ? 0.2 : 1);
      const x = it.x + Math.sin(it.t * 2) * (it.umbrella ? 18 : 8);
      if (!it.landed && it.y > by - 18 && it.y < by + 14 && Math.abs(x - basket.x) < bw / 2) {
        items.splice(i, 1);
        basket.squash = 1;
        if (it.kind === 'dog') {
          const n = k.combo.hit({ gain: 0.08 });
          showCombo(n);
          const pts = it.dog.gold ? 5 : 1;
          addScore(pts);
          pileAdd(it.dog);
          if (Math.random() < 0.18) k.sfx('bark', { gain: 0.45 });
          k.haptic('toque');
          pops.push({ x, y: by - 30, text: it.dog.gold ? '+5 ✨' : '+1', t: 0, color: it.dog.gold ? '#d99a00' : '#c2185b' });
          if (it.dog.gold) k.fx.emit('estrella', x, by - 20, { n: 8, size: 14, spread: 50, up: 60 });
          // secreto: tres perritos negros seguidos
          blacks = it.dog.black ? blacks + 1 : 0;
          if (blacks >= 3 && night <= 0) {
            blacks = 0;
            night = 8;
            k.root.classList.add('night');
            k.sfx('sparkleUp');
            k.say('¡Modo noche! 🌙 Mira esos ojitos', { keep: false });
          }
        } else if (it.kind === 'bone') {
          k.combo.hit({ gain: 0.08 });
          addScore(3);
          k.sfx('crunch', { gain: 0.5 });
          k.haptic('toque');
          pops.push({ x, y: by - 30, text: '+3', t: 0, color: '#e2477f' });
        } else {
          addScore(-2);
          k.combo.reset();
          showCombo(0);
          basket.shake = 1;
          scaredT = 1.2;
          k.sfx('locked', { gain: 0.6 });
          k.haptic('golpe');
          pops.push({ x, y: by - 30, text: '¡Baño no!', t: 0, color: '#2f86c4' });
        }
        continue;
      }
      // se le pasó: el perrito cae parado y se va caminando
      if (!it.landed && it.y > H - 40) {
        it.landed = true;
        it.y = H - 40;
        it.vx = it.x < W / 2 ? -90 : 90;
        it.umbrella = 0;
        if (it.kind === 'dog') {
          missed++;
          k.combo.reset();
          showCombo(0);
        }
      }
      if (it.landed) {
        it.x += it.vx * dt;
        it.rot = Math.sin(it.t * 12) * 0.1;
        if (it.x < -40 || it.x > W + 40) items.splice(i, 1);
      }
      if (it.kind === 'dog') drawDog(x, it.y, 1.15, it.dog, scaredT > 0, it.rot, it.umbrella, it.t);
      else if (it.kind === 'bone') drawBone(x, it.y, 1.1, it.rot);
      else drawSoap(x, it.y, 1.1, it.rot, it.t);
    }

    // el gigante: Yoshi (la pieza de la colección)
    if (giant && !giant.caught) {
      giant.t += dt;
      giant.y += giant.vy * dt;
      const gx = giant.x + Math.sin(giant.t * 1.5) * 20;
      if (giantImg) {
        const gs = Math.min(W * 0.55, 220);
        c.save();
        c.translate(gx, giant.y);
        c.rotate(Math.sin(giant.t * 2) * 0.08);
        c.drawImage(giantImg, -gs / 2, -gs / 2, gs, (gs * giantImg.height) / giantImg.width);
        c.restore();
      } else drawDog(gx, giant.y, 4, YOSHI, false, Math.sin(giant.t * 2) * 0.08, 0, t);
      if (giant.y > by - 60) {
        giant.caught = true;
        catchGiant(gx, by);
      }
    }

    // canasta
    const sx = basket.x + Math.sin(t * 60) * basket.shake * 8;
    c.save();
    c.translate(sx, by);
    c.scale(1 + basket.squash * 0.08, 1 - basket.squash * 0.08);
    c.fillStyle = '#e2477f';
    c.beginPath();
    c.moveTo(-bw / 2, -6);
    c.lineTo(bw / 2, -6);
    c.lineTo(bw / 2 - 10, 34);
    c.lineTo(-bw / 2 + 10, 34);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      c.beginPath();
      c.moveTo(-bw / 2 + (bw * i) / 6, -6);
      c.lineTo(-bw / 2 + 10 + ((bw - 20) * i) / 6, 34);
      c.stroke();
    }
    c.fillStyle = '#ff8fb4';
    c.fillRect(-bw / 2 - 4, -12, bw + 8, 10);
    // unos perritos asomados en la canasta
    for (let i = 0; i < Math.min(3, pile.length); i++) drawDog(-bw / 4 + i * (bw / 4), -14, 0.55, pile[pile.length - 1 - i].dog, false, 0, 0, t);
    c.restore();

    // números que flotan
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t += dt;
      c.globalAlpha = Math.max(0, 1 - p.t);
      c.fillStyle = p.color;
      c.font = '800 20px Manrope, sans-serif';
      c.textAlign = 'center';
      c.fillText(p.text, p.x, p.y - p.t * 50);
      c.globalAlpha = 1;
      if (p.t > 1) pops.splice(i, 1);
    }
    timeEl.style.transform = `scaleX(${Math.max(0, 1 - elapsed / (OLA * 4))})`;
  });

  // la foto de Yoshi en 3D, la pieza de la colección (para el gigante)
  k.piece
    .photo()
    .then((ph) => {
      if (!ph) return;
      const im = new Image();
      im.onload = () => (giantImg = im);
      im.src = ph.url;
    })
    .catch(() => {});

  catchGiant = async (x, by) => {
    running = false;
    items.length = 0;
    basket.squash = 1;
    const firma = k.juice.firma({ x, y: by - 60, color: '#ffb066', kinds: ['corazon', 'estrella'] });
    k.sfx('bark');
    addScore(10);
    pops.push({ x, y: by - 90, text: '+10 🐶', t: 0, color: '#e07a1f' });
    for (let i = 0; i < 6; i++) pileAdd(YOSHI);
    await firma;
    await k.wait(1200);
    onEnd();
  };

  // Para las pruebas automáticas
  k.root.__bot = { items: () => items.filter((it) => !it.landed).map((it) => ({ kind: it.kind, x: it.x, y: it.y })), basketY: () => cv.h - 92 };

  await k.tap(go);
  k.to(start, { opacity: 0, duration: 0.3, onComplete: () => start.remove() });
  const count = k.el('div', 'd09-count');
  for (const n of ['3', '2', '1']) {
    count.textContent = n;
    k.chip(n === '1' ? 76 : 72, { dur: 0.12 });
    k.fromTo(count, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 });
    await k.wait(650);
  }
  count.remove();
  running = true;
  k.keepAwake();

  await ended;
  music.sting('final');
  k.sfx('jingle');
  // Recuerdo para el 24: la montaña de perritos con su puntaje
  const sv = document.createElement('canvas');
  sv.width = 300;
  sv.height = 300;
  const g = sv.getContext('2d');
  g.fillStyle = '#ffe6ef';
  g.fillRect(0, 0, 300, 300);
  // la parte de abajo, donde quedaron las montañas de perritos y la canasta
  const sh = Math.min(cv.cv.height, cv.cv.width * 0.75);
  g.drawImage(cv.cv, 0, cv.cv.height - sh, cv.cv.width, sh, 0, 75, 300, 225);
  g.fillStyle = '#c2185b';
  g.font = '800 46px Manrope, sans-serif';
  g.textAlign = 'center';
  g.fillText(`${score} 🐶`, 150, 60);
  k.souvenir(sv, { label: 'Lluvia de perritos' });
  await k.wait(1200);
  const beat = score > RECORD;
  k.finish({
    emoji: beat ? '🏆' : '🐶',
    title: beat ? '¡Me ganaste!' : `¡${score} perritos!`,
    message: beat ? `${score} contra mi ${RECORD}.\n${PREMIO}` : `Una montaña de ${piled} perritos 🐶\n${RETO}`,
    note: 'Cuatro oleadas de 15 s: llovizna con paragüitas, baño (huesitos que valen 3 y jabones que asustan; el primero en cámara lenta), lluvia dorada con la música al doble y Yoshi gigante, la pieza 3D de la colección. Combo musical y montaña de perritos. El récord y el premio solo aparecen si te gana. Secreto: tres perritos negros seguidos (modo noche). En el calendario: su puntaje queda en la maquinita arcade (prometido).',
  });
}
