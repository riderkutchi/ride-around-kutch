// Fetches real OpenStreetMap 3D buildings & roads for Bhuj City (Hamirsar Lake & Prag Mahal area)
// Caches in localStorage so subsequent visits load in 0ms!

const CACHE_KEY = 'rak.osm.bhuj.v1';

export async function fetchBhujOSM(centerLat, centerLon) {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {}

  const radius = 320; // meters around Prag Mahal & Hamirsar Lake
  const query = `[out:json][timeout:12];(way["building"](around:${radius},${centerLat},${centerLon});way["highway"~"primary|secondary|tertiary|residential"](around:${radius},${centerLat},${centerLon}););out body;>;out skel qt;`;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: 'data=' + encodeURIComponent(query),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    if (!res.ok) return null;
    const raw = await res.json();
    const nodes = new Map();
    for (const el of raw.elements || []) {
      if (el.type === 'node') nodes.set(el.id, [el.lat, el.lon]);
    }

    const metersPerLat = 110540;
    const metersPerLon = 111320 * Math.cos((centerLat * Math.PI) / 180);
    const toLocal = ([lat, lon]) => [
      (lon - centerLon) * metersPerLon,
      -(lat - centerLat) * metersPerLat,
    ];

    const buildings = [];
    const roads = [];

    for (const el of raw.elements || []) {
      if (el.type !== 'way' || !el.nodes || el.nodes.length < 2) continue;
      const pts = el.nodes.map((id) => nodes.get(id)).filter(Boolean).map(toLocal);
      if (pts.length < 2) continue;

      if (el.tags?.building && pts.length >= 4) {
        // Skip buildings overlapping our central Prag Mahal & Hamirsar showcase zone
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        if (Math.hypot(cx, cz) < 42) continue;

        const levels = parseFloat(el.tags['building:levels']) || (2 + (el.id % 4));
        buildings.push({
          pts,
          h: Math.min(26, Math.max(5.5, levels * 3.4)),
          c: el.id % 5,
        });
      } else if (el.tags?.highway) {
        roads.push(pts);
      }
    }

    const parsed = { buildings: buildings.slice(0, 260), roads: roads.slice(0, 120) };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
    } catch {}
    return parsed;
  } catch {
    return null;
  }
}
