import * as THREE from 'three';

// Hilo de lana que cambia de forma en cada cuadro: cuelga de la mano del muñeco,
// hace olas, sube a formar un corazón y termina en un moñito.
// Es un tubo que se reconstruye a partir de una lista de puntos (repartidos a distancias iguales).

// ---------- Textura: dos hebras torcidas con fibritas ----------
let plyTexture;
function yarnPlyTexture() {
  if (plyTexture) return plyTexture;
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const img = g.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const ply = Math.pow(0.5 + 0.5 * Math.cos(((x + y) / s) * Math.PI * 4), 0.55); // 2 hebras en diagonal
      const fibers = 0.9 + 0.1 * Math.sin(((x - y) / s) * Math.PI * 2 * 22 + Math.sin((y / s) * Math.PI * 6) * 2);
      const v = (0.58 + 0.42 * ply) * fibers * 255;
      const i = (y * s + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  plyTexture = new THREE.CanvasTexture(c);
  plyTexture.wrapS = plyTexture.wrapT = THREE.RepeatWrapping;
  plyTexture.colorSpace = THREE.SRGBColorSpace;
  plyTexture.anisotropy = 8;
  return plyTexture;
}

// Material de lana con brillo propio (uGlow) y un pulso de luz que viaja (uPulse: 0 = inicio, 1 = final).
export function yarnMaterial({ color = '#d3242b', sheen = '#ff9c8c', glowColor = '#ff3d6e' } = {}) {
  const map = yarnPlyTexture();
  const uniforms = {
    uGlow: { value: 0.08 },
    uPulse: { value: -1 },
    uPulseWidth: { value: 0.07 },
    uGlowColor: { value: new THREE.Color(glowColor) },
  };
  const material = new THREE.MeshPhysicalMaterial({
    color,
    map,
    bumpMap: map,
    bumpScale: 1.4,
    roughness: 0.82,
    sheen: 1,
    sheenColor: new THREE.Color(sheen),
    sheenRoughness: 0.45,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAlong;\nvarying float vAlong;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = aAlong;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uGlow;\nuniform float uPulse;\nuniform float uPulseWidth;\nuniform vec3 uGlowColor;\nvarying float vAlong;'
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float pulse = exp(-pow((vAlong - uPulse) / uPulseWidth, 2.0));
        totalEmissiveRadiance += uGlowColor * uGlow + vec3(1.0, 0.75, 0.55) * pulse * 7.0; // pulso dorado`
      );
  };
  material.customProgramCacheKey = () => 'yarn-thread';
  return { material, uniforms };
}

// Agrega el atributo "aAlong" (posición a lo largo del hilo) a una geometría cualquiera.
export function withAlong(geometry, value) {
  geometry.setAttribute('aAlong', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count).fill(value), 1));
  return geometry;
}

// ---------- Caminos ----------
// Curva suave por los puntos de control, con n puntos repartidos a distancias iguales en `out`.
const curve = new THREE.CatmullRomCurve3([], false, 'centripetal');
let dense = [];
let denseLen = new Float32Array(0);
export function resample(controls, out) {
  const m = out.length * 3;
  while (dense.length <= m) dense.push(new THREE.Vector3());
  if (denseLen.length <= m) denseLen = new Float32Array(m + 1);
  curve.points = controls;
  let total = 0;
  for (let k = 0; k <= m; k++) {
    curve.getPoint(k / m, dense[k]);
    if (k) total += dense[k].distanceTo(dense[k - 1]);
    denseLen[k] = total;
  }
  let seg = 0;
  for (let i = 0; i < out.length; i++) {
    const target = (i / (out.length - 1)) * total;
    while (seg < m - 1 && denseLen[seg + 1] < target) seg++;
    const span = denseLen[seg + 1] - denseLen[seg];
    out[i].lerpVectors(dense[seg], dense[seg + 1], span > 0 ? (target - denseLen[seg]) / span : 0);
  }
  return out;
}

export function makePoints(n) {
  return Array.from({ length: n }, () => new THREE.Vector3());
}

// ---------- El tubo ----------
export class YarnThread {
  constructor({ radius = 0.02, samples = 200, radial = 8, color, sheen, glowColor } = {}) {
    this.n = samples;
    this.radial = radial;
    this.radius = radius;
    this.plyLength = Math.PI * 2 * radius * 1.4; // una vuelta de la torsión
    this.points = makePoints(samples);
    this.lengths = new Float32Array(samples);
    this.length = 0;

    const ring = radial + 1;
    const count = samples * ring;
    this.pos = new Float32Array(count * 3);
    this.nor = new Float32Array(count * 3);
    this.uv = new Float32Array(count * 2);
    this.along = new Float32Array(count);
    const index = [];
    for (let i = 0; i < samples - 1; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * ring + j;
        const b = (i + 1) * ring + j;
        index.push(a, a + 1, b, b, a + 1, b + 1); // caras hacia afuera
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setIndex(index);
    const dyn = (arr, size) => new THREE.BufferAttribute(arr, size).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', dyn(this.pos, 3));
    geo.setAttribute('normal', dyn(this.nor, 3));
    geo.setAttribute('uv', dyn(this.uv, 2));
    geo.setAttribute('aAlong', dyn(this.along, 1));
    this.geometry = geo;

    const { material, uniforms } = yarnMaterial({ color, sheen, glowColor });
    this.material = material;
    this.uniforms = uniforms;
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;

    // Puntas redondeadas
    this.caps = [0, 1].map((v) => {
      const cap = new THREE.Mesh(withAlong(new THREE.SphereGeometry(radius, 10, 8), v), material);
      cap.castShadow = true;
      return cap;
    });
    this.group = new THREE.Group();
    this.group.add(this.mesh, ...this.caps);
    this.visibleFraction = 1;
  }

  // Cuánto del hilo se ve, desde el inicio (para que "salga" de la mano).
  setVisibleFraction(f) {
    this.visibleFraction = THREE.MathUtils.clamp(f, 0, 1);
    const segs = Math.round(this.visibleFraction * (this.n - 1));
    this.geometry.setDrawRange(0, segs * this.radial * 6);
    this.mesh.visible = this.caps[0].visible = this.caps[1].visible = segs > 0;
    this.caps[1].position.copy(this.points[segs]);
  }

  // Reconstruye el tubo a partir de this.points (n puntos ya repartidos).
  build() {
    const { n, radial, radius, points: P } = this;
    let total = 0;
    this.lengths[0] = 0;
    for (let i = 1; i < n; i++) {
      total += P[i].distanceTo(P[i - 1]);
      this.lengths[i] = total;
    }
    this.length = total;

    // Marcos que no se tuercen (transporte paralelo)
    const T = (this._t ??= new THREE.Vector3());
    const N = (this._n ??= new THREE.Vector3());
    const B = (this._b ??= new THREE.Vector3());
    for (let i = 0; i < n; i++) {
      if (i === 0) T.subVectors(P[1], P[0]);
      else if (i === n - 1) T.subVectors(P[n - 1], P[n - 2]);
      else T.subVectors(P[i + 1], P[i - 1]);
      if (T.lengthSq() < 1e-12) T.set(0, 1, 0);
      T.normalize();
      if (i === 0) N.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0);
      N.addScaledVector(T, -N.dot(T));
      if (N.lengthSq() < 1e-10) N.set(1, 0, 0).addScaledVector(T, -T.x);
      N.normalize();
      B.crossVectors(T, N);

      const u = this.lengths[i] / this.plyLength;
      const along = total > 0 ? this.lengths[i] / total : 0;
      for (let j = 0; j <= radial; j++) {
        const th = (j / radial) * Math.PI * 2;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const nx = c * N.x + s * B.x;
        const ny = c * N.y + s * B.y;
        const nz = c * N.z + s * B.z;
        const k = i * (radial + 1) + j;
        this.pos[k * 3] = P[i].x + nx * radius;
        this.pos[k * 3 + 1] = P[i].y + ny * radius;
        this.pos[k * 3 + 2] = P[i].z + nz * radius;
        this.nor[k * 3] = nx;
        this.nor[k * 3 + 1] = ny;
        this.nor[k * 3 + 2] = nz;
        this.uv[k * 2] = u;
        this.uv[k * 2 + 1] = j / radial;
        this.along[k] = along;
      }
    }
    const a = this.geometry.attributes;
    a.position.needsUpdate = a.normal.needsUpdate = a.uv.needsUpdate = a.aAlong.needsUpdate = true;
    this.caps[0].position.copy(P[0]);
    this.setVisibleFraction(this.visibleFraction);
  }
}
