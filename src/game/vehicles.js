import * as THREE from 'three';

export function createVehicleMesh(type) {
  const group = new THREE.Group();
  const wheels = [];
  const headlights = [];

  const addWheel = (x, y, z, r = 0.42, w = 0.28) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, w, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e2230, roughness: 0.85 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    group.add(wheel);
    wheels.push(wheel);
  };

  const addHeadlight = (x, y, z) => {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    bulb.position.set(x, y, z);
    group.add(bulb);
    headlights.push(bulb);
  };

  if (type === 'thar') {
    // Iconic Kutch 4x4 Thar
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.05, 4.1),
      new THREE.MeshStandardMaterial({ color: 0xd9264b, roughness: 0.35, metalness: 0.25 })
    );
    body.position.set(0, 1.0, 0);
    body.castShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.85, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x1e2235, roughness: 0.6 })
    );
    roof.position.set(0, 1.9, 0.35);
    roof.castShadow = true;
    group.add(roof);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.62, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.4 })
    );
    glass.position.set(0, 1.88, 0.28);
    group.add(glass);

    // Rear spare tyre
    const spare = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.28, 16),
      new THREE.MeshStandardMaterial({ color: 0x151822 })
    );
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.15, 2.15);
    group.add(spare);

    addWheel(-1.05, 0.48, -1.25, 0.48, 0.34);
    addWheel(1.05, 0.48, -1.25, 0.48, 0.34);
    addWheel(-1.05, 0.48, 1.25, 0.48, 0.34);
    addWheel(1.05, 0.48, 1.25, 0.48, 0.34);
    addHeadlight(-0.72, 1.05, -2.08);
    addHeadlight(0.72, 1.05, -2.08);
  } else if (type === 'auto') {
    // Classic Yellow-Green Auto Rickshaw
    const lower = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.85, 2.7),
      new THREE.MeshStandardMaterial({ color: 0x2f9a5f, roughness: 0.45 })
    );
    lower.position.set(0, 0.85, 0);
    lower.castShadow = true;
    group.add(lower);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.9, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xffc629, roughness: 0.45 })
    );
    top.position.set(0, 1.72, 0.12);
    top.castShadow = true;
    group.add(top);

    addWheel(0, 0.36, -1.15, 0.36, 0.22);
    addWheel(-0.75, 0.36, 0.95, 0.36, 0.22);
    addWheel(0.75, 0.36, 0.95, 0.36, 0.22);
    addHeadlight(0, 0.9, -1.38);
  } else if (type === 'camel') {
    // Kutchi Decorated Camel + Wooden Cart
    const camelMat = new THREE.MeshStandardMaterial({ color: 0xd98a36, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 1.8), camelMat);
    torso.position.set(0, 1.75, -1.35);
    torso.castShadow = true;
    group.add(torso);

    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), camelMat);
    hump.position.set(0, 2.35, -1.35);
    group.add(hump);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.1, 0.36), camelMat);
    neck.position.set(0, 2.45, -2.2);
    neck.rotation.x = 0.25;
    group.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.68), camelMat);
    head.position.set(0, 3.0, -2.45);
    group.add(head);

    [[-0.32, -1.95], [0.32, -1.95], [-0.32, -0.75], [0.32, -0.75]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.35, 8), camelMat);
      leg.position.set(lx, 0.68, lz);
      group.add(leg);
    });

    // Colourful Kutchi blanket
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.55, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xe5226b })
    );
    blanket.position.set(0, 2.0, -1.35);
    group.add(blanket);

    // Wooden cart behind
    const cart = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.65, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x8d4925, roughness: 0.8 })
    );
    cart.position.set(0, 1.0, 1.15);
    cart.castShadow = true;
    group.add(cart);

    addWheel(-0.95, 0.65, 1.15, 0.65, 0.14);
    addWheel(0.95, 0.65, 1.15, 0.65, 0.14);
  } else if (type === 'chhakdo') {
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.95, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x2fb4c8, roughness: 0.45 })
    );
    bed.position.set(0, 1.0, 0.45);
    bed.castShadow = true;
    group.add(bed);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.18, 2.65),
      new THREE.MeshStandardMaterial({ color: 0xffc629 })
    );
    canopy.position.set(0, 2.15, 0.45);
    group.add(canopy);

    const front = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xe5226b })
    );
    front.position.set(0, 0.95, -1.35);
    group.add(front);

    addWheel(0, 0.42, -1.6, 0.42, 0.24);
    addWheel(-0.92, 0.45, 0.95, 0.45, 0.28);
    addWheel(0.92, 0.45, 0.95, 0.45, 0.28);
    addHeadlight(0, 1.1, -1.92);
  } else if (type === 'bicycle' || type === 'scooter' || type === 'motorcycle') {
    const color = type === 'scooter' ? 0x2fb4c8 : type === 'motorcycle' ? 0xe5226b : 0xffc629;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.52, 1.7),
      new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
    );
    frame.position.set(0, 0.78, 0);
    frame.castShadow = true;
    group.add(frame);

    // Handlebar
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.32, -0.65);
    group.add(bar);

    // Rider
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.78, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x3b2d8a })
    );
    torso.position.set(0, 1.48, 0.1);
    group.add(torso);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshStandardMaterial({ color: type === 'bicycle' ? 0xffc629 : 0xf8f4fb })
    );
    helmet.position.set(0, 2.08, 0.06);
    group.add(helmet);

    addWheel(0, 0.38, -0.78, 0.38, 0.16);
    addWheel(0, 0.38, 0.78, 0.38, 0.16);
    addHeadlight(0, 1.12, -0.9);
  } else {
    // Explorer On Foot
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.8, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xe5226b })
    );
    shirt.position.set(0, 1.18, 0);
    shirt.castShadow = true;
    group.add(shirt);

    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.56, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xffc629 })
    );
    pack.position.set(0, 1.2, 0.25);
    group.add(pack);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xe8b288 })
    );
    head.position.set(0, 1.82, 0);
    group.add(head);

    [-0.16, 0.16].forEach((lx) => {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.72, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      leg.position.set(lx, 0.38, 0);
      group.add(leg);
    });
  }

  // Headlight spot beam for night/sunset
  const beam = new THREE.PointLight(0xffe699, 0, 18);
  beam.position.set(0, 1.4, -2.6);
  group.add(beam);

  return { group, wheels, headlights, beam };
}
