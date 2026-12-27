
import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import * as THREE from "three";
import "./style.css";

const vehicles = [
  { name: "On foot", icon: "🚶", color: 0xffc928 },
  { name: "Bicycle", icon: "🚲", color: 0xe83e75 },
  { name: "Segway", icon: "🛴", color: 0x242344 },
  { name: "Scooter", icon: "🛵", color: 0x27b7c6 },
  { name: "Motorbike", icon: "🏍️", color: 0xe83e75 },
  { name: "Car", icon: "🚗", color: 0x4388d4 },
  { name: "Auto", icon: "🛺", color: 0x28a66a },
  { name: "City bus", icon: "🚌", color: 0xe83e75 }
];

function App() {
  const mountRef = useRef(null);
  const [selected, setSelected] = useState(0);
  const [started, setStarted] = useState(false);
  const [night, setNight] = useState(false);
  const [gu, setGu] = useState(false);
  const [keys, setKeys] = useState({});
  const [speed, setSpeed] = useState(0);

  useEffect(() => {
    if (!started) return;

    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(night ? 0x101a38 : 0x86c8e9);
    scene.fog = new THREE.Fog(scene.background, 40, 220);

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.1,
      500
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8c7554, 2));

    const sun = new THREE.DirectionalLight(0xffedc2, 2.5);
    sun.position.set(-30, 60, -30);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 500, 80, 80),
      new THREE.MeshStandardMaterial({
        color: 0xf0e8cf,
        roughness: 1
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Desert dunes
    for (let i = 0; i < 35; i++) {
      const dune = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({
          color: 0xd5b77f,
          roughness: 1
        })
      );
      dune.scale.set(15 + Math.random() * 15, 2 + Math.random() * 3, 8);
      dune.position.set(
        (Math.random() - 0.5) * 350,
        -1,
        -50 - Math.random() * 150
      );
      scene.add(dune);
    }

    // Traditional Kutch tent
    const tent = new THREE.Group();

    const tentBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3.5, 3, 8),
      new THREE.MeshStandardMaterial({ color: 0xb64e32 })
    );
    tentBase.position.y = 1.5;
    tent.add(tentBase);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 2.5, 8),
      new THREE.MeshStandardMaterial({ color: 0xe3b85b })
    );
    roof.position.y = 4.2;
    tent.add(roof);
    tent.position.set(15, 0, -20);
    scene.add(tent);

    // Stars
    if (night) {
      const starGeo = new THREE.BufferGeometry();
      const points = [];

      for (let i = 0; i < 600; i++) {
        points.push(
          (Math.random() - 0.5) * 400,
          20 + Math.random() * 100,
          (Math.random() - 0.5) * 400
        );
      }

      starGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(points, 3)
      );

      scene.add(new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.7 })
      ));
    }

    // Vehicle model
    const player = new THREE.Group();
    const color = vehicles[selected].color;

    if (selected === 0) {
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.45, 1, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0xffb36b })
      );
      body.position.y = 1.2;
      player.add(body);
    } else {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(
          selected === 7 ? 3.5 : selected === 6 ? 2.2 : 1.5,
          selected === 7 ? 1.5 : 0.7,
          selected === 7 ? 5 : 2.5
        ),
        new THREE.MeshStandardMaterial({ color })
      );
      body.position.y = 1;
      player.add(body);

      if (selected === 5 || selected === 6 || selected === 7) {
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(
            selected === 7 ? 2.8 : 1.2,
            0.8,
            selected === 7 ? 2 : 1.3
          ),
          new THREE.MeshStandardMaterial({ color: 0x9bd8e8 })
        );
        cabin.position.set(0, 1.7, -0.2);
        player.add(cabin);
      }

      const wheelCount = selected === 7 ? 6 : 4;
      for (let i = 0; i < wheelCount; i++) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16),
          new THREE.MeshStandardMaterial({ color: 0x171717 })
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(
          i % 2 === 0 ? -0.9 : 0.9,
          0.45,
          selected === 7
            ? -1.8 + Math.floor(i / 2) * 1.5
            : i < 2 ? -0.8 : 0.8
        );
        player.add(wheel);
      }
    }

    player.position.set(0, 0, 0);
    scene.add(player);

    camera.position.set(0, 8, 13);

    let rotation = 0;
    let animationId;
    let currentSpeed = 0;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const forward = keys["w"] || keys["arrowup"];
      const backward = keys["s"] || keys["arrowdown"];
      const left = keys["a"] || keys["arrowleft"];
      const right = keys["d"] || keys["arrowright"];

      if (left) rotation += 0.035;
      if (right) rotation -= 0.035;

      if (forward) currentSpeed = Math.min(currentSpeed + 0.012, 0.45);
      else if (backward) currentSpeed = Math.max(currentSpeed - 0.012, -0.2);
      else currentSpeed *= 0.96;

      player.rotation.y = rotation;
      player.position.x += Math.sin(rotation) * currentSpeed;
      player.position.z += Math.cos(rotation) * currentSpeed;

      camera.position.lerp(
        new THREE.Vector3(
          player.position.x - Math.sin(rotation) * 12,
          7,
          player.position.z - Math.cos(rotation) * 12
        ),
        0.06
      );

      camera.lookAt(player.position.x, 1, player.position.z);
      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      scene.traverse(obj => {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material?.dispose();
      });
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [started, night, selected, keys]);

  useEffect(() => {
    const down = e => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
        setKeys(old => ({ ...old, [key]: true }));
      }
    };
    const up = e => {
      const key = e.key.toLowerCase();
      setKeys(old => ({ ...old, [key]: false }));
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  if (!started) {
    return (
      <div className="vehicle-screen">
        <h1>Choose a vehicle</h1>
        <div className="vehicle-grid">
          {vehicles.map((v, i) => (
            <button
              key={v.name}
              className={`vehicle-card ${selected === i ? "active" : ""}`}
              onClick={() => setSelected(i)}
            >
              <span>{v.icon}</span>
              <strong>{v.name}</strong>
            </button>
          ))}
        </div>
        <button className="done-button" onClick={() => setStarted(true)}>
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="game-screen">
      <header className="game-header">
        <strong>✦ RIDE AROUND KUTCH</strong>
        <button onClick={() => setGu(!gu)}>
          {gu ? "English" : "ગુજરાતી"}
        </button>
        <button onClick={() => setNight(!night)}>
          {night ? "☀️ Day" : "🌙 Night"}
        </button>
        <button onClick={() => setStarted(false)}>Vehicles</button>
      </header>

      <div className="game-world" ref={mountRef} />

      <div className="location-label">
        <small>{gu ? "હાલનું સ્થળ" : "NOW EXPLORING"}</small>
        <h2>{gu ? "સફેદ રણ" : "White Rann"}</h2>
        <p>{vehicles[selected].icon} {vehicles[selected].name}</p>
      </div>

      <div className="game-help">
        <b>HOW TO DRIVE</b>
        <p>W / ↑ : Forward</p>
        <p>S / ↓ : Reverse</p>
        <p>A / ← : Left</p>
        <p>D / → : Right</p>
      </div>

      <div className="mobile-controls">
        <button onPointerDown={() => setKeys(k => ({...k, a:true}))}
          onPointerUp={() => setKeys(k => ({...k, a:false}))}>◀</button>
        <button onPointerDown={() => setKeys(k => ({...k, w:true}))}
          onPointerUp={() => setKeys(k => ({...k, w:false}))}>▲</button>
        <button onPointerDown={() => setKeys(k => ({...k, s:true}))}
          onPointerUp={() => setKeys(k => ({...k, s:false}))}>▼</button>
        <button onPointerDown={() => setKeys(k => ({...k, d:true}))}
          onPointerUp={() => setKeys(k => ({...k, d:false}))}>▶</button>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
