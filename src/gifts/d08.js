// Día 8 · ¿Dónde fue? — tocar (arrastrar el pin)
// Nuestra historia tiene lugares. Cuatro actos (PLAN-AAA.md, día 8):
//   1) El mapa: Cartagena pintada a mano sobre la costa de verdad (calcada de Google Maps): el Centro amurallado
//      con sus baluartes y sus luces de diciembre, Getsemaní, San Felipe, Manga, Bocagrande, el sol que se
//      pone en el mar, olas y barquitos, y la Torre del Reloj de la colección en su sitio.
//   2) Los recuerdos: sale una postal; ella arrastra el pin, que brilla más entre más cerca (frío o caliente).
//      Al soltarlo cae con rebote, suena un "tac" y sale una onda en el mapa. Al segundo intento, el pin se
//      acomoda solo con un "¡casi!". Si el lugar tiene foto de verdad, sale grande en una polaroid.
//   3) El giro: el último recuerdo es futuro, "¿A dónde vamos después?". El mapa se desenrolla y ella pone el
//      pin del próximo viaje.
//   4) El recorrido: el coche de caballos va por todos los lugares en orden tendiendo el hilo rojo, y al
//      alejarse la cámara el hilo dibuja un corazón sobre la ciudad (momento firma). La Torre da la hora.
// Secreto: tocar el mar 5 veces hace saltar un delfín.

// Las fotos de verdad (los originales están en "Fotos originales"): salen grandes apenas ella clava el pin.
// La de la muralla es la misma del balcón grande del día 5: el lugar donde se lo pediste.
import FOTO_MURALLA from './fotos/d05-2021-te-lo-pedi.webp';
import FOTO_LUCES from './fotos/d08-luces-del-centro.webp';

// Los lugares (x, y en el mapa de 400 × 600, calcado de Google Maps: 1 unidad ≈ 6 m), en el orden de su historia.
// `foto` (opcional): la foto de verdad. Antes de adivinar, la postal muestra un dibujito; la foto es el premio.
const LUGARES = [
  { name: 'Las murallas, al atardecer', x: 110, y: 172, emoji: '🌅', memo: 'El atardecer en que te pedí que fueras mi prometida', fecha: '27 ago 2021', foto: FOTO_MURALLA },
  // PROVISIONAL: los tres del medio (lugar, recuerdo y fecha)
  { name: 'Plaza de la Trinidad, Getsemaní', x: 241, y: 231, emoji: '🫓', memo: 'Las arepas de la plaza a medianoche', fecha: 'abr 2025' },
  { name: 'Castillo de San Felipe', x: 336, y: 200, emoji: '🏰', memo: 'La foto en la que salimos todos sudados', fecha: 'jun 2025' },
  { name: 'Playa de Bocagrande', x: 79, y: 505, emoji: '🏖️', memo: 'El día del viento loco', fecha: 'ago 2025' },
  { name: 'Torre del Reloj', x: 182, y: 194, emoji: '✨', memo: 'Donde siempre vamos a ver las luces del centro', fecha: 'cada diciembre', foto: FOTO_LUCES },
];
// PROVISIONAL: los viajes soñados (x, y en el mapa del mundo de 400 × 600)
const SUENOS = [
  { name: 'La nieve, en la Patagonia', x: 150, y: 470 },
  { name: 'París', x: 268, y: 168 },
  { name: 'San Andrés', x: 118, y: 262 },
  { name: 'Japón', x: 360, y: 210 },
];
// La hora que da la Torre: las 8 y 27, como el 27 de agosto (mes 8), el día que se lo pediste
const HORA = { h: 8, m: 27, dice: 'Las 8 y 27: como el 27 de agosto, el día que empezó todo 💗' };

// ---------- El mapa de Cartagena ----------
// La costa está calcada de Google Maps (la tierra es el contorno; las lagunas quedan como huecos).
const COSTA = 'M311 -22.5L334.5 -23L409.5 -23L411.5 -21L414.5 -23L423 -22.5L423 310.5L421.5 312L413 299.5L401.5 291L396.5 291L392.5 288L386.5 288L384 285.5L384 282.5L381.5 279L372.5 281L369 277.5L369 274.5L366.5 272L362.5 273L356.5 269L353.5 270L345.5 259L342.5 261L335.5 259L331.5 262L325.5 262L321.5 260L315.5 254L313.5 256L309.5 251L305.5 251L303 248.5L299 235.5L293 229.5L293 221.5L296 217.5L292.5 214L287.5 213L283.5 207L278.5 213L275.5 213L271 217.5L272 220.5L268 225.5L268 238.5L265 249.5L267 251.5L267 257.5L264.5 260L261.5 260L260 261.5L247 282.5L249 287.5L243.5 293L240.5 291L235.5 291L220.5 281L214.5 275L204.5 273L202 270.5L201 263.5L190.5 253L188.5 253L180.5 244L178.5 244L174 239.5L179 232.5L177.5 229L174.5 229L159 246.5L157 250.5L149 257.5L145 266.5L153.5 275L158.5 277L165.5 283L175 292.5L177 301.5L181 305.5L181 309.5L192 319.5L195.5 325L198.5 326L207 333.5L210 340.5L215 345.5L215 349.5L211.5 353L207.5 353L201.5 347L199.5 347L191 356.5L201.5 369L213.5 360L223.5 361L226 363.5L228 370.5L230 372.5L227 375.5L227 379.5L223 385.5L224 388.5L220.5 392L214.5 390L209.5 397L202.5 394L195 401.5L195 404.5L191 408.5L191 413.5L189 415.5L189 418.5L183 429.5L183 432.5L181 434.5L179 441.5L175 445.5L167 461.5L158 469.5L153 476.5L153 478.5L149 482.5L150 486.5L143 499.5L143 502.5L139 509.5L139 512.5L137 514.5L135 521.5L133 523.5L133 530.5L128 534.5L126 557.5L79.5 623L-22.5 623L-23 607.5L12 557.5L32.5 543L48.5 527L54.5 524L57 521.5L56 515.5L61.5 509L69.5 509L73 505.5L75 499.5L71 495.5L76.5 490L82.5 490L86 487.5L86 477.5L88.5 475L91.5 477L98.5 477L103 472.5L103 465.5L100 462.5L102.5 460L108.5 462L116 455.5L117 449.5L115 446.5L119 441.5L119 439.5L121.5 437L124.5 437L126 435.5L127 430.5L130.5 427L133.5 429L139 422.5L140 414.5L136 409.5L143 404.5L143 399.5L145 397.5L141 388.5L144 385.5L144 382.5L148 378.5L147 366.5L149 364.5L149 357.5L151 352.5L151 348.5L149 346.5L151 343.5L151 331.5L148 328.5L149 317.5L145 309.5L145 304.5L139 297.5L140 296.5L139 291.5L135 283.5L131 279.5L132 275.5L129 269.5L125 265.5L126 261.5L123 256.5L121 246.5L116 242.5L116 236.5L113 227.5L107 220.5L108 218.5L107 211.5L105 209.5L105 205.5L103 203.5L103 200.5L101 198.5L98 188.5L99 174.5L109 166.5L109 163.5L113.5 158L128.5 150L153.5 127L169.5 119L178 110.5L179 106.5L184.5 101L187.5 101L197.5 96L201.5 90L202.5 91L205.5 91L207.5 89L209.5 90L214 78.5L216.5 76L219.5 76L229 66.5L229 64.5L231.5 62L233.5 64L237.5 64L251.5 60L253 58.5L253 54.5L248 47.5L250.5 45L260.5 55L272 48.5L273 39.5L270 36.5L273.5 33L278.5 39L280.5 39L284.5 43L287.5 40L290.5 40L295 37.5L296 25.5L294 23.5L297.5 20L303.5 24L310.5 25L314 20.5L314 14.5L310 10.5L310 -21.5ZM370 28.5L375.5 29L379.5 34L383.5 35L385 36.5L382.5 39L373.5 43L368.5 49L363.5 49L354.5 55L352.5 55L341 65.5L341 68.5L337 74.5L332.5 79L324.5 83L317.5 91L315.5 92L305.5 91L301.5 93L294.5 101L290.5 101L287.5 103L279.5 111L277.5 111L271.5 118L264.5 119L259 124.5L259 129.5L257.5 131L254.5 129L250.5 129L248 126.5L247 119.5L249 111.5L255 102.5L260.5 97L267.5 95L277.5 83L279.5 83L285.5 77L287.5 77L292.5 72L294.5 72L306.5 57L309.5 57L317.5 52L327.5 50L331 46.5L330 40.5L333.5 37L339.5 41L344.5 41L346.5 39L352.5 39L354.5 37L361.5 35ZM271 148.5L277 155.5L279 162.5L282.5 167L293.5 171L299 175.5L299 179.5L296 185.5L298 195.5L297 205.5L295.5 207L288.5 205L281.5 199L273.5 196L269.5 197L267 194.5L263 181.5L273 174.5L270.5 172L266.5 171L265 167.5L259 162.5L259 154.5L260.5 153L266.5 153ZM310 258.5L311.5 258L313.5 260L326.5 265L332.5 271L344.5 271L347 273.5L347 275.5L344 280.5L347.5 285L350.5 286L361.5 285L363.5 287L371.5 289L374.5 292L384.5 292L390.5 299L409.5 307L413.5 311L423 316.5L423 481.5L421.5 483L335.5 473L333 470.5L333 467.5L335.5 465L342.5 465L344 463.5L345 457.5L347.5 455L365.5 447L367 445.5L364 441.5L367 438.5L360.5 435L349.5 435L347 432.5L349 427.5L349 420.5L342 412.5L343 405.5L338 395.5L332.5 390L320.5 383L308.5 378L304.5 378L301 374.5L301 372.5L290.5 363L284.5 363L276.5 353L271.5 350L268.5 351L255 342.5L262.5 335L266.5 337L269 335.5L267 333.5L268 332.5L267 328.5L260 322.5L261 298.5L267.5 293L274.5 293L280.5 289L293.5 275L298.5 273L305 267.5L305 264.5Z';
// El Centro amurallado: del Baluarte de Santo Domingo (la punta oeste) a Las Bóvedas y de vuelta por la Torre del Reloj
const MURALLA = [[104, 176], [114, 168], [122, 160], [136, 152], [156, 134], [172, 126], [184, 114], [200, 104], [214, 95], [230, 84], [247, 78], [247, 98], [241, 118], [229, 136], [213, 156], [197, 176], [184, 190], [167, 201], [148, 208], [129, 206], [114, 196], [106, 185]];
const BALUARTES = [[104, 176], [156, 134], [214, 95], [247, 78], [241, 118], [213, 156], [148, 208], [114, 196]];
const GETSEMANI = [[182, 232], [200, 224], [226, 216], [250, 212], [264, 214], [263, 236], [260, 252], [250, 268], [242, 284], [236, 286], [222, 276], [207, 266], [202, 259], [191, 248], [180, 240]];
const inPoly = (x, y, P) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i];
    const [xj, yj] = P[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const pts = (P) => P.map(([x, y]) => `${x},${y}`).join(' ');
// techitos de colores de las casas coloniales (sin tapar la Torre, el letrero ni la punta de Santo Domingo)
const TECHOS = [];
for (let y = 112, row = 0; y < 206; y += 10, row++)
  for (let x = 112 + (row % 2) * 6; x < 248; x += 13) {
    const tx = x + ((x * 7 + y * 3) % 5) - 2;
    const ty = y + ((x * 3 + y) % 4) - 2;
    if (!inPoly(tx, ty, MURALLA) || !inPoly(tx + 8, ty + 6, MURALLA)) continue;
    if (tx > 160 && tx < 204 && ty > 130) continue; // la Torre
    if (tx > 164 && tx < 230 && ty > 106 && ty < 130) continue; // "Centro"
    if (Math.hypot(tx - 110, ty - 172) < 16) continue;
    TECHOS.push(`<rect x="${tx}" y="${ty}" width="8" height="6" rx="1.2" fill="${['#f2a08f', '#f4cf6a', '#8fd3c8', '#b9a4dd', '#f7b2c4'][(TECHOS.length * 3) % 5]}"/>`);
  }
// guirnaldas de luces sobre el Centro (las luces de diciembre)
const LUCES = ['#ffd36e', '#ff9cc0', '#fff3c4', '#ffb36b'];
const guirnalda = ([x1, y1], [x2, y2], sag) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag;
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 6.5);
  let s = `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="rgba(90,58,42,.45)" stroke-width=".7"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2 + 1.2;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="${LUCES[i % 4]}" style="animation-delay:${(-((i * 0.37 + x1 * 0.01) % 1.6)).toFixed(2)}s"/>`;
  }
  return s;
};

const MAPA = `
  <defs>
    <filter id="d08ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <radialGradient id="d08sea" cx="30%" cy="30%" r="90%"><stop offset="0" stop-color="#9fd8ea"/><stop offset=".6" stop-color="#7cc3dd"/><stop offset="1" stop-color="#5aa9c8"/></radialGradient>
    <radialGradient id="d08sun"><stop offset="0" stop-color="rgba(255,186,110,.8)"/><stop offset=".45" stop-color="rgba(255,160,120,.35)"/><stop offset="1" stop-color="rgba(255,160,120,0)"/></radialGradient>
    <pattern id="d08paper" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="none"/><circle cx="12" cy="18" r="1" fill="rgba(120,80,40,.08)"/><circle cx="44" cy="40" r="1.4" fill="rgba(120,80,40,.06)"/><path d="M0 30 q15 -3 30 0 t30 0" stroke="rgba(120,80,40,.04)" fill="none"/></pattern>
  </defs>
  <rect x="-40" y="-40" width="480" height="680" fill="url(#d08sea)"/>
  <g class="sea" opacity=".6">${[...Array(16)].map((_, i) => `<path d="M${(i * 53) % 260} ${30 + i * 36} q8 -6 16 0 t16 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</g>
  <g class="sol"><circle cx="32" cy="186" r="34" fill="url(#d08sun)"/><circle cx="32" cy="186" r="10" fill="#ffb35c"/><path d="M18 202 h28 M22 208 h20 M26 214 h12" stroke="#ffd29a" stroke-width="2" stroke-linecap="round" opacity=".75"/></g>
  <g class="land">
    <g filter="url(#d08ink)">
      <path d="${COSTA}" fill="#f2e3c4" fill-rule="evenodd" stroke="#b89a6a" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${pts(GETSEMANI)}" fill="#f9c9d5" opacity=".85"/>
      <polygon points="${pts(MURALLA)}" fill="#f7d7a3" stroke="#a87a4e" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="336" cy="203" r="17" fill="#d9c18f" stroke="#a88a55" stroke-width="2"/>
    </g>
    ${BALUARTES.map(([x, y]) => `<rect x="${x - 5.5}" y="${y - 5.5}" width="11" height="11" fill="#a87a4e" transform="rotate(45 ${x} ${y})"/>`).join('')}
    <g opacity=".7">${TECHOS.join('')}</g>
    <g class="lights">${guirnalda([118, 178], [162, 146], 7)}${guirnalda([128, 199], [163, 176], 6)}${guirnalda([204, 150], [237, 114], 6)}</g>
    <g fill="#5d8a4f" opacity=".8">${[[205, 211], [126, 236], [172, 330], [318, 232], [392, 352], [372, 410]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/><circle cx="${x + 6}" cy="${y - 3}" r="4"/>`).join('')}</g>
    <g>${[[156, 396], [168, 388], [180, 394], [192, 384], [204, 378]].map(([x, y], i) => `<rect x="${x - 3.5}" y="${y - 15 - (i % 2) * 4}" width="7" height="${15 + (i % 2) * 4}" fill="#cfe0ea" stroke="#8aa5b8" stroke-width=".8"/><path d="M${x - 1.5} ${y - 12} v9 M${x + 1.5} ${y - 12} v9" stroke="#8aa5b8" stroke-width=".7"/>`).join('')}</g>
    <path d="M336 186 l-9 11 h18z M327 197 h18 v11 h-18z" fill="#a8783e"/>
    <path d="M392 214 q8 -14 16 0z" fill="#8fb98a" stroke="#6f9a6d" stroke-width="1.5"/>
  </g>
  <g class="boats">
    <g class="boat" transform="translate(52 300)"><path d="M-12 0 h24 l-5 6 h-14z" fill="#8a4b3a"/><path d="M0 -16 v16 h-10z" fill="#fff"/><path d="M2 -12 v12 h8z" fill="#ffd1dc"/></g>
    <g class="boat" transform="translate(252 446)"><path d="M-10 0 h20 l-4 5 h-12z" fill="#2f6f8c"/><path d="M0 -13 v13 h-8z" fill="#fff"/></g>
  </g>
  <g font-family="Caveat, cursive" fill="#5a3a2a" font-weight="700">
    <text x="216" y="124" font-size="19" text-anchor="middle">Centro</text>
    <text x="230" y="260" font-size="15" text-anchor="middle">Getsemaní</text>
    <text x="114" y="482" font-size="18" text-anchor="middle" transform="rotate(-56 114 482)">Bocagrande</text>
    <text x="330" y="174" font-size="16" text-anchor="middle">San Felipe</text>
    <text x="364" y="238" font-size="15" text-anchor="middle">La Popa →</text>
    <text x="362" y="362" font-size="18" text-anchor="middle">Manga</text>
    <text x="70" y="96" font-size="26" text-anchor="middle" fill="#2c6f8c" font-style="italic" transform="rotate(-28 70 96)">Mar Caribe</text>
    <text x="266" y="532" font-size="17" text-anchor="middle" fill="#2c6f8c" font-style="italic">Bahía de Cartagena</text>
  </g>
  <g transform="translate(32 40)"><circle r="16" fill="rgba(255,255,255,.6)"/><path d="M0 -12 L5 4 L0 0 L-5 4 Z" fill="#c2185b"/><text y="-17" font-size="11" text-anchor="middle" font-family="DM Mono" fill="#2c6f8c">N</text></g>
  <g class="tower"></g>
  <g class="dolphin" opacity="0"><path d="M-14 0 C-8 -10 8 -10 14 -2 L20 -6 L18 2 L14 1 C8 6 -6 6 -14 0Z" fill="#6f8fb0"/><path d="M-2 -7 l4 -6 l2 6z" fill="#6f8fb0"/></g>
  <g class="route"></g><g class="ripples"></g><g class="pins"></g><g class="cart"></g>
  <rect x="-40" y="-40" width="480" height="680" fill="url(#d08paper)" pointer-events="none"/>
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
    .d08-map .lights circle { animation:d08-tw 1.6s ease-in-out infinite alternate; }
    @keyframes d08-tw { from { opacity:.3; } to { opacity:1; } }
    .d08-map .sol { animation:d08-sol 4s ease-in-out infinite alternate; transform-box:fill-box; transform-origin:50% 50%; }
    @keyframes d08-sol { from { opacity:.75; } to { opacity:1; } }
    @media (prefers-reduced-motion: reduce) { .d08-map .lights circle, .d08-map .sol { animation:none; } }
    .d08-polaroid { position:absolute; left:0; top:0; z-index:12; padding:10px 10px 0; border-radius:3px; background:#fffdf7; cursor:pointer;
      box-shadow:0 22px 50px rgba(40,20,10,.5), 0 0 0 1px rgba(120,80,40,.12); }
    .d08-polaroid::before { content:''; position:absolute; left:50%; top:-11px; width:86px; height:24px; margin-left:-43px;
      background:rgba(255,232,160,.75); transform:rotate(-3deg); box-shadow:0 1px 2px rgba(0,0,0,.12); }
    .d08-polaroid img { display:block; width:100%; border-radius:2px; }
    .d08-polaroid p { margin:0; padding:9px 4px 12px; text-align:center; font:700 22px/1.1 var(--hand); color:#3b2230; }
    .d08-polaroid small { display:block; margin-top:3px; font:600 10px var(--mono); letter-spacing:.14em; color:#a0435f; }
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
  // (acercándose, la vista no se sale del mapa: un lugar en la orilla queda a un lado en vez de al centro)
  const zoomTo = (x, y, z, dur = 1) => {
    const vw = 400 / z;
    const vh = 600 / z;
    const cx = z > 1 ? clamp(x, vw / 2, 400 - vw / 2) : x;
    const cy = z > 1 ? clamp(y, vh / 2, 600 - vh / 2) : y;
    return k.to(camV, { x: cx - vw / 2, y: cy - vh / 2, w: vw, h: vh, duration: calm() ? dur * 0.5 : dur, ease: 'power2.inOut', onUpdate: () => applyCam() });
  };
  k.fromTo(svg, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' });
  k.material('papel').play(0.6);
  // olas y barquitos que se mecen
  k.to($('.sea'), { x: 10, duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  svg.querySelectorAll('.boat').forEach((b, i) => k.to(b, { rotation: i ? 6 : -6, svgOrigin: '0 0', duration: 1.6 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  // la Torre del Reloj de la colección, en su sitio
  const towerG = $('.tower');
  const TORRE = LUGARES.find((L) => /Torre/.test(L.name)) ?? { x: 182, y: 194 };
  k.piece
    .photo()
    .then((ph) => {
      if (!k.alive || !ph) return;
      const tw = 34;
      const th = (tw * ph.h) / ph.w;
      towerG.innerHTML = `<ellipse cx="${TORRE.x}" cy="${TORRE.y}" rx="13" ry="4" fill="rgba(70,40,20,.3)"/><image href="${ph.url}" x="${TORRE.x - tw / 2}" y="${TORRE.y - th + 3}" width="${tw}" height="${th}"/>`;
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
  // (las lagunas son huecos en la tierra: tocarlas cuenta como agua)
  const isLand = (el) => el.closest('.land') || el.tagName === 'text' || el.tagName === 'image';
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
  // la postal de la pregunta lleva un dibujito; la foto de verdad (si hay) es el premio de acertar
  const sketch = (L) => k.photo(L.memo, L.emoji, { w: 300, h: 300, caption: false });
  const photo = (L) => L.foto ?? sketch(L);
  // decodificadas desde el principio, para que salgan al instante
  const fotos = new Map(
    LUGARES.filter((L) => L.foto).map((L) => {
      const im = new Image();
      im.src = L.foto;
      return [L, im.decode().then(() => im, () => im)];
    })
  );

  // La foto de verdad: sale grande desde el pin en una polaroid, se queda un rato (o hasta que la toque)
  // y vuela a la postal.
  const showFoto = async (L) => {
    const im = await fotos.get(L);
    if (!k.alive) return;
    const ar = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 1;
    const room = mapBottom - mapTop;
    const pw = Math.round(Math.min(w - 36, 360, (room * 0.86 - 70) * ar + 20));
    const pol = k.el('div', 'd08-polaroid', k.root, `<p>«${L.memo}»<small>${L.fecha.toUpperCase()}</small></p>`);
    pol.style.width = `${pw}px`;
    pol.prepend(im);
    const ph = pol.offsetHeight;
    const cx = w / 2;
    const cy = mapTop + room / 2;
    const from = toScreen(L.x, L.y);
    k.material('papel').play(1);
    k.sfx('swish');
    await k.fromTo(
      pol,
      { x: from.x - pw / 2, y: from.y - ph / 2, scale: 0.06, rotation: -16, opacity: 0 },
      { x: cx - pw / 2, y: cy - ph / 2, scale: 1, rotation: -2.5, opacity: 1, duration: calm() ? 0.4 : 0.8, ease: 'back.out(1.25)' }
    );
    k.sfx('reveal');
    k.haptic('exito');
    music.sting('logro');
    k.fx.emit('estrella', cx - pw * 0.42, cy - ph * 0.42, { n: 7, size: 16, spread: 40, up: 50 });
    k.fx.emit('chispa', cx + pw * 0.42, cy - ph * 0.4, { n: 7, size: 16, spread: 40, up: 50 });
    k.to(pol, { rotation: -1, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    // se queda 4,5 s; después de 1 s, un toque la manda a la postal
    await new Promise((resolve) => {
      let done = false;
      const end = () => {
        if (done) return;
        done = true;
        resolve();
      };
      k.wait(1000).then(() => k.on(pol, 'pointerdown', end));
      k.wait(4500).then(end);
    });
    const ci = card.querySelector('img')?.getBoundingClientRect();
    const o = k.root.getBoundingClientRect();
    k.gsap.killTweensOf(pol);
    if (ci) {
      const tx = ci.left - o.left + ci.width / 2;
      const ty = ci.top - o.top + ci.height / 2;
      await k.to(pol, { x: tx - pw / 2, y: ty - ph / 2, scale: ci.width / pw, rotation: 0, opacity: 0.2, duration: 0.6, ease: 'power2.in' });
      k.juice.pop(card.querySelector('img'), { scale: 1.12 });
      k.material('papel').play(0.5);
    } else await k.to(pol, { opacity: 0, duration: 0.3 });
    pol.remove();
  };

  // ---------- Acto 2: los recuerdos ----------
  await k.wait(700);
  await acts.go(1, { barrido: false });
  let lesson = null;
  const placed = [];
  for (let i = 0; i < LUGARES.length; i++) {
    const L = LUGARES[i];
    await showCard(`<img src="${sketch(L)}" alt=""><div class="t"><small>RECUERDO ${i + 1} DE ${LUGARES.length}</small><b>¿Dónde fue esto?</b><p>«${L.memo}»</p></div>`);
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
    // se acerca al lugar y la postal dice dónde fue (y si hay foto de verdad, sale grande)
    tell(`📍 ${L.name}`);
    zoomTo(L.x, L.y, 1.6, 0.9);
    const cardIn = showCard(`<img src="${photo(L)}" alt=""><div class="t"><small>${L.fecha.toUpperCase()}</small><b>${L.name}</b><p>«${L.memo}»</p></div>`);
    if (L.foto) {
      await k.wait(350);
      await showFoto(L);
      await k.wait(1100);
    } else {
      await cardIn;
      await k.wait(2200);
    }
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
  zoomTo(200, 300, 0.95, 2.2); // (se aleja sin que se vea el borde del mapa)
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
