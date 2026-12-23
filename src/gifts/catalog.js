// Los 24 minijuegos: datos para el laboratorio y para el calendario.
// gesture: lo que hace ella con el dedo o el celular. size: S sencillo · M medio · L grande.
const loaders = import.meta.glob('./d*.js');

export const GAMES = [
  { day: 1, emoji: '💌', title: 'El hilo rojo', gesture: 'jalar', piece: 'Muñequito rojo', size: 'S', color: '#c23a4a', idea: 'Cuatro actos: el moño que cruje, el hilo que suena, la carta con pluma y su muñeco 3D con el hilo amarrado.' },
  { day: 2, emoji: '🪙', title: 'Tres bolas de la suerte', gesture: 'raspar', piece: 'Bolas con nombres', size: 'M', color: '#9aa3b5', idea: 'Boleto de dos caras: bolas que se mecen, lluvia de monedas, vale, virutas, sello y las bolas 3D para leer los nombres.' },
  { day: 3, emoji: '🐈', title: 'El gatito saboteador', gesture: 'arrastrar', piece: 'Mishy', size: 'M', color: '#d9c7b8', idea: 'Arma la foto (de sepia a color) mientras el gatito hace travesuras; al final, el gatito 3D de la colección.' },
  { day: 4, emoji: '💧', title: 'Ni mucho ni poquito', gesture: 'inclinar', piece: 'Matera sonriente', size: 'S', color: '#e08a5a', idea: 'Riega sin pasarte: el sol seca, llega una mariposa y la matera florece; al final, en 3D y con cosquillas.' },
  { day: 5, emoji: '🏠', title: 'Balcones de memoria', gesture: 'tocar', piece: 'Casa con balcón', size: 'M', color: '#e8b84a', idea: 'Calle de Cartagena: parejas tras persianas 3D, guirnaldas, la noche que cae, serenata y la casa 3D.' },
  { day: 6, emoji: '📸', title: 'Polaroid al sol', gesture: 'agitar', piece: 'Palmera', size: 'S', color: '#3fb3c9', idea: 'Cámara con obturador, revelado por etapas, la palmera 3D que suelta cocos y la nota de atrás.' },
  { day: 7, emoji: '🕯️', title: 'Lleva la llama', gesture: 'trazar', piece: 'Velitas', size: 'M', color: '#e89a3c', idea: 'Raspa el fósforo, 10 velas que revelan la calle y suman capas, el corazón y los farolitos E ♥ V.' },
  { day: 8, emoji: '🗺️', title: '¿Dónde fue?', gesture: 'tocar', piece: 'Torre del Reloj', size: 'L', color: '#4aa3a0', idea: 'Mapa pintado: pin frío o caliente, las fotos de cada lugar y el hilo rojo que dibuja un corazón.' },
  { day: 9, emoji: '🐶', title: 'Lluvia de perritos', gesture: 'arrastrar', piece: 'Yoshi', size: 'M', color: '#c07a3e', idea: 'Cuatro oleadas: paragüitas, baño (huesitos y jabones), lluvia dorada y Yoshi gigante, el perrito 3D de la colección.' },
  { day: 10, emoji: '☯️', title: 'Al ritmo de nuestra canción', gesture: 'tocar con dos pulgares', piece: 'Manillas yin‑yang', size: 'L', color: '#6d5bd0', idea: 'Calibración escondida, uno y dos carriles, el abrazo a dos pulgares y las manillas 3D.' },
  { day: 11, emoji: '🕹️', title: '¿Quién de los dos?', gesture: 'deslizar', piece: 'Maquinita arcade', size: 'M', color: '#d6408a', idea: 'Dentro de la maquinita: moneda, tarjetas con física, el falso daño con empate y la tabla de iniciales.' },
  { day: 12, emoji: '🍾', title: 'Tráela a la orilla', gesture: 'inclinar', piece: 'Amor en una botella', size: 'M', color: '#2f7fb8', idea: 'La botella de la colección por el mar, los arrecifes, la tormenta y los delfines; huellas, corcho y carta.' },
  { day: 13, emoji: '⌚', title: 'Dentro del reloj', gesture: 'tocar', piece: 'Relojes de pareja', size: 'L', color: '#b07cc6', idea: 'Se abre el reloj y adentro estamos los dos, corriendo de la mano como en una rueda de hámster: con un toque saltan y juntan estrellas. Él tiene todas menos una.' },
  { day: 14, emoji: '✨', title: 'Constelación E ♥ V', gesture: 'trazar', piece: 'Cactus E ♥ V', size: 'S', color: '#3d4f9e', idea: 'Une estrellas y forma E ♥ V en el cielo de Cartagena.' },
  { day: 15, emoji: '⭐', title: 'Kirby se traga la Navidad', gesture: 'mantener', piece: 'Kirby tejido', size: 'L', color: '#e2477f', idea: 'Kirby aspira lo que flota sobre Cartagena y lo escupe hecho estrellas para prender sus luces.' },
  { day: 16, emoji: '🌟', title: 'Arma el pesebre', gesture: 'arrastrar', piece: 'Pesebre', size: 'M', color: '#c9a24a', idea: 'Pon cada figura en su sombra y empieza la Novena.' },
  { day: 17, emoji: '🌸', title: 'Me quiere… ¡mucho!', gesture: 'jalar', piece: 'Oso flor', size: 'S', color: '#f28aa8', idea: 'Deshoja la flor; la trampa: el último pétalo siempre dice ¡ME QUIERE!' },
  { day: 18, emoji: '🍬', title: 'Decora la casita', gesture: 'dibujar', piece: 'Casita de dulce', size: 'M', color: '#b86a3c', idea: 'Dibuja el glaseado, pon gomitas y guarda la foto de su casita.' },
  { day: 19, emoji: '🔤', title: 'Palabra de menta', gesture: 'tocar', piece: 'Arbolito de menta', size: 'M', color: '#3ccf9f', idea: 'Adivina 3 palabras de ustedes en 6 intentos, con teclado de caramelos.' },
  { day: 20, emoji: '🐾', title: 'Fotomatón gatuno', gesture: 'cámara', piece: 'Nintendo Switch Lite', size: 'L', color: '#4a4550', idea: 'Cámara con orejitas y bigotes que ella acomoda, y cuenta 3, 2, 1.' },
  { day: 21, emoji: '🧸', title: 'Abrázalo', gesture: 'mantener', piece: 'Peluche', size: 'S', color: '#8fbf7a', idea: 'Mientras lo abraza con el pulgar, suena tu voz; si suelta, hace pucheros.' },
  { day: 22, emoji: '🎠', title: 'Dale cuerda', gesture: 'girar', piece: 'Manillas de corazón y la prometida', size: 'M', color: '#d97aa0', idea: 'Gira la manivela: llega la prometida y, al ritmo justo, la pareja baila.' },
  { day: 23, emoji: '🎁', title: 'La garrita', gesture: 'apuntar y jalar', piece: 'Regalitos', size: 'M', color: '#c8a23a', idea: 'Atrapa los tres regalitos con la garra de feria y jala el moño para abrirlos.' },
  { day: 24, emoji: '🧵', title: 'Sigue el hilo rojo', gesture: 'trazar', piece: 'Muñequito morado', size: 'L', color: '#8f6ad6', idea: 'Sigue el hilo por los recuerdos hasta ti; las letras dicen dónde está el regalo.' },
];

export const loadGame = (day) => loaders[`./d${String(day).padStart(2, '0')}.js`]();

// ---------- Letras secretas ----------
// Cada día (del 1 al 23) ella gana una letra. El 24 se ordenan solas y dicen dónde está el regalo físico.
// La frase secreta (23 letras: una por día del 1 al 23).
export const SECRETO = 'TENGO ALGO LINDO PARA TI HOY';

// Las letras se entregan revueltas, para que no se pueda adivinar la frase antes del 24.
function shuffled() {
  const letters = [...SECRETO.replace(/\s+/g, '')];
  let s = 2026;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}
const LETTERS = shuffled();

// Letra (o letras) del día. Si la frase tiene menos de 23 letras, los últimos días dan un ♥
// (así el día 1 siempre trae una letra de verdad y ella entiende el juego desde el principio).
export function letraDelDia(day) {
  if (day < 1 || day > 23) return '';
  const L = LETTERS.length;
  const from = Math.ceil(((day - 1) * L) / 23);
  const to = Math.ceil((day * L) / 23);
  return LETTERS.slice(from, to).join(' ') || '♥';
}

// Todas las letras en el orden en que las ganó (para el día 24).
export const letrasGanadas = () => LETTERS.slice();
