// Día 5 · Balcones de memoria — tocar
// Cada recuerdo tiene su pareja: una foto y lo que sentimos ese día. Una calle de Cartagena al atardecer, con
// tres casas (la rosada, la amarilla de la colección y la lila). Cuatro actos (PLAN-AAA.md, día 5):
//   1) El atardecer: ella toca un balcón y las persianas se abren en 3D, con crujido de madera.
//   2) Las parejas: la foto y su frase vuelan y se juntan en una postal; entre los dos balcones se tiende una
//      guirnalda de luces que se queda, suena un acorde que sube y la buganvilla crece.
//   3) La serenata: con cada pareja el cielo se hace de noche. El último recuerdo está detrás del balcón grande
//      del centro, que se abre con una serenata de guitarra.
//   4) Todas las ventanas: se encienden en ola, de abajo hacia arriba; en el balcón grande bailan dos siluetas y
//      cuelga el mensaje. Al final, la casa de la colección en 3D y, como hoy fue "el día que te lo pedí", llega
//      también el novio (con el anillo en la mano) a esperar a la novia, que llega el día 22.
// Sin errores contados ni reloj: tras 3 intentos sin pareja, la persiana correcta tiembla un poquito.
// Secreto: tocar un farol 3 veces lo prende, y llegan luciérnagas.

// Un recuerdo por año (las parejas) y el más especial detrás del balcón grande: el 27 de agosto de 2021.
// En el balcón grande se ve la foto de donde te lo pedí; la postal que sale de ahí es la de ese mismo día, ya novios.
// Los originales están en "Fotos originales"; estas son las versiones livianas.
import F2021A from './fotos/d05-2021-te-lo-pedi.webp';
import F2021B from './fotos/d05-2021-novios.webp';
import F2022 from './fotos/d05-2022.webp';
import F2023 from './fotos/d05-2023.webp';
import F2024 from './fotos/d05-2024.webp';
import F2025 from './fotos/d05-2025.webp';
import F2026 from './fotos/d05-2026.webp';
import { NOVIOS } from '../data/collection.js';

const NOVIO = NOVIOS.find((d) => d.type === 'groom');
const PAREJAS = [
  { emoji: '💗', foto: F2022, frase: '2022 · Nuestro primer aniversario' },
  { emoji: '💗', foto: F2023, frase: '2023 · Dos años juntos' },
  { emoji: '💗', foto: F2024, frase: '2024 · Tres años juntos' },
  { emoji: '💗', foto: F2025, frase: '2025 · Cuatro años juntos' },
  { emoji: '💗', foto: F2026, frase: '2026 · Cinco años juntos' },
];
const ESPECIAL = { emoji: '💍', foto: F2021A, postal: F2021B, frase: '27 de agosto de 2021 · El día que te lo pedí' };
const FINAL = 'Te quiero en todas nuestras ventanas';

// Las tres casas: la rosada (ella), la amarilla (la de la colección) y la lila (él)
const HOUSES = [
  { wall: '#f2a08f', trim: '#fff1e6', door: '#2f7d6d', doorHi: '#4f9e8a', doorLo: '#1f5a4e', inner: '#c9e3d8' },
  { wall: '#f4cf6a', trim: '#fff6dc', door: '#7a4a2c', doorHi: '#9a6640', doorLo: '#563219', inner: '#e8cfae' },
  { wall: '#b9a4dd', trim: '#f6f0ff', door: '#2f6688', doorHi: '#4d86a8', doorLo: '#1f4a66', inner: '#cfe0ec' },
];
const PINKS = ['#e8459a', '#f27cb8', '#c2186b', '#ff8fc8'];
const BULBS = ['#ffe9a8', '#ffc46b', '#ff9fc0', '#fff4d6'];

export default async function (k) {
  const { rand, clamp } = k;
  const { w, h } = k.size();
  const calm = () => k.quality.reduceMotion;

  // ---------- Medidas ----------
  const M = 12;
  const gap = 10;
  const skyH = Math.round(Math.max(96, Math.min(150, h * 0.16)));
  const eaveH = 20;
  const lampZ = 36;
  const streetH = Math.round(Math.max(44, h * 0.065));
  const gridTop = skyH + eaveH + lampZ;
  const gridBottom = h - streetH - 8;
  const inner = w - 2 * M - 2 * gap;
  const colW = [inner * 0.31, inner * 0.38, inner * 0.31];
  const colX = [M, M + colW[0] + gap, M + colW[0] + colW[1] + 2 * gap];
  const rowH = (gridBottom - gridTop - 3 * gap) / 4;
  const rowY = [0, 1, 2, 3].map((r) => gridTop + r * (rowH + gap));
  const houseX = [0, colX[1] - gap / 2, colX[2] - gap / 2, w];
  const roofY = [skyH + 6, skyH - 12, skyH + 10];

  k.css(`
    .d05 { --n: 0; color:#3b2230; overflow:hidden;
      background: linear-gradient(180deg, #ffb36b 0%, #ff8f7a 22%, #f7a7a0 38%, #ffd6a0 62%, #ffe8c4 100%); }
    .d05 .g-say { background:rgba(59,24,40,.7); }
    .d05-night { position:absolute; left:0; right:0; top:0; height:${skyH + 40}px; z-index:0; pointer-events:none; opacity:var(--n);
      background: linear-gradient(180deg, #0d1240 0%, #26205a 55%, #4b2a6a 100%); }
    .d05-star { position:absolute; width:3px; height:3px; border-radius:50%; background:#fff; box-shadow:0 0 6px #fff;
      animation:d05-tw 2.6s ease-in-out infinite alternate; }
    @keyframes d05-tw { from { opacity:.25; } to { opacity:1; } }
    .d05-sun { position:absolute; z-index:0; width:86px; height:86px; margin:-43px; border-radius:50%; pointer-events:none;
      background: radial-gradient(circle, #fff6d0 0 34%, #ffd36b 46%, rgba(255,170,90,.45) 60%, rgba(255,170,90,0) 72%);
      opacity:calc(1 - var(--n) * 1.4); transform:translateY(calc(var(--n) * 120px)); }
    .d05-moon { position:absolute; z-index:0; width:44px; height:44px; margin:-22px; border-radius:50%; pointer-events:none;
      background: radial-gradient(circle at 36% 34%, #fffdf0 0 40%, #f3ecd0 62%, #e2d9b8 100%);
      box-shadow:0 0 22px 6px rgba(255,250,220,.45); opacity:calc(var(--n) * 1.6 - .4); transform:translateY(calc((1 - var(--n)) * 70px)); }
    .d05-moon::before, .d05-moon::after { content:''; position:absolute; border-radius:50%; background:rgba(190,180,150,.35); }
    .d05-moon::before { width:9px; height:9px; left:22px; top:12px; }
    .d05-moon::after { width:6px; height:6px; left:12px; top:26px; }
    .d05-city { position:absolute; left:0; z-index:1; pointer-events:none; }
    .d05-house { position:absolute; z-index:2; box-shadow: inset 10px 0 18px -10px rgba(255,255,255,.35), inset -12px 0 18px -10px rgba(90,40,30,.25); }
    .d05-house::after { content:''; position:absolute; left:0; right:0; bottom:0; height:22%; pointer-events:none;
      background:linear-gradient(180deg, rgba(90,50,30,0), rgba(90,50,30,.16)); }
    .d05-cornice { position:absolute; left:-4px; right:-4px; height:9px; border-radius:2px; z-index:1;
      box-shadow:0 5px 6px rgba(70,30,20,.22); }
    .d05-tiles { position:absolute; left:-8px; right:-8px; height:13px; border-radius:3px 3px 0 0; z-index:2;
      background: radial-gradient(circle at 50% 110%, #b4553a 58%, #8e3a25 60%, transparent 62%) 0 0/14px 13px, #a5462f;
      box-shadow:0 6px 8px rgba(70,30,20,.28); }
    .d05-pilaster { position:absolute; z-index:3; width:${gap + 6}px; margin-left:${-(gap + 6) / 2}px; pointer-events:none;
      background: linear-gradient(90deg, rgba(255,255,255,.55), rgba(255,250,240,.9) 40%, rgba(220,200,190,.9) 70%, rgba(150,110,100,.55)); }
    .d05-street { position:absolute; left:0; right:0; bottom:0; height:${streetH}px; z-index:3;
      background:
        radial-gradient(ellipse 9px 6px at 50% 50%, rgba(255,255,255,.18), transparent 70%) 0 0/22px 14px,
        repeating-linear-gradient(90deg, rgba(60,40,40,.25) 0 1px, transparent 1px 22px),
        repeating-linear-gradient(0deg, rgba(60,40,40,.22) 0 1px, transparent 1px 14px),
        linear-gradient(180deg, #a99a8e, #8b7d74);
      box-shadow: 0 -4px 0 #cfc3b6, 0 -10px 18px rgba(60,30,20,.25); }

    .d05-cell { position:absolute; z-index:5; touch-action:manipulation; cursor:pointer; -webkit-tap-highlight-color:transparent; }
    .d05-cell.found { z-index:9; }
    .d05-spill { position:absolute; z-index:8; pointer-events:none; opacity:0; border-radius:50%; mix-blend-mode:screen;
      background: radial-gradient(ellipse, rgba(255,190,110,.55), rgba(255,170,90,0) 70%); }
    .d05-roofb { position:absolute; left:-6%; right:-6%; top:0; height:12px; border-radius:3px 3px 1px 1px; z-index:3;
      background: repeating-linear-gradient(90deg, #6b3b22 0 6px, #5a301c 6px 8px); box-shadow:0 5px 6px rgba(50,20,10,.35); }
    .d05-frame { position:absolute; left:8%; right:8%; top:12px; bottom:24%; border-radius:6px 6px 2px 2px;
      box-shadow: 0 0 0 4px var(--trim), 0 0 0 5px rgba(80,40,30,.18), 2px 4px 0 5px rgba(70,30,20,.18); perspective:340px; }
    .d05-cell.arch .d05-frame { border-radius:999px 999px 3px 3px; top:6px; bottom:30%; }
    .d05-hole { position:absolute; inset:0; overflow:hidden; border-radius:inherit; background:var(--inner); }
    .d05-in { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }
    .d05-in img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .d05-note { position:absolute; inset:7% 9%; display:flex; align-items:center; justify-content:center; padding:4px; border-radius:4px;
      background: #fff8ea; box-shadow: 0 2px 6px rgba(60,30,20,.25); transform:rotate(-2deg);
      font:700 var(--fs) / 1.08 var(--hand); color:#4a2333; text-align:center; overflow-wrap:break-word; }
    .d05-shade { position:absolute; inset:0; background:radial-gradient(ellipse at 50% 30%, rgba(30,18,14,.78), rgba(15,8,6,.95)); pointer-events:none; }
    .d05-door { position:absolute; top:0; bottom:0; width:50%; transform-style:preserve-3d; pointer-events:none; }
    .d05-door.l { left:0; transform-origin:0 50%; }
    .d05-door.r { right:0; transform-origin:100% 50%; }
    .d05-door i { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:inherit; }
    .d05-door .f {
      background:
        linear-gradient(180deg, transparent 64%, var(--doorLo) 64% 66%, var(--door) 66% 92%, var(--doorLo) 92%),
        linear-gradient(90deg, rgba(0,0,0,.16), transparent 25%, transparent 75%, rgba(0,0,0,.1)),
        repeating-linear-gradient(180deg, var(--doorHi) 0 1.5px, var(--door) 1.5px 4.5px, var(--doorLo) 4.5px 6px);
      box-shadow: inset 0 0 0 3px var(--doorLo), inset 0 0 0 4px rgba(255,255,255,.1); }
    .d05-door.l .f { border-radius:5px 0 0 1px; }
    .d05-door.r .f { border-radius:0 5px 1px 0; }
    .d05-door .f::after { content:''; position:absolute; top:58%; width:4px; height:4px; border-radius:50%; background:#e9c46a; box-shadow:0 1px 1px rgba(0,0,0,.4); }
    .d05-door.l .f::after { right:4px; }
    .d05-door.r .f::after { left:4px; }
    .d05-door .b { transform:rotateY(180deg); background: linear-gradient(90deg, var(--doorLo), var(--door)); box-shadow: inset 0 0 0 3px var(--doorLo); }
    .d05-cell.arch .d05-door.l .f, .d05-cell.arch .d05-door.l .b { border-radius:999px 0 0 2px / 60% 0 0 2px; }
    .d05-cell.arch .d05-door.r .f, .d05-cell.arch .d05-door.r .b { border-radius:0 999px 2px 0 / 0 60% 2px 0; }
    .d05-floor { position:absolute; left:2%; right:2%; bottom:22%; height:7px; border-radius:2px; z-index:2;
      background:linear-gradient(#7a4a2c, #5a321c); box-shadow:0 6px 7px rgba(50,20,10,.35); }
    .d05-rail { position:absolute; left:3%; right:3%; bottom:6%; height:17%; z-index:3; border-radius:2px;
      background:
        linear-gradient(#6b3b22, #6b3b22) 0 0/100% 4px no-repeat,
        linear-gradient(#5a301c, #5a301c) 0 100%/100% 4px no-repeat,
        radial-gradient(ellipse 2.6px 45% at 50% 50%, #7a4a2c 0 92%, transparent 100%) 0 0/9px 100% repeat-x; }
    .d05-cell.arch .d05-rail { left:10%; right:10%; height:13%; bottom:15%; }
    .d05-sill { position:absolute; left:4%; right:4%; bottom:13%; height:7px; border-radius:2px; z-index:2;
      background:linear-gradient(#f3eadc, #d9cbb6); box-shadow:0 5px 6px rgba(50,20,10,.28); }
    .d05-pot { position:absolute; bottom:21%; width:13px; height:11px; z-index:4; border-radius:2px 2px 5px 5px;
      background:linear-gradient(#c8673f, #9c4528); box-shadow:0 2px 2px rgba(0,0,0,.25); }
    .d05-pot::before { content:''; position:absolute; left:-4px; right:-4px; top:-11px; height:13px; border-radius:50% 50% 40% 40%;
      background: radial-gradient(circle at 30% 40%, #ff6f91 0 18%, transparent 20%), radial-gradient(circle at 70% 30%, #ffd166 0 16%, transparent 18%),
        radial-gradient(ellipse at 50% 70%, #4f9a4a 0 60%, transparent 62%); }
    .d05-cell.hint .d05-frame { animation:d05-hint 1.6s ease-in-out 2; }
    @keyframes d05-hint { 0%,100% { filter:none; } 50% { filter:drop-shadow(0 0 10px rgba(255,236,170,.95)); } }
    .d05-cell.found .d05-hole { box-shadow: inset 0 0 18px 4px rgba(255,190,90,.55); }
    .d05-cell.lit:not(.d05-big) .d05-hole::after { content:''; position:absolute; inset:0; pointer-events:none; background:radial-gradient(ellipse at 50% 40%, rgba(255,230,160,.35), transparent 70%); }

    .d05-big .d05-frame { left:10%; right:10%; top:22px; bottom:26%; border-radius:999px 999px 4px 4px / 46px 46px 4px 4px; }
    .d05-big .d05-fan { position:absolute; left:0; right:0; top:0; height:24%; z-index:2; pointer-events:none; border-radius:inherit;
      background: repeating-conic-gradient(from -90deg at 50% 100%, rgba(255,250,235,.0) 0 14deg, var(--trim) 14deg 17deg) , radial-gradient(ellipse at 50% 100%, rgba(255,214,140,.5), rgba(120,80,60,.65) 70%);
      border-bottom:3px solid var(--trim); }
    .d05-big .d05-door.l .f, .d05-big .d05-door.l .b { border-radius:0; }
    .d05-big .d05-door.r .f, .d05-big .d05-door.r .b { border-radius:0; }
    .d05-big .d05-doors { position:absolute; left:0; right:0; top:24%; bottom:0; perspective:420px; }
    .d05-big .d05-roofb { left:-10%; right:-10%; height:16px; }
    .d05-big .d05-rail { height:15%; bottom:8%; left:0; right:0; }
    .d05-big .d05-floor { left:-4%; right:-4%; bottom:23%; height:9px; }
    .d05-room { position:absolute; inset:0; background: radial-gradient(ellipse at 50% 35%, #ffe2a8, #f0a860 60%, #b8643a); }
    .d05-room .pic { position:absolute; left:22%; right:22%; top:9%; aspect-ratio:3/4; border:4px solid #fff8ea; border-radius:2px;
      box-shadow:0 4px 10px rgba(60,20,10,.4); background:#fff8ea center/cover no-repeat; }
    .d05-dancers { position:absolute; left:0; right:0; bottom:1%; height:60%; opacity:0; z-index:2; display:flex; justify-content:center; }
    .d05-dancers svg { height:100%; overflow:visible; transform-origin:50% 100%; animation:d05-dance 1.7s ease-in-out infinite; }
    .d05-dancers .skirt { transform-box:fill-box; transform-origin:50% 0; animation:d05-skirt .85s ease-in-out infinite alternate; }
    @keyframes d05-dance { 0%,100% { transform:rotate(-3deg); } 50% { transform:rotate(3deg) translateY(-2px); } }
    @keyframes d05-skirt { from { transform:skewX(-9deg); } to { transform:skewX(9deg); } }

    .d05-dark { position:absolute; left:0; right:0; top:${skyH - 70}px; bottom:0; z-index:7; pointer-events:none;
      background:#1a1f52; mix-blend-mode:multiply; opacity:calc(var(--n) * .62); }
    .d05-warm { position:absolute; left:0; right:0; top:${skyH - 70}px; bottom:0; z-index:7; pointer-events:none; mix-blend-mode:soft-light;
      background: linear-gradient(120deg, rgba(255,170,80,.9), rgba(255,120,90,.35) 60%, rgba(255,120,90,0)); opacity:calc((1 - var(--n) * 1.6) * .7); }
    .d05-vines { position:absolute; inset:0; z-index:8; pointer-events:none; overflow:visible; filter:brightness(calc(1 - var(--n) * .38)); }
    .d05-lights { position:absolute; inset:0; z-index:10; pointer-events:none; overflow:visible; }
    .d05-bulb { animation:d05-bulb 1.8s ease-in-out infinite alternate; }
    @keyframes d05-bulb { from { opacity:.55; } to { opacity:1; } }
    .d05-lamp { position:absolute; z-index:11; width:36px; height:48px; margin-left:-18px; touch-action:manipulation; cursor:pointer;
      transform-origin:50% 0; -webkit-tap-highlight-color:transparent; }
    .d05-lamp svg { width:100%; height:100%; overflow:visible; }
    .d05-lamp .glass { transition:fill .5s; }
    .d05-lamp.on .glass { fill:#ffe49a; }
    .d05-lamp .halo { opacity:0; transition:opacity .6s; }
    .d05-lamp.on .halo { opacity:1; }
    .d05-fly { position:absolute; left:0; top:0; z-index:12; width:6px; height:6px; margin:-3px; border-radius:50%; pointer-events:none;
      background:#fff7b0; box-shadow:0 0 8px 3px rgba(255,240,120,.8); }

    .d05-card { position:absolute; z-index:30; left:50%; width:${Math.min(w - 64, 280)}px; margin-left:${-Math.min(w - 64, 280) / 2}px; padding:12px 12px 14px;
      border-radius:6px; background:#fffaf0; box-shadow:0 22px 50px rgba(40,10,20,.45); text-align:center; pointer-events:none; }
    .d05-card .ph { width:100%; aspect-ratio:300/380; border-radius:3px; background:#eee center/cover no-repeat; }
    .d05-card .tx { margin-top:10px; min-height:1.1em; font:700 27px/1.1 var(--hand); color:#4a2333; }
    .d05-fly-ph { position:absolute; z-index:31; border-radius:3px; background:center/cover no-repeat; pointer-events:none; }
    .d05-fly-tx { position:absolute; z-index:31; display:flex; align-items:center; justify-content:center; text-align:center; pointer-events:none;
      font:700 16px/1.1 var(--hand); color:#4a2333; background:#fff8ea; border-radius:4px; padding:4px; }
    .d05-banner { position:absolute; z-index:13; padding:12px 14px 16px; border-radius:4px; transform-origin:50% 0; pointer-events:none;
      background: ${k.craft.css('tela', '#fff3e4', 30)}; box-shadow:0 14px 28px rgba(30,10,30,.45);
      font:700 25px/1.15 var(--hand); color:#7a1f45; text-align:center; }
    .d05-banner::before, .d05-banner::after { content:''; position:absolute; top:-16px; width:2px; height:18px; background:#d3243d; }
    .d05-banner::before { left:12px; }
    .d05-banner::after { right:12px; }
    .d05-medal { position:absolute; z-index:32; border-radius:50%; overflow:hidden; touch-action:none;
      background: radial-gradient(circle at 50% 38%, #3a3470, #1b1840 72%); box-shadow:0 0 0 6px #fff3dc, 0 0 0 8px #e8b84a, 0 18px 40px rgba(10,6,30,.55); }
  `);

  // ---------- Música, actos y la pieza ----------
  const music = k.music({ key: 'D', mode: 'mayor', bpm: 84, style: 'serenata', level: 1 });
  const acts = k.acts(['El atardecer', 'Las parejas', 'La serenata', 'Todas las ventanas']);
  acts.go(0, { barrido: false });
  k.piece.preload();
  k.piece.preload(k.day, NOVIO);

  // ---------- El cielo: sol que se pone, luna que sale, estrellas ----------
  const night = k.el('div', 'd05-night');
  for (let i = 0; i < 26; i++) {
    const s = k.el('div', 'd05-star', night);
    Object.assign(s.style, { left: `${rand(2, 98)}%`, top: `${rand(4, 70)}%`, animationDelay: `${rand(0, 2.6)}s`, transform: `scale(${rand(0.5, 1.2)})` });
  }
  const sun = k.el('div', 'd05-sun');
  Object.assign(sun.style, { left: `${w * 0.2}px`, top: `${skyH - 30}px` });
  const moon = k.el('div', 'd05-moon');
  Object.assign(moon.style, { left: `${w * 0.8}px`, top: `${Math.max(78, skyH - 46)}px` });

  // La ciudad a lo lejos: la torre de la catedral, cúpulas y palmeras (sus ventanitas se prenden de noche)
  const cityH = 74;
  const city = k.el(
    'div',
    'd05-city',
    k.root,
    `<svg width="${w}" height="${cityH}" viewBox="0 0 ${w} ${cityH}" preserveAspectRatio="none">
      <g fill="#8c5a7a" opacity=".55">
        <path d="M0 ${cityH} V52 h${w * 0.08} v-8 h${w * 0.06} v10 h${w * 0.05} V${cityH}Z"/>
        <path d="M${w * 0.58} ${cityH} V40 q${w * 0.05} -22 ${w * 0.1} 0 V${cityH}Z"/>
        <path d="M${w * 0.8} ${cityH} V46 h${w * 0.12} v-6 h${w * 0.08} V${cityH}Z"/>
      </g>
      <g fill="#7a4668" opacity=".75">
        <rect x="${w * 0.36}" y="18" width="${w * 0.07}" height="${cityH}"/>
        <rect x="${w * 0.35}" y="14" width="${w * 0.09}" height="6"/>
        <path d="M${w * 0.36} 14 q${w * 0.035} -14 ${w * 0.07} 0Z"/>
        <rect x="${w * 0.393}" y="-2" width="2" height="8"/>
        <path d="M${w * 0.68} ${cityH} V34 q${w * 0.06} -26 ${w * 0.12} 0 V${cityH}Z"/>
        <rect x="${w * 0.735}" y="4" width="3" height="10"/>
      </g>
      <g stroke="#6d3d5c" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round">
        <path d="M${w * 0.18} ${cityH} q4 -26 -2 -46"/><path d="M${w * 0.93} ${cityH} q-3 -28 3 -50"/>
      </g>
      <g fill="#6d3d5c" opacity=".7">
        ${[
          [w * 0.18 - 2, cityH - 46],
          [w * 0.93 + 3, cityH - 50],
        ]
          .map(([x, y]) => [-60, -20, 20, 60, 150, 200].map((a) => `<ellipse cx="${x + Math.cos((a * Math.PI) / 180) * 9}" cy="${y + Math.sin((a * Math.PI) / 180) * 4}" rx="11" ry="3" transform="rotate(${a} ${x + Math.cos((a * Math.PI) / 180) * 9} ${y + Math.sin((a * Math.PI) / 180) * 4})"/>`).join(''))
          .join('')}
      </g>
      <g class="d05-citylights" fill="#ffd98a" opacity="0">
        ${[0.37, 0.4, 0.6, 0.63, 0.83, 0.88, 0.05, 0.1, 0.71, 0.75]
          .map((x, i) => `<rect x="${w * x}" y="${30 + (i % 3) * 10}" width="3" height="4" rx="1"/>`)
          .join('')}
      </g>
    </svg>`
  );
  city.style.top = `${skyH - cityH + 14}px`;
  const cityLights = city.querySelector('.d05-citylights');

  // ---------- Las tres casas ----------
  HOUSES.forEach((H, i) => {
    const el = k.el('div', 'd05-house');
    const top = roofY[i];
    Object.assign(el.style, {
      left: `${houseX[i]}px`,
      width: `${houseX[i + 1] - houseX[i]}px`,
      top: `${top}px`,
      bottom: '0px',
      background: `linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,0) 40%, rgba(80,40,30,.08)), ${k.craft.css('papel', H.wall, 52)}`,
    });
    const cor = k.el('div', 'd05-cornice', el);
    cor.style.top = `${eaveH - 4}px`;
    cor.style.background = H.trim;
    const tiles = k.el('div', 'd05-tiles', el);
    tiles.style.top = '0px';
    if (i === 1) {
      // la casa del centro tiene el remate curvo de las casas coloniales
      tiles.style.borderRadius = '40% 40% 0 0 / 100% 100% 0 0';
      tiles.style.height = '16px';
      tiles.style.top = '-4px';
    }
  });
  for (const x of [houseX[1], houseX[2]]) {
    const p = k.el('div', 'd05-pilaster');
    Object.assign(p.style, { left: `${x}px`, top: `${skyH + eaveH}px`, bottom: `${streetH}px` });
  }
  k.el('div', 'd05-street');

  // ---------- Los balcones ----------
  // Celdas: 3 columnas × 4 filas. El balcón grande ocupa el centro de las filas 1 y 2; las otras 10 son las parejas.
  const slots = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++) {
      if (c === 1 && (r === 1 || r === 2)) continue;
      slots.push({ r, c });
    }
  const photoSrc = (p) => p.foto ?? k.photo(p.frase, p.emoji, { w: 300, h: 380, caption: false });
  const deck = [];
  PAREJAS.forEach((p, id) => {
    deck.push({ id, kind: 'foto', src: photoSrc(p), frase: p.frase });
    deck.push({ id, kind: 'frase', src: photoSrc(p), frase: p.frase });
  });
  // barajar sin que la foto y su frase queden pegadas (para que no sea tan fácil)
  for (let tries = 0; tries < 40; tries++) {
    deck.sort(() => Math.random() - 0.5);
    const near = deck.some((d, i) => deck.some((e, j) => j !== i && e.id === d.id && Math.abs(slots[i].r - slots[j].r) + Math.abs(slots[i].c - slots[j].c) === 1));
    if (!near) break;
  }

  const houseVars = (H) => `--door:${H.door};--doorHi:${H.doorHi};--doorLo:${H.doorLo};--trim:${H.trim};--inner:${H.inner};`;
  const doorsHtml = '<div class="d05-door l"><i class="f"></i><i class="b"></i></div><div class="d05-door r"><i class="f"></i><i class="b"></i></div>';
  const cells = deck.map((cd, i) => {
    const { r, c } = slots[i];
    const H = HOUSES[c];
    const ground = r === 3;
    const el = k.el('div', `d05-cell${ground ? ' arch' : ''}`);
    el.dataset.id = cd.id;
    el.style.cssText += houseVars(H);
    Object.assign(el.style, { left: `${colX[c]}px`, top: `${rowY[r]}px`, width: `${colW[c]}px`, height: `${rowH}px` });
    const fs = clamp(colW[c] * (cd.frase.length > 24 ? 0.135 : 0.155), 13, 21);
    const content = cd.kind === 'foto' ? `<img src="${cd.src}" alt="">` : `<div class="d05-note" style="--fs:${fs}px"><span>${cd.frase}</span></div>`;
    el.innerHTML = `${ground ? '' : '<div class="d05-roofb"></div>'}<div class="d05-frame"><div class="d05-hole"><div class="d05-in">${content}</div><div class="d05-shade"></div></div>${doorsHtml}</div>${ground ? '<div class="d05-sill"></div>' : '<div class="d05-floor"></div>'}<div class="d05-rail"></div>`;
    // macetas en algunos balcones
    if (!ground && Math.random() < 0.55) {
      for (const side of Math.random() < 0.5 ? [0.12] : [0.12, 0.74]) {
        const pot = k.el('div', 'd05-pot', el);
        pot.style.left = `${side * 100}%`;
      }
    }
    const spill = k.el('div', 'd05-spill');
    Object.assign(spill.style, { left: `${colX[c] - colW[c] * 0.25}px`, top: `${rowY[r] + rowH * 0.2}px`, width: `${colW[c] * 1.5}px`, height: `${rowH * 1.25}px` });
    k.from(el, { y: 24, opacity: 0, duration: 0.5, delay: 0.15 + (3 - r) * 0.08 + c * 0.04, ease: 'power2.out' });
    return {
      el,
      ...cd,
      r,
      c,
      i,
      spill,
      doors: [...el.querySelectorAll('.d05-door')],
      shade: el.querySelector('.d05-shade'),
      open: false,
      done: false,
    };
  });

  // El balcón grande (centro, filas 1 y 2)
  const bigX = colX[1] - 4;
  const bigW = colW[1] + 8;
  const bigY = rowY[1];
  const bigH = rowH * 2 + gap;
  const big = k.el('div', 'd05-cell d05-big');
  big.style.cssText += houseVars(HOUSES[1]);
  Object.assign(big.style, { left: `${bigX}px`, top: `${bigY}px`, width: `${bigW}px`, height: `${bigH}px` });
  big.innerHTML = `<div class="d05-roofb"></div><div class="d05-frame"><div class="d05-hole"><div class="d05-room"><div class="pic"></div><div class="d05-dancers"><svg viewBox="0 0 80 100" fill="#2b1526" stroke="#2b1526" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="15" r="6.5" stroke="none"/><path d="M21 13 q-4 11 1 21 q3 -3 4 -9z" stroke="none"/><path d="M24 22 h7 l2 17 h-11z" stroke="none"/><path class="skirt" d="M22 38 h12 l10 30 q-16 6 -32 0z" stroke="none"/><path d="M25 68 v28 M31 68 v28" stroke-width="2.6" fill="none"/><path d="M31 25 L40 34 L47 25" stroke-width="3" fill="none"/><path d="M24 25 Q15 19 18 9" stroke-width="3" fill="none"/><circle cx="53" cy="13" r="7" stroke="none"/><path d="M46 21 h14 l1 32 h-16z" stroke="none"/><path d="M47 53 l-1 43 h5 l2 -36 l2 36 h5 l-1 -43z" stroke="none"/><path d="M60 25 Q67 36 59 44" stroke-width="3" fill="none"/></svg></div></div><div class="d05-shade"></div></div><div class="d05-fan"></div><div class="d05-doors">${doorsHtml}</div></div><div class="d05-floor"></div><div class="d05-rail"></div>`;
  for (const side of [0.06, 0.82]) {
    const pot = k.el('div', 'd05-pot', big);
    pot.style.left = `${side * 100}%`;
    pot.style.bottom = '23%';
  }
  const bigDoors = [...big.querySelectorAll('.d05-door')];
  const bigShade = big.querySelector('.d05-shade');
  const bigPic = big.querySelector('.pic');
  bigPic.style.backgroundImage = `url(${photoSrc(ESPECIAL)})`;
  const dancers = big.querySelector('.d05-dancers');
  const bigSpill = k.el('div', 'd05-spill');
  Object.assign(bigSpill.style, { left: `${bigX - bigW * 0.4}px`, top: `${bigY + bigH * 0.1}px`, width: `${bigW * 1.8}px`, height: `${bigH * 1.1}px` });
  k.from(big, { y: 30, opacity: 0, duration: 0.6, delay: 0.3, ease: 'power2.out' });

  // ---------- La buganvilla: enredaderas que crecen con cada pareja ----------
  const NS = 'http://www.w3.org/2000/svg';
  const vines = document.createElementNS(NS, 'svg');
  vines.setAttribute('class', 'd05-vines');
  vines.setAttribute('width', w);
  vines.setAttribute('height', h);
  k.root.append(vines);
  const streetY = h - streetH;
  const wig = (x, amp, i) => x + Math.sin(i * 1.7) * amp;
  const vinePaths = [
    // por el borde izquierdo y luego por la cornisa de la casa rosada
    `M${M - 2} ${streetY} C ${wig(M + 6, 6, 1)} ${streetY - rowH}, ${M - 4} ${rowY[2]}, ${M + 2} ${rowY[1]} S ${M + 8} ${rowY[0] - 4}, ${M + 4} ${skyH + eaveH + 4} S ${colX[0] + colW[0] * 0.5} ${skyH + eaveH + 14}, ${houseX[1] - 6} ${skyH + eaveH + 6}`,
    // por el borde derecho y la cornisa de la casa lila
    `M${w - M + 2} ${streetY} C ${w - M - 6} ${streetY - rowH}, ${w - M + 4} ${rowY[2]}, ${w - M - 2} ${rowY[1]} S ${w - M - 8} ${rowY[0] - 4}, ${w - M - 4} ${skyH + eaveH + 6} S ${colX[2] + colW[2] * 0.4} ${skyH + eaveH + 16}, ${houseX[2] + 6} ${skyH + eaveH + 8}`,
    // por las pilastras hasta el balcón grande
    `M${houseX[1]} ${streetY} C ${houseX[1] - 5} ${rowY[3]}, ${houseX[1] + 5} ${rowY[2] + rowH}, ${houseX[1]} ${rowY[2]} S ${houseX[1] + 6} ${rowY[1]}, ${bigX + 6} ${bigY + 10}`,
    `M${houseX[2]} ${streetY} C ${houseX[2] + 5} ${rowY[3]}, ${houseX[2] - 5} ${rowY[2] + rowH}, ${houseX[2]} ${rowY[2]} S ${houseX[2] - 6} ${rowY[1]}, ${bigX + bigW - 6} ${bigY + 10}`,
    // la que se descuelga del balcón grande
    `M${bigX + 6} ${bigY + bigH * 0.74} C ${bigX + bigW * 0.3} ${bigY + bigH * 0.82}, ${bigX + bigW * 0.7} ${bigY + bigH * 0.7}, ${bigX + bigW - 6} ${bigY + bigH * 0.76}`,
  ];
  const vineEls = vinePaths.map((d) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', '#5d7a3a');
    p.setAttribute('stroke-width', '3');
    p.setAttribute('stroke-linecap', 'round');
    vines.append(p);
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    return { p, len, shown: 0, buds: [] };
  });
  // hojas y flores repartidas por cada enredadera (aparecen cuando la rama llega)
  for (const v of vineEls) {
    for (let s = 12; s < v.len; s += rand(9, 14)) {
      const pt = v.p.getPointAtLength(s);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      const flower = Math.random() < 0.62;
      if (flower) {
        const n = 4 + Math.floor(rand(0, 3));
        for (let j = 0; j < n; j++) {
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', rand(-6, 6).toFixed(1));
          c.setAttribute('cy', rand(-6, 6).toFixed(1));
          c.setAttribute('r', rand(3, 4.8).toFixed(1));
          c.setAttribute('fill', PINKS[Math.floor(rand(0, PINKS.length))]);
          g.append(c);
        }
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('r', '1');
        dot.setAttribute('fill', '#fff6dc');
        g.append(dot);
      } else {
        const lf = document.createElementNS(NS, 'ellipse');
        lf.setAttribute('rx', '4.6');
        lf.setAttribute('ry', '2.4');
        lf.setAttribute('fill', Math.random() < 0.5 ? '#4f9a4a' : '#3e7f3c');
        lf.setAttribute('transform', `rotate(${rand(-70, 70).toFixed(0)}) translate(4 0)`);
        g.append(lf);
      }
      g.style.transform = 'scale(0)';
      g.style.transformBox = 'fill-box';
      g.style.transformOrigin = 'center';
      g.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1)';
      vines.append(g);
      v.buds.push({ at: s, g, flower, x: pt.x, y: pt.y, on: false });
    }
  }
  let growth = 0;
  const grow = (to, dur = 1.6, petals = true) => {
    const from = growth;
    growth = to;
    const o = { p: from };
    k.to(o, {
      p: to,
      duration: calm() ? dur * 0.5 : dur,
      ease: 'power1.inOut',
      onUpdate: () => {
        vineEls.forEach((v, vi) => {
          // cada rama arranca un poquito después que la anterior
          const f = clamp((o.p - vi * 0.06) / (1 - vi * 0.06), 0, 1);
          const shown = v.len * f;
          v.p.style.strokeDashoffset = `${v.len - shown}`;
          for (const b of v.buds)
            if (!b.on && b.at <= shown) {
              b.on = true;
              b.g.style.transform = 'scale(1)';
              if (b.flower && petals && Math.random() < 0.35) k.fx.emit('petalo', b.x, b.y, { n: 2, size: 12, colors: PINKS, spread: 30, up: 10, gravity: 160, life: 1.8 });
            }
        });
      },
    });
    if (petals) k.material('hojas').play(0.6);
  };
  grow(0.14, 1.2, false);

  // La noche (luz) que tapa la fachada, y el atardecer tibio
  k.el('div', 'd05-warm');
  k.el('div', 'd05-dark');

  // ---------- Guirnaldas de luces (quedan) ----------
  const lights = document.createElementNS(NS, 'svg');
  lights.setAttribute('class', 'd05-lights');
  lights.setAttribute('width', w);
  lights.setAttribute('height', h);
  k.root.append(lights);
  const anchor = (cell, side) => ({ x: colX[cell.c] + colW[cell.c] * (side < 0 ? 0.06 : 0.94), y: rowY[cell.r] + rowH * (cell.r === 3 ? 0.78 : 0.74) });
  let garlandN = 0;
  const garland = async (a, b) => {
    // los extremos más cercanos de los dos balcones
    const [p, q] = a.c === b.c ? [anchor(a, a.r < b.r ? 1 : -1), anchor(b, a.r < b.r ? 1 : -1)] : a.c < b.c ? [anchor(a, 1), anchor(b, -1)] : [anchor(a, -1), anchor(b, 1)];
    const dist = Math.hypot(q.x - p.x, q.y - p.y);
    const sag = 16 + dist * 0.16;
    const mx = (p.x + q.x) / 2 + (a.c === b.c ? (a.c === 2 ? -1 : 1) * (22 + dist * 0.12) : 0);
    const my = Math.max(p.y, q.y) + sag;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', `M${p.x} ${p.y} Q ${mx} ${my} ${q.x} ${q.y}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#3d2a22');
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('opacity', '.85');
    lights.append(path);
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    k.to(path.style, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' });
    const n = Math.max(5, Math.round(len / 17));
    const base = 62 + 2 * garlandN;
    const penta = [0, 2, 4, 7, 9, 12, 14, 16];
    garlandN++;
    for (let i = 1; i < n; i++) {
      const pt = path.getPointAtLength((len * i) / n);
      const color = BULBS[i % BULBS.length];
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = `<circle r="6.5" fill="${color}" opacity=".28"/><circle r="2.6" fill="${color}"/>`;
      g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${(pt.y + 2.5).toFixed(1)})`);
      g.setAttribute('class', 'd05-bulb');
      g.style.animationDelay = `${rand(0, 1.8).toFixed(2)}s`;
      g.style.opacity = '0';
      lights.append(g);
      const when = 0.2 + (i / n) * 0.55;
      k.wait(when * 1000).then(() => {
        g.style.opacity = '';
        if (i % 2 === 1) k.tine(base + penta[Math.min(penta.length - 1, Math.floor(i / 2))], { gain: 0.035, decay: 0.9 });
      });
    }
    await k.wait(850);
  };

  // ---------- Los faroles (secreto: 3 toques lo prenden y llegan luciérnagas) ----------
  const lampSvg = `<svg viewBox="0 0 44 58"><path d="M22 0 v6 q0 4 -6 4 h-6" stroke="#2a1d1a" stroke-width="2.4" fill="none"/>
    <g class="halo"><circle cx="22" cy="34" r="24" fill="rgba(255,214,120,.35)"/></g>
    <path d="M14 18 h16 l-2 -5 h-12z" fill="#2a1d1a"/><path d="M15 18 h14 l-1 26 h-12z" class="glass" fill="#7a5a3a" stroke="#2a1d1a" stroke-width="2"/>
    <path d="M22 18 v26" stroke="#2a1d1a" stroke-width="1.2"/><path d="M14 44 h16 l-3 5 h-10z" fill="#2a1d1a"/><circle cx="22" cy="10" r="2.6" fill="#2a1d1a"/></svg>`;
  const lamps = [houseX[1], houseX[2]].map((x) => {
    const el = k.el('div', 'd05-lamp', k.root, lampSvg);
    Object.assign(el.style, { left: `${x}px`, top: `${skyH + eaveH - 4}px` });
    return el;
  });
  let lampsOn = false;
  let lampTaps = [];
  const fireflies = [];
  const lightLamps = (withFlies) => {
    if (!lampsOn) {
      lampsOn = true;
      lamps.forEach((l) => l.classList.add('on'));
      k.material('vidrio').play(0.5);
      k.haptic('toque');
    }
    if (!withFlies || fireflies.length) return;
    for (let i = 0; i < (calm() ? 6 : 12); i++) {
      const f = k.el('div', 'd05-fly');
      fireflies.push(f);
      const hop = () => {
        if (!k.alive) return;
        k.to(f, { x: rand(10, w - 10), y: rand(skyH, h - streetH - 20), duration: rand(2.5, 4.5), ease: 'sine.inOut', onComplete: hop });
      };
      const sx = rand(0, 1) < 0.5 ? -10 : w + 10;
      k.set(f, { x: sx, y: rand(skyH, h * 0.7) });
      hop();
      k.to(f, { opacity: 0.25, duration: rand(0.4, 0.9), yoyo: true, repeat: -1, ease: 'sine.inOut', delay: rand(0, 1) });
    }
  };
  lamps.forEach((l) =>
    k.on(l, 'pointerdown', (e) => {
      e.stopPropagation();
      k.material('metal').play(0.35);
      k.haptic('toque');
      if (!calm()) k.fromTo(l, { rotation: 0 }, { rotation: 10, duration: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut', onComplete: () => k.set(l, { rotation: 0 }) });
      const now = performance.now();
      lampTaps = lampTaps.filter((t) => now - t < 2500);
      lampTaps.push(now);
      if (lampTaps.length >= 3 && !fireflies.length) {
        lightLamps(true);
        const c = k.center(l);
        k.fx.emit('brillo', c.x, c.y + 20, { n: 10, size: 18, spread: 60, up: 30 });
        blurt('¡Llegaron las luciérnagas! ✨');
        k.sfx('sparkleUp');
      }
    })
  );

  // ---------- Abrir y cerrar persianas ----------
  const openDoors = (doors, { angle = 112, dur = 0.6 } = {}) => {
    const [l, r] = doors;
    const tl = k.tl();
    tl.to(l, { rotationY: 5, duration: 0.07, ease: 'power2.in' }, 0).to(r, { rotationY: -5, duration: 0.07, ease: 'power2.in' }, 0);
    tl.to(l, { rotationY: -angle, duration: dur, ease: 'back.out(1.5)' }, 0.07).to(r, { rotationY: angle, duration: dur * 1.08, ease: 'back.out(1.4)' }, 0.1);
    return tl;
  };
  const closeDoors = (doors) => {
    const [l, r] = doors;
    k.to(l, { rotationY: 0, duration: 0.28, ease: 'power2.in' });
    k.to(r, { rotationY: 0, duration: 0.3, ease: 'power2.in' });
  };
  const openCell = (cell) => {
    cell.open = true;
    openDoors(cell.doors);
    k.to(cell.shade, { opacity: 0, duration: 0.5, delay: 0.08 });
    k.material('bisagra').play(0.6);
    k.material('madera').play(0.5, { pan: (k.center(cell.el).x / w) * 2 - 1 });
    k.haptic('toque');
    k.juice.squash(cell.el, { amount: 0.05 });
  };
  const closeCell = (cell) => {
    cell.open = false;
    closeDoors(cell.doors);
    k.to(cell.shade, { opacity: 1, duration: 0.25 });
    k.wait(280).then(() => {
      if (!k.alive) return;
      k.material('madera').play(0.3, { pan: (k.center(cell.el).x / w) * 2 - 1 });
      if (!calm()) k.fromTo(cell.doors, { rotationY: 0 }, { rotationY: (i) => (i ? -3 : 3), duration: 0.08, yoyo: true, repeat: 1 });
    });
  };
  const peek = (cell) => {
    if (!cell || cell.open || cell.done) return;
    const [l, r] = cell.doors;
    k.tl()
      .to(l, { rotationY: -28, duration: 0.35, ease: 'power2.out' }, 0)
      .to(r, { rotationY: 22, duration: 0.38, ease: 'power2.out' }, 0.05)
      .to([l, r], { rotationY: 0, duration: 0.3, ease: 'power2.in' }, 0.7);
    k.to(cell.shade, { opacity: 0.55, duration: 0.3, yoyo: true, repeat: 1, repeatDelay: 0.3 });
    k.material('bisagra').play(0.3);
  };
  const tremble = (cell) => {
    if (!cell || cell.open || cell.done) return;
    k.fromTo(cell.doors, { rotationY: 0 }, { rotationY: (i) => (i ? 9 : -9), duration: 0.09, yoyo: true, repeat: 5, ease: 'sine.inOut' });
    if (k.assist.level >= 3) {
      cell.el.classList.remove('hint');
      void cell.el.offsetWidth;
      cell.el.classList.add('hint');
    }
  };

  // ---------- La postal: la foto y su frase vuelan y se juntan ----------
  const rel = (el) => {
    const r = el.getBoundingClientRect();
    const o = k.root.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };
  let skipCard = null;
  k.on(k.root, 'pointerdown', () => skipCard?.());
  const postcard = async (photoFrom, textFrom, src, frase, { hold = 1500 } = {}) => {
    const card = k.el('div', 'd05-card', k.root, `<div class="ph"></div><div class="tx"></div>`);
    card.style.top = `${Math.max(skyH - 30, h * 0.2)}px`;
    const ph = card.querySelector('.ph');
    const tx = card.querySelector('.tx');
    ph.style.backgroundImage = `url(${src})`;
    tx.textContent = frase;
    const cr = rel(card);
    const pr = rel(ph);
    const trr = rel(tx);
    card.style.opacity = '0';
    ph.style.opacity = '0';
    tx.style.opacity = '0';
    const fp = k.el('div', 'd05-fly-ph');
    fp.style.backgroundImage = `url(${src})`;
    const ft = k.el('div', 'd05-fly-tx', k.root, frase);
    k.set(fp, { left: photoFrom.x, top: photoFrom.y, width: photoFrom.w, height: photoFrom.h });
    k.set(ft, { left: textFrom.x, top: textFrom.y, width: textFrom.w, height: textFrom.h, fontSize: 15 });
    const tl = k.tl();
    tl.to(card, { opacity: 1, duration: 0.3 }, 0.18)
      .fromTo(card, { scale: 0.85, rotation: -4 }, { scale: 1, rotation: -1.5, duration: 0.5, ease: 'back.out(1.6)' }, 0.18)
      .to(fp, { left: pr.x, top: pr.y, width: pr.w, height: pr.h, duration: 0.55, ease: 'power3.inOut' }, 0)
      .to(ft, { left: trr.x, top: trr.y, width: trr.w, height: trr.h, fontSize: 27, backgroundColor: 'rgba(255,248,234,0)', duration: 0.55, ease: 'power3.inOut' }, 0.06);
    await k.wait(640);
    ph.style.opacity = '1';
    tx.style.opacity = '1';
    fp.remove();
    ft.remove();
    k.juice.pop(card, { scale: 1.05 });
    await new Promise((resolve) => {
      const t = setTimeout(resolve, hold);
      skipCard = () => {
        clearTimeout(t);
        resolve();
      };
    });
    skipCard = null;
    void cr;
    return card;
  };
  const dropCard = (card, to) =>
    new Promise((resolve) =>
      k.to(card, {
        x: to ? to.x - (rel(card).x + rel(card).w / 2) : 0,
        y: to ? to.y - (rel(card).y + rel(card).h / 2) : -40,
        scale: 0.15,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.in',
        onComplete: () => {
          card.remove();
          resolve();
        },
      })
    );

  // ---------- Mensajes: la instrucción que se queda y los cortos, que la devuelven al irse ----------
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

  // ---------- Enseñar ----------
  tell('Toca un balcón para abrirlo 🌅');
  const firstBal = cells.find((c) => c.r === 0 && c.c === 0) ?? cells[0];
  const lesson = k.teach({
    verbo: '¡Abre!',
    objeto: firstBal.el,
    mano: () => {
      const c = k.center(firstBal.el);
      return { x: c.x, y: c.y, icon: '👆', dy: 8 };
    },
    alAtascarse: () => peek(cells.find((c) => !c.open && !c.done)),
  });

  // ---------- El juego de parejas ----------
  const NIGHT = [0, 0.2, 0.42, 0.62, 0.82, 1];
  const CHORDS = [
    [50, 54, 57, 62, 66], // Re
    [55, 59, 62, 67, 71], // Sol
    [59, 62, 66, 71, 74], // Si menor
    [57, 61, 64, 69, 73], // La
    [62, 66, 69, 74, 78], // Re (arriba)
  ];
  const strum = (notes, { gain = 0.11, gap = 0.035 } = {}) => {
    const t0 = k.audioTime() ?? 0;
    notes.forEach((m, i) => k.cuerda(m, { when: t0 + i * gap, gain, decay: 2, brillo: 0.6 }));
  };
  let open = [];
  let pairs = 0;
  let misses = 0;
  let busy = false;
  let mismatchTimer = null;
  let onPairs;
  const allPairs = new Promise((r) => (onPairs = r));
  let bigTaps = 0;
  let onBig = null;

  const closeMismatch = () => {
    if (!mismatchTimer) return;
    clearTimeout(mismatchTimer);
    mismatchTimer = null;
    for (const c of open) closeCell(c);
    open = [];
  };

  const match = async (a, b) => {
    busy = true;
    a.done = b.done = true;
    misses = 0;
    k.assist.progress();
    lesson.done();
    pairs++;
    if (pairs === 1) acts.go(1, { barrido: false });
    await k.wait(420);
    a.el.classList.add('found');
    b.el.classList.add('found');
    strum(CHORDS[pairs - 1]);
    k.haptic('exito');
    for (const c of [a, b]) {
      const cc = k.center(c.el);
      k.fx.emit('chispa', cc.x, cc.y, { n: 8, size: 16, spread: 50, up: 40 });
    }
    // la foto y su frase se juntan en la postal
    const fotoCell = a.kind === 'foto' ? a : b;
    const fraseCell = a.kind === 'foto' ? b : a;
    const card = await postcard(rel(fotoCell.el.querySelector('.d05-hole')), rel(fraseCell.el.querySelector('.d05-hole')), fotoCell.src, fotoCell.frase);
    const mid = { x: (k.center(a.el).x + k.center(b.el).x) / 2, y: (k.center(a.el).y + k.center(b.el).y) / 2 };
    dropCard(card, mid);
    // la guirnalda, la buganvilla y la noche que avanza
    for (const c of [a, b]) k.to(c.spill, { opacity: 0.85, duration: 1.2 });
    await garland(a, b);
    grow(0.14 + pairs * 0.172);
    k.to(k.root, { '--n': NIGHT[pairs], duration: 2.2, ease: 'sine.inOut' });
    if (pairs >= 2) k.to(cityLights, { opacity: Math.min(1, (pairs - 1) * 0.3), duration: 1.5 });
    music.level(pairs >= 3 ? 3 : 2);
    const left = PAREJAS.length - pairs;
    if (left === 0) {
      tell('Ya es de noche… falta el balcón grande 🎶');
      onPairs();
    } else {
      standing = left === 1 ? '¡Falta una pareja!' : `Faltan ${left} parejas 🌅`;
      if (pairs === 1) blurt('¡Esa es! La foto y su recuerdo 💗');
      else if (pairs === 3) blurt('Se está haciendo de noche 🌙');
      else tell(standing);
    }
    busy = false;
  };

  const tapCell = (cell) => {
    if (busy || cell.done || cell.open) return;
    if (mismatchTimer) closeMismatch();
    if (open.length >= 2) return;
    lesson.progress();
    openCell(cell);
    open.push(cell);
    if (!pairs && open.length === 1 && standing.startsWith('Toca')) tell('Ahora busca su pareja: la foto con su frase 💗');
    if (open.length === 1) {
      // pista suave tras 3 intentos sin pareja (o si la ayuda invisible ya subió)
      if (misses >= 3 || k.assist.level >= 2) {
        const partner = cells.find((c) => c !== cell && c.id === cell.id && !c.done);
        k.wait(450).then(() => open[0] === cell && open.length === 1 && tremble(partner));
      }
      return;
    }
    const [a, b] = open;
    if (a.id === b.id) {
      open = [];
      match(a, b);
    } else {
      misses++;
      k.assist.fail();
      mismatchTimer = setTimeout(() => {
        mismatchTimer = null;
        if (!k.alive) return;
        for (const c of open) closeCell(c);
        open = [];
      }, 1300);
    }
  };
  for (const cell of cells) k.on(cell.el, 'pointerdown', () => tapCell(cell));
  k.on(big, 'pointerdown', () => {
    if (onBig) {
      onBig();
      return;
    }
    // antes de tiempo: las puertas grandes se sacuden y la guitarra lo anuncia
    bigTaps++;
    k.fromTo(bigDoors, { rotationY: 0 }, { rotationY: (i) => (i ? -5 : 5), duration: 0.08, yoyo: true, repeat: 3 });
    k.material('madera').play(0.4);
    k.cuerda(69, { gain: 0.08 });
    k.cuerda(74, { gain: 0.07, when: (k.audioTime() ?? 0) + 0.15 });
    if (bigTaps <= 2) blurt('Ese se abre al final… 🎶');
  });
  k.cleanup(() => clearTimeout(mismatchTimer));

  await allPairs;
  await k.wait(900);

  // ---------- Acto 3: la serenata ----------
  await acts.go(2, { titulo: 'La serenata' });
  music.level(1);
  lightLamps(false);
  // el balcón grande se ilumina por dentro: la luz se cuela por las persianas
  big.classList.add('found');
  k.to(bigShade, { opacity: 0.72, duration: 1.2 });
  k.to(bigSpill, { opacity: 0.5, duration: 1.2 });
  const bigGlow = k.juice.glow(big, { color: 'rgba(255,226,160,.95)', size: 18 });
  const knock = k.teach({
    verbo: '¡Toca!',
    objeto: null,
    mano: () => {
      const c = k.center(big);
      return { x: c.x, y: c.y, icon: '👆', dy: 8 };
    },
    alAtascarse: () => onBig?.(),
  });
  await new Promise((r) => (onBig = r));
  onBig = () => {};
  knock.done();
  bigGlow();
  standing = '';
  sayTok++;
  k.hush();
  music.duck(0.02, 11);

  // Una serenata original de guitarra en Re: arpegios con la melodía encima (unos 9 s)
  const E = 0.3; // una corchea
  const BARS = [
    { bass: 38, arp: [54, 57, 62, 57, 54, 57], mel: [[0, 69], [2, 66], [4, 69]] },
    { bass: 47, arp: [54, 59, 62, 59, 54, 59], mel: [[0, 71], [2, 69], [4, 66]] },
    { bass: 43, arp: [55, 59, 62, 59, 55, 59], mel: [[0, 67], [2, 71], [4, 74]] },
    { bass: 45, arp: [55, 61, 64, 61, 57, 61], mel: [[0, 73], [2, 71], [4, 69]] },
  ];
  const t0 = k.audioTime();
  if (t0 != null) {
    BARS.forEach((b, bi) => {
      const tb = t0 + 0.1 + bi * 6 * E;
      k.cuerda(b.bass, { when: tb, gain: 0.16, decay: 2.2, brillo: 0.3 });
      b.arp.forEach((m, i) => k.cuerda(m, { when: tb + i * E + (i ? rand(0, 0.015) : 0), gain: 0.07, decay: 1.6, brillo: 0.45 }));
      b.mel.forEach(([at, m]) => k.cuerda(m, { when: tb + at * E + 0.01, gain: 0.13, decay: 2, brillo: 0.7 }));
    });
    const tEnd = t0 + 0.1 + 4 * 6 * E;
    [38, 50, 57, 62, 66, 74].forEach((m, i) => k.cuerda(m, { when: tEnd + i * 0.05, gain: i ? 0.09 : 0.15, decay: 2.2, brillo: 0.6 }));
  }
  // Las puertas grandes se abren con la música: a medias en el compás 2 y del todo en el 4
  const [bl, br] = bigDoors;
  await k.wait(6 * E * 1000);
  k.to(bl, { rotationY: -40, duration: 1.4, ease: 'sine.inOut' });
  k.to(br, { rotationY: 34, duration: 1.5, ease: 'sine.inOut' });
  k.to(bigShade, { opacity: 0.45, duration: 1.4 });
  k.material('bisagra').play(0.9);
  await k.wait(12 * E * 1000);
  k.to(bl, { rotationY: -112, duration: 1.1, ease: 'back.out(1.3)' });
  k.to(br, { rotationY: 112, duration: 1.2, ease: 'back.out(1.2)' });
  k.to(bigShade, { opacity: 0, duration: 1 });
  k.to(bigSpill, { opacity: 1, duration: 1.5 });
  big.classList.add('found', 'lit');
  const bc = k.center(big);
  k.fx.emit('petalo', bc.x, bigY + 10, { n: 14, size: 16, colors: PINKS, spread: 80, up: 20, gravity: 140, life: 2.6 });
  await k.wait(6 * E * 1000 + 600);
  // el último recuerdo: el más especial
  const card = await postcard(rel(bigPic), rel(bigPic), ESPECIAL.postal ?? photoSrc(ESPECIAL), ESPECIAL.frase, { hold: 2200 });
  await dropCard(card, k.center(bigPic));

  // ---------- Acto 4: todas las ventanas (momento firma) ----------
  await acts.go(3, { barrido: false });
  const firma = k.juice.firma({ x: bc.x, y: bc.y, color: '#ffd27a', kinds: ['chispa', 'brillo'] });
  k.sfx('windowsOn');
  // la ola: de abajo hacia arriba, con una campanita que sube por fila
  const order = [...cells].sort((a, b) => b.r - a.r || a.c - b.c);
  order.forEach((c, i) => {
    const d = (3 - c.r) * 0.32 + c.c * 0.07;
    k.wait(d * 1000).then(() => {
      if (!k.alive) return;
      c.el.classList.add('lit');
      k.to(c.spill, { opacity: 1, duration: 0.4 });
      k.juice.pop(c.el, { scale: 1.06 });
      if (c.c === 1 || i % 2 === 0) k.tine(74 + [0, 2, 4, 7][3 - c.r] + (c.c === 2 ? 12 : 0), { gain: 0.06 });
    });
  });
  k.wait(1300).then(() => {
    k.to(cityLights, { opacity: 1, duration: 0.6 });
    lightLamps(true);
    k.haptic('latido');
  });
  await firma;
  await k.wait(900);
  // ellos dos bailando en el balcón grande
  k.to(dancers, { opacity: 1, duration: 1 });
  k.to(bigPic, { opacity: 0.85, duration: 1 });
  await k.wait(700);
  // el mensaje cuelga del balcón grande, del hilo rojo
  const banner = k.el('div', 'd05-banner', k.root, FINAL);
  const bw = Math.min(w - 40, 270);
  Object.assign(banner.style, { width: `${bw}px`, left: `${bc.x - bw / 2}px`, top: `${bigY + bigH * 0.86}px` });
  k.fromTo(banner, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.4)' });
  k.material('tela').play(0.6);
  k.fx.rain('petalo', { n: 18, dur: 3, colors: PINKS });
  await k.wait(3600);

  // ---------- La casa de la colección en 3D ----------
  const MD = Math.min(w * 0.62, 240);
  const medal = k.el('div', 'd05-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${w / 2 - MD / 2}px`, top: `${Math.max(skyH, h * 0.3)}px` });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.45, pitch: 0.16, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.to(banner, { opacity: 0, y: -10, duration: 0.4 });
    k.fromTo(medal, { scale: 0, rotation: -15 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.7)' });
    k.material('ceramica').play(0.4);
    tell('Es la casita de tu colección: tócala ✨');
    await new Promise((resolve) => {
      let touched = false;
      k.on(medal, 'pointerdown', (e) => {
        e.stopPropagation();
        if (touched) return;
        touched = true;
        k.haptic('toque');
        k.sfx('windowsOn', { gain: 0.6 });
        k.wait(1600).then(resolve);
      });
      k.wait(7000).then(resolve);
    });
  } else medal.remove();

  // ---------- Y llega él: el novio, con el anillo en la mano ----------
  // Se queda en la colección, junto a la casa, mirando la cúpula vacía de la novia.
  const medal2 = k.el('div', 'd05-medal');
  Object.assign(medal2.style, { width: `${MD}px`, height: `${MD}px`, left: `${w / 2 - MD / 2}px`, top: medal.style.top || `${Math.max(skyH, h * 0.3)}px` });
  let groom = null;
  try {
    groom = await k.piece.viewer(medal2, { def: NOVIO, auto: 0, pitch: 0.12, distance: 0.82 });
  } catch (err) {
    console.warn('Sin visor 3D del novio', err);
  }
  if (groom) {
    if (viewer) {
      await k.to(medal, { scale: 0, rotation: 12, duration: 0.45, ease: 'back.in(1.6)' });
      medal.remove();
    } else k.to(banner, { opacity: 0, y: -10, duration: 0.4 });
    k.fromTo(medal2, { scale: 0, rotation: 15 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.7)' });
    k.sfx('reveal');
    k.haptic('latido');
    const mc = k.center(medal2);
    k.fx.emit('chispa', mc.x, mc.y - MD * 0.1, { n: 18, colors: ['#ffd27a', '#fff3c4'], size: 18, spread: 110, up: 40 });
    tell('Y hoy llegó él, con el anillo en la mano 💍 Tócalo');
    await new Promise((resolve) => {
      let touched = false;
      k.on(medal2, 'pointerdown', (e) => {
        e.stopPropagation();
        if (touched) return;
        touched = true;
        k.haptic('toque');
        k.sfx('dance', { gain: 0.8 });
        k.wait(1300).then(resolve);
      });
      k.wait(7000).then(resolve);
    });
    tell('Se queda en tu colección esperando a alguien… ya llegará 💐');
    await k.wait(2600);
  } else medal2.remove();

  // ---------- Recuerdo para el día 24: su fachada de noche con las guirnaldas ----------
  const SW = 300;
  const SH = 400;
  const sv = document.createElement('canvas');
  sv.width = SW;
  sv.height = SH;
  const g = sv.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, SH * 0.3);
  sky.addColorStop(0, '#0d1240');
  sky.addColorStop(1, '#4b2a6a');
  g.fillStyle = sky;
  g.fillRect(0, 0, SW, SH);
  g.fillStyle = '#fffdf0';
  g.beginPath();
  g.arc(SW * 0.8, SH * 0.08, 12, 0, Math.PI * 2);
  g.fill();
  const sx = SW / w;
  const sy = SH / h;
  HOUSES.forEach((H, i) => {
    g.fillStyle = H.wall;
    g.fillRect(houseX[i] * sx, roofY[i] * sy, (houseX[i + 1] - houseX[i]) * sx, SH);
    g.fillStyle = '#a5462f';
    g.fillRect(houseX[i] * sx - 2, roofY[i] * sy, (houseX[i + 1] - houseX[i]) * sx + 4, 5);
  });
  g.fillStyle = 'rgba(26,31,82,.5)';
  g.fillRect(0, (skyH - 30) * sy, SW, SH);
  const imgs = await Promise.all(
    [...cells.map((c) => c.src), photoSrc(ESPECIAL)].map(
      (src) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = src;
        })
    )
  );
  const win = (x, y, ww, hh, im, text) => {
    g.fillStyle = '#ffd98a';
    g.fillRect(x - 2, y - 2, ww + 4, hh + 4);
    if (im) g.drawImage(im, x, y, ww, hh);
    else {
      g.fillStyle = '#fff8ea';
      g.fillRect(x, y, ww, hh);
    }
    if (text) {
      g.fillStyle = '#fff8ea';
      g.fillRect(x, y, ww, hh);
      g.fillStyle = '#4a2333';
      g.font = `700 ${Math.max(8, ww * 0.16)}px Caveat, cursive`;
      g.textAlign = 'center';
      g.fillText('♥', x + ww / 2, y + hh / 2 + 3);
    }
  };
  cells.forEach((c, i) => {
    const x = (colX[c.c] + colW[c.c] * 0.1) * sx;
    const y = (rowY[c.r] + 12) * sy;
    win(x, y, colW[c.c] * 0.8 * sx, rowH * 0.62 * sy, c.kind === 'foto' ? imgs[i] : null, c.kind === 'frase');
  });
  win((bigX + bigW * 0.12) * sx, (bigY + 24) * sy, bigW * 0.76 * sx, bigH * 0.66 * sy, imgs[imgs.length - 1], false);
  g.strokeStyle = 'rgba(61,42,34,.8)';
  g.lineWidth = 1;
  for (const path of lights.querySelectorAll('path')) {
    const d = path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
    g.beginPath();
    g.moveTo(d[0] * sx, d[1] * sy);
    g.quadraticCurveTo(d[2] * sx, d[3] * sy, d[4] * sx, d[5] * sy);
    g.stroke();
    for (let t = 0.1; t < 1; t += 0.12) {
      const x = (1 - t) * (1 - t) * d[0] + 2 * (1 - t) * t * d[2] + t * t * d[4];
      const y = (1 - t) * (1 - t) * d[1] + 2 * (1 - t) * t * d[3] + t * t * d[5];
      g.fillStyle = BULBS[Math.round(t * 10) % BULBS.length];
      g.beginPath();
      g.arc(x * sx, y * sy + 1.5, 2, 0, Math.PI * 2);
      g.fill();
    }
  }
  k.souvenir(sv, { label: 'Balcones de memoria' });

  k.finish({
    emoji: '🏠',
    title: 'Encontraste todos los recuerdos',
    message: FINAL,
    note: 'Cuatro actos: el atardecer, las parejas (la foto y su frase se juntan en una postal, se tiende una guirnalda y crece la buganvilla), la serenata del balcón grande y la ola de ventanas con ustedes bailando. La pista sale sola tras 3 intentos sin pareja. Secreto: tocar un farol 3 veces. Para la versión final: 5 fotos con su frase y la sexta, la más especial (va en el balcón grande).',
  });
}
