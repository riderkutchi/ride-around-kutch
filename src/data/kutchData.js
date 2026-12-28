export const LOCATIONS = [
  {
    id: 'white-rann',
    name: 'White Rann',
    gujarati: 'સફેદ રણ',
    subtitle: 'Dhordo Tent City & Salt Desert',
    spawn: { x: 0, z: 22 },
    hotspots: [
      { id: 'rann-chai', title: 'Drink Kutchi Chai', detail: 'Hot masala chai beside the Rann Utsav Bhungas', x: 8, z: 6, emoji: '☕' },
      { id: 'rann-camel', title: 'Camel Safari', detail: 'Ride across the shimmering white salt flats', x: -10, z: -4, emoji: '🐪' },
      { id: 'rann-garba', title: 'Kutchi Folk Music', detail: 'Listen to dhol & bhungal under the open sky', x: 0, z: -18, emoji: '🥁' },
    ],
  },
  {
    id: 'mandvi',
    name: 'Mandvi Beach',
    gujarati: 'માંડવી બીચ',
    subtitle: 'Windmills, Golden Sand & Wooden Dhow',
    spawn: { x: 0, z: 24 },
    hotspots: [
      { id: 'mandvi-dabeli', title: 'Eat Kutchi Dabeli', detail: 'Fresh spicy-sweet dabeli at the Mandvi stall', x: 10, z: 8, emoji: '🍔' },
      { id: 'mandvi-boat', title: 'Wooden Dhow Ride', detail: 'Sail past Mandvi historic shipbuilding coast', x: -12, z: -6, emoji: '⛵' },
      { id: 'mandvi-wind', title: 'Windmill Viewpoint', detail: 'Feel the Arabian Sea breeze under the turbines', x: 14, z: -14, emoji: '🌬️' },
    ],
  },
  {
    id: 'kalo-dungar',
    name: 'Kalo Dungar',
    gujarati: 'કાળો ડુંગર',
    subtitle: 'Highest Point in Kutch & Horizon View',
    spawn: { x: 0, z: 20 },
    hotspots: [
      { id: 'kd-view', title: 'Rann Panorama Deck', detail: '462m view overlooking the endless White Rann', x: 0, z: -12, emoji: '🔭' },
      { id: 'kd-temple', title: 'Dattatreya Temple', detail: 'Historic hilltop shrine with peaceful bells', x: -10, z: 2, emoji: '🛕' },
      { id: 'kd-slope', title: 'Magnetic Hill Spot', detail: 'Experience the famous optical gravity slope', x: 12, z: 6, emoji: '🧭' },
    ],
  },
  {
    id: 'bhuj',
    name: 'Bhuj City',
    gujarati: 'ભુજ શહેર',
    subtitle: 'Prag Mahal Clocktower & Heritage Pols',
    spawn: { x: 0, z: 24 },
    hotspots: [
      { id: 'bhuj-prag', title: 'Prag Mahal Tower', detail: 'Gothic sandstone palace & iconic clocktower', x: 0, z: -10, emoji: '🏰' },
      { id: 'bhuj-kite', title: 'Fly Kites', detail: 'Join colourful kites soaring over Bhuj rooftops', x: 12, z: 4, emoji: '🪁' },
      { id: 'bhuj-bazaar', title: 'Bhujodi Handicrafts', detail: 'Explore Bandhani, Ajrakh & Kutchi mirror work', x: -12, z: 6, emoji: '🧵' },
    ],
  },
  {
    id: 'dholavira',
    name: 'Dholavira',
    gujarati: 'ધોળાવીરા',
    subtitle: 'Road to Heaven & Harappan Heritage',
    spawn: { x: 0, z: 28 },
    hotspots: [
      { id: 'dho-road', title: 'Road to Heaven Drive', detail: '30 km straight causeway across white salt waters', x: 0, z: -4, emoji: '🛣️' },
      { id: 'dho-ruins', title: 'Harappan Stepwell', detail: 'Walk through 4,500-year-old Indus Valley stones', x: -12, z: -14, emoji: '🏛️' },
      { id: 'dho-sunset', title: 'Salt Lake Reflections', detail: 'Watch the sky mirror across the tranquil Rann', x: 12, z: -12, emoji: '🌅' },
    ],
  },
];

export const VEHICLES = [
  { id: 'foot', name: 'On foot', emoji: '🚶', speed: 8 },
  { id: 'bicycle', name: 'Bicycle', emoji: '🚲', speed: 14 },
  { id: 'camel', name: 'Camel Cart', emoji: '🐪', speed: 11 },
  { id: 'scooter', name: 'Scooter', emoji: '🛵', speed: 20 },
  { id: 'motorbike', name: 'Motorbike', emoji: '🏍️', speed: 26 },
  { id: 'thar', name: '4x4 Thar', emoji: '🚙', speed: 30 },
  { id: 'auto', name: 'Auto', emoji: '🛺', speed: 18 },
  { id: 'chhakdo', name: 'Chhakdo', emoji: '🚜', speed: 16 },
];

export const ACTIVITIES = [
  { id: 'look-around', name: 'Look around', desc: 'No plan, just Kutch', emoji: '👁️' },
  { id: 'dabeli', name: 'Eat Kutchi Dabeli', desc: 'At a famous street stall in Mandvi or Bhuj', emoji: '🍔' },
  { id: 'chai', name: 'Drink Kutchi Chai', desc: 'Hot masala chai beside the highway', emoji: '☕' },
  { id: 'camel-safari', name: 'Camel safari', desc: 'Across the moonlit White Rann', emoji: '🐪' },
  { id: 'road-heaven', name: 'Road to Heaven', desc: 'Cruise the straight salt-desert highway', emoji: '🛣️' },
  { id: 'kite-flying', name: 'Kite flying', desc: 'Colourful kites above Bhuj rooftops', emoji: '🪁' },
  { id: 'dhow-ride', name: 'Wooden dhow boat', desc: 'Along the Mandvi Arabian Sea coast', emoji: '⛵' },
  { id: 'folk-music', name: 'Kutchi folk night', desc: 'Bhunga tents, dhol & traditional garba', emoji: '🥁' },
];

export const TIMES_OF_DAY = [
  { id: 'morning', label: 'Morning', icon: '🌅' },
  { id: 'noon', label: 'Noon', icon: '☀️' },
  { id: 'sunset', label: 'Sunset', icon: '🌇' },
  { id: 'night', label: 'Night', icon: '🌙' },
];
