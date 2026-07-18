import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bluetooth, Loader2, CheckCircle2, Trash2, Plus, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { PRODUCT_LIST } from '@/lib/products';

const productImage = (device) => PRODUCT_LIST.find((p) => p.id === device.id)?.image || device.image;

export default function AddDevice() {
  const { getDevices, setDevices } = useAuth();
  const nav = useNavigate();
  const devices = getDevices();
  const [connecting, setConnecting] = useState(null); // product id
  const [stage, setStage] = useState('idle'); // idle | searching | connecting | done
  const [chosen, setChosen] = useState(null);

  const startConnect = (product) => {
    setChosen(product);
    setConnecting(product.id);
    setStage('searching');
    setTimeout(() => setStage('connecting'), 1600);
    setTimeout(() => {
      setStage('done');
      const existing = getDevices();
      if (!existing.find(d => d.id === product.id)) {
        setDevices([...existing, { ...product, connectedAt: Date.now(), battery: 80 + Math.floor(Math.random() * 19) }]);
      }
    }, 3400);
  };

  const removeDevice = (id) => {
    setDevices(getDevices().filter(d => d.id !== id));
  };

  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-1">Add a Device</h1>
      <p className="text-sm text-[var(--muted-text)] mb-6">Choose a SafeLyf product to pair with your phone.</p>

      {/* Connected devices */}
      {devices.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-[var(--muted-text)] uppercase tracking-wide mb-3">Your devices</h2>
          <div className="space-y-3">
            {devices.map(d => (
              <div key={d.id} className="flex items-center gap-3 bg-[var(--surface)] rounded-2xl p-3 border border-black/5">
                <img src={productImage(d)} alt={d.name} className="w-12 h-12 object-contain rounded-lg bg-white/50" />
                <div className="flex-1">
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-xs text-[var(--muted-text)] flex items-center gap-1"><Bluetooth size={12} /> Connected</p>
                </div>
                <button onClick={() => removeDevice(d.id)} className="text-red-400 hover:text-red-500 p-2">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product chooser */}
      <h2 className="text-sm font-semibold text-[var(--muted-text)] uppercase tracking-wide mb-3">Available products</h2>
      <div className="space-y-4">
        {PRODUCT_LIST.map(p => {
          const connected = devices.find(d => d.id === p.id);
          return (
            <div key={p.id} className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5 flex items-center gap-4">
              <img src={p.image} alt={p.name} className="w-20 h-20 object-contain rounded-xl bg-[#ececec] flex-shrink-0 p-1" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold">{p.name}</h3>
                <p className="text-xs text-[var(--muted-text)] mb-2">{p.desc}</p>
                {connected ? (
                  <button onClick={() => nav(`/device/${p.id}`)}
                    className="text-sm font-semibold text-[var(--accent)] flex items-center gap-1">
                    <CheckCircle2 size={15} /> View device →
                  </button>
                ) : (
                  <button onClick={() => startConnect(p)}
                    className="text-sm font-semibold text-white bg-[var(--accent)] px-4 py-1.5 rounded-lg flex items-center gap-1.5">
                    <Plus size={15} /> Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bluetooth connecting modal */}
      {connecting && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
          <div className="bg-[var(--surface)] rounded-3xl p-8 max-w-xs w-full text-center">
            {stage !== 'done' ? (
              <>
                <div className="relative w-24 h-24 mx-auto mb-5">
                  <div className="absolute inset-0 rounded-full tint-accent-10 animate-ping" />
                  <div className="absolute inset-2 rounded-full tint-accent-20 flex items-center justify-center">
                    {stage === 'searching' ? <Bluetooth className="text-[var(--accent)]" size={32} /> : <Loader2 className="text-[var(--accent)] animate-spin" size={32} />}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-1">{chosen.name}</h3>
                <p className="text-sm text-[var(--muted-text)]">
                  {stage === 'searching' ? 'Searching for device via Bluetooth…' : 'Pairing… establishing secure connection…'}
                </p>
                <div className="mt-5 h-1.5 bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
                    style={{ width: stage === 'searching' ? '40%' : '75%' }} />
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="text-green-500" size={40} />
                </div>
                <h3 className="font-bold text-lg mb-1">{chosen.name} connected!</h3>
                <p className="text-sm text-[var(--muted-text)] mb-5">Bluetooth pairing successful.</p>
                <div className="flex gap-2">
                  <button onClick={() => { setConnecting(null); setStage('idle'); }}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium">Add another</button>
                  <button onClick={() => nav(`/device/${chosen.id}`)}
                    className="flex-1 rounded-xl bg-[var(--accent)] text-white py-2.5 text-sm font-semibold">View device</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}