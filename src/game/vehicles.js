import * as THREE from 'three';
import { getPlateTexture } from './textures.js';

export function createVehicleMesh(type) {
  const group = new THREE.Group();
  const wheels = [];

  const addWheel = (x, y, z, r = 0.4, w = 0.24) => {
    const tyre = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, w, 16),
      new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: 0.85 })
    );
    tyre.rotation.z = Math.PI / 2;
    tyre.position.set(x, y, z);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.02, 12),
      new THREE.MeshStandardMaterial({ color: 0xd8dee9, metalness: 0.4, roughness: 0.3 })
    );
    tyre.add(rim);
    group.add(tyre);
    wheels.push(tyre);
  };

  const addPlate = (x, y, z) => {
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.2),
      new THREE.MeshBasicMaterial({ map: getPlateTexture('GJ 12') })
    );
    plate.position.set(x, y, z);
    group.add(plate);
  };

  if (type === 'scooter') {
    // Detailed Light-Blue Activa Scooter + Rider with Orange Backpack & Red Helmet (like screenshot!)
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x62b9db, roughness: 0.32, metalness: 0.15 });
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 1.15), bodyMat);
    rearBody.position.set(0, 0.72, 0.28);
    group.add(rearBody);

    const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.75), new THREE.MeshStandardMaterial({ color: 0x262936 }));
    floorboard.position.set(0, 0.42, -0.25);
    group.add(floorboard);

    const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.85, 0.26), bodyMat);
    frontShield.position.set(0, 0.86, -0.68);
    frontShield.rotation.x = 0.14;
    group.add(frontShield);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.88), new THREE.MeshStandardMaterial({ color: 0x1e2029 }));
    seat.position.set(0, 1.02, 0.22);
    group.add(seat);

    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0xe52222 }));
    tailLight.position.set(0, 0.88, 0.88);
    group.add(tailLight);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.82, 8), new THREE.MeshStandardMaterial({ color: 0x1f2430 }));
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.32, -0.62);
    group.add(bar);

    // Rider (Blue jacket, jeans, orange backpack, red helmet)
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.34), new THREE.MeshStandardMaterial({ color: 0x455a64 }));
    legs.position.set(0, 0.86, -0.05);
    group.add(legs);
    const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.32), new THREE.MeshStandardMaterial({ color: 0x1d6ec2 }));
    jacket.position.set(0, 1.38, 0.04);
    group.add(jacket);
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    backpack.position.set(0, 1.4, 0.26);
    group.add(backpack);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.25 }));
    helmet.position.set(0, 1.88, 0.02);
    group.add(helmet);

    addWheel(0, 0.34, -0.74, 0.34, 0.16);
    addWheel(0, 0.34, 0.62, 0.34, 0.16);
    addPlate(0, 0.68, 0.88);
  } else if (type === 'thar') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 4.1), new THREE.MeshStandardMaterial({ color: 0xd9264b, roughness: 0.32, metalness: 0.25 }));
    body.position.set(0, 1.0, 0);
    group.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 2.3), new THREE.MeshStandardMaterial({ color: 0x1e2235, roughness: 0.6 }));
    roof.position.set(0, 1.9, 0.35);
    group.add(roof);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.62, 1.9), new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.4 }));
    glass.position.set(0, 1.88, 0.28);
    group.add(glass);
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.28, 16), new THREE.MeshStandardMaterial({ color: 0x151822 }));
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.15, 2.15);
    group.add(spare);
    addWheel(-1.05, 0.48, -1.25, 0.48, 0.34);
    addWheel(1.05, 0.48, -1.25, 0.48, 0.34);
    addWheel(-1.05, 0.48, 1.25, 0.48, 0.34);
    addWheel(1.05, 0.48, 1.25, 0.48, 0.34);
    addPlate(0, 0.66, 2.08);
  } else if (type === 'auto') {
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.85, 2.7), new THREE.MeshStandardMaterial({ color: 0x268c51, roughness: 0.45 }));
    lower.position.set(0, 0.85, 0);
    group.add(lower);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 2.1), new THREE.MeshStandardMaterial({ color: 0xffc629, roughness: 0.45 }));
    top.position.set(0, 1.72, 0.12);
    group.add(top);
    addWheel(0, 0.36, -1.15, 0.36, 0.22);
    addWheel(-0.75, 0.36, 0.95, 0.36, 0.22);
    addWheel(0.75, 0.36, 0.95, 0.36, 0.22);
    addPlate(0, 0.68, 1.37);
  } else if (type === 'camel') {
    const camelMat = new THREE.MeshStandardMaterial({ color: 0xd98a36, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 1.8), camelMat);
    torso.position.set(0, 1.75, -1.35);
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
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.55, 0.95), new THREE.MeshStandardMaterial({ color: 0xe5226b }));
    blanket.position.set(0, 2.0, -1.35);
    group.add(blanket);
    const cart = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.9), new THREE.MeshStandardMaterial({ color: 0x8d4925, roughness: 0.8 }));
    cart.position.set(0, 1.0, 1.15);
    group.add(cart);
    addWheel(-0.95, 0.65, 1.15, 0.65, 0.14);
    addWheel(0.95, 0.65, 1.15, 0.65, 0.14);
  } else if (type === 'chhakdo') {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 2.6), new THREE.MeshStandardMaterial({ color: 0x2fb4c8, roughness: 0.45 }));
    bed.position.set(0, 1.0, 0.45);
    group.add(bed);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 2.65), new THREE.MeshStandardMaterial({ color: 0xffc629 }));
    canopy.position.set(0, 2.15, 0.45);
    group.add(canopy);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 1.1), new THREE.MeshStandardMaterial({ color: 0xe5226b }));
    front.position.set(0, 0.95, -1.35);
    group.add(front);
    addWheel(0, 0.42, -1.6, 0.42, 0.24);
    addWheel(-0.92, 0.45, 0.95, 0.45, 0.28);
    addWheel(0.92, 0.45, 0.95, 0.45, 0.28);
    addPlate(0, 0.72, 1.77);
  } else if (type === 'bicycle' || type === 'motorcycle') {
    const color = type === 'motorcycle' ? 0xe5226b : 0xffc629;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 1.75), new THREE.MeshStandardMaterial({ color, roughness: 0.35 }));
    frame.position.set(0, 0.78, 0);
    group.add(frame);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.32, -0.65);
    group.add(bar);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.34), new THREE.MeshStandardMaterial({ color: 0x1d6ec2 }));
    torso.position.set(0, 1.44, 0.08);
    group.add(torso);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.2), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    pack.position.set(0, 1.44, 0.28);
    group.add(pack);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), new THREE.MeshStandardMaterial({ color: type === 'bicycle' ? 0xffc629 : 0x111827 }));
    helmet.position.set(0, 1.98, 0.05);
    group.add(helmet);
    addWheel(0, 0.38, -0.78, 0.38, 0.16);
    addWheel(0, 0.38, 0.78, 0.38, 0.16);
    if (type === 'motorcycle') addPlate(0, 0.65, 0.9);
  } else {
    // Explorer On Foot
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.76, 0.32), new THREE.MeshStandardMaterial({ color: 0x1d6ec2 }));
    shirt.position.set(0, 1.18, 0);
    group.add(shirt);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.22), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    pack.position.set(0, 1.2, 0.24);
    group.add(pack);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), new THREE.MeshStandardMaterial({ color: 0xe0a578 }));
    head.position.set(0, 1.8, 0);
    group.add(head);
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      leg.position.set(lx, 0.38, 0);
      group.add(leg);
    });
  }

  const beam = new THREE.PointLight(0xffe699, 0, 20);
  beam.position.set(0, 1.4, -2.6);
  group.add(beam);

  return { group, wheels, beam };
}
