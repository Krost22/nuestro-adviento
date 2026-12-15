// La colección de la segunda mesa: cada regalo abierto desbloquea la pieza de ese día.
// Las frases de `message` se pueden cambiar cuando quieras: dime el día y la frase nueva.
//
// - `type`: qué modelo se construye (ver src/collection/pieces.js).
// - `options`: colores o variantes del modelo.
// - `name` y `message`: lo que aparece al tocar la pieza.
// - Los días 1 y 24 son los dos muñecos de crochet que se regalaron (rojo y morado):
//   están en el centro y se reencuentran en la animación final.
// - Las piezas hechas con los modelos 3D de la carpeta Models/ son: nameBaubles (bolas con nombres),
//   bracelets (manillas de corazón), loveBottle (botella con foto), flowerBear (oso flor), candyCottage (casita de dulce),
//   mintTree (arbolito de menta), giftPile (regalos), smileCactus (matera con carita), initialsCactus
//   (matera E ♥ V), coupleWatches (relojes), knitKirby (Kirby) y groguPlush (Grogu).
//   Las modeladas en Blender (tools/blender) son: house con balcón, palm, candles, clockTower, Mishy (cat con `model`), Yoshi (dog),
//   la Switch Lite rosada (switchLite), el pesebre (nativity) y las manillas yin‑yang (bracelets del día 10).
//   Para cambiarlas de día, basta mover su línea a otro `day`.
// - Las piezas de formas simples que salieron para darles campo (lamp, bench, lighthouse, ferrisWheel,
//   carousel) siguen en pieces.js: se pueden volver a usar poniendo su `type` en cualquier día.
export const COLLECTION = [
  { day: 1, type: 'yarnDoll', options: { model: 'rojo', color: '#ec3a30', sheen: '#ffb0a0', crown: false, eyeTilt: 0.38, eyeRound: 0.5 }, name: 'Tu muñequito rojo', message: 'Espera a su pareja hasta el día 24 ❤️' },
  { day: 2, type: 'nameBaubles', name: 'Bolas con nombres', message: 'Vale por consentirte cada día 🎄' },
  { day: 3, type: 'cat', options: { model: 'mishy', color: '#a08c70', spots: '#fbf7f1' }, name: 'Mishy', message: 'Vino a cuidar la colección 🐾' },
  { day: 4, type: 'smileCactus', name: 'Matera sonriente', message: 'Ni mucho ni poquito: con cariño 🌵' },
  { day: 5, type: 'house', options: { color: '#f4cf6a', roof: '#a8473a', balcony: true }, name: 'Casa con balcón', message: 'Te quiero en todas nuestras ventanas 🏠' },
  { day: 6, type: 'palm', name: 'Palmera', message: 'Tú, yo y el mar · 20·07·26 🌴' },
  { day: 7, type: 'candles', name: 'Velitas', message: 'Noche de las Velitas: diez deseos encendidos 🕯️' },
  { day: 8, type: 'clockTower', name: 'Torre del Reloj', message: 'Donde siempre vamos a ver las luces del centro ✨' },
  { day: 9, type: 'dog', name: 'Yoshi', message: 'El gigante de la lluvia de perritos 🐶' },
  { day: 10, type: 'bracelets', options: { model: 'manillas-yin-yang', cushion: '#e9b7c6', gesture: 'spin' }, name: 'Manillas yin‑yang', message: 'Al ritmo de nuestra canción 🤍🖤' },
  { day: 11, type: 'arcade', name: 'Maquinita arcade', message: '¿Quién quiere más al otro? Empate, siempre 🕹️' },
  { day: 12, type: 'loveBottle', name: 'Amor en una botella', message: 'Cruzó el mar hasta llegar a tu orilla 🌊' },
  { day: 13, type: 'coupleWatches', name: 'Relojes de pareja', message: 'Contando nuestro tiempo juntos ⌚' },
  { day: 14, type: 'initialsCactus', name: 'Cactus E ♥ V', message: 'Hasta las estrellas dicen E ♥ V ✨' },
  { day: 15, type: 'knitKirby', name: 'Kirby tejido', message: 'Se tragó la Navidad y prendió Cartagena ⭐' },
  { day: 16, type: 'nativity', name: 'Pesebre', message: 'Empieza la Novena: el Niño llega el 24 🌟' },
  { day: 17, type: 'flowerBear', name: 'Oso flor', message: 'Me quiere… ¡mucho! 🌼' },
  { day: 18, type: 'candyCottage', name: 'Casita de dulce', message: 'Glaseado, gomitas y las ventanas encendidas 🍬' },
  { day: 19, type: 'mintTree', name: 'Arbolito de menta', message: 'Tres palabras colgadas de sus ramas 🌿' },
  { day: 20, type: 'switchLite', name: 'Nintendo Switch Lite', message: 'Dos jugadores, siempre en el mismo equipo 🎮' },
  { day: 21, type: 'groguPlush', name: 'Grogu de peluche', message: 'Un abrazo que no se enfría 💚' },
  { day: 22, type: 'bracelets', options: { model: 'manillas-corazon', cushion: '#f6e7dc', gesture: 'beat' }, name: 'Manillas de corazón', message: 'Dos bailarines, una canción y un corazón 💖' },
  { day: 23, type: 'giftPile', name: 'Regalitos', message: 'Tres vales para cobrar cuando quieras 🎁' },
  { day: 24, type: 'yarnDoll', options: { model: 'lila', color: '#b39ce6', sheen: '#e6dcff', crown: true, eyeTilt: 0.22, eyeRound: 0.62 }, name: 'Mi muñequito morado', message: 'Por fin junto al rojo, como nosotros 💜' },
];

// Los novios (modelos de Blender: tools/blender/novio.py y novia.py). Son dos piezas extra que comparten un pedestal,
// junto a la casa del balcón, y cada uno llega su día: él el 5 (el juego de «el día que te lo pedí», con el anillo
// en la mano) y ella el 22 (la caja de música, donde bailan juntos). Mientras ella no llega, él mira hacia su cúpula.
export const NOVIOS = [
  { day: 5, type: 'groom', name: 'El novio', message: 'El que te lo pidió un 27 de agosto 💍' },
  { day: 22, type: 'bride', name: 'La prometida', message: 'La que dijo que sí 💐' },
];
