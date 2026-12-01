// Canciones del cuarto (las que suenan en la radio). Todas las melodías son de dominio público.
//
// - melody: [nota MIDI, duración en tiempos]; nota null = silencio.
// - chords: un acorde por compás ([bajo, tres notas]); null = compás sin acorde (por ejemplo, el de la anacrusa).
// - beats: tiempos por compás · bpm: velocidad · rest: tiempos de respiro antes de repetir.
// - voice: 'caja' (caja de música) | 'campanas' | 'acordeon' · up: semitonos que se sube la melodía.
// - acc: en qué tiempos del compás suena el acompañamiento. perc: 'guacharaca' o 'cascabel'.
const C = [48, 60, 64, 67];
const G = [43, 59, 62, 65];
const F = [41, 57, 60, 65];
const Gm = [43, 59, 62, 67]; // sol mayor (sin séptima)
const D = [38, 57, 62, 66];
const A = [45, 57, 61, 64];
const A7 = [45, 55, 61, 64];
const C7 = [48, 58, 64, 67];
const Em = [40, 59, 64, 67];
const Am = [45, 57, 60, 64];

// Noche de paz (Franz Xaver Gruber, 1818)
const nocheDePaz = {
  name: 'Noche de paz',
  station: 'Cartagena',
  bpm: 66,
  beats: 3,
  rest: 6,
  up: 12,
  voice: 'caja',
  acc: [0, 1, 2],
  melody: [
    [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [74, 2], [74, 1], [71, 3],
    [72, 2], [72, 1], [67, 3],
    [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
    [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
    [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1],
    [72, 3], [76, 3],
    [72, 1.5], [67, 0.5], [64, 1], [67, 1.5], [65, 0.5], [62, 1],
    [60, 6],
  ],
  chords: [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G, C, C, C, G, C, C],
};

// Cascabel (James Lord Pierpont, 1857), con acordeón y guacharaca
const cascabel = {
  name: 'Cascabel',
  station: 'Belén',
  bpm: 152,
  beats: 4,
  rest: 4,
  up: 0,
  voice: 'acordeon',
  acc: [0, 1, 2, 3],
  perc: 'guacharaca',
  melody: [
    [67, 1], [76, 1], [74, 1], [72, 1], [67, 3], [67, 0.5], [67, 0.5],
    [67, 1], [76, 1], [74, 1], [72, 1], [69, 4],
    [69, 1], [77, 1], [76, 1], [74, 1], [71, 4],
    [79, 1], [79, 1], [77, 1], [74, 1], [76, 4],
    [67, 1], [76, 1], [74, 1], [72, 1], [67, 4],
    [67, 1], [76, 1], [74, 1], [72, 1], [69, 3], [69, 1],
    [69, 1], [77, 1], [76, 1], [74, 1], [79, 1], [79, 1], [79, 1], [79, 1],
    [81, 1], [79, 1], [77, 1], [74, 1], [72, 2], [79, 2],
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
    [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
    [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
  ],
  chords: [C, C, C, F, F, G, G, C, C, C, C, F, F, G, G, C, C, C, C, C, F, C, D, G, C, C, C, C, F, C, G, C],
};

// Venid, fieles todos (John Francis Wade, 1743)
const venid = {
  name: 'Venid, fieles todos',
  station: 'Novena',
  bpm: 96,
  beats: 4,
  rest: 5,
  up: 0,
  voice: 'campanas',
  acc: [0, 2],
  melody: [
    [null, 3], [67, 1],
    [67, 2], [62, 1], [67, 1], [69, 2], [62, 2],
    [71, 1], [69, 1], [71, 1], [72, 1], [71, 2], [69, 1], [67, 1],
    [67, 2], [66, 1], [64, 1], [66, 1], [67, 1], [69, 1], [71, 1],
    [66, 2], [64, 1.5], [62, 0.5], [62, 3], [null, 1],
    [74, 2], [72, 1], [71, 1], [72, 2], [71, 2],
    [69, 1], [71, 1], [67, 1], [69, 1], [66, 1.5], [64, 0.5], [62, 1], [67, 1],
    [67, 1], [66, 1], [67, 1], [69, 1], [67, 2], [62, 1], [71, 1],
    [71, 1], [69, 1], [71, 1], [72, 1], [71, 2], [69, 1], [71, 1],
    [72, 1], [71, 1], [69, 1], [67, 1], [66, 2], [67, 1], [72, 1],
    [71, 2], [69, 1.5], [67, 0.5], [67, 3], [null, 1],
  ],
  chords: [null, Gm, D, Gm, Gm, Em, D, D, D, Gm, Gm, D, D, Gm, Gm, Gm, Gm, Am, D, Gm, Gm],
};

// Oh, árbol de Navidad (melodía popular alemana; letra de Ernst Anschütz, 1824)
const arbol = {
  name: 'Oh, árbol de Navidad',
  station: 'Polo Norte',
  bpm: 92,
  beats: 3,
  rest: 4,
  up: 12,
  voice: 'caja',
  acc: [0, 1, 2],
  melody: [
    [null, 2.5], [60, 0.5],
    [65, 0.75], [65, 0.25], [65, 1], [67, 1], [69, 0.75], [69, 0.25], [69, 1.5], [69, 0.5],
    [67, 0.5], [69, 0.5], [70, 1], [64, 1], [67, 1], [65, 1], [null, 0.5], [60, 0.5],
    [65, 0.75], [65, 0.25], [65, 1], [67, 1], [69, 0.75], [69, 0.25], [69, 1.5], [69, 0.5],
    [67, 0.5], [69, 0.5], [70, 1], [64, 1], [67, 1], [65, 1], [null, 0.5], [72, 0.5],
    [72, 0.5], [69, 0.5], [74, 1.5], [72, 0.5], [72, 0.5], [70, 0.5], [70, 1.5], [70, 0.5],
    [70, 0.5], [67, 0.5], [72, 1.5], [70, 0.5], [70, 0.5], [69, 0.5], [69, 1], [60, 1],
    [65, 0.75], [65, 0.25], [65, 1], [67, 1], [69, 0.75], [69, 0.25], [69, 1.5], [69, 0.5],
    [67, 0.5], [69, 0.5], [70, 1], [64, 1], [67, 1], [65, 2],
  ],
  chords: [null, F, F, C7, F, F, F, C7, F, F, C7, C7, F, F, F, C7, F],
};

// Al mundo paz (Lowell Mason, 1839)
const alMundo = {
  name: 'Al mundo paz',
  station: 'Velitas',
  bpm: 84,
  beats: 2,
  rest: 4,
  up: 0,
  voice: 'campanas',
  acc: [0, 1],
  perc: 'cascabel',
  melody: [
    [72, 1], [71, 0.75], [69, 0.25], [67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1.5], [67, 0.5],
    [69, 1.5], [69, 0.5], [71, 1.5], [71, 0.5], [72, 1.5], [72, 0.5],
    [72, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [67, 0.75], [65, 0.25], [64, 0.5], [72, 0.5],
    [72, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [67, 0.75], [65, 0.25], [64, 0.5], [64, 0.5],
    [64, 0.5], [64, 0.5], [64, 0.5], [64, 0.25], [65, 0.25], [67, 1.5], [65, 0.25], [64, 0.25],
    [62, 0.5], [62, 0.5], [62, 0.5], [62, 0.25], [64, 0.25], [65, 1.5], [64, 0.25], [62, 0.25],
    [60, 0.5], [72, 1], [69, 0.5], [67, 0.75], [65, 0.25], [64, 0.5], [65, 0.5], [64, 1], [62, 1], [60, 2],
  ],
  chords: [C, C, G, C, F, G, C, C, C, C, C, C, C, G, G, C, C, G, C],
};

// Te deseamos feliz Navidad (melodía popular inglesa)
const teDeseamos = {
  name: 'Te deseamos feliz Navidad',
  station: 'Villancicos',
  bpm: 148,
  beats: 3,
  rest: 4,
  up: 0,
  voice: 'acordeon',
  acc: [0, 1, 2],
  perc: 'cascabel',
  melody: [
    [null, 2], [62, 1],
    [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5], [64, 1], [64, 1], [64, 1],
    [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [66, 1], [62, 1], [62, 1],
    [71, 1], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [67, 1], [64, 1], [62, 0.5], [62, 0.5],
    [64, 1], [69, 1], [66, 1], [67, 2], [62, 1],
    [67, 1], [67, 1], [67, 1], [66, 2], [66, 1], [67, 1], [66, 1], [64, 1], [62, 2], [69, 1],
    [71, 1], [69, 1], [67, 1], [74, 1], [62, 1], [62, 0.5], [62, 0.5], [64, 1], [69, 1], [66, 1], [67, 2],
  ],
  chords: [null, Gm, C, A, D, Gm, Em, D, Gm, Gm, D, A7, D, Gm, D, D, Gm],
};

export const SONGS = [nocheDePaz, cascabel, venid, arbol, alMundo, teDeseamos];

// Las notas sueltas en orden, con el tiempo en que empieza cada una.
export function eventsOf(song) {
  const events = [];
  let b = 0;
  for (const [n, d] of song.melody) {
    if (n !== null) events.push({ beat: b, kind: 'melody', n: n + song.up, d });
    b += d;
  }
  song.chords.forEach((ch, bar) => {
    const start = bar * song.beats;
    for (let k = 0; k < song.beats && song.perc; k++) events.push({ beat: start + k, kind: 'perc', k });
    if (!ch) return;
    events.push({ beat: start, kind: 'pad', ch });
    song.acc.forEach((t, i) => {
      if (i === 0) events.push({ beat: start + t, kind: 'acc', n: ch[0] + 12, gain: 0.05 });
      else events.push({ beat: start + t, kind: 'acc', n: ch[song.beats === 3 ? i + 1 : 1 + (i % 3)], gain: 0.03 });
    });
  });
  events.sort((a, b2) => a.beat - b2.beat);
  return { events, beats: song.chords.length * song.beats + song.rest };
}
