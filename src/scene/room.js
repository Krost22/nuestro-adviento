import * as THREE from 'three';
import gsap from 'gsap';
import { hop, wobble, spin, shootingStar } from './interactions.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rugTexture, ginghamTexture, softDotTexture, seeded } from './textures.js';
import { woodFloorMaps, wallpaperMaps, needleCardTexture, nightSkyTexture, cartagenaCityTexture, fabric, goldMaterial } from './pbr.js';
import { drapedCloth, tiedCurtain, turnedLeg, bellShade } from './geom.js';
import { createRibbonMaterial } from '../box/ribbonMaterial.js';
import { isMobile, tier } from './stage.js';
import { createBulbs, pointsAlong } from './bulbs.js';
import { createTableDecor, createGreenery } from './tableDecor.js';
import { makeBow } from '../box/bow.js';
import { starShape, extrude } from './kit.js';
import { createGlints } from '../fx/glints.js';

export const FLOOR_Y = -7.5; // La mesa mide 75 cm; la superficie está en y = 0.
export const ROOM = { minX: -19, maxX: 19, minZ: -17, maxZ: 19, height: 24 };
const CEIL = FLOOR_Y + ROOM.height;
const RAIL = -3.3; // altura del zócalo (madera pintada abajo, papel tapiz arriba)
const WIN = { w: 14, h: 7, cy: 4.6, frame: 0.35, depth: 0.9 };
const TILE = 3.2; // tamaño del papel tapiz en unidades

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function repeatTexture(t, rx, ry) {
  const c = t.clone();
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

function shadowed(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

// ---------- Luces ----------
function buildLights(scene) {
  RectAreaLightUniformsLib.init();
  const lights = [];
  const add = (l) => {
    scene.add(l);
    lights.push(l);
    return l;
  };

  add(new THREE.HemisphereLight('#ffd2e2', '#1a0c14', 0.08));

  // Luz principal suave desde adelante a la izquierda (como una foto de producto)
  const key = add(new THREE.SpotLight('#ffe6d2', 260, 0, 0.42, 1, 2));
  key.position.set(-7, 9, 10);
  key.target.position.set(0, 0.6, 0);
  scene.add(key.target);

  // Relleno rosado suave desde el frente (rebote de las paredes)
  add(new THREE.PointLight('#ff9fc6', 3, 0, 2)).position.set(-5, 6, 10);

  // Luz de luna que entra por la ventana
  if (tier.name !== 'low') {
    const moon = add(new THREE.RectAreaLight('#a9b2ff', 3.2, WIN.w, WIN.h));
    moon.position.set(0, WIN.cy, ROOM.minZ - 0.2);
    moon.lookAt(0, WIN.cy - 2, 0);
  }
  return lights;
}

// ---------- Piso, alfombra, paredes, zócalo, techo ----------
function buildShell(scene) {
  const wood = woodFloorMaps();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.maxX - ROOM.minX, ROOM.maxZ - ROOM.minZ),
    new THREE.MeshStandardMaterial({ map: wood.map, normalMap: wood.normalMap, roughnessMap: wood.roughnessMap, roughness: 1, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR_Y, (ROOM.minZ + ROOM.maxZ) / 2);
  scene.add(shadowed(floor, false));

  // Alfombra redonda de felpa
  const rugMat = fabric('#ffffff', { map: rugTexture(), sheen: '#ffd6e6', roughness: 0.95, normalScale: 0.6, repeat: 10 });
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, 0.09, 128), rugMat);
  rug.position.y = FLOOR_Y + 0.045;
  scene.add(shadowed(rug, false));

  const wp = wallpaperMaps();
  const wallpaper = (w, h) =>
    new THREE.MeshStandardMaterial({ map: repeatTexture(wp.map, w / TILE, h / TILE), normalMap: repeatTexture(wp.normalMap, w / TILE, h / TILE), normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.9 });
  const paint = new THREE.MeshStandardMaterial({ color: '#f3e2e6', roughness: 0.55 });
  const upperH = CEIL - RAIL;
  const lowerH = RAIL - FLOOR_Y;
  const W = ROOM.maxX - ROOM.minX;
  const D = ROOM.maxZ - ROOM.minZ;

  // Pared del fondo con el hueco de la ventana
  const back = new THREE.Shape();
  back.moveTo(ROOM.minX, RAIL);
  back.lineTo(ROOM.maxX, RAIL);
  back.lineTo(ROOM.maxX, CEIL);
  back.lineTo(ROOM.minX, CEIL);
  back.lineTo(ROOM.minX, RAIL);
  const hw = WIN.w / 2 + WIN.frame;
  const hole = new THREE.Path();
  hole.moveTo(-hw, WIN.cy - WIN.h / 2 - WIN.frame);
  hole.lineTo(-hw, WIN.cy + WIN.h / 2 + WIN.frame);
  hole.lineTo(hw, WIN.cy + WIN.h / 2 + WIN.frame);
  hole.lineTo(hw, WIN.cy - WIN.h / 2 - WIN.frame);
  hole.lineTo(-hw, WIN.cy - WIN.h / 2 - WIN.frame);
  back.holes.push(hole);
  // (ShapeGeometry usa coordenadas del mundo como UV: una repetición cada TILE unidades)
  const backWall = new THREE.Mesh(new THREE.ShapeGeometry(back), wallpaper(1, 1));
  backWall.position.z = ROOM.minZ;
  scene.add(shadowed(backWall, false));

  // Las otras tres paredes (arriba papel tapiz, abajo madera pintada)
  const walls = [
    { len: W, pos: [0, ROOM.maxZ], rotY: Math.PI },
    { len: D, pos: [ROOM.minX, (ROOM.minZ + ROOM.maxZ) / 2], rotY: Math.PI / 2, axis: 'x' },
    { len: D, pos: [ROOM.maxX, (ROOM.minZ + ROOM.maxZ) / 2], rotY: -Math.PI / 2, axis: 'x' },
  ];
  for (const w of walls) {
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(w.len, upperH), wallpaper(w.len, upperH));
    const [px, pz] = w.pos;
    upper.position.set(w.axis ? px : 0, RAIL + upperH / 2, w.axis ? pz : pz);
    if (w.axis) upper.position.x = px;
    upper.rotation.y = w.rotY;
    scene.add(shadowed(upper, false));
  }

  // Zócalo: paneles con molduras en las cuatro paredes (todo en una sola malla)
  const parts = [];
  const wallDefs = [
    { len: W, origin: v3(0, 0, ROOM.minZ), rotY: 0 },
    { len: W, origin: v3(0, 0, ROOM.maxZ), rotY: Math.PI },
    { len: D, origin: v3(ROOM.minX, 0, (ROOM.minZ + ROOM.maxZ) / 2), rotY: Math.PI / 2 },
    { len: D, origin: v3(ROOM.maxX, 0, (ROOM.minZ + ROOM.maxZ) / 2), rotY: -Math.PI / 2 },
  ];
  const m4 = new THREE.Matrix4();
  for (const w of wallDefs) {
    const place = (geo, x, y, z) => {
      geo.translate(x, y, z);
      m4.makeRotationY(w.rotY).setPosition(w.origin);
      geo.applyMatrix4(m4);
      parts.push(geo);
    };
    place(new THREE.PlaneGeometry(w.len, lowerH), 0, FLOOR_Y + lowerH / 2, 0.01);
    place(new THREE.BoxGeometry(w.len, 0.22, 0.16), 0, RAIL, 0.08); // riel
    place(new THREE.BoxGeometry(w.len, 0.12, 0.22), 0, RAIL + 0.13, 0.11);
    place(new THREE.BoxGeometry(w.len, 0.95, 0.14), 0, FLOOR_Y + 0.48, 0.07); // guardaescoba
    place(new THREE.BoxGeometry(w.len, 0.45, 0.32), 0, CEIL - 0.22, 0.16); // cornisa
    const panelW = 3.0;
    const gap = 0.7;
    const n = Math.floor((w.len - gap) / (panelW + gap));
    const start = -((n * (panelW + gap) - gap) / 2) + panelW / 2;
    for (let i = 0; i < n; i++) {
      const cx = start + i * (panelW + gap);
      const y0 = FLOOR_Y + 1.35;
      const y1 = RAIL - 0.55;
      const t = 0.09;
      place(new THREE.BoxGeometry(panelW, t, 0.07), cx, y1, 0.04);
      place(new THREE.BoxGeometry(panelW, t, 0.07), cx, y0, 0.04);
      place(new THREE.BoxGeometry(t, y1 - y0, 0.07), cx - panelW / 2, (y0 + y1) / 2, 0.04);
      place(new THREE.BoxGeometry(t, y1 - y0, 0.07), cx + panelW / 2, (y0 + y1) / 2, 0.04);
    }
  }
  const trimmed = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  trimmed.forEach((g) => {
    g.deleteAttribute('uv');
  });
  scene.add(shadowed(new THREE.Mesh(mergeGeometries(trimmed), paint), false));

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: '#2a1620', roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, CEIL, (ROOM.minZ + ROOM.maxZ) / 2);
  scene.add(ceiling);
}

// ---------- Lámpara colgante (de donde sale la luz principal) ----------
function buildPendant(scene) {
  // Pivote en el techo: la lámpara, su luz y su haz cuelgan de aquí y se mecen juntos.
  const pivot = new THREE.Group();
  pivot.position.set(0, CEIL, 0.4);
  scene.add(pivot);
  const g = new THREE.Group();
  g.position.set(0, 11.2 - CEIL, 0);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, CEIL - 12.4, 8), new THREE.MeshStandardMaterial({ color: '#2b1a20', roughness: 0.6 }));
  cord.position.y = (CEIL - 12.4) / 2 + 1.2;
  g.add(cord);
  const shade = new THREE.Mesh(bellShade(), new THREE.MeshStandardMaterial({ color: '#f6c9d6', roughness: 0.7, side: THREE.DoubleSide, emissive: '#ffb98a', emissiveIntensity: 0.35 }));
  g.add(shade);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.035, 8, 64), goldMaterial()).rotateX(Math.PI / 2).translateZ(0.2));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 2) }));
  bulb.position.y = 0.1;
  g.add(bulb);
  pivot.add(g);

  // La luz principal sale del bombillo, con sombras suaves
  const light = new THREE.SpotLight('#ffd9b6', 420, 0, 0.5, 0.85, 2);
  light.position.set(0, 11.2 - CEIL, 0);
  light.target.position.set(0, 0.2 - CEIL, -0.2);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(tier.shadowSize);
  light.shadow.radius = 5;
  light.shadow.bias = -0.00015;
  light.shadow.normalBias = 0.025;
  light.shadow.camera.near = 3;
  light.shadow.camera.far = 22;
  pivot.add(light, light.target);

  // Haz de luz (volumen suave) bajo la lámpara
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 5.2, 10.6, 48, 1, true),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(1.0, 0.78, 0.6) }, uStrength: { value: 0.035 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying float vFacing;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          vFacing = abs(dot(n, normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec2 vUv;
        varying float vFacing;
        void main() {
          float fall = pow(vUv.y, 1.7);
          float soft = pow(vFacing, 1.4);
          gl_FragColor = vec4(uColor * fall * soft * uStrength, 1.0);
        }`,
    })
  );
  beam.position.set(0, 11.2 - 5.3 - 0.1 - CEIL, 0);
  pivot.add(beam);
  return { pivot, shade, light, beam };
}

// ---------- Mesa con mantel que cae con pliegues ----------
function buildTable(scene) {
  const woodMat = new THREE.MeshPhysicalMaterial({ color: '#5a3324', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const legGeo = turnedLeg(7.1);
  for (const [x, z] of [[-5.8, -3.8], [5.8, -3.8], [-5.8, 3.8], [5.8, 3.8]]) {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(x, FLOOR_Y, z);
    scene.add(shadowed(leg));
  }
  const top = new THREE.Mesh(new RoundedBoxGeometry(13, 0.36, 9, 4, 0.12), woodMat);
  top.position.y = -0.2;
  scene.add(shadowed(top));

  const gingham = ginghamTexture([1, 1]);
  const clothMat = fabric('#ffffff', { map: gingham, sheen: '#ffe3ec', roughness: 0.9, normalScale: 0.5, repeat: 3 });
  clothMat.side = THREE.DoubleSide;
  const cloth = drapedCloth({ width: 13.6, depth: 9.6, radius: 0.25, drop: 1.7, seed: 2 });
  const clothTop = new THREE.Mesh(cloth.top, clothMat);
  clothTop.position.y = 0.0;
  scene.add(shadowed(clothTop, false));
  scene.add(shadowed(new THREE.Mesh(cloth.skirt, clothMat)));

  // Camino de mesa de terciopelo verde con ribete dorado
  const velvet = new THREE.MeshPhysicalMaterial({ color: '#1d5a44', roughness: 0.75, sheen: 1, sheenColor: new THREE.Color('#7fe0b0'), sheenRoughness: 0.45 });
  const runner = new THREE.Mesh(new RoundedBoxGeometry(13.9, 0.04, 4.4, 2, 0.015), velvet);
  runner.position.y = 0.02;
  scene.add(shadowed(runner, false));
  for (const z of [-2.2, 2.2]) {
    const edge = new THREE.Mesh(new RoundedBoxGeometry(13.9, 0.05, 0.12, 2, 0.02), goldMaterial({ roughness: 0.3 }));
    edge.position.set(0, 0.03, z);
    scene.add(edge);
  }
}

// ---------- Ventana empotrada con la ciudad en capas (profundidad real) ----------
function buildWindow(scene) {
  const { w: W, h: H, cy, frame: t, depth } = WIN;
  const z = ROOM.minZ;
  const paint = new THREE.MeshStandardMaterial({ color: '#f6ebe8', roughness: 0.5 });

  // Capas del paisaje detrás de la pared
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), new THREE.MeshBasicMaterial({ map: nightSkyTexture(), color: new THREE.Color(1.25, 1.25, 1.3) }));
  sky.position.set(0, 18, z - 100);
  scene.add(sky);
  // Estrellas que titilan sobre la ciudad
  const starRnd = seeded(8);
  const stars = createGlints(
    Array.from({ length: 90 }, () => v3((starRnd() - 0.5) * 110, 12 + starRnd() * 45, z - 96)),
    { size: 2.4, rate: 0.22, always: 0.35, bright: 1.5, color: '#ffeef6' }
  );
  stars.frustumCulled = false;
  scene.add(stars);
  // La ciudad queda lejos, al otro lado de la bahía (40 unidades detrás de la pared)
  const city = new THREE.Mesh(new THREE.PlaneGeometry(104, 52), new THREE.MeshBasicMaterial({ map: cartagenaCityTexture(), transparent: true, depthWrite: false, color: new THREE.Color(1.35, 1.3, 1.3) }));
  city.position.set(0, 3.6, z - 40);
  scene.add(city);

  // Hueco de la pared (jambas), marco, parteluces y vidrio
  const reveal = [
    [0.1, H + t * 2, depth, -(W / 2 + t), cy],
    [0.1, H + t * 2, depth, W / 2 + t, cy],
    [W + t * 2 + 0.1, 0.1, depth, 0, cy + H / 2 + t],
    [W + t * 2 + 0.1, 0.1, depth, 0, cy - H / 2 - t],
  ];
  for (const [bw, bh, bd, bx, by] of reveal) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), paint);
    m.position.set(bx, by, z - bd / 2);
    scene.add(shadowed(m, false));
  }
  const frameZ = z - depth * 0.62;
  const bars = [
    [W + t * 2, t, 0, cy + H / 2 + t / 2],
    [W + t * 2, t, 0, cy - H / 2 - t / 2],
    [t, H, -W / 2 - t / 2, cy],
    [t, H, W / 2 + t / 2, cy],
    [0.18, H, 0, cy],
    [W, 0.16, 0, cy + H * 0.14],
  ];
  for (const [fw, fh, fx, fy] of bars) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(fw, fh, 0.24, 2, 0.04), paint);
    bar.position.set(fx, fy, frameZ);
    scene.add(bar);
  }
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.1, envMapIntensity: 1.6, depthWrite: false })
  );
  glass.position.set(0, cy, frameZ - 0.05);
  scene.add(glass);

  // Alféizar de adentro
  const sillTop = cy - H / 2 - t + 0.12;
  const sill = new THREE.Mesh(new RoundedBoxGeometry(W + 2.4, 0.26, 1.5, 3, 0.06), paint);
  sill.position.set(0, sillTop - 0.13, z + 0.6);
  scene.add(shadowed(sill));

  // Barra de cortinas con remates dorados
  const rodY = cy + H / 2 + 2.0;
  const gold = goldMaterial();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, W + 9, 16), gold);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, rodY, z + 0.9);
  scene.add(rod);
  for (const s of [-1, 1]) {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), gold);
    finial.position.set(s * (W / 2 + 4.6), rodY, z + 0.9);
    scene.add(finial);
  }

  // Cortinas largas recogidas con un moño. Al tocarlas se mecen (onda en el shader).
  const curtainH = rodY - FLOOR_Y - 0.1;
  const curtains = [];
  const tieBows = [];
  const time = { value: 0 };
  for (const side of [-1, 1]) {
    const curtainMat = fabric('#e7a1b8', { sheen: '#ffd9e6', roughness: 0.92, normalScale: 0.4, repeat: 2.5 });
    curtainMat.side = THREE.DoubleSide;
    const wave = { value: 0 };
    curtainMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWave = wave;
      shader.uniforms.uTime = time;
      shader.vertexShader =
        'uniform float uWave;\nuniform float uTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float sway = uWave * smoothstep(0.0, 12.0, uv.y);
          transformed.z += sin(uv.x * 1.7 + uTime * 5.0 - uv.y * 0.28) * sway;
          transformed.x += sin(uTime * 3.2 + uv.y * 0.22) * sway * 0.3;`
        );
    };
    curtainMat.customProgramCacheKey = () => 'curtain-wave';
    const curtain = new THREE.Mesh(tiedCurtain({ width: 4.6, height: curtainH, side }), curtainMat);
    curtains.push({ mesh: curtain, wave });
    curtain.position.set(side * (W / 2 - 0.4), rodY - 0.1, z + 1.0);
    scene.add(shadowed(curtain, true, true));
    const tieY = rodY - 0.1 - curtainH * 0.58;
    const bow = makeBow(new THREE.MeshPhysicalMaterial({ color: '#d84f86', roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#ffc2da') }), 1.1, { tails: 'hanging' });
    bow.group.position.set(side * (W / 2 - 0.4 + 4.6 * 0.86), tieY, z + 1.45);
    scene.add(bow.group);
    tieBows.push(bow);
  }

  // Guirnalda de bombillitos sobre la ventana
  const pts = [];
  for (let i = 0; i < 52; i++) {
    const u = i / 51;
    pts.push(v3(-12 + u * 24, rodY + 0.9 - Math.sin(u * Math.PI * 3) ** 2 * 1.2, z + 0.5));
  }
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.02, 5), new THREE.MeshStandardMaterial({ color: '#3d2a1f', roughness: 0.6 }));
  scene.add(cable);
  const bulbs = createBulbs(pts.map((p) => p.clone().add(v3(0, -0.12, 0))), 0.11);
  scene.add(bulbs.mesh);

  // Guirnalda de pino en el alféizar, con moño rosado y lucecitas
  const garlandCurve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => v3(-8 + i * 2, sillTop + 0.15 - Math.sin((i / 8) * Math.PI * 4) ** 2 * 0.3, z + 0.95)));
  const garland = createGreenery([garlandCurve], { density: 46, needleLen: 0.4, twig: false, seed: 77 });
  scene.add(garland);
  const garlandBulbs = createBulbs(pointsAlong(garlandCurve, 30, v3(0, 0.05, 0.22)), 0.07, { colors: ['#ffe2a8', '#ff8fbf', '#fff3dc'] });
  scene.add(garlandBulbs.mesh);
  const bow = makeBow(new THREE.MeshPhysicalMaterial({ color: '#f07aa6', roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#ffd0e2') }), 1.3, { tails: 'hanging' });
  bow.group.position.set(0, sillTop + 0.05, z + 1.35);
  scene.add(bow.group);

  // Nieve afuera, entre la ventana y la ciudad (se mueve con profundidad)
  const flakes = tier.name === 'low' ? 160 : 420;
  const snowPos = new Float32Array(flakes * 3);
  const seeds = Array.from({ length: flakes }, () => [Math.random() * 50 - 25, Math.random() * 30, z - 1.2 - Math.random() * 12, 0.25 + Math.random() * 0.5, Math.random() * 10]);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: softDotTexture(), size: 0.16, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.9 }));
  snow.frustumCulled = false;
  scene.add(snow);

  return {
    glass,
    cable,
    bulbs,
    garland,
    garlandBulbs,
    sillBow: bow,
    curtains,
    tieBows,
    z,
    update(t) {
      time.value = t;
      bulbs.update(t);
      garlandBulbs.update(t);
      seeds.forEach(([sx, sy, sz, speed, ph], i) => {
        const y = (((sy - t * speed) % 30) + 30) % 30;
        snowPos[i * 3] = sx + Math.sin(t * 0.6 + ph) * 0.35;
        snowPos[i * 3 + 1] = -6 + y;
        snowPos[i * 3 + 2] = sz;
      });
      snowGeo.attributes.position.needsUpdate = true;
    },
  };
}

// ---------- Apliques de pared a los lados de la ventana ----------
function buildSconces(scene) {
  const gold = goldMaterial();
  const items = [];
  for (const s of [-1, 1]) {
    const shadeMat = new THREE.MeshStandardMaterial({ color: '#fff0ea', roughness: 0.8, side: THREE.DoubleSide, emissive: '#ffb47a', emissiveIntensity: 0.9 });
    const g = new THREE.Group();
    g.position.set(s * 12.4, 6.0, ROOM.minZ + 0.05);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32).rotateX(Math.PI / 2), gold));
    const arm = new THREE.CatmullRomCurve3([v3(0, 0, 0.04), v3(0, -0.25, 0.4), v3(0, 0.1, 0.75)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 24, 0.035, 8), gold));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 0.62, 40, 1, true), shadeMat);
    shade.position.set(0, 0.5, 0.75);
    g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 2) }));
    bulb.position.set(0, 0.35, 0.75);
    g.add(bulb);
    scene.add(g);
    let light = null;
    if (tier.name !== 'low') {
      light = new THREE.PointLight('#ffc48a', 26, 0, 2);
      light.position.set(s * 12.4, 6.6, ROOM.minZ + 1.1);
      scene.add(light);
    }
    items.push({ group: g, shade, shadeMat, bulb, light, on: true });
  }
  return items;
}

// ---------- Cuadro en la pared (aquí puede ir una foto de ustedes) ----------
function paintingTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 720;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#f7c59f');
  sky.addColorStop(0.45, '#f29bb6');
  sky.addColorStop(0.62, '#a46aa6');
  sky.addColorStop(1, '#3b2654');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 720);
  const sun = g.createRadialGradient(700, 330, 10, 700, 330, 160);
  sun.addColorStop(0, 'rgba(255, 244, 214, 1)');
  sun.addColorStop(0.3, 'rgba(255, 214, 170, 0.8)');
  sun.addColorStop(1, 'rgba(255, 214, 170, 0)');
  g.fillStyle = sun;
  g.fillRect(500, 150, 400, 400);
  g.fillStyle = '#5a3a6e';
  g.fillRect(0, 430, 1024, 290);
  g.fillStyle = 'rgba(255, 220, 200, 0.4)';
  for (let i = 0; i < 40; i++) g.fillRect(640 + Math.random() * 120, 440 + Math.random() * 200, 30 + Math.random() * 60, 3);
  // Muralla y pareja sentada mirando el atardecer
  g.fillStyle = '#2e1d33';
  g.fillRect(0, 520, 1024, 200);
  for (let x = 0; x < 1024; x += 60) g.fillRect(x, 500, 34, 22);
  const person = (x, hair) => {
    g.beginPath();
    g.arc(x, 445, 17, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(x - 24, 520);
    g.quadraticCurveTo(x - 22, 462, x, 462);
    g.quadraticCurveTo(x + 22, 462, x + 24, 520);
    g.fill();
    if (hair) {
      g.beginPath();
      g.ellipse(x - 4, 452, 20, 26, 0.2, 0, Math.PI * 2);
      g.fill();
    }
  };
  person(470, true);
  person(515, false);
  g.fillStyle = '#ff7fae';
  g.beginPath();
  g.moveTo(492, 410);
  g.bezierCurveTo(492, 396, 474, 396, 474, 410);
  g.bezierCurveTo(474, 420, 492, 430, 492, 436);
  g.bezierCurveTo(492, 430, 510, 420, 510, 410);
  g.bezierCurveTo(510, 396, 492, 396, 492, 410);
  g.fill();
  // Textura de pincel
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`;
    g.fillRect(Math.random() * 1024, Math.random() * 720, 2 + Math.random() * 10, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function buildPainting(scene) {
  // Cuelga de un clavo: el pivote está arriba, en el clavo.
  const pivot = new THREE.Group();
  pivot.position.set(ROOM.minX + 0.08, 5.2 + 3.3, 2.5);
  pivot.rotation.y = Math.PI / 2;
  scene.add(pivot);
  const nail = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), goldMaterial());
  nail.position.z = 0.05;
  pivot.add(nail);
  const wire = new THREE.CatmullRomCurve3([v3(-2.6, -0.62, 0.1), v3(0, 0, 0.08), v3(2.6, -0.62, 0.1)], false, 'catmullrom', 0);
  pivot.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 30, 0.012, 5), new THREE.MeshStandardMaterial({ color: '#8a7a6a', metalness: 0.6, roughness: 0.4 })));
  const g = new THREE.Group();
  g.position.y = -3.3;
  pivot.add(g);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.2), new THREE.MeshStandardMaterial({ map: paintingTexture(), roughness: 0.75 }));
  art.position.z = 0.09;
  const mat = new THREE.Mesh(new RoundedBoxGeometry(7.0, 5.2, 0.08, 2, 0.02), new THREE.MeshStandardMaterial({ color: '#fbf3ea', roughness: 0.9 }));
  mat.position.z = 0.04;
  g.add(art, mat);
  const gold = goldMaterial({ roughness: 0.28 });
  for (const [w, h, x, y] of [[7.6, 0.32, 0, 2.75], [7.6, 0.32, 0, -2.75], [0.32, 5.8, 3.65, 0], [0.32, 5.8, -3.65, 0]]) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.28, 3, 0.1), gold);
    bar.position.set(x, y, 0.12);
    g.add(bar);
  }
  g.traverse((o) => o.isMesh && (o.castShadow = true));
  return { pivot, frame: g };
}

// ---------- Árbol rosado de ramas de pino (tarjetas con transparencia) ----------
function buildTree(scene) {
  const group = new THREE.Group();
  group.position.set(-11.5, FLOOR_Y, -11);
  scene.add(group);
  const rnd = seeded(21);
  const H0 = 1.3;
  const H1 = 11.2;
  const radiusAt = (y) => 4.7 * Math.pow(Math.max(0, 1 - (y - H0) / (H1 - H0)), 0.95) + 0.12;

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 2.2, 14), new THREE.MeshStandardMaterial({ color: '#4a2a1c', roughness: 0.9 }));
  trunk.position.y = 1.1;
  group.add(trunk);
  // Base de mimbre/maceta
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.95, 1.2, 40), new THREE.MeshPhysicalMaterial({ color: '#f3d4dd', roughness: 0.4, clearcoat: 0.6 }));
  pot.position.y = 0.6;
  group.add(shadowed(pot));

  // Núcleo oscuro para que no se vea a través
  const core = new THREE.Mesh(new THREE.ConeGeometry(4.1, H1 - H0, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#9c4466', roughness: 1, side: THREE.DoubleSide }));
  core.position.y = H0 + (H1 - H0) / 2 - 0.2;
  group.add(core);

  // Ramas: tarjetas curvadas que salen del tronco, con caída hacia abajo
  const cardGeo = new THREE.PlaneGeometry(1, 0.5, 8, 2).translate(0.5, 0, 0).rotateX(-Math.PI / 2);
  const cp = cardGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    cp.setY(i, cp.getY(i) - x * x * 0.22 + Math.abs(cp.getZ(i)) * 0.25);
  }
  cardGeo.computeVertexNormals();
  const cardMat = new THREE.MeshStandardMaterial({ map: needleCardTexture(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 });
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YZX';
  const mats = [];
  for (let y = H0 + 0.2; y < H1; y += 0.3) {
    const r = radiusAt(y);
    const count = Math.max(5, Math.round(r * 4.6 * tier.needleCards + 2));
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + rnd() * 0.6 + y;
      const len = r * (0.95 + rnd() * 0.25) + 0.3;
      dummy.position.set(0, y, 0);
      dummy.rotation.set(-a, -(0.18 + rnd() * 0.22 + (1 - y / H1) * 0.12), (rnd() - 0.5) * 1.3);
      dummy.scale.setScalar(len);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
  }
  const cards = new THREE.InstancedMesh(cardGeo, cardMat, mats.length);
  mats.forEach((m, i) => cards.setMatrixAt(i, m));
  cards.castShadow = true;
  group.add(cards);

  // Lucecitas en espiral
  const bulbPts = [];
  for (let i = 0; i < 110; i++) {
    const u = i / 110;
    const y = H0 + 0.5 + u * (H1 - H0 - 1.2);
    const a = u * Math.PI * 2 * 6.5;
    const r = radiusAt(y) * 0.95;
    bulbPts.push(v3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const bulbs = createBulbs(bulbPts, 0.09, { colors: ['#ffd27a', '#fff3e0', '#ffc070', '#ffe6b0'], min: 2.2, range: 1.6, speed: 1.4 });
  group.add(bulbs.mesh);
  // Destellos de estrella que saltan de vez en cuando entre las luces
  group.add(createGlints(bulbPts.filter((_, i) => i % 2 === 0).map((p) => p.clone().multiplyScalar(1.03)), { size: 0.75, rate: 0.3, bright: 1.6 }));

  // Bolas brillantes (con su tapita dorada)
  const baubleColors = ['#ffffff', '#f7c6d9', '#e7c06a', '#c8285e', '#e9e4f2', '#f2a0bf'];
  const baubleMat = new THREE.MeshPhysicalMaterial({ roughness: 0.12, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.05 });
  const baubles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 24, 16), baubleMat, 46);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.08, 0.09, 10), goldMaterial(), 46);
  for (let i = 0; i < 46; i++) {
    const y = H0 + 0.8 + (i / 46) * (H1 - H0 - 1.8) + rnd() * 0.3;
    const a = i * 2.4 + rnd();
    const r = radiusAt(y) * 0.98 + 0.1;
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.85 + rnd() * 0.4);
    dummy.position.set(Math.cos(a) * r, y - 0.3, Math.sin(a) * r);
    dummy.updateMatrix();
    baubles.setMatrixAt(i, dummy.matrix);
    baubles.setColorAt(i, new THREE.Color(baubleColors[i % baubleColors.length]));
    dummy.position.y += 0.27 * dummy.scale.x;
    dummy.updateMatrix();
    caps.setMatrixAt(i, dummy.matrix);
  }
  group.add(baubles, caps);

  // 24 adornos: aparece uno por cada regalo abierto (estrellitas doradas brillantes)
  const ornGeo = extrude(starShape(0.34, 0.15), 0.08, 0.025);
  const ornMat = new THREE.MeshPhysicalMaterial({ color: '#f2cf6b', metalness: 0.8, roughness: 0.25, emissive: '#c08a20', emissiveIntensity: 0.6, clearcoat: 1 });
  const orn = new THREE.InstancedMesh(ornGeo, ornMat, 24);
  const ornMatrices = [];
  for (let i = 0; i < 24; i++) {
    const y = H0 + 1.0 + rnd() * (H1 - H0 - 2.2);
    const a = rnd() * Math.PI * 2;
    const r = radiusAt(y) * 1.0 + 0.15;
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    dummy.rotation.set(0, Math.PI / 2 - a, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    ornMatrices.push(dummy.matrix.clone());
  }
  group.add(orn);

  // Estrella de la punta, con halo
  const starMat = new THREE.MeshPhysicalMaterial({ color: '#f2cf6b', emissive: '#f2c14e', emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.25, clearcoat: 1 });
  const starMesh = new THREE.Mesh(extrude(starShape(0.85, 0.38), 0.2, 0.06), starMat);
  starMesh.position.set(0, H1 + 0.55, 0);
  group.add(starMesh);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color: new THREE.Color(2.2, 1.7, 0.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.setScalar(3.2);
  halo.position.copy(starMesh.position);
  group.add(halo);

  // Regalos bajo el árbol (con bordes redondeados y moño)
  const presents = [
    { size: [1.7, 1.2, 1.7], pos: [2.6, 0.6, 2.6], color: '#fbe3ec', ribbon: '#c2185b' },
    { size: [1.2, 0.9, 1.2], pos: [0.7, 0.45, 3.5], color: '#d9578a', ribbon: '#e2b955' },
    { size: [1.0, 1.6, 1.0], pos: [3.9, 0.8, 1.0], color: '#fff3e0', ribbon: '#e8799f' },
    { size: [1.4, 0.7, 1.0], pos: [-1.4, 0.35, 3.3], color: '#f2a7c3', ribbon: '#ffffff' },
  ];
  const presentMeshes = [];
  for (const p of presents) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...p.size, 3, 0.06), createRibbonMaterial({ color: p.color, ribbonColor: p.ribbon, ribbonWidth: 0.22 }));
    presentMeshes.push(mesh);
    mesh.position.set(...p.pos);
    mesh.rotation.y = rnd();
    group.add(shadowed(mesh));
    const bow = makeBow(new THREE.MeshPhysicalMaterial({ color: p.ribbon, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#ffffff') }), 0.8);
    bow.group.position.set(0, p.size[1] / 2, 0);
    mesh.add(bow.group);
  }

  const light = new THREE.PointLight('#ffb27a', 85, 0, 2);
  light.position.set(-9.2, 1.5, -8.6);
  scene.add(light);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  return {
    light,
    group,
    bulbs,
    starMesh,
    halo,
    presents: presentMeshes,
    setOrnaments(count, starOn) {
      for (let i = 0; i < 24; i++) {
        ornMatrices[i].decompose(p, q, s);
        orn.setMatrixAt(i, m.compose(p, q, s.setScalar(i < count ? 1 : 0)));
      }
      orn.instanceMatrix.needsUpdate = true;
      starMat.emissiveIntensity = starOn ? 3.5 : 0.6;
      halo.material.opacity = starOn ? 1 : 0.45;
    },
    update(t) {
      bulbs.update(t);
      starMesh.rotation.y = Math.sin(t * 0.6) * 0.3;
      halo.scale.setScalar(3.2 + Math.sin(t * 1.7) * 0.2);
    },
  };
}

// ---------- Polvito dorado flotando dentro del haz de luz ----------
function buildDust(scene) {
  const count = tier.name === 'low' ? 80 : 220;
  const rnd = seeded(5);
  const pos = new Float32Array(count * 3);
  const base = [];
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 5.5;
    base.push([Math.cos(a) * r, 0.6 + rnd() * 10, 0.4 + Math.sin(a) * r, rnd() * 10]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: softDotTexture(), size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.3, 1.0) });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return {
    update(t) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, ph] = base[i];
        pos[i * 3] = x + Math.sin(t * 0.13 + ph) * 0.5;
        pos[i * 3 + 1] = y + Math.sin(t * 0.09 + ph * 2) * 0.6;
        pos[i * 3 + 2] = z + Math.cos(t * 0.11 + ph) * 0.5;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

const PRESENT_LINES = [
  ['Shh…', 'Es para después de Navidad'],
  ['Suena a algo bonito', 'Pero todavía no se abre'],
  ['¡Paciencia!', 'Los regalos de verdad están en la caja'],
  ['Mmm…', 'Algo se mueve adentro'],
];

const bowWiggle = (bow) => {
  wobble(bow.group, { axis: 'z', amp: 0.18, duration: 1.0, cycles: 5 });
  bow.loops.forEach((l, i) =>
    gsap.fromTo(l.scale, { x: 1, y: 1, z: 1 }, { keyframes: [{ x: 1.25, y: 0.8, z: 1.25, duration: 0.12 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.3)' }], delay: i * 0.05 })
  );
};

export function createRoom(scene) {
  const lights = buildLights(scene);
  buildShell(scene);
  const pendant = buildPendant(scene);
  lights.push(pendant.light);
  buildTable(scene);
  const win = buildWindow(scene);
  const sconces = buildSconces(scene);
  sconces.forEach((sc) => sc.light && lights.push(sc.light));
  const painting = buildPainting(scene);
  const tree = buildTree(scene);
  lights.push(tree.light);
  const dust = buildDust(scene);
  const decor = createTableDecor(scene);
  const baseIntensity = lights.map((l) => l.intensity);
  const beamBase = pendant.beam.material.uniforms.uStrength.value;
  let level = 1;
  const applyLights = () => lights.forEach((l, i) => (l.intensity = baseIntensity[i] * level * (l.userData.off ? 0 : 1)));

  // ---------- Todo lo que se puede tocar en el cuarto ----------
  const props = [...decor.props];
  const prop = (target, label, onTap, opts = {}) => props.push({ target, label, onTap, ...opts });

  // Lámpara: se mece, y la luz se mueve sobre la mesa
  prop(pendant.shade, 'Mecer', () => {
    wobble(pendant.pivot, { axis: 'z', amp: 0.13, duration: 7, cycles: 7 });
    wobble(pendant.pivot, { axis: 'x', amp: 0.05, duration: 7, cycles: 7 });
  }, { pad: 0.3, sound: 'creak' });

  // Ventana: pasa una estrella fugaz sobre Cartagena
  prop(win.glass, 'Pedir un deseo', (ctx) => {
    const cam = ctx.camera.position;
    const toPlane = (p) => cam.clone().add(p.clone().sub(cam).multiplyScalar((win.z - 52 - cam.z) / (p.z - cam.z)));
    const a = toPlane(v3(-5.5, WIN.cy + 3.0, win.z));
    const b = toPlane(v3(3.5, WIN.cy + 0.8, win.z));
    shootingStar(scene, a, b, 1.4);
    ctx.toast('Pide un deseo', 'Una estrella fugaz sobre Cartagena');
  }, { pad: 0.05, priority: 0.5, sound: 'wish' });

  // Cortinas: se mecen como con una brisa
  win.curtains.forEach((c) => prop(c.mesh, 'Mecer', () => gsap.fromTo(c.wave, { value: 0.55 }, { value: 0, duration: 3.6, ease: 'power2.out' }), { pad: 0.05, priority: 0.5, sound: 'swish' }));
  win.tieBows.forEach((bow) => prop(bow.group, 'Jalar', () => bowWiggle(bow), { pad: 0.2, priority: 2, sound: 'fwip' }));
  prop(win.sillBow.group, 'Jalar', () => bowWiggle(win.sillBow), { pad: 0.2, priority: 2, sound: 'fwip' });
  prop(win.garland, 'Encender', (ctx) => {
    win.garlandBulbs.chase(2.6);
    ctx.sparkle(win.garland.getWorldPosition(v3(0, 0, 0)).add(v3(0, 1.3, -15.8)), '#ffe2a8', 12, 0.6);
  }, { pad: 0.1, priority: 1, sound: 'chase' });
  prop(win.cable, 'Encender', () => win.bulbs.chase(3), { pad: 0.25, priority: 1, sound: 'chase' });

  // Apliques: se apagan y se encienden
  sconces.forEach((sc) =>
    prop(sc.group, () => (sc.on ? 'Apagar' : 'Encender'), () => {
      sc.on = !sc.on;
      if (sc.light) sc.light.userData.off = !sc.on;
      applyLights();
      sc.bulb.visible = sc.on;
      gsap.to(sc.shadeMat, { emissiveIntensity: sc.on ? 0.9 : 0.04, duration: 0.25 });
      wobble(sc.shade, { axis: 'z', amp: 0.08, duration: 0.6, cycles: 3 });
    }, { pad: 0.3, priority: 2, sound: 'switch' })
  );

  // Cuadro: se balancea en su clavo
  prop(painting.frame, 'Enderezar', (ctx) => {
    wobble(painting.pivot, { axis: 'z', amp: 0.16, duration: 3.2, cycles: 7 });
    ctx.toast('Nuestro atardecer', 'Aquí puede ir una foto de ustedes');
  }, { sound: 'painting' });

  // Árbol: se sacude, las luces hacen una ola y la estrella gira
  prop(tree.group, 'Sacudir', (ctx) => {
    wobble(tree.group, { axis: 'z', amp: 0.035, duration: 1.6, cycles: 6 });
    tree.bulbs.chase(2.8);
    spin(tree.starMesh, { axis: 'y', turns: 2, duration: 1.6 });
    ctx.sparkle(tree.starMesh.getWorldPosition(v3(0, 0, 0)), '#ffd27a', 40, 1.6);
  }, { pad: 0, priority: 0.5, sound: 'tree' });
  tree.presents.forEach((p, i) =>
    prop(p, 'Agitar', (ctx) => {
      wobble(p, { axis: 'z', amp: 0.16, duration: 0.7, cycles: 6 });
      hop(p, 0.25, 0.6);
      const [title, body] = PRESENT_LINES[(i + Math.floor(Math.random() * 4)) % PRESENT_LINES.length];
      ctx.toast(title, body);
    }, { pad: 0.1, priority: 2, sound: 'rattle' })
  );

  return {
    tree,
    props,
    shadowLight: pendant.light,
    // 1 = luz normal, 0.2 = casi a oscuras (para la animación final)
    setLightLevel(k) {
      level = k;
      applyLights();
      pendant.beam.material.uniforms.uStrength.value = beamBase * k;
    },
    get lightLevel() {
      return level;
    },
    update(t) {
      win.update(t);
      tree.update(t);
      dust.update(t);
      decor.update(t);
    },
  };
}
