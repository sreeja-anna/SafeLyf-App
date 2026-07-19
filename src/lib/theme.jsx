import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

// Seasonal themes — locked unless current date falls in range; previewable anytime
export const SEASONAL_THEMES = [
  {
    id: 'black_history',
    name: 'Black History Month',
    emoji: '🇪🇹',
    activeMonths: [2], // February
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    accent: '#e94560',
    pattern: 'radial-gradient(circle at 20% 30%, rgba(233,69,96,0.15) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(15,52,96,0.4) 0%, transparent 45%)',
    surface: '#1a1a2e',
    text: '#f5f5f5',
    muted: '#a0a0b8',
  },
  {
    id: 'cancer_awareness',
    name: 'Cancer Awareness Month',
    emoji: '🎗️',
    activeMonths: [2], // February (World Cancer Day)
    bg: 'linear-gradient(135deg, #fff0f5 0%, #ffe4ec 50%, #ffd1dc 100%)',
    accent: '#e91e8c',
    pattern: 'radial-gradient(circle at 30% 20%, rgba(233,30,140,0.12) 0%, transparent 35%), radial-gradient(circle at 70% 80%, rgba(255,105,180,0.15) 0%, transparent 40%)',
    surface: '#ffffff',
    text: '#7a1040',
    muted: '#b06a8a',
  },
  {
    id: 'easter',
    name: 'Easter',
    emoji: '🐰',
    activeMonths: [3, 4], // March/April
    bg: 'linear-gradient(135deg, #fef9f0 0%, #fde8f0 50%, #e8f5e9 100%)',
    accent: '#ff8fab',
    pattern: 'radial-gradient(circle at 15% 25%, rgba(255,143,171,0.18) 0%, transparent 30%), radial-gradient(circle at 85% 15%, rgba(173,224,236,0.2) 0%, transparent 30%), radial-gradient(circle at 50% 85%, rgba(196,223,155,0.18) 0%, transparent 35%)',
    surface: '#ffffff',
    text: '#5d4037',
    muted: '#a1887f',
  },
  {
    id: 'pride',
    name: 'Pride Month',
    emoji: '🌈',
    activeMonths: [6], // June
    bg: 'linear-gradient(135deg, #2a2a3e 0%, #1e1e2f 100%)',
    accent: '#ff0080',
    pattern: 'linear-gradient(180deg, rgba(255,0,0,0.12) 0%, rgba(255,165,0,0.12) 14%, rgba(255,255,0,0.12) 28%, rgba(0,128,0,0.12) 42%, rgba(0,0,255,0.12) 57%, rgba(75,0,130,0.12) 71%, rgba(238,130,238,0.12) 85%)',
    surface: '#252535',
    text: '#f5f5f5',
    muted: '#b0b0c8',
  },
  {
    id: 'autumn',
    name: 'Autumn Harvest',
    emoji: '🍂',
    activeMonths: [10, 11],
    bg: 'linear-gradient(135deg, #4a2c1a 0%, #6b3e1f 50%, #8b4513 100%)',
    accent: '#ff8c00',
    pattern: 'radial-gradient(circle at 25% 30%, rgba(255,140,0,0.15) 0%, transparent 35%), radial-gradient(circle at 75% 70%, rgba(178,34,34,0.2) 0%, transparent 40%)',
    surface: '#3d2415',
    text: '#ffe4b5',
    muted: '#cd9b6e',
  },
  {
    id: 'winter_holidays',
    name: 'Winter Holidays',
    emoji: '❄️',
    activeMonths: [12, 1],
    bg: 'linear-gradient(135deg, #0d1b2a 0%, #1b2a4a 50%, #1a2e50 100%)',
    accent: '#e63946',
    pattern: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08) 0%, transparent 2%), radial-gradient(circle at 60% 40%, rgba(255,255,255,0.06) 0%, transparent 2%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.07) 0%, transparent 2%)',
    surface: '#13243d',
    text: '#e0f7fa',
    muted: '#8fa3c0',
  },
];

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('light'); // light | dark | color
  const [customColor, setCustomColor] = useState('#0ea5e9');
  const [seasonalId, setSeasonalId] = useState(null); // applied seasonal theme
  const [previewSeasonal, setPreviewSeasonal] = useState(null); // preview only

  useEffect(() => {
    const stored = localStorage.getItem('safelyf_theme');
    if (stored) {
      const t = JSON.parse(stored);
      setMode(t.mode || 'light');
      setCustomColor(t.customColor || '#0ea5e9');
      setSeasonalId(t.seasonalId || null);
    }
  }, []);

  const applyTheme = (root) => {
    if (seasonalId) {
      const s = SEASONAL_THEMES.find(t => t.id === seasonalId);
      if (s) {
        root.style.setProperty('--bg', s.bg);
        root.style.setProperty('--surface', s.surface);
        root.style.setProperty('--text', s.text);
        root.style.setProperty('--muted-text', s.muted);
        root.style.setProperty('--accent', s.accent);
        root.style.setProperty('--pattern', s.pattern);
        root.classList.add('seasonal-active');
        return;
      }
    }
    root.classList.remove('seasonal-active');
    if (mode === 'dark') {
      root.style.setProperty('--bg', 'linear-gradient(135deg, #0e1f24 0%, #122a30 100%)');
      root.style.setProperty('--surface', '#15323a');
      root.style.setProperty('--text', '#e8f1f2');
      root.style.setProperty('--muted-text', '#9bb4ba');
      root.style.setProperty('--accent', '#4ea3b5');
      root.style.setProperty('--pattern', 'none');
    } else if (mode === 'color') {
      root.style.setProperty('--bg', `linear-gradient(135deg, ${customColor}22 0%, ${customColor}08 100%)`);
      root.style.setProperty('--surface', '#ffffff');
      root.style.setProperty('--text', '#0f172a');
      root.style.setProperty('--muted-text', '#64748b');
      root.style.setProperty('--accent', customColor);
      root.style.setProperty('--pattern', 'none');
    } else {
      root.style.setProperty('--bg', 'linear-gradient(135deg, #f3f8f4 0%, #e9f2f1 50%, #e4edee 100%)');
      root.style.setProperty('--surface', '#ffffff');
      root.style.setProperty('--text', '#14303a');
      root.style.setProperty('--muted-text', '#5a7780');
      root.style.setProperty('--accent', '#336d7a');
      root.style.setProperty('--pattern', 'none');
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    applyTheme(root);
    localStorage.setItem('safelyf_theme', JSON.stringify({ mode, customColor, seasonalId }));
  }, [mode, customColor, seasonalId]);

  // Preview overlay handled in Themes page; we expose preview setter for temp apply
  const preview = (seasonal) => {
    const root = document.documentElement;
    if (!seasonal) { applyTheme(root); setPreviewSeasonal(null); return; }
    setPreviewSeasonal(seasonal.id);
    const s = seasonal;
    root.style.setProperty('--bg', s.bg);
    root.style.setProperty('--surface', s.surface);
    root.style.setProperty('--text', s.text);
    root.style.setProperty('--muted-text', s.muted);
    root.style.setProperty('--accent', s.accent);
    root.style.setProperty('--pattern', s.pattern);
    root.classList.add('seasonal-active');
  };

  const isSeasonLocked = (seasonal) => {
    const now = new Date();
    return !seasonal.activeMonths.includes(now.getMonth() + 1);
  };

  return (
    <ThemeContext.Provider value={{
      mode, setMode, customColor, setCustomColor,
      seasonalId, setSeasonalId, preview, previewSeasonal,
      isSeasonLocked, SEASONAL_THEMES
    }}>
      {children}
    </ThemeContext.Provider>
  );
}