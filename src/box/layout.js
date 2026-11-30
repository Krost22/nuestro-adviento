// Distribución tipo "bento" vista desde arriba (fila 0 = fondo, fila 5 = frente).
// Cada número es el día que ocupa esa celda; un día que ocupa varias celdas es un regalo más grande.
// Los números están desordenados a propósito para que haya que buscarlos.
const GRID = [
  [7, 7, 3, 12, 12, 19],
  [15, 1, 3, 22, 16, 16],
  [15, 10, 24, 24, 5, 20],
  [9, 10, 24, 24, 5, 13],
  [18, 18, 2, 8, 23, 23],
  [4, 21, 11, 14, 6, 17],
];

export const GRID_SIZE = 6;
export const CELL = 0.7; // Tamaño de una celda (1 unidad ≈ 10 cm). Grande para tocarla cómodo con el dedo.

// Algunas cajitas son redondas (tipo sombrerera) para variar.
const ROUND = new Set([4, 9, 13, 21, 2]);

export function buildLayout() {
  const cells = new Map();
  GRID.forEach((row, r) =>
    row.forEach((day, c) => {
      const b = cells.get(day) ?? { day, c0: c, c1: c, r0: r, r1: r };
      b.c0 = Math.min(b.c0, c);
      b.c1 = Math.max(b.c1, c);
      b.r0 = Math.min(b.r0, r);
      b.r1 = Math.max(b.r1, r);
      cells.set(day, b);
    })
  );

  return [...cells.values()]
    .map(({ day, c0, c1, r0, r1 }) => {
      const cols = c1 - c0 + 1;
      const rows = r1 - r0 + 1;
      const area = cols * rows;
      const variation = ((day * 7) % 4) * 0.085;
      const height = area >= 4 ? 1.15 : area === 2 ? 0.62 + variation : 0.48 + variation;
      return {
        day,
        x: (c0 + cols / 2 - GRID_SIZE / 2) * CELL,
        z: (r0 + rows / 2 - GRID_SIZE / 2) * CELL,
        width: cols * CELL - 0.08,
        depth: rows * CELL - 0.08,
        height,
        shape: ROUND.has(day) && area === 1 ? 'round' : 'box',
        size: area >= 4 ? 'XL' : area === 2 ? 'M' : 'S',
      };
    })
    .sort((a, b) => a.day - b.day);
}
