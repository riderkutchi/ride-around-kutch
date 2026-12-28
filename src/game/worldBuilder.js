import * as THREE from 'three';
import {
  getAsphaltTexture,
  getFootpathTexture,
  getIndianFacadeTexture,
  getTreeTrunkTexture,
  getSandstoneTexture,
} from './textures.js';

export const TIME_SETTINGS = {
  morning: {
    skyTop: 0x4b8fe2, skyHorizon: 0xffd7b5, fog: 0xd9d8ec,
    sunColor: 0xfff0cc, sunIntensity: 1.5, hemiSky: 0xaad4ff,
    hemiGround: 0x997a66, hemiIntensity: 1.05, sunPos: [90, 55, -110], nightGlow: 0.0,
  },
  noon: {
    skyTop: 0x1f82d6, skyHorizon: 0xa8e0ff, fog: 0xbde4f7,
    sunColor: 0xffffff, sunIntensity: 1.8, hemiSky: 0xc2e6ff,
    hemiGround: 0xc2a888, hemiIntensity: 1.15, sunPos: [40, 130, -50], nightGlow: 0.0,
  },
  sunset: {
    skyTop: 0x35256e, skyHorizon: 0xff9457, fog: 0xd47e6a,
    sunColor: 0xffb36b, sunIntensity: 1.6, hemiSky: 0xffc08c,
    hemiGround: 0x6e4266, hemiIntensity: 1.05, sunPos: [-70, 26, -120], nightGlow: 0.75,
  },
  night: {
    skyTop: 0x070a24, skyHorizon: 0x1e2058, fog: 0x141642,
    sunColor: 0x9dbbff, sunIntensity: 0.75, hemiSky: 0x3b428a,
    hemiGround: 0x1b1a3d, hemiIntensity: 0.75, sunPos: [65, 80, -110], nightGlow: 1.4,
  },
};

export function createSkyDome(timeOfDay) {
  const cfg = TIME_SETTINGS[timeOfDay] || TIME_SETTINGS.sunset;
  const geo = new THREE.SphereGeometry(300, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(cfg.skyTop) },
      bottomColor: { value: new THREE.Color(cfg.skyHorizon) },
    },
    vertexShader: `varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 topColor; uniform vec3 bottomColor; varying vec3 vPos; void main() { float h = normalize(vPos).y; float t = pow(max(h, 0.0), 0.55); gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0); }`,
  });
  return new THREE.Mesh(geo, mat);
}

export function buildKutchWorld(scene, placeId, timeOfDay, anim) {
  const world = new THREE.Group();
  scene.add(world);
  const cfg = TIME_SETTINGS[timeOfDay] || TIME_SETTINGS.sunset;

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(11, 24, 24),
    new THREE.MeshBasicMaterial({ color: timeOfDay === 'night' ? 0xf0f5ff : 0xfff0b3 })
  );
  orb.position.set(cfg.sunPos[0] * 1.4, cfg.sunPos[1] * 1.3, cfg.sunPos[2] * 1.4);
  world.add(orb);

  if (timeOfDay === 'night') {
    const sGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 650; i++) {
      pts.push((Math.random() - 0.5) * 420, 28 + Math.random() * 140, (Math.random() - 0.5) * 420);
    }
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    world.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1 })));
  }

  // Gulmohar / Neem tree with authentic white-red painted trunk & orange-red flowers!
  const trunkMat = new THREE.MeshStandardMaterial({ map: getTreeTrunkTexture(), roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.85 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xe64a19, roughness: 0.7 });

  const addGulmoharTree = (x, z, scale = 1) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.4 * scale, 3.6 * scale, 8), trunkMat);
    trunk.position.y = 1.8 * scale;
    t.add(trunk);

    const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 * scale), leafMat);
    canopy1.position.set(0, 4.4 * scale, 0);
    canopy1.scale.y = 0.68;
    t.add(canopy1);

    const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9 * scale), leafMat);
    canopy2.position.set(1.4 * scale, 4.1 * scale, 0.8 * scale);
    canopy2.scale.y = 0.62;
    t.add(canopy2);

    // Gulmohar orange-red blossom clusters
    [[-1.1, 5.1, 0.7], [1.2, 4.9, -0.6], [0.2, 5.4, -1.0]].forEach(([fx, fy, fz]) => {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * scale), flowerMat);
      fl.position.set(fx * scale, fy * scale, fz * scale);
      t.add(fl);
    });

    t.position.set(x, 0, z);
    world.add(t);
  };

  const addLamp = (x, z) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 6.2, 8), new THREE.MeshStandardMaterial({ color: 0x7a7f8c }));
    pole.position.set(x, 3.1, z);
    world.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0x7a7f8c }));
    arm.position.set(x + (x < 0 ? 0.7 : -0.7), 6.1, z);
    world.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: cfg.nightGlow > 0 ? 0xffd257 : 0xfff8e7 }));
    bulb.position.set(x + (x < 0 ? 1.4 : -1.4), 5.95, z);
    world.add(bulb);
  };

  // Collectible Floating Kutchi Kites (adds fun exploration goal like 0/40 in screenshot!)
  const kiteColors = [0xe5226b, 0xffc629, 0x2fb4c8, 0x2f9a5f, 0xff7043];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const dist = 22 + (i % 3) * 20;
    const kx = Math.cos(angle) * dist;
    const kz = Math.sin(angle) * dist;
    const kMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.1, 0),
      new THREE.MeshStandardMaterial({
        color: kiteColors[i % kiteColors.length],
        emissive: kiteColors[i % kiteColors.length],
        emissiveIntensity: 0.45,
      })
    );
    kMesh.scale.set(0.9, 1.35, 0.25);
    kMesh.position.set(kx, 2.2, kz);
    world.add(kMesh);
    anim.collectibles.push({ mesh: kMesh, x: kx, z: kz, taken: false, id: `${placeId}_k_${i}` });
  }

  if (placeId === 'bhuj') {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 580),
      new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    world.add(ground);

    // Textured Asphalt Road + Red-White Checkered Indian Sidewalks
    const roadMat = new THREE.MeshStandardMaterial({ map: getAsphaltTexture(1, 22), roughness: 0.86 });
    const mainRd = new THREE.Mesh(new THREE.PlaneGeometry(13, 280), roadMat);
    mainRd.rotation.x = -Math.PI / 2;
    mainRd.position.set(0, 0.04, 0);
    world.add(mainRd);

    const crossRd = new THREE.Mesh(new THREE.PlaneGeometry(13, 280), new THREE.MeshStandardMaterial({ map: getAsphaltTexture(1, 22), roughness: 0.86 }));
    crossRd.rotation.x = -Math.PI / 2;
    crossRd.rotation.z = Math.PI / 2;
    crossRd.position.set(0, 0.05, 16);
    world.add(crossRd);

    // Checkered footpaths on both sides of main Bhuj avenue
    const pathMat = new THREE.MeshStandardMaterial({ map: getFootpathTexture(2, 52), roughness: 0.85 });
    [-9.2, 9.2].forEach((sx) => {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 260), pathMat);
      sw.rotation.x = -Math.PI / 2;
      sw.position.set(sx, 0.07, 0);
      world.add(sw);
    });

    // Multi-story textured Indian buildings lining Bhuj road (just like screenshot 18!)
    const buildingSpecs = [
      [21, -24, 15, 14, 14, 0], [21, -4, 15, 11, 15, 1], [21, 32, 15, 15, 16, 2],
      [21, 54, 15, 12, 14, 3], [21, -46, 16, 13, 14, 1],
      [-21, 32, 15, 13, 15, 0], [-21, 54, 15, 11, 14, 2], [-21, -46, 16, 14, 14, 3],
      [42, -16, 16, 18, 16, 2], [42, 34, 16, 16, 16, 0],
    ];
    buildingSpecs.forEach(([x, z, w, h, d, v]) => {
      const mat = new THREE.MeshStandardMaterial({ map: getIndianFacadeTexture(v), roughness: 0.82 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      b.position.set(x, h / 2, z);
      world.add(b);
    });

    // Gulmohar trees + Street lamps along the red-white footpath
    for (let z = -64; z <= 64; z += 18) {
      if (Math.abs(z - 16) < 10) continue;
      addGulmoharTree(11.4, z, 1.05);
      addLamp(-8.2, z);
      if (z > 24 || z < -28) addGulmoharTree(-11.4, z, 1.05);
    }

    // Hamirsar Lake (West side)
    const lake = new THREE.Mesh(
      new THREE.CircleGeometry(30, 36),
      new THREE.MeshStandardMaterial({ color: 0x1d88a8, roughness: 0.18, metalness: 0.25 })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(-44, 0.08, -2);
    world.add(lake);

    const wall = new THREE.Mesh(new THREE.TorusGeometry(30.4, 0.65, 8, 40), new THREE.MeshStandardMaterial({ color: 0xe6c298 }));
    wall.rotation.x = Math.PI / 2;
    wall.position.set(-44, 0.45, -2);
    world.add(wall);

    // Prag Mahal Sandstone Palace & Clocktower
    const sandstoneMat = new THREE.MeshStandardMaterial({ map: getSandstoneTexture(), roughness: 0.72 });
    const palace = new THREE.Mesh(new THREE.BoxGeometry(28, 11, 12), sandstoneMat);
    palace.position.set(0, 5.5, -42);
    world.add(palace);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.4, 24, 6.4), sandstoneMat);
    tower.position.set(0, 12, -40);
    world.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.5, 8, 4), new THREE.MeshStandardMaterial({ color: 0x8f4328 }));
    spire.position.set(0, 28, -40);
    spire.rotation.y = Math.PI / 4;
    world.add(spire);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20), new THREE.MeshBasicMaterial({ color: 0xfff4c2 }));
    clockFace.position.set(0, 19, -36.75);
    world.add(clockFace);

    // Sky Kites soaring overhead
    for (let i = 0; i < 20; i++) {
      const k = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 1.7),
        new THREE.MeshBasicMaterial({ color: kiteColors[i % kiteColors.length], side: THREE.DoubleSide })
      );
      k.rotation.z = Math.PI / 4;
      k.position.set((Math.random() - 0.5) * 80, 16 + Math.random() * 20, -45 + Math.random() * 75);
      world.add(k);
      anim.kites.push(k);
    }
  } else if (placeId === 'rann') {
    const salt = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0xf6f3ff, roughness: 0.55, metalness: 0.08 }));
    salt.rotation.x = -Math.PI / 2;
    world.add(salt);
    const track = new THREE.Mesh(new THREE.PlaneGeometry(11, 220), new THREE.MeshStandardMaterial({ map: getAsphaltTexture(1, 18), roughness: 0.85 }));
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.04;
    world.add(track);

    const archMat = new THREE.MeshStandardMaterial({ color: 0xe5226b });
    [-7, 7].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.5, 1.1), archMat);
      p.position.set(px, 3.75, 10);
      world.add(p);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(16, 1.4, 1.3), new THREE.MeshStandardMaterial({ color: 0xffc629 }));
    beam.position.set(0, 7.8, 10);
    world.add(beam);

    [[-26, -12], [-18, -22], [-30, 4], [-14, -34], [24, -10], [18, -24], [28, 6], [16, -36]].forEach(([x, z], i) => {
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 3.2, 18), new THREE.MeshStandardMaterial({ color: 0xfffaf2 }));
      wall.position.set(x, 1.6, z);
      world.add(wall);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.0, 3.0, 18), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe5226b : 0xffc629 }));
      roof.position.set(x, 4.7, z);
      world.add(roof);
      addLamp(x + (x < 0 ? 4.2 : -4.2), z + 2);
    });
  } else if (placeId === 'mandvi') {
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(520, 260), new THREE.MeshStandardMaterial({ color: 0xf2c98a, roughness: 0.9 }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.z = 95;
    world.add(sand);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(560, 280), new THREE.MeshStandardMaterial({ color: 0x1882b8, roughness: 0.16, metalness: 0.25 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.05, -155);
    world.add(sea);

    [-42, -26, -10, 8, 28, 46].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 20, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      pole.position.set(x, 10, -10);
      world.add(pole);
      const hub = new THREE.Group();
      hub.position.set(x, 20, -9.3);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 0.14), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        blade.position.y = 3.4;
        const p = new THREE.Group();
        p.rotation.z = (b * Math.PI * 2) / 3;
        p.add(blade);
        hub.add(p);
      }
      world.add(hub);
      anim.blades.push(hub);
    });

    const boat = new THREE.Group();
    boat.add(new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.0, 3.4), new THREE.MeshStandardMaterial({ color: 0x7a3e1d })));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.5, 8), new THREE.MeshStandardMaterial({ color: 0x5c2d13 }));
    mast.position.y = 4.4;
    boat.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(3.4, 6.8, 3), new THREE.MeshStandardMaterial({ color: 0xfff8e7 }));
    sail.position.set(0.8, 4.9, 0);
    boat.add(sail);
    boat.position.set(22, 0.4, -32);
    world.add(boat);
    anim.boats.push(boat);

    [[-16, 18], [16, 20], [28, 12], [-30, 14]].forEach(([x, z]) => addGulmoharTree(x, z, 1.1));
  } else if (placeId === 'kalodungar') {
    const valley = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0xeeeafa }));
    valley.rotation.x = -Math.PI / 2;
    valley.position.y = -18;
    world.add(valley);
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(54, 82, 18, 28), new THREE.MeshStandardMaterial({ color: 0x6b5344 }));
    hill.position.y = -9;
    world.add(hill);
    const tBase = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshStandardMaterial({ map: getSandstoneTexture() }));
    tBase.position.set(-18, 3, -6);
    world.add(tBase);
    const shikhara = new THREE.Mesh(new THREE.ConeGeometry(5.6, 9, 4), new THREE.MeshStandardMaterial({ color: 0xe86f38 }));
    shikhara.position.set(-18, 10.5, -6);
    shikhara.rotation.y = Math.PI / 4;
    world.add(shikhara);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 1.0, 8), new THREE.MeshStandardMaterial({ color: 0x8f7a6a }));
    deck.position.set(0, 0.5, -34);
    world.add(deck);
    addGulmoharTree(16, -6, 1.0);
  } else if (placeId === 'dholavira') {
    const saltLake = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.16, metalness: 0.18 }));
    saltLake.rotation.x = -Math.PI / 2;
    world.add(saltLake);
    const road = new THREE.Mesh(new THREE.BoxGeometry(12, 0.7, 300), new THREE.MeshStandardMaterial({ map: getAsphaltTexture(1, 24) }));
    road.position.set(0, 0.35, -30);
    world.add(road);
    const stoneMat = new THREE.MeshStandardMaterial({ map: getSandstoneTexture() });
    [[-24, -26, 12, 4.5, 3], [-30, -18, 4, 3.8, 14], [-18, -34, 14, 5.2, 3], [22, -22, 10, 4.2, 4]].forEach(([x, z, w, h, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
      wall.position.set(x, h / 2, z);
      world.add(wall);
    });
  } else {
    const hill = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ color: 0x4b8f5c }));
    hill.rotation.x = -Math.PI / 2;
    world.add(hill);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(11, 180), new THREE.MeshStandardMaterial({ map: getFootpathTexture(2, 36) }));
    path.rotation.x = -Math.PI / 2;
    path.position.y = 0.04;
    world.add(path);
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(34, 4.5, 16), new THREE.MeshStandardMaterial({ map: getSandstoneTexture() }));
    tier1.position.set(0, 2.25, -22);
    world.add(tier1);
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(22, 4.2, 11), new THREE.MeshStandardMaterial({ color: 0xfff3dc }));
    tier2.position.set(0, 6.4, -23);
    world.add(tier2);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(14, 28), new THREE.MeshStandardMaterial({ color: 0x2299b5 }));
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-26, 0.08, 4);
    world.add(pond);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      addGulmoharTree(Math.cos(a) * 38, Math.sin(a) * 38, 1.05);
    }
  }

  return world;
}

export function addOSMBuildingsToWorld(world, osmData) {
  if (!osmData?.buildings?.length) return;
  const group = new THREE.Group();
  for (const b of osmData.buildings) {
    try {
      const shape = new THREE.Shape();
      b.pts.forEach(([x, z], idx) => {
        if (idx === 0) shape.moveTo(x, -z);
        else shape.lineTo(x, -z);
      });
      const geo = new THREE.ExtrudeGeometry(shape, { depth: b.h, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ map: getIndianFacadeTexture(b.c % 4), roughness: 0.85 });
      group.add(new THREE.Mesh(geo, mat));
    } catch {}
  }
  world.add(group);
}
