import * as THREE from 'three';

const DEFAULT_COLORS = ['#ffd27a', '#ff8fbf', '#fff3e0', '#ffb3d1'];

// Bombillitos que titilan (una sola malla para todos).
// chase(): una ola de luz que recorre la guirnalda de punta a punta.
export function createBulbs(positions, radius, { colors = DEFAULT_COLORS, min = 1.6, range = 1.4, speed = 2.2 } = {}) {
  const geo = new THREE.SphereGeometry(radius, 10, 8);
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const mesh = new THREE.InstancedMesh(geo, mat, positions.length);
  const m = new THREE.Matrix4();
  const base = positions.map((p, i) => {
    m.setPosition(p);
    mesh.setMatrixAt(i, m);
    return new THREE.Color(colors[i % colors.length]);
  });
  const phase = positions.map((_, i) => i * 1.7);
  const tmp = new THREE.Color();
  const pink = new THREE.Color('#ff7fb8');
  let boost = 1;
  let chaseStart = -1;
  let chaseDuration = 2.4;
  mesh.frustumCulled = false;
  return {
    mesh,
    positions,
    setBoost(b) {
      boost = b;
    },
    chase(duration = 2.4) {
      chaseStart = performance.now() / 1000;
      chaseDuration = duration;
    },
    update(t) {
      const n = base.length;
      const chasing = chaseStart >= 0 && t - chaseStart < chaseDuration;
      const c = chasing ? ((t - chaseStart) / chaseDuration) * 1.6 - 0.3 : -9;
      for (let i = 0; i < n; i++) {
        let k = (min + range * (0.5 + 0.5 * Math.sin(t * speed + phase[i]))) * boost;
        tmp.copy(base[i]);
        if (chasing) {
          const d = i / n - c;
          const wave = Math.exp(-(d * d) * 140);
          k += wave * 4.5;
          tmp.lerp(pink, wave * 0.5);
        }
        mesh.setColorAt(i, tmp.multiplyScalar(k));
      }
      mesh.instanceColor.needsUpdate = true;
    },
  };
}

// Puntos a lo largo de una curva, para colgar guirnaldas.
export function pointsAlong(curve, count, offset = new THREE.Vector3()) {
  return curve.getSpacedPoints(count - 1).map((p) => p.add(offset));
}
