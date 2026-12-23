import * as THREE from 'three';
import gsap from 'gsap';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import rojoUrl from './models/muneco-rojo.glb?url';
import lilaUrl from './models/muneco-lila.glb?url';
import { capTextures } from './pieceModels.js';

// Los dos muñecos de crochet que se regalaron, modelados con huesos en Blender (tools/blender/munecos.py).
// Caminan con la animación del modelo; saludar, jalar el hilo, respirar y mirar alrededor
// se hacen moviendo los huesos en código.
// Lados: +1 = mano izquierda del muñeco, -1 = mano derecha (el muñeco mira hacia +z).

const MODELS = { rojo: rojoUrl, lila: lilaUrl };
const loaded = {};
const HEIGHT = 1.45; // mismo alto que el muñeco tejido anterior
const WALK_AMOUNT = 0.42; // pasitos cortos: la caminata del modelo, a menos de la mitad

export function preloadDolls() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return Promise.all(
    Object.entries(MODELS).map(([key, url]) =>
      loader
        .loadAsync(url)
        .then(async (gltf) => {
          const materials = new Set();
          gltf.scene.traverse((o) => o.isMesh && materials.add(o.material));
          for (const m of materials) await capTextures(m); // en el celular, a 1024 px
          loaded[key] = gltf;
        })
        .catch((err) => console.warn(`No se pudo cargar el muñeco "${key}"; se usa el tejido a mano.`, err))
    )
  );
}

// ---------- Huesos ----------
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dir = new THREE.Vector3();

// Gira un hueso para que apunte (hacia su hijo) en la dirección `dirModel` (espacio del muñeco).
function aim(root, bone, child, dirModel, weight = 1) {
  if (!bone || !child || weight <= 0) return;
  bone.getWorldQuaternion(_q1);
  _v1.copy(child.position).normalize().applyQuaternion(_q1);
  root.getWorldQuaternion(_q2);
  _v2.copy(dirModel).applyQuaternion(_q2).normalize();
  _q3.setFromUnitVectors(_v1, _v2).multiply(_q1);
  bone.parent.getWorldQuaternion(_q2).invert();
  _q3.premultiply(_q2);
  bone.quaternion.slerp(_q3, Math.min(1, weight));
}

// Gira un hueso alrededor de un eje del muñeco (para respirar, mirar, inclinarse).
function turnBone(root, bone, axisModel, angle) {
  if (!bone || !angle) return;
  root.getWorldQuaternion(_q2);
  _v1.copy(axisModel).applyQuaternion(_q2);
  _q1.setFromAxisAngle(_v1, angle);
  bone.parent.getWorldQuaternion(_q2);
  _q3.copy(_q2).invert().multiply(_q1).multiply(_q2);
  bone.quaternion.premultiply(_q3);
}

const dir = (x, y, z) => _dir.set(x, y, z).normalize();

// Relieve de los puntos de crochet a partir de la textura de color (luminancia → normales).
function normalFromAlbedo(image, size = 1024, strength = 2.6) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, size, size);
  const src = g.getImageData(0, 0, size, size).data;
  const h = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) h[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255;
  const out = g.createImageData(size, size);
  const at = (x, y) => h[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255; // en glTF la v crece hacia abajo de la imagen
      out.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.anisotropy = 8;
  return t;
}

// ---------- El muñeco ----------
// options: { model: 'rojo' | 'lila', sheen }. Devuelve null si el modelo no cargó.
export function riggedDoll({ model, sheen = '#ffffff' } = {}) {
  const gltf = loaded[model];
  if (!gltf) return null;
  const root = cloneSkinned(gltf.scene);

  const find = (name) => {
    let hit = null;
    root.traverse((o) => {
      if (!hit && o.isBone && o.name.replace(/[^a-z0-9]/gi, '').toLowerCase().endsWith(name)) hit = o;
    });
    return hit;
  };
  const bones = {
    spine: find('spine'),
    spine1: find('spine1'),
    neck: find('neck'),
    head: find('head'),
    arm: { 1: find('leftarm'), [-1]: find('rightarm') },
    fore: { 1: find('leftforearm'), [-1]: find('rightforearm') },
    hand: { 1: find('lefthand'), [-1]: find('righthand') },
  };
  const firstChildBone = (b) => b?.children.find((c) => c.isBone);

  // Material de lana: las texturas horneadas en Blender (color, relieve de los puntos y sombra de los pliegues)
  // + pelusa (sheen). Si el modelo no trae relieve, se saca de la textura de color.
  root.traverse((o) => {
    if (!o.isMesh) return;
    const from = o.material;
    const map = from.map;
    if (map) map.anisotropy = 8;
    o.material = new THREE.MeshPhysicalMaterial({
      map,
      normalMap: from.normalMap ?? (map?.image ? normalFromAlbedo(map.image) : null),
      normalScale: from.normalMap ? from.normalScale.clone() : new THREE.Vector2(0.75, 0.75),
      aoMap: from.aoMap ?? null,
      aoMapIntensity: from.aoMapIntensity ?? 1,
      roughness: 0.92,
      sheen: 1,
      sheenColor: new THREE.Color(sheen),
      sheenRoughness: 0.5,
    });
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false; // al caminar y saludar se sale de su caja original
  });

  // Postura quieta: los brazos abajo (el modelo ya viene así desde Blender; aquí se afinan), guardada como una
  // animación de un cuadro.
  root.updateMatrixWorld(true);
  for (const s of [1, -1]) {
    aim(root, bones.arm[s], bones.fore[s], dir(s * 0.2, -1, 0.04));
    aim(root, bones.fore[s], bones.hand[s], dir(s * 0.1, -1, 0.16));
  }
  const tracks = [];
  root.traverse((o) => {
    if (!o.isBone) return;
    const q = o.quaternion.toArray();
    const p = o.position.toArray();
    tracks.push(new THREE.QuaternionKeyframeTrack(`${o.name}.quaternion`, [0, 1], [...q, ...q]));
    tracks.push(new THREE.VectorKeyframeTrack(`${o.name}.position`, [0, 1], [...p, ...p]));
  });
  const mixer = new THREE.AnimationMixer(root);
  const idle = mixer.clipAction(new THREE.AnimationClip('quieto', 1, tracks));
  idle.play();
  const walkClip = gltf.animations.find((a) => /walk/i.test(a.name));
  const walk = walkClip ? mixer.clipAction(walkClip) : null;
  if (walk) {
    walk.timeScale = 1.25;
    walk.play();
    walk.setEffectiveWeight(0);
  }
  mixer.update(0);

  // Tamaño y apoyo: se mide ya en la postura quieta (con los brazos abajo).
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root, true);
  const k = HEIGHT / (box.max.y - box.min.y);
  root.scale.setScalar(k);
  root.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);

  const body = new THREE.Group(); // saltitos
  body.add(root);
  const facing = new THREE.Group(); // hacia dónde mira (voltearse)
  facing.add(body);

  // Puntos de las manos (donde se amarra el hilo): en la palma, entre la muñeca y la punta.
  const hands = {};
  for (const s of [1, -1]) {
    const hand = bones.hand[s];
    const tip = firstChildBone(hand);
    const p = new THREE.Object3D();
    if (tip) p.position.copy(tip.position).multiplyScalar(0.5);
    hand?.add(p);
    hands[s] = p;
  }

  const fx = { walk: 0, pull: 0, wave: 0, reach: 0, hug: 0 };
  // estirar un brazo (dar la mano) y abrazar: para armar cuadros sin el reloj del juego (ver fijar())
  let reachSide = 1;
  let reachDir = [0.8, -0.58, 0.14];
  let hugAlto = 0; // en el abrazo: + los brazos por encima (por los hombros del otro), − por debajo (por la cintura)
  let hugCabeza = 0; // en el abrazo: cuánto ladea la cabeza (+ a su izquierda)
  const phase = model === 'lila' ? 1.7 : 0;
  let threadSide = 1;
  let waveSide = -1;
  let pullSide = 1;
  let last = null;

  // Huesos que se mueven en código. El mezclador de animaciones solo reescribe un hueso cuando su
  // valor animado cambia (y en la postura quieta nunca cambia), así que antes de cada cuadro se
  // devuelven a la postura limpia; si no, la respiración y los gestos se irían acumulando.
  const touched = [bones.spine, bones.spine1, bones.head, bones.arm[1], bones.arm[-1], bones.fore[1], bones.fore[-1]].filter(Boolean);
  const clean = touched.map((b) => b.quaternion.clone());

  function update(t) {
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last));
    last = t;
    touched.forEach((b, i) => b.quaternion.copy(clean[i]));
    if (walk) {
      const w = fx.walk * WALK_AMOUNT;
      walk.setEffectiveWeight(w);
      idle.setEffectiveWeight(1 - w);
    }
    mixer.update(dt);
    touched.forEach((b, i) => clean[i].copy(b.quaternion));

    // Respira, mira alrededor y se mece un poquito
    const still = 1 - fx.walk;
    turnBone(root, bones.spine1, X, Math.sin(t * 1.6 + phase) * 0.03);
    turnBone(root, bones.spine, Z, Math.sin(t * 0.9 + phase) * 0.025 * still);
    turnBone(root, bones.head, Y, Math.sin(t * 0.5 + phase) * 0.16 * still);
    turnBone(root, bones.head, Z, Math.sin(t * 0.75 + phase) * 0.06);

    // Jalar el hilo: se echa un poco atrás y tira con el brazo
    if (fx.pull > 0) {
      const s = pullSide;
      turnBone(root, bones.spine, X, -0.16 * fx.pull);
      aim(root, bones.arm[s], bones.fore[s], dir(s * 0.32, -0.78, -0.5), fx.pull);
      aim(root, bones.fore[s], bones.hand[s], dir(s * 0.15, -0.55, 0.42), fx.pull);
    }
    // Saludar: brazo arriba y la mano de lado a lado
    if (fx.wave > 0) {
      const s = waveSide;
      const sway = Math.sin(t * 13) * 0.34;
      aim(root, bones.arm[s], bones.fore[s], dir(s * 0.66, 0.66, 0.3), fx.wave);
      aim(root, bones.fore[s], bones.hand[s], dir(s * (0.16 + sway), 1, 0.28), fx.wave);
      turnBone(root, bones.head, Z, -s * 0.12 * fx.wave);
    }
    // Dar la mano: un brazo estirado hacia reachDir
    if (fx.reach > 0) {
      const s = reachSide;
      aim(root, bones.arm[s], bones.fore[s], dir(...reachDir), fx.reach);
      aim(root, bones.fore[s], bones.hand[s], dir(...reachDir), fx.reach);
    }
    // Abrazar: se inclina hacia el otro (que está adelante), los brazos lo rodean y la cabeza se ladea
    if (fx.hug > 0) {
      const h = fx.hug;
      turnBone(root, bones.spine, X, 0.12 * h);
      turnBone(root, bones.spine1, X, 0.06 * h);
      for (const s of [1, -1]) {
        aim(root, bones.arm[s], bones.fore[s], dir(s * 0.55, hugAlto * 0.45, 0.85), h);
        aim(root, bones.fore[s], bones.hand[s], dir(-s * 0.55, hugAlto * 0.25, 0.85), h);
      }
      turnBone(root, bones.head, Z, hugCabeza * h);
      turnBone(root, bones.head, X, 0.1 * h);
    }
  }

  return {
    group: facing,
    height: HEIGHT,
    label: 'Saludar',
    lights: [],
    isDoll: true,
    facing,
    // Mano que sostiene el hilo (+1 izquierda, -1 derecha); saluda con la otra.
    set threadSide(s) {
      threadSide = s;
      waveSide = -s;
      pullSide = s;
    },
    get threadSide() {
      return threadSide;
    },
    hand: (side = threadSide) => hands[side],
    update,
    // Estira un brazo (+1 izquierdo, -1 derecho) hacia `d` = [x, y, z] (espacio del muñeco), por ejemplo para
    // darle la mano al otro en una foto. Se hace sobre la postura quieta; el próximo update() lo devuelve.
    alcanzar(side, d) {
      aim(root, bones.arm[side], bones.fore[side], dir(...d));
      aim(root, bones.fore[side], bones.hand[side], dir(...d));
      root.updateMatrixWorld(true);
    },
    // Fija los gestos a mano (0..1) para dibujar cuadros fuera del juego; después se llama update(t).
    //   { walk, reach, ladoMano, dirMano, hug, alto, cabeza }
    fijar({ walk = 0, reach = 0, ladoMano = reachSide, dirMano = reachDir, hug = 0, alto = hugAlto, cabeza = hugCabeza } = {}) {
      gsap.killTweensOf(fx);
      Object.assign(fx, { walk, reach, hug, wave: 0, pull: 0 });
      reachSide = ladoMano;
      reachDir = dirMano;
      hugAlto = alto;
      hugCabeza = cabeza;
    },
    body,
    wave(side = waveSide) {
      waveSide = side;
      gsap.killTweensOf(fx, 'wave');
      return gsap
        .timeline()
        .to(fx, { wave: 1, duration: 0.3, ease: 'power2.out' })
        .to(fx, { wave: 0, duration: 0.45, ease: 'power2.inOut' }, '+=1.15');
    },
    pull(side = threadSide) {
      pullSide = side;
      gsap.killTweensOf(fx, 'pull');
      return gsap
        .timeline()
        .to(fx, { pull: 1, duration: 0.16, ease: 'power3.out' })
        .to(fx, { pull: 0, duration: 0.55, ease: 'power2.inOut' }, '+=0.2');
    },
    turn(angle, duration = 0.5) {
      return gsap.to(facing.rotation, { y: angle, duration, ease: 'power2.inOut', overwrite: true });
    },
    walk(on) {
      return gsap.to(fx, { walk: on ? 1 : 0, duration: on ? 0.3 : 0.4, ease: 'sine.inOut', overwrite: 'auto' });
    },
    hop(h = 0.14) {
      return gsap
        .timeline()
        .to(body.position, { y: h, duration: 0.18, ease: 'power2.out' })
        .to(body.position, { y: 0, duration: 0.45, ease: 'bounce.out' });
    },
    tap() {
      this.wave();
    },
  };
}
