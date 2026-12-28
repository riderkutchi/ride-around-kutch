import React, { useState, useEffect, useRef } from 'react';
import { LOCATIONS, VEHICLES, ACTIVITIES, TIMES_OF_DAY } from './data/kutchData';
import LocationThumb from './components/LocationThumb';
import KutchScene from './components/KutchScene';
import { VehicleSheet, ActivitySheet, SettingsSheet } from './components/BottomSheets';

export default function App() {
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [vehicle, setVehicle] = useState(VEHICLES[0]);
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [timeOfDay, setTimeOfDay] = useState('sunset');
  const [quality, setQuality] = useState('Auto');
  const [soundOn, setSoundOn] = useState(true);

  const [loadPct, setLoadPct] = useState(0);
  const [exploring, setExploring] = useState(false);
  const [activeSheet, setActiveSheet] = useState(null); // 'vehicle' | 'activity' | 'settings' | 'map'
  const [nearbyHotspot, setNearbyHotspot] = useState(null);
  const [toast, setToast] = useState('');

  const joystickRef = useRef({ x: 0, y: 0 });
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyBaseRef = useRef(null);

  // Smooth city loader on location switch
  useEffect(() => {
    setLoadPct(0);
    const timer = setInterval(() => {
      setLoadPct((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 20);
      });
    }, 90);
    return () => clearInterval(timer);
  }, [location.id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const handleJoystickMove = (clientX, clientY) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 18;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    joystickRef.current = { x: dx / maxR, y: dy / maxR };
  };

  const resetJoystick = () => {
    setJoyKnob({ x: 0, y: 0 });
    joystickRef.current = { x: 0, y: 0 };
  };

  const triggerAction = () => {
    if (!nearbyHotspot) return;
    showToast(`${nearbyHotspot.emoji} ${nearbyHotspot.title} — ${nearbyHotspot.detail}`);
  };

  return (
    <div className="app-shell">
      {/* Live 3D World Background */}
      <KutchScene
        location={location}
        timeOfDay={timeOfDay}
        quality={quality}
        exploring={exploring}
        vehicle={vehicle}
        joystickRef={joystickRef}
        onNearbyHotspot={setNearbyHotspot}
      />

      {/* HOME MENU OVERLAY */}
      {!exploring && (
        <div className="home-overlay">
          <header className="hero-header">
            <h1 className="gujarati-title">કચ્છ</h1>
            <div className="brand-subtitle">Ride Around Kutch</div>
            <div className="active-spot">
              <span>{location.name}</span>
              <span className="spot-guj">{location.gujarati}</span>
            </div>
          </header>

          <section className="bottom-dock">
            <div className="section-label">Where to start</div>
            <div className="location-strip">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  className={`loc-card ${location.id === loc.id ? 'selected' : ''}`}
                  onClick={() => setLocation(loc)}
                >
                  <div className="loc-arch">
                    <LocationThumb id={loc.id} />
                  </div>
                  <span className="loc-name">{loc.name}</span>
                </button>
              ))}
            </div>

            <div className="selector-row">
              <button className="selector-box" onClick={() => setActiveSheet('vehicle')}>
                <span className="selector-icon">{vehicle.emoji}</span>
                <div className="selector-meta">
                  <span className="meta-small">How to go</span>
                  <span className="meta-main">{vehicle.name}</span>
                </div>
              </button>

              <button className="selector-box" onClick={() => setActiveSheet('activity')}>
                <span className="selector-icon">{activity.emoji}</span>
                <div className="selector-meta">
                  <span className="meta-small">Things to do</span>
                  <span className="meta-main">{activity.name}</span>
                </div>
              </button>
            </div>

            <div className="time-bar">
              {TIMES_OF_DAY.map((t) => (
                <button
                  key={t.id}
                  className={`time-tab ${timeOfDay === t.id ? 'active' : ''}`}
                  onClick={() => setTimeOfDay(t.id)}
                >
                  <span className="time-icon">{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div className="cta-row">
              <button
                className="settings-btn"
                aria-label="Settings"
                onClick={() => setActiveSheet('settings')}
              >
                🎛️
              </button>

              <button
                className="explore-btn"
                disabled={loadPct < 100}
                onClick={() => {
                  setExploring(true);
                  showToast(`Exploring ${location.name} (${vehicle.name}) — Drag to look around!`);
                }}
              >
                {loadPct < 100 ? `Loading Kutch, ${loadPct}%` : `Explore ${location.name}`}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* PLAYABLE EXPLORATION HUD */}
      {exploring && (
        <div className="hud-layer">
          <div className="hud-top">
            <button
              className="hud-pill"
              onClick={() => {
                setExploring(false);
                setNearbyHotspot(null);
              }}
            >
              ← Menu
            </button>
            <div className="hud-badge">
              {location.name} • {vehicle.emoji} {vehicle.name}
            </div>
            <button
              className="round-map-btn"
              title="Open Kutch Map"
              onClick={() => setActiveSheet('map')}
            >
              🗺️
            </button>
          </div>

          {toast && <div className="toast-banner">{toast}</div>}

          {/* Left Virtual Joystick */}
          <div
            ref={joyBaseRef}
            className="joystick-base"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleJoystickMove(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === 'touch') {
                handleJoystickMove(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
          >
            <div
              className="joystick-knob"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            />
          </div>

          {/* Context Yellow Action Button */}
          {nearbyHotspot && (
            <button className="yellow-action-btn" onClick={triggerAction}>
              <span>{nearbyHotspot.emoji}</span>
              <span>{nearbyHotspot.title}</span>
            </button>
          )}
        </div>
      )}

      {/* BOTTOM SHEETS */}
      <VehicleSheet
        open={activeSheet === 'vehicle'}
        selected={vehicle}
        onSelect={setVehicle}
        onClose={() => setActiveSheet(null)}
      />
      <ActivitySheet
        open={activeSheet === 'activity'}
        selected={activity}
        onSelect={setActivity}
        onClose={() => setActiveSheet(null)}
      />
      <SettingsSheet
        open={activeSheet === 'settings'}
        quality={quality}
        onQualityChange={setQuality}
        soundOn={soundOn}
        onSoundChange={setSoundOn}
        onClose={() => setActiveSheet(null)}
      />

      {/* BIG KUTCH MAP FAST-TRAVEL MODAL */}
      {activeSheet === 'map' && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h2>Kutch Fast-Travel Map</h2>
              <button className="done-btn" onClick={() => setActiveSheet(null)}>Done</button>
            </div>
            <div className="activity-list">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  className={`activity-row ${location.id === loc.id ? 'active' : ''}`}
                  onClick={() => {
                    setLocation(loc);
                    setActiveSheet(null);
                    showToast(`Teleported to ${loc.name} (${loc.gujarati})`);
                  }}
                >
                  <span className="activity-emoji">📍</span>
                  <div className="activity-text">
                    <div className="activity-title">{loc.name} — {loc.gujarati}</div>
                    <div className="activity-desc">{loc.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
