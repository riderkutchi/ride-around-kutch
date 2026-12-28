import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { LOCATIONS } from '../data/kutchData';

export function RoundMiniMap({ playerPos, bearing, hotspots, onOpenFullMap }) {
  // Convert nearby hotspots into radar relative positions (radius = 600m)
  const rangeMeters = 750;
  const rad = (-bearing * Math.PI) / 180;

  return (
    <button
      className="round-radar"
      onClick={onOpenFullMap}
      title="Open full Kutch map"
      aria-label="Open full Kutch map"
    >
      <div className="radar-ring ring-1" />
      <div className="radar-ring ring-2" />
      <span className="radar-n" style={{ transform: `rotate(${-bearing}deg) translateY(-27px)` }}>
        N
      </span>

      {hotspots.map((h) => {
        const dxMeters = (h.coords[0] - playerPos[0]) * 111320 * Math.cos((playerPos[1] * Math.PI) / 180);
        const dyMeters = (h.coords[1] - playerPos[1]) * 110540;
        const rx = dxMeters * Math.cos(rad) - dyMeters * Math.sin(rad);
        const ry = dxMeters * Math.sin(rad) + dyMeters * Math.cos(rad);
        const px = Math.max(-24, Math.min(24, (rx / rangeMeters) * 28));
        const py = Math.max(-24, Math.min(24, (-ry / rangeMeters) * 28));
        return (
          <span
            key={h.id}
            className="radar-dot"
            style={{ transform: `translate(${px}px, ${py}px)` }}
          />
        );
      })}

      {/* Player Arrow */}
      <div className="radar-arrow" />
    </button>
  );
}

export function FullKutchMapModal({ open, currentLocation, onSelectLocation, onTeleportCoords, onClose }) {
  const mapContainerRef = useRef(null);

  useEffect(() => {
    if (!open || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [69.72, 23.42],
      zoom: 7.7,
      pitch: 0,
    });

    LOCATIONS.forEach((loc) => {
      const el = document.createElement('button');
      el.className = `bigmap-pin ${loc.id === currentLocation.id ? 'active' : ''}`;
      el.innerHTML = `<span>📍</span><b>${loc.name}</b>`;
      el.onclick = () => {
        onSelectLocation(loc);
        onClose();
      };
      new maplibregl.Marker({ element: el }).setLngLat(loc.center).addTo(map);
    });

    return () => map.remove();
  }, [open, currentLocation.id]);

  if (!open) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel sheet-map" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2>Kutch Live Map — Tap to Travel</h2>
          <button className="done-btn" onClick={onClose}>Done</button>
        </div>

        <div ref={mapContainerRef} className="bigmap-canvas" />

        <div className="quick-jump-strip">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              className={`jump-chip ${loc.id === currentLocation.id ? 'active' : ''}`}
              onClick={() => {
                onSelectLocation(loc);
                onClose();
              }}
            >
              {loc.name}
            </button>
          ))}
        </div>

        <div className="hotspot-quick-list">
          <div className="hotspot-quick-title">Jump directly to {currentLocation.name} spots:</div>
          <div className="hotspot-chips">
            {currentLocation.hotspots.map((h) => (
              <button
                key={h.id}
                className="hotspot-chip"
                onClick={() => {
                  onTeleportCoords(h.coords, h.title);
                  onClose();
                }}
              >
                {h.emoji} {h.title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
