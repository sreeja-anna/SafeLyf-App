import React from 'react';
import { Sparkles } from 'lucide-react';

export default function AICard({ title, children, accent = 'from-[#2b6c78] to-[#3a8a98]' }) {
  return (
    <div className={`bg-gradient-to-br ${accent} rounded-2xl p-4 text-white`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <Sparkles size={14} />
        <span className="text-[10px] font-bold uppercase tracking-wide opacity-90">AI Prediction</span>
      </div>
      <p className="text-sm font-bold">{title}</p>
      <p className="text-xs opacity-90 mt-1 leading-relaxed">{children}</p>
    </div>
  );
}