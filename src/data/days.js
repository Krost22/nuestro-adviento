// Los 24 regalos. El título y el emoji salen de la lista de minijuegos (src/gifts/catalog.js).
// `hint` es la pista que se ve el día anterior (al tocar la cajita de mañana y al terminar el regalo de hoy).
// `teaser` solo se usa si un regalo no carga (por ejemplo, sin internet).
import { GAMES } from '../gifts/catalog.js';

const TEXTS = {
  1: { teaser: 'Un sobre con un hilo rojo que se jala, y una carta que se escribe sola.', hint: 'Mañana empieza todo con un hilo rojo… 🧵' },
  2: { teaser: 'Tres bolas plateadas para raspar con el dedo, y un premio.', hint: 'Prepara la uña: vas a tener que raspar 🪙' },
  3: { teaser: 'Una foto nuestra en piezas… y un gatito que no ayuda mucho.', hint: 'Mañana hay piezas que encajan… como nosotros 🧩' },
  4: { teaser: 'La matera tiene sed: ni mucho ni poquito.', hint: 'Mañana alguien tiene sed 💧' },
  5: { teaser: 'Detrás de cada balcón hay un recuerdo nuestro.', hint: '¿Qué tan buena es tu memoria? 🃏' },
  6: { teaser: 'Agita el celular y la foto se revela al sol.', hint: 'Mañana vas a tener que agitar algo 📸' },
  7: { teaser: 'Lleva la llama de vela en vela y pide un deseo.', hint: 'Mañana es una noche muy colombiana 🕯️' },
  8: { teaser: 'Nuestros lugares en el mapa de Cartagena.', hint: 'Mañana recorremos la ciudad 🗺️' },
  9: { teaser: 'Atrapa los perritos que caen del cielo… y a Yoshi.', hint: 'Mañana llueven perritos 🐶' },
  10: { teaser: 'Toca nuestra canción al ritmo, con los dos pulgares.', hint: 'Mañana suena algo que conoces muy bien 🎶' },
  11: { teaser: '¿Quién de los dos? A ver si coincidimos.', hint: 'Mañana hay examen sorpresa… de los dos 🕹️' },
  12: { teaser: 'Trae la botella hasta la orilla y destápala.', hint: 'Algo viene flotando por el mar 🌊' },
  13: { teaser: 'Un reloj que gira y, adentro, nosotros dos corriendo de la mano.', hint: 'Mañana nos metemos dentro de un reloj ⌚' },
  14: { teaser: 'Une las estrellas del cielo de Cartagena.', hint: 'Mañana mira al cielo ✨' },
  15: { teaser: 'Un jueguito retro donde tú eres la protagonista.', hint: 'Mañana eres la heroína de un videojuego 🕹️' },
  16: { teaser: 'Arma el pesebre y empieza la Novena.', hint: 'Mañana empieza la Novena 🌟' },
  17: { teaser: '¿Me quiere o no me quiere? Deshoja la flor.', hint: 'Mañana una flor tiene algo que decirte 🌸' },
  18: { teaser: 'Decora tu propia casita de dulce.', hint: 'Mañana toca decorar con buen pulso 🍬' },
  19: { teaser: 'Adivina nuestras palabras secretas.', hint: 'Mañana hay palabras secretas 🔤' },
  20: { teaser: 'Un fotomatón con orejitas de gato.', hint: 'Mañana te sale cola y orejas 🐾' },
  21: { teaser: 'Abrázalo, y escucha lo que tiene para decirte.', hint: 'Mañana alguien necesita un abrazo (y tiene algo que decirte) 🧸' },
  22: { teaser: 'Dale cuerda a la caja de música y la pareja baila.', hint: 'Mañana hay que darle cuerda a algo 🎠' },
  23: { teaser: 'Sigue el regalo con la mirada y desenvuelve los tres.', hint: 'Mañana hay que tener buen ojo… y desenvolver 🎀' },
  24: { teaser: 'Sigue el hilo rojo hasta el final.', hint: 'Mañana es el regalo más grande de todos 🎄' },
};

export const DAYS = GAMES.map((g) => ({ day: g.day, emoji: g.emoji, title: g.title, ...TEXTS[g.day] }));

export const dayData = (day) => DAYS.find((d) => d.day === day);
