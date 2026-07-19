import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const STREAK_KEY = 'safelyf_streak_days';
const dayStr = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export function hasRecordedToday() {
  try {
    const days = JSON.parse(localStorage.getItem(STREAK_KEY) || '[]');
    return days.includes(dayStr(new Date()));
  } catch { return false; }
}

export function isStreakAtRisk() {
  const streak = getStreak();
  if (streak <= 0) return false;
  return !hasRecordedToday();
}

export function recordStreakDay() {
  try {
    const days = JSON.parse(localStorage.getItem(STREAK_KEY) || '[]');
    const t = dayStr(new Date());
    if (!days.includes(t)) {
      days.push(t);
      localStorage.setItem(STREAK_KEY, JSON.stringify(days));
    }
  } catch { /* ignore */ }
}

export function getStreak() {
  try {
    const days = JSON.parse(localStorage.getItem(STREAK_KEY) || '[]');
    if (!days.length) return 0;
    const set = new Set(days);
    let streak = 0;
    const d = new Date();
    if (!set.has(dayStr(d))) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      if (!set.has(dayStr(y))) return 0;
      d.setDate(d.getDate() - 1);
    }
    while (set.has(dayStr(d))) { streak++; d.setDate(d.getDate() - 1); }
    return streak;
  } catch { return 0; }
}

export function useStreak() {
  const loc = useLocation();
  const [streak, setStreak] = useState(() => getStreak());
  useEffect(() => { setStreak(getStreak()); }, [loc.pathname]);
  return streak;
}