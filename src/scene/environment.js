import * as THREE from 'three';

// Mapa de entorno hecho a mano: un "estudio" con paneles de luz que imitan el cuarto
// (la ventana fría, las velas cálidas, el techo suave). Da reflejos realistas al satín,
// el oro, el vidrio y la cerámica sin descargar ningún HDRI.
export function createEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1c0f18');

  const shell = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#3a2030', side: THREE.BackSide }));
  scene.add(shell);

  // Piso más cálido y oscuro, para que los reflejos de abajo no sean planos
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshBasicMaterial({ color: '#2a1410' }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -8;
  scene.add(floor);

  const panel = (w, h, color, intensity, position, lookAt = new THREE.Vector3()) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.copy(position);
    m.lookAt(lookAt);
    scene.add(m);
  };

  // Techo: caja de luz grande y cálida (luz principal suave)
  panel(18, 12, '#ffe2c8', 2.2, new THREE.Vector3(2, 14, 4));
  // Ventana: luz de luna lila atrás
  panel(14, 7, '#a9b4ff', 1.6, new THREE.Vector3(0, 4, -18));
  // Velas y árbol: manchas cálidas cerca del suelo
  panel(4, 6, '#ffb070', 3.5, new THREE.Vector3(-14, 2, -10));
  panel(3, 3, '#ffc590', 4, new THREE.Vector3(10, 1, 8));
  // Relleno rosado desde el frente (rebote de las paredes)
  panel(24, 10, '#ff9fc6', 0.7, new THREE.Vector3(0, 3, 22));
  // Borde blanco brillante para que el oro y el vidrio tengan un destello
  panel(1.2, 16, '#ffffff', 6, new THREE.Vector3(16, 6, -4));
  panel(16, 0.8, '#ffffff', 4, new THREE.Vector3(-4, 16, -12));

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.035).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return texture;
}
