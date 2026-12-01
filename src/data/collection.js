// La colección de la segunda mesa: cada regalo abierto desbloquea la pieza de ese día.
// TODO lo que dice "provisional" se cambia por lo que vayamos decidiendo juntos.
//
// - `type`: qué modelo se construye (ver src/collection/pieces.js).
// - `options`: colores o variantes del modelo.
// - `name` y `message`: lo que aparece al tocar la pieza.
// - Los días 1 y 24 son los dos muñecos de crochet que se regalaron (rojo y morado):
//   están en el centro y se reencuentran en la animación final.
// - Las piezas hechas con los modelos 3D de la carpeta Models/ son: nameBaubles (bolas con nombres),
//   bracelets (manillas), loveBottle (botella con foto), flowerBear (oso flor), candyCottage (casita de dulce),
//   mintTree (arbolito de menta), giftPile (regalos), smileCactus (matera con carita), initialsCactus
//   (matera E ♥ V), coupleWatches (relojes), knitKirby (Kirby) y groguPlush (Grogu).
//   Las modeladas en Blender (tools/blender) son: house con balcón, palm, candles y clockTower.
//   Para cambiarlas de día, basta mover su línea a otro `day`.
// - Las piezas de formas simples que salieron para darles campo (lamp, bench, lighthouse, ferrisWheel,
//   carousel) siguen en pieces.js: se pueden volver a usar poniendo su `type` en cualquier día.
export const COLLECTION = [
  { day: 1, type: 'yarnDoll', options: { model: 'rojo', color: '#ec3a30', sheen: '#ffb0a0', crown: false, eyeTilt: 0.38, eyeRound: 0.5 }, name: 'Tu muñequito rojo', message: 'Provisional: escribe aquí la historia de este muñeco ❤️' },
  { day: 2, type: 'nameBaubles', name: 'Bolas con nombres', message: 'Provisional' },
  { day: 3, type: 'cat', options: { color: '#fbf6f0', spots: '#e8a87c' }, name: 'Gatito blanco', message: 'Provisional' },
  { day: 4, type: 'smileCactus', name: 'Matera sonriente', message: 'Provisional' },
  { day: 5, type: 'house', options: { color: '#f4cf6a', roof: '#a8473a', balcony: true }, name: 'Casa con balcón', message: 'Provisional' },
  { day: 6, type: 'palm', name: 'Palmera', message: 'Provisional' },
  { day: 7, type: 'candles', name: 'Velitas', message: 'Provisional: Noche de las Velitas 🕯️' },
  { day: 8, type: 'clockTower', name: 'Torre del Reloj', message: 'Provisional' },
  { day: 9, type: 'cat', options: { color: '#f0a24e', spots: '#fbe3c4' }, name: 'Gatito naranja', message: 'Provisional' },
  { day: 10, type: 'bracelets', options: { model: 'manillas-yin-yang', cushion: '#e9b7c6', gesture: 'spin' }, name: 'Manillas yin‑yang', message: 'Provisional' },
  { day: 11, type: 'arcade', name: 'Maquinita arcade', message: 'Provisional 🕹️' },
  { day: 12, type: 'loveBottle', name: 'Amor en una botella', message: 'Provisional' },
  { day: 13, type: 'coupleWatches', name: 'Relojes de pareja', message: 'Provisional' },
  { day: 14, type: 'initialsCactus', name: 'Cactus E ♥ V', message: 'Provisional' },
  { day: 15, type: 'knitKirby', name: 'Kirby tejido', message: 'Provisional 🕹️' },
  { day: 16, type: 'nativity', name: 'Pesebre', message: 'Provisional: empieza la Novena 🌟' },
  { day: 17, type: 'flowerBear', name: 'Oso flor', message: 'Provisional' },
  { day: 18, type: 'candyCottage', name: 'Casita de dulce', message: 'Provisional' },
  { day: 19, type: 'mintTree', name: 'Arbolito de menta', message: 'Provisional' },
  { day: 20, type: 'cat', options: { color: '#4a4550', spots: '#f2f2f2' }, name: 'Gatito negro', message: 'Provisional' },
  { day: 21, type: 'groguPlush', name: 'Grogu de peluche', message: 'Provisional' },
  { day: 22, type: 'bracelets', options: { model: 'manillas-corazon', cushion: '#f6e7dc', gesture: 'beat' }, name: 'Manillas de corazón', message: 'Provisional' },
  { day: 23, type: 'giftPile', name: 'Regalitos', message: 'Provisional' },
  { day: 24, type: 'yarnDoll', options: { model: 'lila', color: '#b39ce6', sheen: '#e6dcff', crown: true, eyeTilt: 0.22, eyeRound: 0.62 }, name: 'Mi muñequito morado', message: 'Provisional: escribe aquí la historia de este muñeco 💜' },
];
