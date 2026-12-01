import * as THREE from 'three';
import gsap from 'gsap';
import { wobble, hop } from './interactions.js';
import { pieceModel } from '../collection/pieceModels.js';
import { createNotas, abrirNota } from '../ui/nota.js';
import { SONGS } from '../audio/songs.js';

// Cosas del cuarto que no dependen de los regalos, modeladas en Blender (tools/blender):
// el frasco de notas y la radio de villancicos en la mesa, y las medias de V y E en la ventana.
export const KEEPSAKE_MODELS = ['frasco', 'radio', 'medias'];

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// Copia del modelo con sus propios materiales (para prender y apagar sus luces sin afectar a nadie más).
function ownModel(name) {
  const model = pieceModel(name, { fit: false });
  if (!model) return null;
  const own = new Map();
  model.raw.traverse((o) => {
    if (!o.isMesh) return;
    if (!own.has(o.material)) own.set(o.material, o.material.clone());
    o.material = own.get(o.material);
  });
  return { group: model.group, find: (n) => model.raw.getObjectByName(n) };
}

// Vidrio de frasco: casi invisible de frente, más claro en las orillas, y con sus reflejos bien marcados.
function jarGlass() {
  const m = new THREE.MeshPhysicalMaterial({ color: '#cfe0ea', roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7, transparent: true, depthWrite: false });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
      vec3 shine = totalSpecular + (outgoingLight - totalDiffuse - totalSpecular);
      outgoingLight = max(shine, 0.0) + totalDiffuse * (0.05 + 0.55 * rim);
      diffuseColor.a = clamp(0.04 + 0.42 * rim + dot(max(shine, 0.0), vec3(0.3)), 0.0, 0.95);
      #include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'jar-glass';
  return m;
}

// Notas musicales y corazoncitos que salen de la radio.
function glyphTexture(text) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  g.font = '700 70px Georgia, "Times New Roman", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255, 170, 200, 0.9)';
  g.shadowBlur = 12;
  g.fillStyle = '#fff4e2';
  g.fillText(text, 48, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// audio, calendar: los de la página · setBusy: bloquea los toques mientras sale un papelito
// sparkle(posición, color, cuántas, velocidad): chispitas
export function createKeepsakes(scene, { audio, calendar, setBusy, sparkle }) {
  const props = [];
  const updaters = [];
  const prop = (target, label, onTap, opts = {}) => props.push({ target, label, onTap, ...opts });

  // ---------- Frasco de notas ----------
  const jar = ownModel('frasco');
  if (jar) {
    const { group } = jar;
    group.position.set(2.88, 0.005, 3.6);
    group.rotation.y = 0.24;
    scene.add(group);
    const glass = jar.find('vidrio');
    glass.material = jarGlass();
    glass.castShadow = false;
    glass.receiveShadow = false;
    glass.renderOrder = 2;
    const cork = jar.find('tapa');
    const note = jar.find('nota');
    note.visible = false;
    const lights = jar.find('notas').material;
    lights.color.setScalar(1.15);
    const base = lights.emissiveIntensity * 1.35;
    const boost = { value: 0 };
    const notas = createNotas(calendar);
    let open = false;

    async function pull(ctx) {
      if (open) return;
      if (calendar.currentDay === 0) {
        wobble(group, { axis: 'z', amp: 0.05, duration: 0.8 });
        ctx.toast('El frasco de las notas', 'El primer papelito sale el 1 de diciembre');
        return;
      }
      const nueva = notas.sacar();
      if (!notas.salidas.length) return;
      open = true;
      setBusy(true);
      const c0 = cork.position.clone();
      const n0 = note.position.clone();
      const r0 = note.rotation.clone();
      const world = (o) => o.getWorldPosition(v3(0, 0, 0));
      ctx.sound?.('cork', { at: world(cork) });
      note.scale.setScalar(0.55);
      const tl = gsap.timeline();
      tl.to(group.scale, { x: 1.03, y: 0.95, z: 1.03, duration: 0.1, ease: 'power2.out' })
        .to(group.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.4)' })
        .to(cork.position, { y: c0.y + 0.5, duration: 0.34, ease: 'back.out(1.6)' }, 0.1)
        .to(cork.position, { x: c0.x + 0.4, z: c0.z - 0.12, duration: 0.5, ease: 'power2.inOut' }, 0.26)
        .to(cork.rotation, { z: -0.6, duration: 0.5, ease: 'power2.inOut' }, 0.22)
        .to(boost, { value: 1.6, duration: 0.5 }, 0.1)
        .call(() => {
          note.visible = true;
          ctx.sound?.('noteOut', { at: world(note) });
        }, null, 0.42)
        .fromTo(note.position, { x: n0.x, y: 0.62, z: n0.z }, { y: 1.72, z: n0.z + 0.2, duration: 0.95, ease: 'power3.out' }, 0.42)
        .to(note.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.8, ease: 'power2.out' }, 0.42)
        .fromTo(note.rotation, { y: r0.y - Math.PI * 2 }, { y: r0.y, duration: 1.1, ease: 'power2.out' }, 0.42)
        .call(() => ctx.sparkle(world(note), '#ffd27a', 26, 0.9), null, 0.75);
      await new Promise((ok) => setTimeout(ok, 1300));
      await abrirNota(notas, { nueva, sound: (n) => ctx.sound?.(n) });
      gsap
        .timeline({
          onComplete: () => {
            note.visible = false;
            note.position.copy(n0);
            note.rotation.copy(r0);
            open = false;
            setBusy(false);
          },
        })
        .to(note.position, { y: 0.66, z: n0.z, duration: 0.5, ease: 'power2.in' })
        .to(note.rotation, { y: r0.y + Math.PI, duration: 0.5 }, 0)
        .to(note.scale, { x: 0.5, y: 0.5, z: 0.5, duration: 0.5, ease: 'power2.in' }, 0)
        .call(() => (note.visible = false))
        .to(cork.position, { x: c0.x, y: c0.y + 0.4, z: c0.z, duration: 0.34, ease: 'power2.inOut' }, 0.4)
        .to(cork.rotation, { z: 0, duration: 0.34 }, 0.4)
        .to(cork.position, { y: c0.y, duration: 0.2, ease: 'power2.in' }, 0.74)
        .call(() => {
          ctx.sound?.('corkIn', { at: world(cork) });
          ctx.hearts(world(cork).add(v3(0, 0.3, 0)), '#ff5f9a', 6, 0.3);
        }, null, 0.93)
        .to(boost, { value: 0, duration: 0.8 }, 0.5);
    }
    prop(group, () => (notas.pendiente ? 'Sacar' : 'Leer'), pull, { pad: 0.03, priority: 2, front: true });

    // Las lucecitas respiran; si el papelito de hoy no ha salido, brillan más y sueltan una chispita de vez en cuando.
    let next = 6;
    updaters.push((t) => {
      const wait = notas.pendiente && !open;
      const breath = 0.5 + 0.5 * Math.sin(t * (wait ? 2.4 : 1.1));
      lights.emissiveIntensity = base * ((wait ? 1 + breath * 0.7 : 0.95 + breath * 0.15) + boost.value);
      if (wait && t > next) {
        next = t + 5 + Math.random() * 4;
        sparkle(group.position.clone().add(v3((Math.random() - 0.5) * 0.5, 1.1, 0.1)), '#ffdf9a', 7, 0.45);
      } else if (!next) next = t + 3;
    });
  }

  // ---------- Radio ----------
  const radio = ownModel('radio');
  if (radio) {
    const { group } = radio;
    group.position.set(-4.68, 0.005, 0.62);
    group.rotation.y = 0.5;
    scene.add(group);
    const dial = radio.find('dial').material;
    const needle = radio.find('aguja');
    const tuner = radio.find('perilla-der');
    const volume = radio.find('perilla-izq');
    const antenna = radio.find('antena');
    const x0 = needle.position.x;
    const antenna0 = antenna.rotation.z;
    const glow = { value: 0 };
    dial.emissive.set('#ffffff');
    dial.emissiveMap = dial.map; // se ilumina por detrás, con sus números
    const face = dial.color.clone();

    // Pone la aguja, las perillas y la luz según la canción que suena (-1 = apagada).
    const place = (seconds) => {
      const on = audio.song >= 0;
      const k = on ? audio.song / (SONGS.length - 1) : null;
      const to = (obj, vars, ease = 'power2.inOut') => gsap.to(obj, { ...vars, duration: seconds, ease, overwrite: 'auto' });
      if (on) {
        to(needle.position, { x: x0 - 0.195 + 0.39 * k }, 'back.out(1.4)');
        to(tuner.rotation, { z: 2 - 4 * k });
      }
      to(volume.rotation, { z: on ? -0.7 : 2.2 });
      to(glow, { value: on ? 1 : 0 });
    };
    place(0);

    prop(group, () => (audio.song < 0 ? 'Encender' : 'Cambiar'), (ctx) => {
      const n = audio.song + 1 >= SONGS.length ? -1 : audio.song + 1;
      const at = group.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.8, 0.3));
      audio.setSong(n);
      place(0.55);
      ctx.sound?.(n < 0 ? 'radioOff' : 'radioTune', { at });
      wobble(group, { axis: 'z', amp: 0.022, duration: 0.6, cycles: 5 });
      if (n < 0) ctx.toast('Radio apagada', 'Tócala otra vez para encenderla');
      else {
        ctx.toast(SONGS[n].name, audio.muted ? 'Activa el sonido para oírla' : `Sintonizando: ${SONGS[n].station}`);
        ctx.sparkle(at, '#ffd27a', 12, 0.7);
      }
    }, { pad: 0.04, priority: 2, front: true });

    // Notas que salen flotando
    const textures = ['♪', '♫', '♥'].map(glyphTexture);
    const notes = Array.from({ length: 6 }, () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures[0], transparent: true, depthWrite: false, opacity: 0 }));
      s.visible = false;
      scene.add(s);
      return { s, t0: 0, dx: 0, side: 1 };
    });
    let turn = 0;
    const release = (t) => {
      const n = notes[turn++ % notes.length];
      n.s.material.map = textures[turn % 7 === 0 ? 2 : turn % 2];
      n.s.material.needsUpdate = true;
      n.t0 = t;
      n.dx = Math.random() * 0.5 - 0.35;
      n.side = Math.random() < 0.5 ? -1 : 1;
      n.s.visible = true;
    };
    const origin = v3(0, 0, 0);
    let lastBeat = -1;
    let pulse = 0;
    let before = 0;
    updaters.push((t) => {
      const dt = Math.min(0.1, t - before);
      before = t;
      const beat = audio.musicBeat;
      if (beat !== null) {
        const b = Math.floor(beat);
        if (b !== lastBeat) {
          lastBeat = b;
          pulse = 1;
          if (b % 2 === 0) release(t);
        }
      }
      pulse *= Math.exp(-dt * 7);
      group.scale.set(1 + pulse * 0.006, 1 - pulse * 0.012, 1 + pulse * 0.006);
      antenna.rotation.z = antenna0 + Math.sin(t * 9) * pulse * 0.05;
      dial.emissiveIntensity = 0.02 + glow.value * (0.62 + pulse * 0.1 + Math.sin(t * 13) * 0.012);
      dial.color.copy(face).multiplyScalar(0.45 + 0.55 * glow.value);
      origin.set(-0.3, 0.72, 0.36).applyEuler(group.rotation).add(group.position);
      for (const n of notes) {
        if (!n.s.visible) continue;
        const k = (t - n.t0) / 2.6;
        if (k >= 1) {
          n.s.visible = false;
          continue;
        }
        n.s.position.set(origin.x + n.dx + Math.sin(k * 7) * 0.14 * n.side, origin.y + k * 1.5, origin.z + 0.1);
        n.s.material.rotation = Math.sin(k * 6) * 0.3 * n.side;
        n.s.scale.setScalar(0.16 + 0.2 * Math.min(1, k * 4));
        n.s.material.opacity = Math.min(1, k * 6) * (1 - k) * 0.95;
      }
    });
  }

  // ---------- Medias ----------
  const socks = ownModel('medias');
  if (socks) {
    const { group } = socks;
    group.position.set(0, -0.04, -15.47); // colgadas del borde de la ventana
    scene.add(group);
    const ITEMS = [
      ['osito', 'Se asoma un osito: vino a acompañarte'],
      ['galleta', 'Una galleta de jengibre, con sonrisa y todo'],
      ['regalo', 'Un regalito que todavía no se abre'],
      ['paleta', 'Una paleta para endulzar el día'],
      ['sobre', 'Una carta con sello de corazón'],
    ].map(([name, line]) => {
      const node = socks.find(`cosa-${name}`);
      node.removeFromParent();
      return { node, line };
    });
    for (const [name, title, side, shift] of [['media-v', 'La media de V', 1, 0], ['media-e', 'La media de E', -1, 2]]) {
      const sock = socks.find(name);
      const swing = new THREE.Group(); // se mece al tocarla (adentro, la media se mueve apenas sola)
      swing.position.copy(sock.position);
      sock.position.set(0, 0, 0);
      sock.parent.add(swing);
      swing.add(sock);
      const { node, line } = ITEMS[(calendar.today.d + shift) % ITEMS.length];
      const item = node.clone(true);
      item.position.set(-side * 0.5, -0.56, 0.06);
      item.rotation.z = side * 0.07;
      sock.add(item);
      prop(sock, 'Mirar', (ctx) => {
        wobble(swing, { axis: 'z', amp: 0.17, duration: 2.6, cycles: 7 });
        wobble(swing, { axis: 'x', amp: 0.05, duration: 2.6, cycles: 6 });
        hop(item, 0.34, 1.1);
        wobble(item, { axis: 'z', amp: 0.2, duration: 1.2, cycles: 5 });
        ctx.sparkle(item.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.5, 0.4)), '#ffe2a8', 18, 1.4);
        ctx.toast(title, `${line}. Mañana se asoma otra cosa`);
      }, { pad: 0.05, priority: 2, sound: 'stocking' });
      const phase = side * 1.7;
      updaters.push((t) => {
        sock.rotation.z = Math.sin(t * 0.8 + phase) * 0.012;
        sock.rotation.x = Math.sin(t * 0.63 + phase) * 0.01;
      });
    }
  }

  return {
    props,
    update(t) {
      for (const u of updaters) u(t);
    },
  };
}
