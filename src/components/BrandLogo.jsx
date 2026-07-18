import React from 'react';

export default function BrandLogo({ size = 'md', showText = true }) {
  const barW = size === 'lg' ? 'w-5' : 'w-3.5';
  const heights = size === 'lg' ? ['h-12', 'h-20', 'h-14'] : ['h-8', 'h-12', 'h-9'];
  const text = size === 'lg' ? 'text-3xl' : 'text-2xl';
  const bars = [
    { c: '#9ADEC2', h: heights[0] },
    { c: '#347C85', h: heights[1] },
    { c: '#E69D3F', h: heights[2] },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-end gap-1.5">
        {bars.map((b, i) => (
          <div key={i} className={`${barW} ${b.h} rounded-t-lg rounded-br-lg`} style={{ background: b.c }} />
        ))}
      </div>
      {showText && (
        <div className={`font-bold tracking-tight ${text} text-[var(--text)]`}>
          Safe<span className="text-[var(--accent)]">Lyf</span>
        </div>
      )}
    </div>
  );
}