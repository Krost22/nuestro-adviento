import * as THREE from 'three';

// Moño hecho con cinta plana: dos lazos en forma de gota (uno a cada lado, sin cruzarse),
// un nudo en el centro que tapa la unión y dos colas con corte en V.
// `s` escala todo el moño. tails: 'flat' (colas apoyadas sobre la superficie) o 'hanging' (colgando).

const Z = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);

// La cinta se ve por ambos lados.
const doubleSided = new WeakMap();
function ribbonMaterial(m) {
  if (m.side === THREE.DoubleSide) return m;
  if (!doubleSided.has(m)) {
    const c = m.clone();
    c.side = THREE.DoubleSide;
    doubleSided.set(m, c);
  }
  return doubleSided.get(m);
}

// Tira de cinta que sigue una curva. `widthAt(t)` da la dirección del ancho en cada punto;
// `cup` curva un poco la cinta a lo ancho; `notch` hace el corte en V al final.
function ribbonGeometry(curve, { width, widthAt, segments = 72, across = 4, cup = 0, notch = 0 }) {
  const pos = [];
  const uv = [];
  const idx = [];
  const w = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, p);
    const t = curve.getTangentAt(u);
    w.copy(widthAt(t)).normalize();
    nrm.crossVectors(t, w).normalize();
    for (let j = 0; j <= across; j++) {
      const s = (j / across) * 2 - 1;
      const v = p
        .clone()
        .addScaledVector(w, (s * width) / 2)
        .addScaledVector(nrm, cup * (1 - s * s) * width);
      if (notch && i === segments) v.addScaledVector(t, -notch * (1 - Math.abs(s)));
      pos.push(v.x, v.y, v.z);
      uv.push(u, j / across);
    }
  }
  const row = across + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * row + j;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

const curveOf = (pts, s, side, closed = false) =>
  new THREE.CatmullRomCurve3(
    pts.map(([x, y, z = 0]) => new THREE.Vector3(side * x * s, y * s, z * s)),
    closed,
    'centripetal'
  );

// Forma de un lazo (lado derecho): sale del nudo, sube, se abre y vuelve por abajo.
const LOOP = [
  [0, 0],
  [0.12, 0.15],
  [0.3, 0.29],
  [0.47, 0.29],
  [0.56, 0.16],
  [0.5, 0.03],
  [0.31, -0.04],
  [0.12, -0.03],
];

const TAIL_FLAT = [
  [0.03, 0.08, 0.04],
  [0.09, 0.025, 0.14],
  [0.16, 0.01, 0.29],
  [0.23, 0.01, 0.44],
  [0.32, 0.01, 0.6],
];

const TAIL_HANGING = [
  [0.02, 0.09, 0.05],
  [0.1, -0.15, 0.09],
  [0.15, -0.4, 0.07],
  [0.21, -0.64, 0.1],
];

export function makeBow(material, s = 1, { tails = 'flat' } = {}) {
  const group = new THREE.Group();
  const mat = ribbonMaterial(material);
  const W = 0.24 * s; // ancho de la cinta (parecido al de la cinta de la caja)
  const knotY = 0.12 * s;

  const loops = [-1, 1].map((side) => {
    const pivot = new THREE.Group(); // gira desde el nudo
    pivot.position.y = knotY;
    pivot.rotation.y = side * -0.28; // las puntas de los lazos se abren un poco hacia el frente
    const loop = new THREE.Mesh(ribbonGeometry(curveOf(LOOP, s * 1.12, side, true), { width: W, widthAt: () => Z, cup: 0.14 }), mat);
    loop.castShadow = true;
    pivot.add(loop);
    group.add(pivot);
    return pivot;
  });

  const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
  knot.scale.set(0.085 * s, 0.08 * s, W * 0.6);
  knot.position.y = knotY;
  knot.castShadow = true;
  group.add(knot);

  const hanging = tails === 'hanging';
  const tailMeshes = [-1, 1].map((side) => {
    const curve = curveOf(hanging ? TAIL_HANGING : TAIL_FLAT, s, side);
    // Colas planas: el ancho va horizontal. Colgando: la cara mira al frente.
    const widthAt = hanging ? (t) => new THREE.Vector3().crossVectors(t, Z) : (t) => new THREE.Vector3().crossVectors(UP, t).add(new THREE.Vector3(0, 1e-4, 0));
    const tail = new THREE.Mesh(ribbonGeometry(curve, { width: W * 0.9, widthAt, segments: 40, cup: 0.06, notch: W * 0.55 }), mat);
    tail.castShadow = true;
    group.add(tail);
    return tail;
  });

  return { group, loops, knot, tails: tailMeshes };
}
