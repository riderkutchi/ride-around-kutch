export const PLACES = {
  bhuj: {
    id: 'bhuj',
    name: 'Bhuj City',
    gujarati: 'ભુજ શહેર',
    desc: 'Hamirsar Lake, Prag Mahal Clocktower & real OpenStreetMap 3D buildings',
    lat: 23.2535,
    lon: 69.6682,
    spawn: { x: 0, z: 36, yaw: 0 },
    hotspots: [
      { id: 'prag', title: 'Prag Mahal Clocktower', action: 'Inspect Prag Mahal', emoji: '🏰', x: 0, z: -26, detail: 'Built in 1865 with Italian Gothic sandstone arches and a 45m clocktower overlooking Bhuj.' },
      { id: 'hamirsar', title: 'Hamirsar Lakefront', action: 'Relax by Hamirsar', emoji: '🌊', x: -34, z: 4, detail: 'A 450-year-old man-made oasis in the heart of Bhuj — locals gather here every sunset.' },
      { id: 'dabeli', title: 'Kutchi Dabeli Stall', action: 'Eat Kutchi Dabeli', emoji: '🍔', x: 24, z: 10, detail: 'Hot buttered pav stuffed with spiced potato masala, roasted peanuts, sev & pomegranate!' },
      { id: 'kites', title: 'Bhuj Kite Terrace', action: 'Watch Kites Soar', emoji: '🪁', x: 28, z: -20, detail: 'Colourful patangs dancing in the Kutchi breeze over sandstone pols.' },
    ],
  },
  rann: {
    id: 'rann',
    name: 'White Rann',
    gujarati: 'સફેદ રણ',
    desc: 'Dhordo Tent City, colourful Bhunga huts & endless white salt desert',
    lat: 23.7982,
    lon: 69.5278,
    spawn: { x: 0, z: 44, yaw: 0 },
    hotspots: [
      { id: 'toran', title: 'Rann Utsav Welcome Arch', action: 'Enter White Rann', emoji: '🎪', x: 0, z: 10, detail: 'Gateway to the world’s largest white salt desert in Dhordo, Kutch.' },
      { id: 'bhunga', title: 'Traditional Kutchi Bhungas', action: 'Explore Bhunga Craft', emoji: '⛺', x: -24, z: -12, detail: 'Circular mud huts decorated with Lippan mirror work — naturally cool in desert heat.' },
      { id: 'chai', title: 'Desert Masala Chai', action: 'Drink Kutchi Chai', emoji: '☕', x: 22, z: -4, detail: 'Steaming adrak-elaichi chai beside the shimmering white salt flats.' },
      { id: 'folk', title: 'Kutchi Folk Stage', action: 'Listen to Folk Music', emoji: '🥁', x: 0, z: -34, detail: 'Live dhol, bhungal & traditional Kutchi melodies under the open sky.' },
    ],
  },
  mandvi: {
    id: 'mandvi',
    name: 'Mandvi Beach',
    gujarati: 'માંડવી બીચ',
    desc: 'Spinning coastal windmills, Arabian Sea waves & wooden Kutchi dhows',
    lat: 22.8184,
    lon: 69.3424,
    spawn: { x: 0, z: 42, yaw: 0 },
    hotspots: [
      { id: 'windmills', title: 'Mandvi Windmill Coast', action: 'Stand Under Windmills', emoji: '🌬️', x: -26, z: -6, detail: 'One of Asia’s first coastal windfarms spinning above the golden sands of Mandvi.' },
      { id: 'dhow', title: 'Wooden Kutchi Dhow', action: 'Visit Dhow Yard', emoji: '⛵', x: 22, z: -20, detail: 'Mandvi artisans have hand-built giant wooden ships along the Rukmavati coast for 400 years.' },
      { id: 'mandvi-dabeli', title: 'Birthplace of Dabeli', action: 'Taste Original Dabeli', emoji: '🍔', x: 24, z: 14, detail: 'Kutchi Dabeli was invented right here in Mandvi in the 1960s by Keshavji Gabha Chudasama!' },
    ],
  },
  kalodungar: {
    id: 'kalodungar',
    name: 'Kalo Dungar',
    gujarati: 'કાળો ડુંગર',
    desc: 'Highest point in Kutch (462m) with 360° views over the White Rann',
    lat: 23.9369,
    lon: 69.8266,
    spawn: { x: 0, z: 34, yaw: 0 },
    hotspots: [
      { id: 'kd-temple', title: 'Dattatreya Hilltop Temple', action: 'Ring Temple Bell', emoji: '🛕', x: -16, z: -4, detail: '400-year-old hilltop shrine perched at the highest point in Kutch.' },
      { id: 'kd-deck', title: 'Great Rann Panorama Deck', action: 'View Endless Horizon', emoji: '🔭', x: 0, z: -30, detail: 'Look down 462 meters across the shimmering White Rann stretching to the horizon.' },
      { id: 'kd-mag', title: 'Magnetic Hill Slope', action: 'Test Gravity Slope', emoji: '🧭', x: 20, z: 12, detail: 'The famous optical gravity hill where vehicles appear to roll uphill!' },
    ],
  },
  dholavira: {
    id: 'dholavira',
    name: 'Dholavira',
    gujarati: 'ધોળાવીરા',
    desc: 'Iconic 30 km Road to Heaven & 4,500-year-old UNESCO Harappan City',
    lat: 23.8869,
    lon: 70.2122,
    spawn: { x: 0, z: 54, yaw: 0 },
    hotspots: [
      { id: 'dho-road', title: 'Road to Heaven Causeway', action: 'Cruise Causeway', emoji: '🛣️', x: 0, z: 12, detail: 'Straight highway slicing through reflective white salt lakes on both sides.' },
      { id: 'dho-ruins', title: 'Harappan Stepwell & Citadel', action: 'Walk 4500-Year Ruins', emoji: '🏛️', x: -24, z: -26, detail: 'UNESCO World Heritage Indus Valley metropolis famed for its stone water reservoirs.' },
      { id: 'dho-sign', title: 'Indus Script Signboard', action: 'Inspect Ancient Script', emoji: '🪨', x: 22, z: -22, detail: 'Site where archaeologists uncovered the world’s oldest 10-symbol signboard.' },
    ],
  },
  smritivan: {
    id: 'smritivan',
    name: 'Smritivan',
    gujarati: 'સ્મૃતિવન',
    desc: 'Bhujia Hill Earthquake Memorial, check-dam lakes & sunset terraces',
    lat: 23.2412,
    lon: 69.6965,
    spawn: { x: 0, z: 40, yaw: 0 },
    hotspots: [
      { id: 'sm-museum', title: 'Smritivan Museum', action: 'Explore Memorial', emoji: '🏛️', x: 0, z: -18, detail: 'India’s largest earthquake memorial and museum built seamlessly into Bhujia Hill.' },
      { id: 'sm-pond', title: 'Check-Dam Reservoir', action: 'Visit Hill Pond', emoji: '💧', x: -24, z: 4, detail: '50 check-dam reservoirs harvest rainwater across the lush Miyawaki forest.' },
      { id: 'sm-sunset', title: 'Bhujia Sunset Point', action: 'Watch Bhuj Sunset', emoji: '🌅', x: 24, z: -12, detail: 'Golden evening views overlooking the entire city of Bhuj.' },
    ],
  },
};

export const PLACE_IDS = Object.keys(PLACES);

export const VEHICLES = {
  foot: { id: 'foot', name: 'On foot', maxSpeed: 10, maxKmh: 7 },
  bicycle: { id: 'bicycle', name: 'Bicycle', maxSpeed: 18, maxKmh: 22 },
  camel: { id: 'camel', name: 'Camel Cart', maxSpeed: 14, maxKmh: 16 },
  scooter: { id: 'scooter', name: 'Scooter', maxSpeed: 28, maxKmh: 45 },
  motorcycle: { id: 'motorcycle', name: 'Motorbike', maxSpeed: 36, maxKmh: 65 },
  thar: { id: 'thar', name: '4x4 Thar', maxSpeed: 42, maxKmh: 80 },
  auto: { id: 'auto', name: 'Auto', maxSpeed: 26, maxKmh: 40 },
  chhakdo: { id: 'chhakdo', name: 'Chhakdo', maxSpeed: 24, maxKmh: 35 },
};

export const THINGS = {
  look: { id: 'look', name: 'Look around', desc: 'No plan, just Kutch', defaultVeh: null },
  dabeli: { id: 'dabeli', name: 'Eat Kutchi Dabeli', desc: 'At a famous street stall in Bhuj or Mandvi', defaultVeh: 'foot' },
  chai: { id: 'chai', name: 'Drink Kutchi Chai', desc: 'Hot masala chai beside the desert road', defaultVeh: 'foot' },
  camel: { id: 'camel', name: 'Camel safari', desc: 'Across the shimmering White Rann', defaultVeh: 'camel' },
  kite: { id: 'kite', name: 'Watch kites', desc: 'Colourful kites soaring above Bhuj rooftops', defaultVeh: 'foot' },
  road: { id: 'road', name: 'Road to Heaven', desc: 'Cruise the straight causeway to Dholavira', defaultVeh: 'thar' },
  boat: { id: 'boat', name: 'Mandvi dhow coast', desc: 'Explore windmills & wooden shipbuilders', defaultVeh: 'bicycle' },
  folk: { id: 'folk', name: 'Kutchi folk night', desc: 'Bhunga tents, dhol & evening lanterns', defaultVeh: 'foot' },
};
