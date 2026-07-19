import React from 'react';
import { Droplet, Wind, Ear, Globe, Instagram, Twitter, Facebook, Mail, MapPin, ShoppingBag } from 'lucide-react';
import { PRODUCT_LIST } from '@/lib/products';
import BrandLogo from '@/components/BrandLogo';

export default function AboutMe() {
  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <div className="flex justify-center mb-6"><BrandLogo /></div>
      <p className="text-center text-sm text-[var(--muted-text)] mb-8 max-w-sm mx-auto">
        SafeLyf creates connected health devices that protect what matters most — your hydration, your air, and your hearing.
      </p>
      <div className="mb-8 rounded-3xl overflow-hidden border border-black/5 shadow-sm">
        <img src="/images/devices/safelyf-devices.png" alt="SipSafe, BreatheSafe, HearSafe devices together" className="w-full h-auto object-cover" />
      </div>

      {/* Product showcase */}
      <div className="space-y-4 mb-8">
        {PRODUCT_LIST.map(p => (
          <div key={p.id} className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5 flex items-center gap-4">
            <img src={p.image} alt={p.name} className="w-20 h-20 object-contain rounded-xl bg-slate-50 flex-shrink-0" />
            <div>
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-xs text-[var(--muted-text)] mt-1">{p.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Purchase */}
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <ShoppingBag className="text-[var(--accent)]" size={20} />
          <h2 className="font-bold">Purchase products</h2>
        </div>
        <p className="text-sm text-[var(--muted-text)] mb-3">Available on our website and in select retail stores.</p>
        <a href="https://safelyf.com" target="_blank" rel="noreferrer"
          className="block text-center bg-[var(--accent)] text-white font-semibold py-2.5 rounded-xl">Shop at safelyf.com →</a>
      </div>

      {/* Social */}
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5 mb-6">
        <h2 className="font-bold mb-3">Follow us</h2>
        <div className="flex gap-3">
          {[{ Icon: Instagram, label: 'Instagram' }, { Icon: Twitter, label: 'Twitter' }, { Icon: Facebook, label: 'Facebook' }].map(s => (
            <a key={s.label} href="https://safelyf.com" target="_blank" rel="noreferrer"
              className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl tint-accent-8">
              <s.Icon size={22} className="text-[var(--accent)]" />
              <span className="text-xs text-[var(--muted-text)]">{s.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5">
        <h2 className="font-bold mb-3">Contact us</h2>
        <div className="space-y-2 text-sm text-[var(--muted-text)]">
          <p className="flex items-center gap-2"><Mail size={16} className="text-[var(--accent)]" /> support@safelyf.com</p>
          <p className="flex items-center gap-2"><Globe size={16} className="text-[var(--accent)]" /> safelyf.com</p>
          <p className="flex items-center gap-2"><MapPin size={16} className="text-[var(--accent)]" /> Seattle, WA</p>
        </div>
      </div>
    </div>
  );
}