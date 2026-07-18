import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Droplet, Plus, User, Flame } from 'lucide-react';
import { useStreak } from '@/lib/streak';

export default function BottomNav() {
  const loc = useLocation();
  const streak = useStreak();
  const active = (path) => loc.pathname === path || (path === '/devices' && loc.pathname.startsWith('/device'));
  const item = (to, Icon, label) => (
    <Link to={to} className="flex flex-col items-center justify-center gap-1 flex-1 py-2 transition-colors">
      <Icon size={21} className={active(to) ? 'text-[var(--accent)]' : 'text-[var(--muted-text)]'} />
      <span className={`text-[10px] font-medium ${active(to) ? 'text-[var(--accent)]' : 'text-[var(--muted-text)]'}`}>{label}</span>
    </Link>
  );
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/5 bg-[var(--surface)] backdrop-blur-md flex items-center pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center gap-1 px-3 py-2" title={`${streak}-day device streak`}>
        <Flame size={18} className={streak > 0 ? 'text-[#e69d35]' : 'text-[var(--muted-text)]'} />
        <span className={`text-xs font-bold ${streak > 0 ? 'text-[var(--text)]' : 'text-[var(--muted-text)]'}`}>{streak}</span>
      </div>
      <div className="flex flex-1">
        {item('/devices', Droplet, 'Devices')}
        {item('/add-device', Plus, 'Add')}
        {item('/profile', User, 'Profile')}
      </div>
    </nav>
  );
}