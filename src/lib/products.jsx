const baseUrl = import.meta.env.BASE_URL?.replace(/\/$/, '') || '';
const deviceImage = (fileName) => `${baseUrl}/images/devices/${fileName}`;

export const PRODUCTS = {
  sipsafe: {
    id: 'sipsafe',
    name: 'SipSafe',
    tagline: 'Smart hydration & water quality',
    image: deviceImage('sipsafe.png'),
    color: 'mint',
    hex: '#a8d5c2',
    desc: 'Keychain-sized sensor that tracks water intake, TDS levels, and filter health automatically via Bluetooth.',
    price: 14,
  },
  breathesafe: {
    id: 'breathesafe',
    name: 'BreatheSafe',
    tagline: 'Real-time air quality & smart alerts',
    image: deviceImage('breathesafe.png'),
    color: 'teal',
    hex: '#336d7a',
    desc: 'Keychain air monitor that tracks PM2.5, wildfire data, and buzzes when you enter bad-air zones.',
    price: 16,
  },
  hearsafe: {
    id: 'hearsafe',
    name: 'HearSafe',
    tagline: 'Noise exposure & hearing protection',
    image: deviceImage('hearsafe.png'),
    color: 'orange',
    hex: '#e69d35',
    desc: 'Keychain clip that tracks decibel dose, alerts at high volumes, and shows recovery minutes.',
    price: 12,
  },
};

export const PRODUCT_LIST = Object.values(PRODUCTS);

export const BUNDLE = {
  id: 'bundle',
  name: 'SafeLyf Family Bundle',
  price: 34,
  items: ['sipsafe', 'breathesafe', 'hearsafe'],
};

export const CASE_COLORS = [
  { label: 'Mint', value: 'Mint', hex: '#a8d5c2' },
  { label: 'Teal', value: 'Teal', hex: '#336d7a' },
  { label: 'Orange', value: 'Orange', hex: '#e69d35' },
  { label: 'Charcoal', value: 'Charcoal', hex: '#3a3a3a' },
  { label: 'Sky', value: 'Sky', hex: '#7cc7e8' },
  { label: 'Lavender', value: 'Lavender', hex: '#b9a7e0' },
];