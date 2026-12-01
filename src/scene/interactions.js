import * as THREE from 'three';
import gsap from 'gsap';
import { softDotTexture, steamTexture } from './textures.js';

// Todo lo que se puede tocar en el cuarto.
// Cada objeto tiene una zona invisible un poco más grande que él (cómoda para el dedo),
// una etiqueta para el cursor y su propia animación.

const proxyMaterial = new THREE.MeshBasicMaterial();

export class Interactions {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }

  // target: objeto que define la zona tocable (su caja envolvente).
  // label: texto del cursor (o función que lo devuelve). onTap(ctx): la animación.
  // priority: si dos zonas se cruzan, gana la de mayor prioridad. when(): si está activa ahora.
  // sound: nombre del efecto que suena al tocarlo (ver audio/engine.js).
  // front: aunque tenga detrás la caja o un regalo, gana si está más cerca de la cámara.
  add(target, { label, onTap, pad = 0.15, priority = 1, when = null, sound = null, front = false }) {
    target.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(target);
    if (box.isEmpty()) return null;
    box.expandByScalar(pad);
    const size = box.getSize(new THREE.Vector3());
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), proxyMaterial);
    box.getCenter(proxy.position);
    proxy.visible = false;
    const item = { label, onTap, priority, when, sound, front, proxy, until: 0 };
    proxy.userData.prop = item;
    this.scene.add(proxy);
    this.items.push(item);
    return item;
  }

  // Busca qué se tocó. Los objetos normales (prioridad ≥ 1) compiten por cercanía;
  // los de fondo (ramas, árbol, cortinas, ventana, lucecitas: prioridad < 1) solo si no hay nada delante.
  pick(raycaster) {
    const active = this.items.filter((i) => !i.when || i.when()).map((i) => i.proxy);
    const hits = raycaster.intersectObjects(active, false); // ya vienen ordenados del más cercano al más lejano
    let best = null;
    for (const h of hits) {
      const item = h.object.userData.prop;
      const level = Math.min(1, item.priority);
      if (!best || level > best.level) best = { item, point: h.point, level, distance: h.distance };
    }
    return best;
  }

  labelOf(item) {
    return typeof item.label === 'function' ? item.label() : item.label;
  }

  // Devuelve true si la animación arrancó (no estaba en pausa entre toques).
  tap(item, ctx) {
    const now = performance.now();
    if (now < item.until) return false;
    item.until = now + 650;
    item.onTap(ctx);
    return true;
  }
}

// ---------- Animaciones reutilizables (siempre vuelven a la posición original) ----------

const base = (obj, key) => (obj.userData[`base_${key}`] ??= obj[key].clone());

export function hop(obj, height = 0.25, duration = 0.55) {
  const p = base(obj, 'position');
  gsap.killTweensOf(obj.position, 'y');
  obj.position.y = p.y;
  return gsap
    .timeline()
    .to(obj.position, { y: p.y + height, duration: duration * 0.4, ease: 'power2.out' })
    .to(obj.position, { y: p.y, duration: duration * 0.6, ease: 'bounce.out' });
}

// (Cada animación toca solo su eje: se pueden combinar, por ejemplo mecer en X y en Z a la vez.)
export function wobble(obj, { axis = 'z', amp = 0.22, duration = 1.3, cycles = 5 } = {}) {
  const r = base(obj, 'rotation');
  gsap.killTweensOf(obj.rotation, axis);
  obj.rotation[axis] = r[axis];
  const keys = [];
  for (let i = 1; i <= cycles; i++) keys.push({ [axis]: r[axis] + amp * (i % 2 ? 1 : -1) * (1 - i / (cycles + 1)), duration: duration / (cycles + 1) });
  keys.push({ [axis]: r[axis], duration: duration / (cycles + 1) });
  return gsap.to(obj.rotation, { keyframes: keys, ease: 'sine.inOut' });
}

export function squish(obj, amount = 0.32) {
  const s = base(obj, 'scale');
  gsap.killTweensOf(obj.scale);
  obj.scale.copy(s);
  return gsap
    .timeline()
    .to(obj.scale, { x: s.x * (1 + amount), y: s.y * (1 - amount), z: s.z * (1 + amount), duration: 0.12, ease: 'power2.out' })
    .to(obj.scale, { x: s.x * (1 - amount * 0.4), y: s.y * (1 + amount * 0.6), z: s.z * (1 - amount * 0.4), duration: 0.16, ease: 'power2.out' })
    .to(obj.scale, { x: s.x, y: s.y, z: s.z, duration: 0.9, ease: 'elastic.out(1.2, 0.3)' });
}

export function spin(obj, { axis = 'y', turns = 1, duration = 0.9 } = {}) {
  const r = base(obj, 'rotation');
  gsap.killTweensOf(obj.rotation, axis);
  obj.rotation[axis] = r[axis];
  return gsap.fromTo(obj.rotation, { [axis]: r[axis] }, { [axis]: r[axis] + Math.PI * 2 * turns, duration, ease: 'power3.inOut', onComplete: () => (obj.rotation[axis] = r[axis]) });
}

// Columna de humo cuando se sopla una vela.
let steam;
export function smoke(scene, position) {
  steam ??= steamTexture();
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steam, color: '#d9cfd4', transparent: true, depthWrite: false, opacity: 0 }));
    s.position.copy(position);
    s.scale.setScalar(0.15);
    scene.add(s);
    const tl = gsap.timeline({ delay: i * 0.08, onComplete: () => s.removeFromParent() });
    tl.to(s.material, { opacity: 0.55, duration: 0.25 })
      .to(s.position, { y: position.y + 0.9 + Math.random() * 0.4, x: position.x + (Math.random() - 0.5) * 0.3, duration: 1.8, ease: 'power1.out' }, 0)
      .to(s.scale, { x: 0.7, y: 0.7, z: 0.7, duration: 1.8, ease: 'power1.out' }, 0)
      .to(s.material, { opacity: 0, rotation: Math.random() * 2, duration: 1.3 }, 0.5);
  }
}

// Estrella fugaz que cruza el cielo detrás de la ventana.
let trailTex;
function makeTrailTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 16;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(255,240,250,1)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 16);
  const v = g.createLinearGradient(0, 0, 0, 16);
  v.addColorStop(0, 'rgba(0,0,0,1)');
  v.addColorStop(0.5, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = v;
  g.fillRect(0, 0, 256, 16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function shootingStar(scene, from, to, duration = 1.3) {
  trailTex ??= makeTrailTexture();
  const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color: new THREE.Color(4, 3.4, 3.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.scale.setScalar(1.6);
  const len = from.distanceTo(to) * 0.45;
  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(len, 0.35),
    new THREE.MeshBasicMaterial({ map: trailTex, color: new THREE.Color(2.4, 2.0, 2.3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const dir = to.clone().sub(from).normalize();
  trail.rotation.z = Math.atan2(dir.y, dir.x);
  scene.add(head, trail);
  const p = { t: 0 };
  gsap.to(p, {
    t: 1,
    duration,
    ease: 'power1.in',
    onUpdate: () => {
      head.position.lerpVectors(from, to, p.t);
      trail.position.copy(head.position).addScaledVector(dir, -len / 2);
      const fade = p.t > 0.75 ? 1 - (p.t - 0.75) / 0.25 : Math.min(1, p.t * 6);
      head.material.opacity = fade;
      trail.material.opacity = fade;
    },
    onComplete: () => {
      head.removeFromParent();
      trail.removeFromParent();
    },
  });
}
