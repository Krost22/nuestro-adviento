// Ajustes generales del calendario. Aquí se personaliza sin tocar el resto del código.
export const CONFIG = {
  year: 2026,
  // Hora de Colombia (UTC-5, sin horario de verano).
  utcOffsetHours: -5,
  // Clave para el modo de prueba en la versión publicada: ?dev=CLAVE&fecha=2026-12-15
  // (En `npm run dev` el parámetro ?fecha= funciona sin clave.) Cámbiala por una tuya.
  devKey: 'cambia-esta-clave',
  // Texto de la tapa de la caja.
  lidTitle: 'Nuestra Navidad',
  lidSubtitle: 'Diciembre 2026',
};
