// Realistic simulated data generators for SipSafe, BreatheSafe, HearSafe

// Seeded RNG for stable-ish data per day
function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtDateTime = (d) => `${fmtDate(d)} ${fmtTime(d)}`;

const WATER_LOCATIONS = ['Kitchen', 'Office', 'Gym', 'Car', 'Living Room'];
const AIR_LOCATIONS = ['Home – Living Room', 'Bus Stop – Main St', 'Office – 4th Fl', 'Park Trail', 'Downtown Crossing', 'School Pickup', 'Highway 9 Commute', 'Backyard'];
const NOISE_LOCATIONS = ['Home', 'Office', 'Gym', 'Concert Venue', 'Subway Station', 'Café', 'Construction Zone – 5th Ave', 'Traffic – Highway 9'];

// ---- Schedule-aware water generation ----
export function generateWaterReadings(schedule) {
  const readings = [];
  const now = new Date();
  const wake = schedule?.wakeTime ? parseInt(schedule.wakeTime) : 7;
  const sleep = schedule?.sleepTime ? parseInt(schedule.sleepTime) : 23;

  let totalMl = 0;
  for (let day = 29; day >= 0; day--) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);
    const seed = date.getDate() * 100 + date.getMonth() * 7 + 13;
    const rng = mulberry32(seed);
    const sipsPerDay = 5 + Math.floor(rng() * 4); // 5-8 sips
    const activeHours = sleep > wake ? sleep - wake : (24 - wake) + sleep;
    for (let i = 0; i < sipsPerDay; i++) {
      const hourOffset = (i / sipsPerDay) * activeHours + rng() * 0.5;
      const t = new Date(date);
      t.setHours(wake + Math.floor(hourOffset), Math.floor(rng() * 60), 0, 0);
      if (t > now) continue;
      const ml = Math.round((150 + rng() * 200) / 10) * 10; // 150-350
      totalMl += ml;
      // TDS: realistic 60-320, mostly safe
      let tds;
      const r = rng();
      if (r < 0.62) tds = Math.round(70 + rng() * 80); // safe 70-150
      else if (r < 0.88) tds = Math.round(151 + rng() * 149); // moderate 151-300
      else tds = Math.round(301 + rng() * 120); // unsafe 301-420
      readings.push({
        date: fmtDate(t),
        time: fmtTime(t),
        datetime: fmtDateTime(t),
        tds,
        ml,
        location: WATER_LOCATIONS[Math.floor(rng() * WATER_LOCATIONS.length)],
        risk: tds <= 150 ? 'Safe' : tds <= 300 ? 'Moderate' : 'Unsafe',
      });
    }
  }
  readings.sort((a, b) => b.datetime.localeCompare(a.datetime));
  return readings;
}

export function generateAirReadings(schedule) {
  const readings = [];
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const seed = date.getDate() * 53 + date.getMonth() * 11 + 7;
    const rng = mulberry32(seed);
    const events = 3 + Math.floor(rng() * 3); // 3-5 cap-opens
    for (let j = 0; j < events; j++) {
      const t = new Date(date);
      t.setHours(6 + Math.floor(rng() * 16), Math.floor(rng() * 60), 0, 0);
      if (t > now) continue;
      let pm25;
      const r = rng();
      if (r < 0.55) pm25 = Math.round((3 + rng() * 28) * 10) / 10; // good 3-31
      else if (r < 0.82) pm25 = Math.round((35 + rng() * 45) * 10) / 10; // moderate-bad 35-80
      else pm25 = Math.round((90 + rng() * 120) * 10) / 10; // bad 90-210
      readings.push({
        date: fmtDate(t),
        time: fmtTime(t),
        datetime: fmtDateTime(t),
        pm25,
        location: AIR_LOCATIONS[Math.floor(rng() * AIR_LOCATIONS.length)],
        risk: pm25 <= 35 ? 'Safe' : pm25 <= 90 ? 'Moderate' : 'Unsafe',
      });
    }
  }
  readings.sort((a, b) => b.datetime.localeCompare(a.datetime));
  return readings;
}

export function generateNoiseReadings(schedule) {
  const readings = [];
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const seed = date.getDate() * 29 + date.getMonth() * 3 + 41;
    const rng = mulberry32(seed);
    const events = 4 + Math.floor(rng() * 3); // 4-6 events
    for (let j = 0; j < events; j++) {
      const t = new Date(date);
      t.setHours(7 + Math.floor(rng() * 15), Math.floor(rng() * 60), 0, 0);
      if (t > now) continue;
      let db;
      const r = rng();
      if (r < 0.5) db = Math.round(50 + rng() * 19); // safe 50-69
      else if (r < 0.82) db = Math.round(70 + rng() * 19); // elevated 70-89
      else db = Math.round(91 + rng() * 24); // damaging 91-115
      readings.push({
        date: fmtDate(t),
        time: fmtTime(t),
        datetime: fmtDateTime(t),
        db,
        location: NOISE_LOCATIONS[Math.floor(rng() * NOISE_LOCATIONS.length)],
        risk: db < 70 ? 'Safe' : db <= 90 ? 'Elevated' : 'Damaging',
      });
    }
  }
  readings.sort((a, b) => b.datetime.localeCompare(a.datetime));
  return readings;
}

// "Live" jittered current values
export function liveTDS(base = 110) {
  return Math.max(20, Math.round(base + (Math.random() - 0.5) * 30));
}
export function livePM25(base = 18) {
  return Math.max(1, Math.round((base + (Math.random() - 0.5) * 12) * 10) / 10);
}
export function liveDB(base = 62) {
  return Math.max(35, Math.round(base + (Math.random() - 0.5) * 14));
}

export const EPA_WATER_RISK = {
  'California': { level: 'High', desc: 'Elevated lead and PFAS contamination in several municipalities.' },
  'Texas': { level: 'Moderate', desc: 'Hard water and agricultural runoff affecting rural supply.' },
  'New York': { level: 'Moderate', desc: 'Aging infrastructure contributing to lead service lines.' },
  'Florida': { level: 'Moderate', desc: 'Saltwater intrusion and storm-related contamination events.' },
  'Michigan': { level: 'High', desc: 'Documented lead contamination in Flint and aging pipes statewide.' },
  'Pennsylvania': { level: 'High', desc: 'PFAS contamination near industrial and military sites.' },
  'Colorado': { level: 'Low', desc: 'Generally clean mountain-source water; localized mining runoff.' },
  'Oregon': { level: 'Low', desc: 'High-quality watershed sources; seasonal wildfire ash events.' },
  'Illinois': { level: 'Moderate', desc: 'Lead service lines in older Chicago neighborhoods.' },
  'Arizona': { level: 'Moderate', desc: 'Drought-driven concentration of naturally occurring arsenic.' },
  'Washington': { level: 'Low', desc: 'Clean snowmelt and mountain-source water; seasonal agricultural runoff.' },
};

export const AIR_RISK = {
  'California': { level: 'High', desc: 'Wildfire smoke and traffic emissions frequently elevate PM2.5.' },
  'Arizona': { level: 'Moderate', desc: 'Dust storms and seasonal wildfire drift.' },
  'Texas': { level: 'Moderate', desc: 'Industrial emissions and ozone in metro corridors.' },
  'New York': { level: 'Moderate', desc: 'Traffic density and construction particulate in urban core.' },
  'Colorado': { level: 'Low', desc: 'Clean mountain air with occasional wildfire smoke intrusions.' },
  'Oregon': { level: 'Low', desc: 'Good baseline air quality; wildfire season exceptions.' },
  'Washington': { level: 'Low', desc: 'Marine air keeps baseline low; wildfire smoke in late summer.' },
  'Utah': { level: 'Moderate', desc: 'Winter inversions trap particulate in valleys.' },
};

export const NOISE_RISK = {
  'New York': { level: 'High', desc: 'Dense traffic, subway, and construction drive high baseline noise.' },
  'Chicago': { level: 'Moderate', desc: 'Elevated traffic and elevated-train noise corridors.' },
  'Los Angeles': { level: 'High', desc: 'Freeway proximity and nightlife zones.' },
  'Houston': { level: 'Moderate', desc: 'Highway sprawl and industrial zones.' },
  'Seattle': { level: 'Moderate', desc: 'Traffic and construction in growing downtown core.' },
  'Portland': { level: 'Low', desc: 'Quieter baseline with sporadic event-driven peaks.' },
  'Austin': { level: 'Moderate', desc: 'Music scene and traffic in growing metro.' },
  'Denver': { level: 'Low', desc: 'Lower density keeps average noise manageable.' },
};

export function aggregateWater(readings) {
  const safe = readings.filter(r => r.risk === 'Safe').length;
  const totalMl = readings.reduce((s, r) => s + r.ml, 0);
  const avgTDS = readings.length ? Math.round(readings.reduce((s, r) => s + r.tds, 0) / readings.length) : 0;
  return {
    count: readings.length,
    avgTDS,
    safePct: readings.length ? Math.round((safe / readings.length) * 100) : 0,
    totalMl,
    bottlesSaved: Math.floor(totalMl / 500),
    co2Saved: (Math.floor(totalMl / 500) * 0.082).toFixed(2),
    oilSaved: (Math.floor(totalMl / 500) * 0.041).toFixed(2),
  };
}

export function aggregateAir(readings) {
  const safe = readings.filter(r => r.risk === 'Safe').length;
  const avgPM = readings.length ? (readings.reduce((s, r) => s + r.pm25, 0) / readings.length).toFixed(1) : 0;
  return {
    count: readings.length,
    avgPM,
    safePct: readings.length ? Math.round((safe / readings.length) * 100) : 0,
    breathsFiltered: readings.length * 4, // ~4 filtered breaths per cap-open
    badAirMinutes: readings.filter(r => r.risk !== 'Safe').length * 3,
  };
}

export function aggregateNoise(readings) {
  const safe = readings.filter(r => r.risk === 'Safe');
  const elev = readings.filter(r => r.risk === 'Elevated');
  const dmg = readings.filter(r => r.risk === 'Damaging');
  const avgDB = readings.length ? Math.round(readings.reduce((s, r) => s + r.db, 0) / readings.length) : 0;
  return {
    count: readings.length,
    avgDB,
    safePct: readings.length ? Math.round((safe.length / readings.length) * 100) : 0,
    elevatedPct: readings.length ? Math.round((elev.length / readings.length) * 100) : 0,
    damagingPct: readings.length ? Math.round((dmg.length / readings.length) * 100) : 0,
    loudMinutesAvoided: dmg.length * 8 + elev.length * 4,
    hoursProtected: ((elev.length * 0.15 + dmg.length * 0.25)).toFixed(1),
  };
}