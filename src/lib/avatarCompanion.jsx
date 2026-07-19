import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getAvatarById } from '@/components/avatar/AnimalAvatars';
import { getStreak, hasRecordedToday, isStreakAtRisk } from '@/lib/streak';
import {
  generateWaterReadings,
  generateAirReadings,
  generateNoiseReadings,
  aggregateWater,
  aggregateAir,
  aggregateNoise,
} from '@/lib/simData';

const AVATAR_KEY = 'safelyf_avatar';
const NOTIF_SEEN_KEY = 'safelyf_avatar_notif_seen';

const AvatarCompanionContext = createContext(null);

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function getStoredAvatarId() {
  try {
    return localStorage.getItem(AVATAR_KEY) || 'fox';
  } catch {
    return 'fox';
  }
}

function buildDailyHealthSummary(getDevices, getSchedule) {
  const devices = getDevices?.() || [];
  if (!devices.length) {
    return "Add a SafeLyf device and I'll share your daily health insights here.";
  }

  const schedule = getSchedule?.();
  const parts = [];
  const today = todayKey();

  if (devices.some((d) => d.id === 'sipsafe')) {
    const readings = generateWaterReadings(schedule).filter((r) => r.date === today);
    const agg = aggregateWater(readings);
    const ml = readings.reduce((s, r) => s + r.ml, 0);
    parts.push(`hydration at ${ml} ml today (${agg.safePct}% safe water)`);
  }
  if (devices.some((d) => d.id === 'breathesafe')) {
    const readings = generateAirReadings(schedule).filter((r) => r.date === today);
    const agg = aggregateAir(readings);
    parts.push(`air quality averaging ${agg.avgPM} PM2.5 (${agg.safePct}% safe)`);
  }
  if (devices.some((d) => d.id === 'hearsafe')) {
    const readings = generateNoiseReadings(schedule).filter((r) => r.date === today);
    const agg = aggregateNoise(readings);
    parts.push(`noise averaging ${agg.avgDB} dB (${agg.safePct}% safe)`);
  }

  if (!parts.length) return "Your devices are connected — open a dashboard for live readings.";
  return `Today's health check-in: ${parts.join(', ')}.`;
}

function buildStreakMessage() {
  const streak = getStreak();
  if (streak <= 0) return null;
  if (hasRecordedToday()) {
    return `Nice work! Your ${streak}-day streak is safe for today. Keep checking your devices daily.`;
  }
  const hour = new Date().getHours();
  const urgency = hour >= 18 ? 'Your streak ends at midnight' : 'Open Devices today';
  return `${urgency} to protect your ${streak}-day streak!`;
}

export function AvatarCompanionProvider({ children, getDevices, getSchedule }) {
  const [avatarId, setAvatarIdState] = useState(getStoredAvatarId);
  const [notifications, setNotifications] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);

  const avatar = useMemo(() => getAvatarById(avatarId), [avatarId]);

  const setAvatarId = useCallback((id) => {
    setAvatarIdState(id);
    localStorage.setItem(AVATAR_KEY, id);
  }, []);

  const refreshNotifications = useCallback(() => {
    const next = [];
    const seenKey = `${NOTIF_SEEN_KEY}_${todayKey()}`;
    const seen = JSON.parse(localStorage.getItem(seenKey) || '[]');

    const healthMsg = buildDailyHealthSummary(getDevices, getSchedule);
    if (!seen.includes('health')) {
      next.push({ id: 'health', type: 'health', message: healthMsg });
    }

    if (isStreakAtRisk()) {
      const streakMsg = buildStreakMessage();
      if (streakMsg && !seen.includes('streak')) {
        next.push({ id: 'streak', type: 'streak', message: streakMsg });
      }
    }

    setNotifications(next);
    setActiveIndex(0);
    if (next.length) setPanelOpen(true);
  }, [getDevices, getSchedule]);

  useEffect(() => {
    refreshNotifications();
    const interval = setInterval(refreshNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refreshNotifications]);

  const dismissActive = useCallback(() => {
    const current = notifications[activeIndex];
    if (!current) {
      setPanelOpen(false);
      return;
    }
    const seenKey = `${NOTIF_SEEN_KEY}_${todayKey()}`;
    const seen = JSON.parse(localStorage.getItem(seenKey) || '[]');
    if (!seen.includes(current.id)) {
      seen.push(current.id);
      localStorage.setItem(seenKey, JSON.stringify(seen));
    }
    if (activeIndex < notifications.length - 1) {
      setActiveIndex((i) => i + 1);
    } else {
      setNotifications([]);
      setPanelOpen(false);
    }
  }, [notifications, activeIndex]);

  const activeNotification = notifications[activeIndex] || null;

  return (
    <AvatarCompanionContext.Provider value={{
      avatarId,
      avatar,
      setAvatarId,
      notifications,
      activeNotification,
      panelOpen,
      setPanelOpen,
      chatOpen,
      setChatOpen,
      chatMinimized,
      setChatMinimized,
      dismissActive,
      refreshNotifications,
    }}>
      {children}
    </AvatarCompanionContext.Provider>
  );
}

export function useAvatarCompanion() {
  const ctx = useContext(AvatarCompanionContext);
  if (!ctx) throw new Error('useAvatarCompanion must be used within AvatarCompanionProvider');
  return ctx;
}
