import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import BottomNav from './BottomNav';
import { AvatarCompanionProvider } from '@/lib/avatarCompanion';
import HealthAvatar from './HealthAvatar';

export default function Layout() {
  const { user, loading, isSetupComplete, getDevices, getSchedule } = useAuth();
  if (loading) return (
    <div className="fixed inset-0 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (!isSetupComplete() && window.location.pathname !== '/welcome' && !window.location.pathname.startsWith('/setup')) {
    return <Navigate to="/welcome" replace />;
  }
  return (
    <AvatarCompanionProvider getDevices={getDevices} getSchedule={getSchedule}>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]" style={document.documentElement.classList.contains('seasonal-active') ? { backgroundImage: 'var(--pattern), var(--bg)' } : { backgroundImage: 'var(--bg)' }}>
        <main className="pb-24 min-h-screen">
          <Outlet />
        </main>
        <HealthAvatar />
        <BottomNav />
      </div>
    </AvatarCompanionProvider>
  );
}