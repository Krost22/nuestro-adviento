import * as THREE from 'three';

// Geometrías hechas a medida: telas con pliegues, cortinas recogidas y piezas torneadas.

// Contorno de un rectángulo redondeado (o círculo si r = la mitad del lado), muestreado
// a distancias iguales, con la normal hacia afuera y qué tan cerca está de una esquina.
function outline({ width, depth, radius, step = 0.05 }) {
  const hw = width / 2 - radius;
  const hd = depth / 2 - radius;
  const pts = [];
  const push = (x, z, nx, nz, corner) => pts.push({ x, z, nx, nz, corner });
  const segs = [
    // [inicio, fin, normal] de los lados rectos, y centro de la esquina que sigue
    { a: [-hw, hd + radius], b: [hw, hd + radius], n: [0, 1], c: [hw, hd], a0: Math.PI / 2 },
    { a: [hw + radius, hd], b: [hw + radius, -hd], n: [1, 0], c: [hw, -hd], a0: 0 },
    { a: [hw, -hd - radius], b: [-hw, -hd - radius], n: [0, -1], c: [-hw, -hd], a0: -Math.PI / 2 },
    { a: [-hw - radius, -hd], b: [-hw - radius, hd], n: [-1, 0], c: [-hw, hd], a0: Math.PI },
  ];
  for (const s of segs) {
    const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const edgeDist = Math.min(t * len, (1 - t) * len);
      push(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t, s.n[0], s.n[1], Math.max(0, 1 - edgeDist / 1.2));
    }
    const arcN = Math.max(2, Math.round((radius * Math.PI) / 2 / step));
    for (let i = 0; i < arcN; i++) {
      const a = s.a0 - (i / arcN) * (Math.PI / 2);
      push(s.c[0] + Math.cos(a) * radius, s.c[1] + Math.sin(a) * radius, Math.cos(a), Math.sin(a), radius > 1 ? 0 : 1);
    }
  }
  let acc = 0;
  pts.forEach((p, i) => {
    if (i > 0) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
    p.s = acc;
  });
  return pts;
}

// Mantel: superficie plana + borde redondeado + falda que cae con pliegues.
// Las UV van en unidades del mundo, para que los cuadritos tengan el mismo tamaño en todos lados.
export function drapedCloth({ width, depth, radius = 0.3, drop = 1.5, foldSize = 0.75, foldDepth = 0.07, seed = 1 }) {
  const pts = outline({ width, depth, radius });
  const rows = [0, 0.015, 0.05, 0.1];
  for (let v = 0.18; v <= drop + 1e-6; v += 0.09) rows.push(v);
  const N = pts.length;
  const pos = [];
  const uv = [];
  const idx = [];
  const k = (Math.PI * 2) / foldSize;
  for (let r = 0; r < rows.length; r++) {
    const v = rows[r];
    const t = v / drop;
    for (let i = 0; i <= N; i++) {
      const p = pts[i % N];
      const s = i === N ? pts[N - 1].s + Math.hypot(pts[0].x - pts[N - 1].x, pts[0].z - pts[N - 1].z) : p.s;
      // Borde: la tela pasa por encima de la arista con una curva suave
      const roll = v < 0.1 ? Math.sin((v / 0.1) * (Math.PI / 2)) * 0.06 : 0.06;
      const flare = 0.03 + Math.pow(t, 1.6) * (0.1 + p.corner * 0.22);
      const fold =
        (Math.sin(s * k + seed + Math.sin(s * 1.3 + seed) * 1.5) * 0.7 + Math.sin(s * k * 2.1 + seed * 2) * 0.3) *
        foldDepth *
        THREE.MathUtils.smoothstep(t, 0.02, 0.55) *
        (1 + p.corner * 2.2);
      const out = roll + flare + fold;
      // En las esquinas la tela cuelga un poquito más
      const y = -v - p.corner * Math.pow(t, 2) * 0.18;
      pos.push(p.x + p.nx * out, y, p.z + p.nz * out);
      uv.push(s, -y);
    }
  }
  const row = N + 1;
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = 0; i < N; i++) {
      const a = r * row + i;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const skirt = new THREE.BufferGeometry();
  skirt.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  skirt.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  skirt.setIndex(idx);
  skirt.computeVertexNormals();

  // Superficie de arriba
  const shape = new THREE.Shape();
  pts.forEach((p, i) => (i === 0 ? shape.moveTo(p.x, -p.z) : shape.lineTo(p.x, -p.z)));
  const top = new THREE.ShapeGeometry(shape, 1);
  top.rotateX(-Math.PI / 2);
  return { top, skirt };
}

// Cortina larga recogida con un lazo a media altura. u = 0 es el borde de la ventana.
export function tiedCurtain({ width = 4.4, height = 18, tieAt = 0.58, gatherTo = 0.82, folds = 7, depth = 0.22, side = 1 }) {
  const geo = new THREE.PlaneGeometry(1, 1, 90, 70);
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
    const v = 0.5 - p.getY(i); // 0 arriba, 1 abajo
    // Cuánto se recoge la tela: nada arriba, todo en el lazo, y se abre otra vez abajo
    const above = THREE.MathUtils.smoothstep(v, 0.05, tieAt);
    const below = 1 - THREE.MathUtils.smoothstep(v, tieAt, 1.0) * 0.55;
    const gather = v < tieAt ? above : below;
    const xFlat = u * width;
    const xGathered = width * gatherTo + u * width * (1 - gatherTo);
    const x = THREE.MathUtils.lerp(xFlat, xGathered, gather);
    const pinch = 1 + gather * 1.6;
    const z = Math.sin(u * folds * Math.PI * 2 + v * 1.2) * depth * (0.6 + 0.4 * (1 - v)) * pinch + Math.sin(u * 23 + v * 3) * 0.02;
    // La parte de abajo se separa un poco de la pared y la tela cae con peso
    const bulge = gather * Math.sin(Math.min(1, v / tieAt) * Math.PI) * 0.35;
    p.setXYZ(i, side * x, -v * height, z + bulge);
    uv.setXY(i, u * width, v * height);
  }
  geo.computeVertexNormals();
  return geo;
}

// Pata de mesa torneada (perfil girado).
export function turnedLeg(height = 7.1) {
  const profile = [
    [0, 0],
    [0.26, 0],
    [0.3, 0.14],
    [0.2, 0.38],
    [0.17, 1.4],
    [0.25, 1.75],
    [0.16, 2.1],
    [0.21, 4.2],
    [0.29, 4.8],
    [0.22, 5.2],
    [0.33, 5.6],
    [0.33, height],
    [0, height],
  ].map(([r, y]) => new THREE.Vector2(r, (y / 7.1) * height));
  return new THREE.LatheGeometry(profile, 28);
}

// Lámpara colgante: pantalla en forma de campana.
export function bellShade() {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new THREE.Vector2(0.35 + Math.pow(t, 1.8) * 1.6, 1.2 - t * 1.4));
  }
  return new THREE.LatheGeometry(pts, 48);
}
