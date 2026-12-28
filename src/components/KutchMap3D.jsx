import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { distanceMeters } from '../data/kutchData';

export default function KutchMap3D({
  location,
  timeOfDay,
  quality,
  exploring,
  vehicle,
  joystickRef,
  teleportTarget,
  onTelemetry,
  onNearbyHotspot,
  onMapReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  const liveRef = useRef({
    exploring,
    vehicle,
    location,
    pos: [...location.center],
    bearing: location.bearing || 0,
    keys: {},
    nearId: null,
  });

  liveRef.current.exploring = exploring;
  liveRef.current.vehicle = vehicle;
  liveRef.current.location = location;

  // Initialize MapLibre GL once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: location.center,
      zoom: location.zoom,
      pitch: 64,
      bearing: location.bearing || 0,
      antialias: quality !== 'Fast',
      maxPitch: 82,
    });

    mapRef.current = map;

    map.on('load', () => {
      // Ensure 3D buildings layer is prominent
      const layers = map.getStyle().layers || [];
      const has3d = layers.some((l) => l.type === 'fill-extrusion');
      if (!has3d && map.getSource('openmaptiles')) {
        map.addLayer({
          id: 'kutch-3d-buildings',
          source: 'openmaptiles',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 13.5,
          paint: {
            'fill-extrusion-color': '#e8d5c4',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.9,
          },
        });
      }
      onMapReady?.();
    });

    const onKeyDown = (e) => {
      liveRef.current.keys[e.code] = true;
    };
    const onKeyUp = (e) => {
      liveRef.current.keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!mapRef.current) return;

      if (!liveRef.current.exploring) {
        // Gentle cinematic rotation in home preview
        const nextBearing = (map.getBearing() + dt * 5.5) % 360;
        map.setBearing(nextBearing);
        return;
      }

      // Sync bearing if user dragged the map to look around
      let bearing = map.getBearing();
      const keys = liveRef.current.keys;
      let throttle = 0;
      let steer = 0;

      if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
      if (keys['KeyS'] || keys['ArrowDown']) throttle -= 0.7;
      if (keys['KeyA'] || keys['ArrowLeft']) steer -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) steer += 1;

      if (joystickRef?.current) {
        if (Math.abs(joystickRef.current.y) > 0.08) throttle += -joystickRef.current.y;
        if (Math.abs(joystickRef.current.x) > 0.08) steer += joystickRef.current.x;
      }

      throttle = Math.max(-0.8, Math.min(1, throttle));
      steer = Math.max(-1, Math.min(1, steer));

      if (Math.abs(steer) > 0.05) {
        bearing = bearing + steer * dt * 85;
      }

      const speedFactor = liveRef.current.vehicle?.speedFactor || 0.00004;
      const moveStep = throttle * speedFactor * (dt * 60);

      if (Math.abs(moveStep) > 0.0000001) {
        const rad = (bearing * Math.PI) / 180;
        const lng = liveRef.current.pos[0] + Math.sin(rad) * moveStep;
        const lat = liveRef.current.pos[1] + Math.cos(rad) * moveStep;
        liveRef.current.pos = [lng, lat];
      }

      liveRef.current.bearing = bearing;

      if (Math.abs(moveStep) > 0.0000001 || Math.abs(steer) > 0.05) {
        map.jumpTo({
          center: liveRef.current.pos,
          bearing,
        });
      }

      const speedKmh = Math.round(Math.abs(throttle) * (liveRef.current.vehicle?.maxKmh || 15));
      onTelemetry?.({
        pos: liveRef.current.pos,
        bearing,
        steer,
        speedKmh,
      });

      // Check proximity to real Kutch hotspots
      let nearest = null;
      let minDist = 175; // meters
      for (const h of liveRef.current.location.hotspots) {
        const d = distanceMeters(liveRef.current.pos, h.coords);
        if (d < minDist) {
          minDist = d;
          nearest = { ...h, dist: Math.round(d) };
        }
      }
      const nextNearId = nearest ? nearest.id : null;
      if (nextNearId !== liveRef.current.nearId) {
        liveRef.current.nearId = nextNearId;
        onNearbyHotspot?.(nearest);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      markersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Fly to new Kutch location & place real map markers for its hotspots
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    liveRef.current.pos = [...location.center];
    liveRef.current.bearing = location.bearing || 0;
    liveRef.current.nearId = null;
    onNearbyHotspot?.(null);

    map.flyTo({
      center: location.center,
      zoom: exploring ? 17.2 : location.zoom,
      pitch: exploring ? 74 : 62,
      bearing: location.bearing || 0,
      duration: 1400,
    });

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add interactive Kutch landmark pins on the 3D map
    location.hotspots.forEach((h) => {
      const el = document.createElement('div');
      el.className = 'kutch-hotspot-pin';
      el.innerHTML = `<span class="pin-emoji">${h.emoji}</span><span class="pin-label">${h.title}</span>`;
      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat(h.coords)
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [location.id]);

  // Adjust camera pitch/zoom when switching between Home Menu and Explore Mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      center: liveRef.current.pos,
      zoom: exploring ? 17.4 : location.zoom,
      pitch: exploring ? 75 : 62,
      duration: 900,
    });
  }, [exploring]);

  // Teleport to specific hotspot coords from Full Map modal
  useEffect(() => {
    if (!teleportTarget || !mapRef.current) return;
    liveRef.current.pos = [...teleportTarget.coords];
    mapRef.current.flyTo({
      center: teleportTarget.coords,
      zoom: 17.5,
      pitch: 75,
      duration: 1000,
    });
  }, [teleportTarget]);

  return (
    <div className={`map-wrapper time-${timeOfDay}`}>
      <div ref={containerRef} className="map-canvas" />
      <div className={`sky-atmosphere sky-${timeOfDay}`} />
    </div>
  );
}
