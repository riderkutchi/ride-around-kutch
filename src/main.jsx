
import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import * as THREE from 'three';

import './style.css';

function App() {
  const mountRef = useRef(null);
  const [place, setPlace] = useState('White Rann');
  const [night, setNight] = useState(false);
  const [gu, setGu] = useState(false);
  const [sound, setSound] = useState(false);
  const [quality, setQuality] = useState('High');
  const [loading, setLoading] = useState(true);

  const places = [
    { en: 'White Rann', gu: 'સફેદ રણ', x: 0, z: 0 },
    { en: 'Mandvi Beach', gu: 'માંડવી બીચ', x: 35, z: 0 },
    { en: 'Bhuj', gu: 'ભુજ', x: -35, z: 0 },
    { en: 'Dholavira', gu: 'ધોળાવીરા', x: 0, z: -35 },
    { en: 'Kala Dungar', gu: 'કાળો ડુંગર', x: 0, z: 35 }
  ];

  const text = (en, gujarati) => gu ? gujarati : en;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(night ? 0x101a38 : 0x86c8e9);
    scene.fog = new THREE.Fog(
      night ? 0x101a38 : 0xc6e3ed,
      35,
      180
    );

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.1,
      500
    );

    camera.position.set(0, 9, 20);

    const renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'Fast',
      powerPreference: 'high-performance'
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, quality === 'High' ? 2 : 1)
    );

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.shadowMap.enabled = quality === 'High';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(
      night ? 0x6677bb : 0xe3f5ff,
      0x80664b,
      night ? 0.65 : 2
    );
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(
      night ? 0x8da7ff : 0xffedc2,
      night ? 0.5 : 2.7
    );

    sun.position.set(-30, 55, -20);
    sun.castShadow = quality === 'High';
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Desert ground
    const groundGeometry = new THREE.PlaneGeometry(
      250, 250, 100, 100
    );

    groundGeometry.rotateX(-Math.PI / 2);

    const positions = groundGeometry.attributes.position;
    const colors = [];

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);

      const wave =
        Math.sin(x * 0.09) * 0.45 +
        Math.cos(z * 0.12) * 0.35 +
        Math.sin((x + z) * 0.04) * 0.7;

      positions.setY(i, wave);

      const color = new THREE.Color();

      if (Math.abs(x) > 60 || Math.abs(z) > 60) {
        color.setHex(0xc7a66f);
      } else {
        color.setHex(0xf0e8cf);
      }

      const variation = 0.96 + Math.random() * 0.07;
      color.multiplyScalar(variation);

      colors.push(color.r, color.g, color.b);
    }

    groundGeometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );

    groundGeometry.computeVertexNormals();

    const ground = new THREE.Mesh(
      groundGeometry,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1
      })
    );

    ground.receiveShadow = true;
    scene.add(ground);

    // Distant desert dunes
    for (let i = 0; i < 22; i++) {
      const dune = new THREE.Mesh(
        new THREE.SphereGeometry(
          1,
          20,
          12
        ),
        new THREE.MeshStandardMaterial({
          color: i % 2 ? 0xd8bb86 : 0xc9a46c,
          roughness: 1
        })
      );

      dune.scale.set(
        12 + Math.random() * 15,
        2 + Math.random() * 4,
        7 + Math.random() * 9
      );

      dune.position.set(
        (Math.random() - 0.5) * 200,
        -1,
        -55 - Math.random() * 65
      );

      scene.add(dune);
    }

    // Salt crystal decorations
    const crystalMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.1
    });

    for (let i = 0; i < 110; i++) {
      const crystal = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
          0.15 + Math.random() * 0.3,
          0
        ),
        crystalMaterial
      );

      crystal.position.set(
        (Math.random() - 0.5) * 90,
        0.1,
        (Math.random() - 0.5) * 90
      );

      crystal.rotation.set(
        Math.random(),
        Math.random(),
        Math.random()
      );

      scene.add(crystal);
    }

    // Traditional Kutch tent
    const tent = new THREE.Group();

    const tentBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3.5, 3, 8),
      new THREE.MeshStandardMaterial({ color: 0xb64e32 })
    );

    tentBase.position.y = 1.5;
    tent.add(tentBase);

    const tentRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 2.3, 8),
      new THREE.MeshStandardMaterial({ color: 0xe3b85b })
    );

    tentRoof.position.y = 4.1;
    tent.add(tentRoof);

    tent.position.set(12, 0, -5);
    tent.traverse((obj) => {
      if (obj.isMesh) obj.castShadow = true;
    });
    scene.add(tent);

    // Small desert rocks
    for (let i = 0; i < 40; i++) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
          0.5 + Math.random() * 1.2,
          0
        ),
        new THREE.MeshStandardMaterial({
          color: 0x9b896f,
          roughness: 1
        })
      );

      rock.position.set(
        (Math.random() - 0.5) * 100,
        0.4,
        (Math.random() - 0.5) * 100
      );

      rock.scale.y = 0.55;
      scene.add(rock);
    }

    // Stars in night mode
    if (night) {
      const starGeometry = new THREE.BufferGeometry();
      const starPositions = [];

      for (let i = 0; i < 500; i++) {
        starPositions.push(
          (Math.random() - 0.5) * 300,
          20 + Math.random() * 100,
          (Math.random() - 0.5) * 300
        );
      }

      starGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(starPositions, 3)
      );

      const stars = new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.65
        })
      );

      scene.add(stars);
    }

    // Sun or moon
    const celestial = new THREE.Mesh(
      new THREE.SphereGeometry(4, 24, 24),
      new THREE.MeshBasicMaterial({
        color: night ? 0xdce6ff : 0xffd16a
      })
    );

    celestial.position.set(-45, 35, -100);
    scene.add(celestial);

    // Location marker
    const marker = new THREE.Group();

    const markerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 2, 12),
      new THREE.MeshStandardMaterial({ color: 0xd49a43 })
    );

    markerBase.position.y = 1;
    marker.add(markerBase);

    const markerTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xff5533,
        emissive: 0x441100
      })
    );

    markerTop.position.y = 2.2;
    marker.add(markerTop);

    marker.position.set(0, 0, 0);
    scene.add(marker);

    // Camera drag and zoom
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let rotation = 0;
    let cameraHeight = 20;
    let targetX = 0;
    let targetZ = 0;

    const pointerDown = (e) => {
      dragging = true;
      previousX = e.clientX;
      previousY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const pointerMove = (e) => {
      if (!dragging) return;

      const dx = e.clientX - previousX;
      const dy = e.clientY - previousY;

      rotation -= dx * 0.005;
      cameraHeight = THREE.MathUtils.clamp(
        cameraHeight + dy * 0.04,
        6,
        35
      );

      previousX = e.clientX;
      previousY = e.clientY;
    };

    const pointerUp = () => {
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const wheel = (e) => {
      cameraHeight = THREE.MathUtils.clamp(
        cameraHeight + e.deltaY * 0.025,
        5,
        35
      );
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'none';

    renderer.domElement.addEventListener('pointerdown', pointerDown);
    renderer.domElement.addEventListener('pointermove', pointerMove);
    renderer.domElement.addEventListener('pointerup', pointerUp);
    renderer.domElement.addEventListener('pointercancel', pointerUp);
    renderer.domElement.addEventListener('wheel', wheel);

    const selected = places.find((p) => p.en === place);

    if (selected) {
      targetX = selected.x;
      targetZ = selected.z;
      marker.position.set(selected.x, 0, selected.z);
    }

    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const distance = 22;
      const cameraX = targetX + Math.sin(rotation) * distance;
      const cameraZ = targetZ + Math.cos(rotation) * distance;

      camera.position.lerp(
        new THREE.Vector3(cameraX, cameraHeight, cameraZ),
        0.045
      );

      camera.lookAt(targetX, 0, targetZ);

      marker.children[1].position.y =
        2.2 + Math.sin(Date.now() * 0.003) * 0.25;

      renderer.render(scene, camera);
    };

    animate();
    setLoading(false);

    const resize = () => {
      if (!container) return;

      camera.aspect =
        container.clientWidth / container.clientHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        container.clientWidth,
        container.clientHeight
      );
    };

    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);

      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointercancel', pointerUp);
      renderer.domElement.removeEventListener('wheel', wheel);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();

        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [place, night, quality]);

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">✦</span>
          RIDE AROUND <b>KUTCH</b>
        </div>

        <button
          className="language"
          onClick={() => setGu(!gu)}
        >
          {gu ? 'English' : 'ગુજરાતી'}
        </button>
      </header>

      <div className="hero">
        <div className="scene" ref={mountRef}>
          {loading && <div className="loading">Loading 3D World...</div>}
        </div>

        <div className="scene-label">
          <small>{text('NOW EXPLORING', 'હાલમાં જોઈ રહ્યા છો')}</small>
          <h1>{places.find(p => p.en === place)?.[gu ? 'gu' : 'en']}</h1>
          <p>{text('Discover the magical land of Kutch', 'કચ્છની જાદુઈ ધરતીને માણો')}</p>
        </div>

        <div className="control-panel">
          <h2>{text('Explore Kutch', 'કચ્છની સફર')}</h2>
          <p>{text('Choose your destination', 'તમારું સ્થળ પસંદ કરો')}</p>

          <label>{text('WHERE TO START', 'ક્યાંથી શરૂઆત કરવી')}</label>
          <select value={place} onChange={(e) => setPlace(e.target.value)}>
            {places.map(p => (
              <option key={p.en} value={p.en}>
                {gu ? p.gu : p.en}
              </option>
            ))}
          </select>

          <label>{text('TIME OF DAY', 'સમય પસંદ કરો')}</label>
          <div className="button-grid">
            <button onClick={() => setNight(false)}>☀️ {text('Day', 'દિવસ')}</button>
            <button onClick={() => setNight(true)}>🌙 {text('Night', 'રાત')}</button>
          </div>

          <label>{text('PICTURE QUALITY', 'ફોટો ક્વોલિટી')}</label>
          <select value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option value="Fast">Fast</option>
            <option value="Balanced">Balanced</option>
            <option value="High">High</option>
          </select>

          <label>{text('SOUND SETTINGS', 'સાઉન્ડ સેટિંગ')}</label>
          <button className="sound" onClick={() => setSound(!sound)}>
            {sound ? '🔊 Sound ON' : '🔇 Sound OFF'}
          </button>

          <div className="instructions">
            <b>{text('HOW TO EXPLORE', 'કેવી રીતે ફરવું')}</b>
            <p>🖱️ {text('Drag to rotate camera', 'કેમેરા ફેરવવા Drag કરો')}</p>
            <p>🔍 {text('Scroll to zoom in / out', 'Zoom માટે Scroll કરો')}</p>
            <p>📍 {text('Select a destination above', 'ઉપરથી સ્થળ પસંદ કરો')}</p>
          </div>
        </div>

        <div className="bottom-hint">
          {text('A GAME STYLE KUTCH EXPERIENCE', 'કચ્છનો ગેમ સ્ટાઇલ અનુભવ')}
        </div>
      </div>

      <footer className="footer">
        <span>RIDE AROUND KUTCH</span>
        <span>{text('Discover • Explore • Experience', 'જાણો • ફરો • માણો')}</span>
        <span>© 2026</span>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
