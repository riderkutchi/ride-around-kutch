import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const TIME_PALETTES = {
  morning: {
    sky: 0x87c5ff,
    fog: 0xb8dcff,
    sunColor: 0xfff1cc,
    sunIntensity: 1.35,
    ambientColor: 0x8ea8d8,
    ambientIntensity: 0.75,
    sunPos: [40, 28, -50],
  },
  noon: {
    sky: 0x57b0ff,
    fog: 0xaad8ff,
    sunColor: 0xffffff,
    sunIntensity: 1.6,
    ambientColor: 0x9ec5ff,
    ambientIntensity: 0.85,
    sunPos: [15, 70, -20],
  },
  sunset: {
    sky: 0xd97652,
    fog: 0xc2656b,
    sunColor: 0xffa45b,
    sunIntensity: 1.35,
    ambientColor: 0x6b477a,
    ambientIntensity: 0.7,
    sunPos: [-35, 14, -60],
  },
  night: {
    sky: 0x10112b,
    fog: 0x18173d,
    sunColor: 0x9fb8ff,
    sunIntensity: 0.6,
    ambientColor: 0x2c285e,
    ambientIntensity: 0.55,
    sunPos: [25, 42, -55],
  },
};

export default function KutchScene({
  location,
  timeOfDay,
  quality,
  exploring,
  vehicle,
  joystickRef,
  onNearbyHotspot,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    exploring,
    vehicle,
    location,
    yaw: 0,
    pitch: -0.06,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: {},
    nearId: null,
  });

  stateRef.current.exploring = exploring;
  stateRef.current.vehicle = vehicle;
  stateRef.current.location = location;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      500
    );

    const pixelRatioMap = {
      Fast: 0.85,
      Balanced: Math.min(window.devicePixelRatio, 1.4),
      Best: Math.min(window.devicePixelRatio, 2),
      Auto: Math.min(window.devicePixelRatio, 1.5),
    };

    const renderer = new THREE.WebGLRenderer({ antialias: quality !== 'Fast' });
    renderer.setPixelRatio(pixelRatioMap[quality] || 1.25);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = quality !== 'Fast';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const palette = TIME_PALETTES[timeOfDay] || TIME_PALETTES.sunset;
    scene.background = new THREE.Color(palette.sky);
    scene.fog = new THREE.FogExp2(palette.fog, 0.0085);

    const ambient = new THREE.AmbientLight(palette.ambientColor, palette.ambientIntensity);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(palette.sunColor, palette.sunIntensity);
    sunLight.position.set(...palette.sunPos);
    scene.add(sunLight);

    // Sun / Moon orb
    const orbGeo = new THREE.SphereGeometry(5.5, 24, 24);
    const orbMat = new THREE.MeshBasicMaterial({
      color: timeOfDay === 'night' ? 0xeef3ff : 0xffe29a,
    });
    const sunOrb = new THREE.Mesh(orbGeo, orbMat);
    sunOrb.position.set(palette.sunPos[0] * 1.8, palette.sunPos[1] * 1.6, palette.sunPos[2] * 2.2);
    scene.add(sunOrb);

    // Stars at night
    if (timeOfDay === 'night') {
      const starGeo = new THREE.BufferGeometry();
      const starVerts = [];
      for (let i = 0; i < 450; i++) {
        starVerts.push(
          (Math.random() - 0.5) * 320,
          20 + Math.random() * 110,
          (Math.random() - 0.5) * 320
        );
      }
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.7 });
      scene.add(new THREE.Points(starGeo, starMat));
    }

    const animatedItems = {
      blades: [],
      boats: [],
      kites: [],
      markers: [],
    };

    // Build ground & landmarks per Kutch location
    buildLocationWorld(scene, location.id, animatedItems, timeOfDay);

    // Hotspot glowing beacons
    location.hotspots.forEach((h) => {
      const ringGeo = new THREE.TorusGeometry(1.4, 0.14, 12, 24);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffca28 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(h.x, 0.35, h.z);
      scene.add(ring);

      const orbMarker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65),
        new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xd98a00, emissiveIntensity: 0.6 })
      );
      orbMarker.position.set(h.x, 2.2, h.z);
      scene.add(orbMarker);
      animatedItems.markers.push(orbMarker);
    });

    // Initial camera position
    camera.position.set(location.spawn.x, 3.2, location.spawn.z);
    stateRef.current.yaw = 0;
    stateRef.current.pitch = -0.05;

    // Input handlers
    const onKeyDown = (e) => {
      stateRef.current.keys[e.code] = true;
    };
    const onKeyUp = (e) => {
      stateRef.current.keys[e.code] = false;
    };
    const onPointerDown = (e) => {
      if (!stateRef.current.exploring) return;
      if (e.target !== renderer.domElement) return;
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.yaw -= dx * 0.005;
      stateRef.current.pitch = Math.max(-0.55, Math.min(0.45, stateRef.current.pitch - dy * 0.004));
    };
    const onPointerUp = () => {
      stateRef.current.dragging = false;
    };
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Animate windmills, boats, kites, hotspot crystals
      animatedItems.blades.forEach((b) => {
        b.rotation.z -= dt * 1.8;
      });
      animatedItems.boats.forEach((boat, idx) => {
        boat.position.y = 0.25 + Math.sin(elapsed * 1.8 + idx) * 0.16;
        boat.rotation.z = Math.sin(elapsed * 1.4 + idx) * 0.05;
      });
      animatedItems.kites.forEach((kite, idx) => {
        kite.position.y += Math.sin(elapsed * 2 + idx) * 0.015;
        kite.position.x += Math.cos(elapsed * 1.3 + idx) * 0.015;
        kite.rotation.z = Math.sin(elapsed * 2.5 + idx) * 0.15;
      });
      animatedItems.markers.forEach((m, idx) => {
        m.rotation.y += dt * 1.6;
        m.position.y = 2.1 + Math.sin(elapsed * 2.5 + idx) * 0.25;
      });

      if (!stateRef.current.exploring) {
        // Gentle cinematic orbit preview on the home menu
        const radius = 26;
        const angle = elapsed * 0.14;
        camera.position.set(
          Math.sin(angle) * radius,
          6.5 + Math.sin(elapsed * 0.4) * 0.6,
          Math.cos(angle) * radius
        );
        camera.lookAt(0, 2.5, -4);
      } else {
        // Playable exploration mode
        const speed = (stateRef.current.vehicle?.speed || 12) * dt;
        const keys = stateRef.current.keys;
        let forward = 0;
        let strafe = 0;

        if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
        if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) strafe -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) strafe += 1;

        if (joystickRef?.current) {
          forward += -joystickRef.current.y;
          strafe += joystickRef.current.x;
        }

        const yaw = stateRef.current.yaw;
        const forwardVec = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
        const rightVec = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

        camera.position.addScaledVector(forwardVec, forward * speed);
        camera.position.addScaledVector(rightVec, strafe * speed);
        camera.position.x = Math.max(-70, Math.min(70, camera.position.x));
        camera.position.z = Math.max(-70, Math.min(70, camera.position.z));
        camera.position.y = stateRef.current.vehicle?.id === 'camel' ? 3.8 : 2.6;

        const euler = new THREE.Euler(stateRef.current.pitch, yaw, 0, 'YXZ');
        camera.quaternion.setFromEuler(euler);

        // Check nearest hotspot
        let nearest = null;
        let minDist = 9;
        for (const h of stateRef.current.location.hotspots) {
          const d = Math.hypot(camera.position.x - h.x, camera.position.z - h.z);
          if (d < minDist) {
            minDist = d;
            nearest = h;
          }
        }
        const nextId = nearest ? nearest.id : null;
        if (nextId !== stateRef.current.nearId) {
          stateRef.current.nearId = nextId;
          onNearbyHotspot(nearest);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [location.id, timeOfDay, quality]);

  return <div ref={mountRef} className="scene-canvas" />;
}

function buildLocationWorld(scene, locId, animatedItems, timeOfDay) {
  if (locId === 'white-rann') {
    // Endless white salt desert
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({ color: 0xf4f2fa, roughness: 0.75 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Rann Utsav Bhunga Tents
    const tentPositions = [
      [-14, -10], [-6, -14], [4, -15], [14, -10],
      [-16, 4], [15, 5],
    ];
    tentPositions.forEach(([x, z], i) => {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.8, 2.6, 16),
        new THREE.MeshStandardMaterial({ color: 0xfffaf0 })
      );
      base.position.set(x, 1.3, z);
      scene.add(base);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(3.2, 2.4, 16),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe94e77 : 0xf59e0b })
      );
      roof.position.set(x, 3.8, z);
      scene.add(roof);

      if (timeOfDay === 'night' || timeOfDay === 'sunset') {
        const lantern = new THREE.PointLight(0xffb74d, 1.6, 12);
        lantern.position.set(x, 2.8, z + 2.5);
        scene.add(lantern);
      }
    });

    // Decorative stage & Toran arch
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xd94f4f });
    [-4, 4].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5, 0.7), pillarMat);
      p.position.set(px, 2.5, -2);
      scene.add(p);
    });
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.9, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xffca28 })
    );
    beam.position.set(0, 5.2, -2);
    scene.add(beam);
  } else if (locId === 'mandvi') {
    // Beach sand
    const sand = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 180),
      new THREE.MeshStandardMaterial({ color: 0xf2c98a, roughness: 0.9 })
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.z = 50;
    scene.add(sand);

    // Arabian Sea
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 200),
      new THREE.MeshStandardMaterial({ color: 0x1678c2, roughness: 0.25, metalness: 0.2 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.05, -90);
    scene.add(sea);

    // Windmills along the coast
    [-22, -6, 12, 26].forEach((x) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.45, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      pole.position.set(x, 8, -14);
      scene.add(pole);

      const hub = new THREE.Group();
      hub.position.set(x, 16, -13.5);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.35, 5.5, 0.12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc })
        );
        blade.position.y = 2.6;
        const pivot = new THREE.Group();
        pivot.rotation.z = (b * Math.PI * 2) / 3;
        pivot.add(blade);
        hub.add(pivot);
      }
      scene.add(hub);
      animatedItems.blades.push(hub);
    });

    // Wooden Dhow Boat
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 1.4, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x7a3e1d })
    );
    boat.add(hull);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 6, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c2d13 })
    );
    mast.position.y = 3.2;
    boat.add(mast);
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 4.8, 3),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7 })
    );
    sail.position.set(0.6, 3.6, 0);
    boat.add(sail);
    boat.position.set(-12, 0.25, -18);
    scene.add(boat);
    animatedItems.boats.push(boat);
  } else if (locId === 'kalo-dungar') {
    // White Rann valley far below
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.MeshStandardMaterial({ color: 0xece9f7 })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.y = -12;
    scene.add(valley);

    // Rocky hilltop plateau
    const plateau = new THREE.Mesh(
      new THREE.CylinderGeometry(36, 56, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0x5a4638, roughness: 0.95 })
    );
    plateau.position.y = -6;
    scene.add(plateau);

    // Temple Shikhara
    const templeBase = new THREE.Mesh(
      new THREE.BoxGeometry(8, 5, 8),
      new THREE.MeshStandardMaterial({ color: 0xf0b27a })
    );
    templeBase.position.set(-10, 2.5, 0);
    scene.add(templeBase);

    const shikhara = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 7, 4),
      new THREE.MeshStandardMaterial({ color: 0xe67e22 })
    );
    shikhara.position.set(-10, 8.5, 0);
    shikhara.rotation.y = Math.PI / 4;
    scene.add(shikhara);

    // Viewing deck railing
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.8, 6),
      new THREE.MeshStandardMaterial({ color: 0x7d6b5d })
    );
    deck.position.set(0, 0.4, -15);
    scene.add(deck);
  } else if (locId === 'bhuj') {
    // Sandstone courtyard & roads
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({ color: 0xd9b38c })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 140),
      new THREE.MeshStandardMaterial({ color: 0x3b3d4a })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.03;
    scene.add(road);

    // Prag Mahal Palace & Clocktower
    const palace = new THREE.Mesh(
      new THREE.BoxGeometry(24, 9, 10),
      new THREE.MeshStandardMaterial({ color: 0xc9824b })
    );
    palace.position.set(0, 4.5, -14);
    scene.add(palace);

    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 19, 5.5),
      new THREE.MeshStandardMaterial({ color: 0xb86e37 })
    );
    tower.position.set(0, 9.5, -13);
    scene.add(tower);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 6, 4),
      new THREE.MeshStandardMaterial({ color: 0x6e3b23 })
    );
    spire.position.set(0, 22, -13);
    spire.rotation.y = Math.PI / 4;
    scene.add(spire);

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(1.4, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    clockFace.position.set(0, 14.5, -10.2);
    scene.add(clockFace);

    // Flying colourful kites
    const kiteColors = [0xef476f, 0xffd166, 0x06d6a0, 0x118ab2, 0xff6b35];
    for (let i = 0; i < 16; i++) {
      const kite = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 1.4),
        new THREE.MeshBasicMaterial({
          color: kiteColors[i % kiteColors.length],
          side: THREE.DoubleSide,
        })
      );
      kite.rotation.z = Math.PI / 4;
      kite.position.set(
        (Math.random() - 0.5) * 44,
        10 + Math.random() * 14,
        -24 + Math.random() * 28
      );
      scene.add(kite);
      animatedItems.kites.push(kite);
    }
  } else {
    // Dholavira: Road to Heaven + Harappan Ruins
    const saltWater = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 380),
      new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.2, metalness: 0.15 })
    );
    saltWater.rotation.x = -Math.PI / 2;
    scene.add(saltWater);

    // Iconic straight Road to Heaven
    const highway = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.5, 220),
      new THREE.MeshStandardMaterial({ color: 0x3b3e4c })
    );
    highway.position.set(0, 0.25, -20);
    scene.add(highway);

    for (let z = -80; z <= 40; z += 10) {
      const dash = new THREE.Mesh(
        new THREE.PlaneGeometry(0.35, 4.2),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.53, z);
      scene.add(dash);
    }

    // Harappan sandstone ruins & stepwell
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.9 });
    [[-14, -14], [-18, -10], [-11, -20], [14, -14]].forEach(([x, z]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 1.6), stoneMat);
      wall.position.set(x, 1.6, z);
      scene.add(wall);
    });
  }
}
