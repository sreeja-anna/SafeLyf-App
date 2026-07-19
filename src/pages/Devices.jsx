import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Wind, Ear, Plus, Bluetooth } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { PRODUCT_LIST } from '@/lib/products';
import { recordStreakDay } from '@/lib/streak';
import SipSafe from '@/pages/devices/SipSafe';
import BreatheSafe from '@/pages/devices/BreatheSafe';
import HearSafe from '@/pages/devices/HearSafe';

export default function Devices() {
  const { getDevices, user } = useAuth();
  const [selected, setSelected] = useState(null);

  useEffect(() => { recordStreakDay(); }, []);

  if (selected) {
    const Comp = selected.id === 'sipsafe' ? SipSafe : selected.id === 'breathesafe' ? BreatheSafe : HearSafe;
    return <Comp onBack={() => setSelected(null)} />;
  }

  const devices = getDevices();

  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Devices</h1>
          <p className="text-sm text-[var(--muted-text)]">Hi {user?.fullName?.split(' ')[0] || 'there'} 👋</p>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl tint-accent-10 flex items-center justify-center">
            <Bluetooth className="text-[var(--accent)]" size={28} />
          </div>
          <h2 className="font-semibold text-lg mb-1">No devices yet</h2>
          <p className="text-sm text-[var(--muted-text)] mb-6">Add your first SafeLyf device to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted-text)]">Tap a device to view its live dashboard.</p>
          {devices.map(d => {
            const meta = PRODUCT_LIST.find(p => p.id === d.id);
            const Icon = d.id === 'sipsafe' ? Droplet : d.id === 'breathesafe' ? Wind : Ear;
            return (
              <button key={d.id} onClick={() => setSelected(d)}
                className="w-full block bg-[var(--surface)] rounded-2xl p-4 border border-black/5 hover:shadow-md transition-shadow text-left">
                <div className="flex items-center gap-4">
                  <img src={meta?.image || d.image} alt={d.name} className="w-16 h-16 object-contain rounded-xl bg-[#ececec] flex-shrink-0 p-1" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className="text-[var(--accent)]" />
                      <h3 className="font-bold">{d.name}</h3>
                    </div>
                    <p className="text-xs text-[var(--muted-text)] mt-0.5">{meta?.tagline}</p>
                    <p className="text-xs text-green-500 font-medium mt-1 flex items-center gap-1"><Bluetooth size={11} /> Connected</p>
                  </div>
                  <span className="text-[var(--muted-text)] text-xl">›</span>
                </div>
              </button>
            );
          })}
          <Link to="/add-device"
            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-[var(--muted-text)]/30 rounded-2xl py-4 text-sm font-medium text-[var(--muted-text)]">
            <Plus size={18} /> Add another device
          </Link>
        </div>
      )}
    </div>
  );
}