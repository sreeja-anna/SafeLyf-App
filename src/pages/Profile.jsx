import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Edit3, Palette, Info, LogOut, ChevronRight, Save, X, Crown, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useAvatarCompanion } from '@/lib/avatarCompanion';
import { AVATAR_OPTIONS } from '@/components/avatar/AnimalAvatars';

export default function Profile() {
  const { user, updateUser, logout, getPlan } = useAuth();
  const { avatarId, setAvatarId, avatar } = useAvatarCompanion();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName || '', username: user?.username || '', email: user?.email || '' });

  const save = () => {
    updateUser({ fullName: form.fullName, username: form.username, email: form.email });
    setEditing(false);
  };

  const doLogout = () => { logout(); nav('/login'); };

  const MenuItem = ({ to, Icon, label }) => (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-black/[0.02] transition-colors">
      <Icon size={20} className="text-[var(--accent)]" />
      <span className="flex-1 font-medium">{label}</span>
      <ChevronRight className="text-[var(--muted-text)]" size={18} />
    </Link>
  );

  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>

      {/* User card */}
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-cyan-600 flex items-center justify-center text-white text-2xl font-bold">
            {(user?.fullName?.[0] || user?.username?.[0] || 'S').toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-lg">{user?.fullName || user?.username}</h2>
            <p className="text-sm text-[var(--muted-text)]">@{user?.username}</p>
          </div>
          <button onClick={() => { setForm({ fullName: user?.fullName || '', username: user?.username || '', email: user?.email || '' }); setEditing(true); }}
            className="p-2 rounded-lg tint-accent-10 text-[var(--accent)]">
            <Edit3 size={18} />
          </button>
        </div>
        {user?.email && <p className="text-sm text-[var(--muted-text)]">{user.email}</p>}
        {user?.phone && <p className="text-sm text-[var(--muted-text)]">{user.phone}</p>}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={() => setEditing(false)}>
          <div className="bg-[var(--surface)] rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Edit profile</h2>
              <button onClick={() => setEditing(false)}><X size={20} className="text-[var(--muted-text)]" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Name</label>
                <input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 bg-transparent outline-none focus:border-[var(--accent)]" />
              </div>
              <div>
                <label className="text-sm font-medium">Username</label>
                <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 bg-transparent outline-none focus:border-[var(--accent)]" />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 bg-transparent outline-none focus:border-[var(--accent)]" />
              </div>
            </div>
            <button onClick={save}
              className="mt-5 w-full rounded-xl bg-[var(--accent)] text-white font-semibold py-2.5 flex items-center justify-center gap-2">
              <Save size={16} /> Save changes
            </button>
          </div>
        </div>
      )}

      {/* Health companion avatar */}
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5 mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={18} className="text-[var(--accent)]" />
          <h2 className="font-bold">Health companion</h2>
        </div>
        <p className="text-sm text-[var(--muted-text)] mb-4">
          Choose a cartoon buddy who sends daily health updates and streak reminders.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {AVATAR_OPTIONS.map((option) => {
            const selected = avatarId === option.id;
            const Preview = option.Component;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setAvatarId(option.id)}
                className={`rounded-2xl border p-3 text-left transition-all ${
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-sm'
                    : 'border-black/8 hover:border-black/15'
                }`}
              >
                <Preview className="w-14 h-14 mx-auto mb-2" />
                <p className="text-sm font-semibold text-center">{option.name}</p>
                <p className="text-[11px] text-[var(--muted-text)] text-center mt-0.5 capitalize">{option.personality}</p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[var(--muted-text)] mt-3 text-center">
          Currently active: {avatar.name}
        </p>
      </div>

      {/* Menu */}
      <div className="bg-[var(--surface)] rounded-2xl border border-black/5 overflow-hidden divide-y divide-black/5">
        {getPlan() === 'family' && <MenuItem to="/family" Icon={Crown} label="Family Supervision" />}
        <MenuItem to="/themes" Icon={Palette} label="Customize theme" />
        <MenuItem to="/about" Icon={Info} label="About SafeLyf" />
      </div>

      <button onClick={doLogout}
        className="mt-6 w-full flex items-center justify-center gap-2 text-red-500 font-semibold py-3 rounded-2xl border border-red-200 bg-red-50/50">
        <LogOut size={18} /> Log out
      </button>
    </div>
  );
}