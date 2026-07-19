const KEY = 'safelyf_device_settings';

const DEFAULTS = {
  sipsafe: { hydrationGoal: 2500, tdsAlert: 300 },
  breathesafe: { airAlert: 35 },
  hearsafe: { noiseAlert: 85 },
};

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

export function getSettings(deviceId) {
  const all = load();
  return { ...DEFAULTS[deviceId], ...(all[deviceId] || {}) };
}

export function saveSettings(deviceId, partial) {
  const all = load();
  const next = { ...getSettings(deviceId), ...partial };
  all[deviceId] = next;
  localStorage.setItem(KEY, JSON.stringify(all));
  return next;
}