import * as THREE from 'three';

export const TIME_SETTINGS = {
  morning: {
    skyTop: 0x4b8fe2,
    skyHorizon: 0xffd7b5,
    fog: 0xd9d8ec,
    sunColor: 0xfff0cc,
    sunIntensity: 1.5,
    hemiSky: 0xaad4ff,
    hemiGround: 0x997a66,
    hemiIntensity: 1.05,
    sunPos: [90, 55, -110],
    nightGlow: 0.0,
  },
  noon: {
    skyTop: 0x1f82d6,
    skyHorizon: 0xa8e0ff,
    fog: 0xbde4f7,
    sunColor: 0xffffff,
    sunIntensity: 1.8,
    hemiSky: 0xc2e6ff,
    hemiGround: 0xc2a888,
    hemiIntensity: 1.15,
    sunPos: [40, 130, -50],
    nightGlow: 0.0,
  },
  sunset: {
    skyTop: 0x2b1d63,
    skyHorizon: 0xf4845f,
    fog: 0xba6078,
    sunColor: 0xffae66,
    sunIntensity: 1.55,
    hemiSky: 0xffb380,
    hemiGround: 0x5c366e,
    hemiIntensity: 1.0,
    sunPos: [-70, 26, -120],
    nightGlow: 0.75,
  },
  night: {
    skyTop: 0x070a24,
    skyHorizon: 0x1e2058,
    fog: 0x141642,
    sunColor: 0x9dbbff,
    sunIntensity: 0.75,
    hemiSky: 0x3b428a,
    hemiGround: 0x1b1a3d,
    hemiIntensity: 0.75,
    sunPos: [65, 80, -110],
    nightGlow: 1.4,
  },
};

export function createSkyDome(timeOfDay) {
  const cfg = TIME_SETTINGS[timeOfDay] || TIME_SETTINGS.sunset;
  const geo = new THREE.SphereGeometry(280, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(cfg.skyTop) },
      bottomColor: { value: new THREE.Color(cfg.skyHorizon) },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vPos;
      void main() {
        float h = normalize(vPos).y;
        float t = pow(max(h, 0.0), 0.55);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

export function buildKutchWorld(scene, placeId, timeOfDay, anim) {
  const world = new THREE.Group();
  scene.add(world);
  const cfg = TIME_SETTINGS[timeOfDay] || TIME_SETTINGS.sunset;

  // Sun / Moon disc
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(10, 24, 24),
    new THREE.MeshBasicMaterial({ color: timeOfDay === 'night' ? 0xf0f5ff : 0xffe49e })
  );
  orb.position.set(cfg.sunPos[0] * 1.4, cfg.sunPos[1] * 1.3, cfg.sunPos[2] * 1.4);
  world.add(orb);

  // Stars at night
  if (timeOfDay === 'night') {
    const sGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 650; i++) {
      pts.push((Math.random() - 0.5) * 420, 28 + Math.random() * 140, (Math.random() - 0.5) * 420);
    }
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    world.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1 })));
  }

  // Stylized floating clouds (day & sunset)
  if (timeOfDay !== 'night') {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: timeOfDay === 'sunset' ? 0xffc6a8 : 0xffffff,
      roughness: 0.9,
    });
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(4 + j * 1.1, 10, 10), cloudMat);
        puff.position.set(j * 4 - 4, (j % 2) * 1.4, 0);
        puff.scale.y = 0.55;
        c.add(puff);
      }
      c.position.set((Math.random() - 0.5) * 260, 42 + Math.random() * 22, (Math.random() - 0.5) * 260);
      world.add(c);
      anim.clouds.push(c);
    }
  }

  const addTree = (x, z, scale = 1) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * scale, 0.36 * scale, 2.4 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x6b4a33 })
    );
    trunk.position.set(x, 1.2 * scale, z);
    world.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.8 * scale),
      new THREE.MeshStandardMaterial({ color: 0x3b8c58, roughness: 0.85 })
    );
    crown.position.set(x, 3.2 * scale, z);
    crown.castShadow = true;
    world.add(crown);
  };

  const addLamp = (x, z) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x2d3247 })
    );
    pole.position.set(x, 2.6, z);
    world.add(pole);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 10, 10),
      new THREE.MeshBasicMaterial({ color: cfg.nightGlow > 0 ? 0xffd257 : 0xfff8e7 })
    );
    bulb.position.set(x, 5.3, z);
    world.add(bulb);
  };

  // Location-specific rich 3D environments
  if (placeId === 'bhuj') {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(560, 560),
      new THREE.MeshStandardMaterial({ color: 0xd9b892, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    world.add(ground);

    // Main Bhuj avenues
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x3c4054, roughness: 0.85 });
    const mainRd = new THREE.Mesh(new THREE.PlaneGeometry(11, 240), roadMat);
    mainRd.rotation.x = -Math.PI / 2;
    mainRd.position.set(0, 0.04, 0);
    world.add(mainRd);

    const crossRd = new THREE.Mesh(new THREE.PlaneGeometry(240, 10), roadMat);
    crossRd.rotation.x = -Math.PI / 2;
    crossRd.position.set(0, 0.05, 16);
    world.add(crossRd);

    for (let z = -60; z <= 60; z += 18) {
      addLamp(-7.2, z);
      addLamp(7.2, z);
    }

    // Hamirsar Lake (West side)
    const lake = new THREE.Mesh(
      new THREE.CircleGeometry(30, 36),
      new THREE.MeshStandardMaterial({ color: 0x1d88a8, roughness: 0.18, metalness: 0.25 })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(-42, 0.08, -2);
    world.add(lake);
    anim.waters.push(lake);

    // Lake promenade wall
    const wall = new THREE.Mesh(
      new THREE.TorusGeometry(30.4, 0.65, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0xe6c298 })
    );
    wall.rotation.x = Math.PI / 2;
    wall.position.set(-42, 0.45, -2);
    world.add(wall);

    // Prag Mahal Palace & Clocktower (North showcase)
    const sandstone = new THREE.MeshStandardMaterial({ color: 0xd98f54, roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4c794, roughness: 0.65 });
    const palace = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 12), sandstone);
    palace.position.set(0, 5, -34);
    palace.castShadow = true;
    world.add(palace);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(29.2, 1.1, 13), trimMat);
    cornice.position.set(0, 10.2, -34);
    world.add(cornice);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.2, 23, 6.2), sandstone);
    tower.position.set(0, 11.5, -32);
    tower.castShadow = true;
    world.add(tower);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(4.4, 7.5, 4),
      new THREE.MeshStandardMaterial({ color: 0x8f4328 })
    );
    spire.position.set(0, 26.5, -32);
    spire.rotation.y = Math.PI / 4;
    world.add(spire);

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(1.75, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff4c2 })
    );
    clockFace.position.set(0, 18.2, -28.85);
    world.add(clockFace);

    // Colourful Bhuj Pol heritage buildings on the East
    const polColors = [0xf0a050, 0xe4657a, 0x3f9db3, 0xdda05c, 0xf2d3a8];
    const polCoords = [
      [24, -18, 9, 9, 8], [34, -8, 10, 12, 9], [25, 2, 8, 7, 8],
      [36, 28, 12, 10, 10], [19, 32, 9, 8, 9], [-20, 34, 11, 9, 9],
    ];
    polCoords.forEach(([x, z, w, h, d], idx) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: polColors[idx % polColors.length], roughness: 0.78 })
      );
      b.position.set(x, h / 2, z);
      b.castShadow = true;
      world.add(b);
    });

    // Trees around Hamirsar & avenues
    [[-16, 12], [-18, -18], [-22, -32], [16, 22], [16, -8], [14, -28]].forEach(([x, z]) => addTree(x, z, 1.15));

    // Soaring colourful Kutchi kites!
    const kiteColors = [0xe5226b, 0xffc629, 0x2fb4c8, 0x2f9a5f, 0xff7b47];
    for (let i = 0; i < 22; i++) {
      const k = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 1.7),
        new THREE.MeshBasicMaterial({ color: kiteColors[i % kiteColors.length], side: THREE.DoubleSide })
      );
      k.rotation.z = Math.PI / 4;
      k.position.set((Math.random() - 0.5) * 80, 14 + Math.random() * 20, -45 + Math.random() * 70);
      world.add(k);
      anim.kites.push(k);
    }
  } else if (placeId === 'rann') {
    // Shimmering endless White Rann salt flats
    const salt = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0xf6f3ff, roughness: 0.55, metalness: 0.08 })
    );
    salt.rotation.x = -Math.PI / 2;
    salt.receiveShadow = true;
    world.add(salt);

    // Desert track road
    const track = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 180),
      new THREE.MeshStandardMaterial({ color: 0xe2dcf2, roughness: 0.85 })
    );
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.03;
    world.add(track);

    // Rann Utsav Welcome Toran Arch
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe5226b });
    [-6, 6].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.5, 1.1), archMat);
      p.position.set(px, 3.75, 10);
      world.add(p);
    });
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(14, 1.4, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xffc629 })
    );
    beam.position.set(0, 7.8, 10);
    world.add(beam);

    // Circular Kutchi Bhunga Tents with colourful roofs & glowing lanterns
    const tentCoords = [
      [-26, -12], [-18, -22], [-30, 4], [-14, -34],
      [24, -10], [18, -24], [28, 6], [16, -36],
    ];
    tentCoords.forEach(([x, z], i) => {
      const wall = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.4, 3.2, 18),
        new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.8 })
      );
      wall.position.set(x, 1.6, z);
      wall.castShadow = true;
      world.add(wall);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(4.0, 3.0, 18),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe5226b : 0xffc629, roughness: 0.7 })
      );
      roof.position.set(x, 4.7, z);
      world.add(roof);

      addLamp(x + (x < 0 ? 4.2 : -4.2), z + 2);
    });

    // Folk Music Stage
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 7.5, 1.2, 24),
      new THREE.MeshStandardMaterial({ color: 0xd94f4f })
    );
    stage.position.set(0, 0.6, -34);
    world.add(stage);
  } else if (placeId === 'mandvi') {
    // Golden Beach Sand
    const sand = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 260),
      new THREE.MeshStandardMaterial({ color: 0xf2c98a, roughness: 0.9 })
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.z = 95;
    sand.receiveShadow = true;
    world.add(sand);

    // Arabian Sea
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(560, 280),
      new THREE.MeshStandardMaterial({ color: 0x1882b8, roughness: 0.16, metalness: 0.25 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.05, -155);
    world.add(sea);
    anim.waters.push(sea);

    // White foam shoreline
    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 4.5),
      new THREE.MeshBasicMaterial({ color: 0xeef9ff, transparent: true, opacity: 0.72 })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, 0.04, -18);
    world.add(foam);

    // Spinning Coastal Windmills
    [-42, -26, -10, 8, 28, 46].forEach((x) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.58, 20, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
      );
      pole.position.set(x, 10, -10);
      pole.castShadow = true;
      world.add(pole);

      const hub = new THREE.Group();
      hub.position.set(x, 20, -9.3);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 7.2, 0.14),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc })
        );
        blade.position.y = 3.4;
        const p = new THREE.Group();
        p.rotation.z = (b * Math.PI * 2) / 3;
        p.add(blade);
        hub.add(p);
      }
      world.add(hub);
      anim.blades.push(hub);
    });

    // Historic Wooden Kutchi Dhow Boat bobbing on the sea
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 2.0, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x7a3e1d, roughness: 0.75 })
    );
    boat.add(hull);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 8.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c2d13 })
    );
    mast.position.y = 4.4;
    boat.add(mast);
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 6.8, 3),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7 })
    );
    sail.position.set(0.8, 4.9, 0);
    boat.add(sail);
    boat.position.set(22, 0.4, -32);
    world.add(boat);
    anim.boats.push(boat);

    // Palm trees along beach stalls
    [[-16, 18], [16, 20], [28, 12], [-30, 14]].forEach(([x, z]) => addTree(x, z, 1.25));
  } else if (placeId === 'kalodungar') {
    // Endless White Rann valley far below
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0xeeeafa })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.y = -18;
    world.add(valley);

    // Elevated Rocky Plateau
    const hill = new THREE.Mesh(
      new THREE.CylinderGeometry(54, 82, 18, 28),
      new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.92 })
    );
    hill.position.y = -9;
    hill.receiveShadow = true;
    world.add(hill);

    // Dattatreya Temple
    const tBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4b97f })
    );
    tBase.position.set(-18, 3, -6);
    world.add(tBase);

    const shikhara = new THREE.Mesh(
      new THREE.ConeGeometry(5.6, 9, 4),
      new THREE.MeshStandardMaterial({ color: 0xe86f38 })
    );
    shikhara.position.set(-18, 10.5, -6);
    shikhara.rotation.y = Math.PI / 4;
    world.add(shikhara);

    // Panorama Viewing Deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(22, 1.0, 8),
      new THREE.MeshStandardMaterial({ color: 0x8f7a6a })
    );
    deck.position.set(0, 0.5, -34);
    world.add(deck);

    addLamp(-8, -30);
    addLamp(8, -30);
    addTree(16, -6, 1.1);
    addTree(24, 8, 1.0);
  } else if (placeId === 'dholavira') {
    // Reflective White Salt Waters on both sides
    const saltLake = new THREE.Mesh(
      new THREE.PlaneGeometry(620, 620),
      new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.16, metalness: 0.18 })
    );
    saltLake.rotation.x = -Math.PI / 2;
    world.add(saltLake);
    anim.waters.push(saltLake);

    // Iconic Straight Road to Heaven Causeway
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.7, 300),
      new THREE.MeshStandardMaterial({ color: 0x3b3e4f, roughness: 0.8 })
    );
    road.position.set(0, 0.35, -30);
    road.receiveShadow = true;
    world.add(road);

    for (let z = -140; z <= 80; z += 12) {
      const dash = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, 5),
        new THREE.MeshBasicMaterial({ color: 0xffc629 })
      );
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.72, z);
      world.add(dash);
    }

    // Harappan Sandstone Citadel & Stepwell Ruins
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xbd936c, roughness: 0.9 });
    [[-24, -26, 12, 4.5, 3], [-30, -18, 4, 3.8, 14], [-18, -34, 14, 5.2, 3], [22, -22, 10, 4.2, 4]].forEach(([x, z, w, h, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
      wall.position.set(x, h / 2, z);
      wall.castShadow = true;
      world.add(wall);
    });
  } else {
    // Smritivan (Bhujia Hill)
    const hill = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ color: 0x4b8f5c, roughness: 0.9 })
    );
    hill.rotation.x = -Math.PI / 2;
    hill.receiveShadow = true;
    world.add(hill);

    // Stone walkway
    const path = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 160),
      new THREE.MeshStandardMaterial({ color: 0xe6d3bc })
    );
    path.rotation.x = -Math.PI / 2;
    path.position.y = 0.04;
    world.add(path);

    // Smritivan Terraced Museum
    const tier1 = new THREE.Mesh(
      new THREE.BoxGeometry(34, 4.5, 16),
      new THREE.MeshStandardMaterial({ color: 0xe6cfb6 })
    );
    tier1.position.set(0, 2.25, -22);
    world.add(tier1);

    const tier2 = new THREE.Mesh(
      new THREE.BoxGeometry(22, 4.2, 11),
      new THREE.MeshStandardMaterial({ color: 0xfff3dc })
    );
    tier2.position.set(0, 6.4, -23);
    world.add(tier2);

    // Check-dam water reservoir
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(14, 28),
      new THREE.MeshStandardMaterial({ color: 0x2299b5, roughness: 0.2 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-26, 0.08, 4);
    world.add(pond);
    anim.waters.push(pond);

    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const r = 34 + (i % 3) * 10;
      addTree(Math.cos(angle) * r, Math.sin(angle) * r, 1.15);
    }
    addLamp(-7, 10);
    addLamp(7, 10);
    addLamp(-7, -8);
    addLamp(7, -8);
  }

  return world;
}

export function addOSMBuildingsToWorld(world, osmData) {
  if (!osmData?.buildings?.length) return;
  const palette = [0xf0a050, 0xe4657a, 0x3f9db3, 0xdda05c, 0xfff0d6];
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
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: palette[b.c % palette.length],
          roughness: 0.8,
        })
      );
      group.add(mesh);
    } catch {}
  }

  world.add(group);
}
