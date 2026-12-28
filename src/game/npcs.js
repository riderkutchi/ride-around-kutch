import * as THREE from 'three';

const SARI_COLORS = [0xc2185b, 0x00897b, 0xf57c00, 0x7b1fa2, 0xd32f2f, 0x1976d2];

function createPedestrianMesh(isWoman, colorHex) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xd99b6c, roughness: 0.7 });
  const cloth = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.75 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), skin);
  head.position.y = 1.72;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0x181518 }));
  hair.position.y = 1.75;
  g.add(hair);

  if (isWoman) {
    // Saree silhouette
    const saree = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.38, 12), cloth);
    saree.position.y = 0.78;
    g.add(saree);
  } else {
    // Kurta / shirt + trousers
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.26), cloth);
    top.position.y = 1.16;
    g.add(top);
    const pants = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.78, 0.24), new THREE.MeshStandardMaterial({ color: 0x263238 }));
    pants.position.y = 0.42;
    g.add(pants);
  }

  return g;
}

function createTrafficAuto() {
  const g = new THREE.Group();
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 2.6), new THREE.MeshStandardMaterial({ color: 0x268c51, roughness: 0.45 }));
  lower.position.y = 0.82;
  g.add(lower);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.88, 2.0), new THREE.MeshStandardMaterial({ color: 0xffc629, roughness: 0.45 }));
  top.position.set(0, 1.68, 0.12);
  g.add(top);
  return g;
}

export function spawnCrowdAndTraffic(worldGroup, placeId) {
  const peds = [];
  const traffic = [];

  // Walking pedestrians along sidewalks & plazas
  const pedCount = placeId === 'bhuj' ? 18 : 12;
  for (let i = 0; i < pedCount; i++) {
    const isWoman = i % 2 === 0;
    const mesh = createPedestrianMesh(isWoman, SARI_COLORS[i % SARI_COLORS.length]);
    const side = i % 2 === 0 ? -9.5 : 9.5;
    const x = placeId === 'bhuj' ? side + (Math.random() - 0.5) * 3.5 : (Math.random() - 0.5) * 52;
    const z = -65 + Math.random() * 130;
    mesh.position.set(x, 0, z);
    const dir = Math.random() > 0.5 ? 1 : -1;
    mesh.rotation.y = dir > 0 ? 0 : Math.PI;
    worldGroup.add(mesh);
    peds.push({
      mesh,
      x,
      z,
      dir,
      speed: 1.5 + Math.random() * 1.1,
      cooldown: 0,
      phase: Math.random() * 6,
    });
  }

  // Moving AI Auto Rickshaws cruising on roads
  if (placeId === 'bhuj' || placeId === 'dholavira' || placeId === 'rann') {
    for (let i = 0; i < 4; i++) {
      const auto = createTrafficAuto();
      const laneX = i % 2 === 0 ? -3.0 : 3.0;
      const dir = i % 2 === 0 ? 1 : -1;
      const z = -90 + i * 52;
      auto.position.set(laneX, 0, z);
      auto.rotation.y = dir > 0 ? Math.PI : 0;
      worldGroup.add(auto);
      traffic.push({ mesh: auto, x: laneX, z, dir, speed: 7.5 + (i % 2) * 2.5, cooldown: 0 });
    }
  }

  return { peds, traffic };
}
