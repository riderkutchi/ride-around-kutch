import React, { useState, useRef, useCallback } from 'react';
import { LOCATIONS, VEHICLES, ACTIVITIES, TIMES_OF_DAY } from './data/kutchData';
import LocationThumb from './components/LocationThumb';
import KutchMap3D from './components/KutchMap3D';
import VehicleOverlay from './components/VehicleOverlay';
import { RoundMiniMap, FullKutchMapModal } from './components/RoundMiniMap';
import { VehicleSheet, ActivitySheet, SettingsSheet } from './components/BottomSheets';
import { playHorn, playChime } from './utils/sound';

export default function App() {
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [vehicle, setVehicle] = useState(VEHICLES[1]); // Bicycle default
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [timeOfDay, setTimeOfDay] = useState('sunset');
  const [quality, setQuality] = useState('Auto');
  const [soundOn, setSoundOn] = useState(true);

  const [mapReady, setMapReady] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [activeSheet, setActiveSheet] = useState(null); // 'vehicle' | 'activity' | 'settings' | 'map'
  const [nearbyHotspot, setNearbyHotspot] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [teleportTarget, setTeleportTarget] = useState(null);
  const [toast, setToast] = useState('');

  const [telemetry, setTelemetry] = useState({
    pos: LOCATIONS[0].center,
    bearing: LOCATIONS[0].bearing,
    steer: 0,
    speedKmh: 0,
  });

  const joystickRef = useRef({ x: 0, y: 0 });
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyBaseRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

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

  const handleHotspotAction = () => {
    if (!nearbyHotspot) return;
    playChime(soundOn);
    setActiveCard(nearbyHotspot);
  };

  return (
    <div className="app-shell">
      {/* REAL 3D KUTCH MAP */}
      <KutchMap3D
        location={location}
        timeOfDay={timeOfDay}
        quality={quality}
        exploring={exploring}
        vehicle={vehicle}
        joystickRef={joystickRef}
        teleportTarget={teleportTarget}
        onTelemetry={setTelemetry}
        onNearbyHotspot={setNearbyHotspot}
        onMapReady={() => setMapReady(true)}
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
                onClick={() => {
                  setExploring(true);
                  playChime(soundOn);
                  showToast(`Riding in ${location.name} — Use Left Pad or WASD to move!`);
                }}
              >
                {mapReady ? `Explore ${location.name}` : `Loading Kutch Map...`}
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
                setActiveCard(null);
              }}
            >
              ← Menu
            </button>

            <div className="hud-center-group">
              <button className="hud-badge" onClick={() => setActiveSheet('vehicle')}>
                {location.name} • {vehicle.emoji} {vehicle.name}
              </button>
              <div className="speed-pill">{telemetry.speedKmh} km/h</div>
            </div>

            <RoundMiniMap
              playerPos={telemetry.pos}
              bearing={telemetry.bearing}
              hotspots={location.hotspots}
              onOpenFullMap={() => setActiveSheet('map')}
            />
          </div>

          {toast && <div className="toast-banner">{toast}</div>}

          {/* Animated Third-Person Vehicle on Screen */}
          <VehicleOverlay
            vehicle={vehicle}
            steer={telemetry.steer}
            speedKmh={telemetry.speedKmh}
          />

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

          {/* Right Controls: Horn + Context Yellow Action Button */}
          <div className="hud-right-actions">
            {nearbyHotspot && (
              <button className="yellow-action-btn" onClick={handleHotspotAction}>
                <span>{nearbyHotspot.emoji}</span>
                <span>{nearbyHotspot.actionLabel || nearbyHotspot.title}</span>
              </button>
            )}

            <button
              className="horn-btn"
              onClick={() => {
                playHorn(vehicle.id, soundOn);
                showToast(`${vehicle.emoji} Beep! Riding through ${location.name}`);
              }}
              title="Horn / Bell"
            >
              📣
            </button>
          </div>
        </div>
      )}

      {/* LANDMARK INTERACTION POPUP */}
      {activeCard && (
        <div className="sheet-backdrop" onClick={() => setActiveCard(null)}>
          <div className="sheet-panel landmark-modal" onClick={(e) => e.stopPropagation()}>
            <div className="landmark-emoji-big">{activeCard.emoji}</div>
            <h2>{activeCard.title}</h2>
            <p className="landmark-desc">{activeCard.detail}</p>
            <button className="explore-btn" onClick={() => setActiveCard(null)}>
              Continue Exploring Kutch
            </button>
          </div>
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
      <FullKutchMapModal
        open={activeSheet === 'map'}
        currentLocation={location}
        onSelectLocation={(loc) => {
          setLocation(loc);
          showToast(`Travelled to ${loc.name} (${loc.gujarati})`);
        }}
        onTeleportCoords={(coords, title) => {
          setTeleportTarget({ coords, ts: Date.now() });
          showToast(`Jumped to ${title}`);
        }}
        onClose={() => setActiveSheet(null)}
      />
    </div>
  );
}
