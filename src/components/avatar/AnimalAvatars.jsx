import React from 'react';

function SvgFrame({ children, bg = '#fff7ed' }) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill={bg} stroke="rgba(0,0,0,0.06)" strokeWidth="2" />
      {children}
    </svg>
  );
}

export function FoxAvatar({ className = '' }) {
  return (
    <div className={className}>
      <SvgFrame bg="#fff1e6">
        <ellipse cx="38" cy="34" rx="14" ry="22" fill="#f97316" transform="rotate(-18 38 34)" />
        <ellipse cx="82" cy="34" rx="14" ry="22" fill="#f97316" transform="rotate(18 82 34)" />
        <ellipse cx="38" cy="36" rx="8" ry="14" fill="#ffedd5" transform="rotate(-18 38 36)" />
        <ellipse cx="82" cy="36" rx="8" ry="14" fill="#ffedd5" transform="rotate(18 82 36)" />
        <circle cx="60" cy="62" r="30" fill="#fb923c" />
        <ellipse cx="60" cy="72" rx="16" ry="12" fill="#fff7ed" />
        <circle cx="50" cy="58" r="4" fill="#1f2937" />
        <circle cx="70" cy="58" r="4" fill="#1f2937" />
        <circle cx="51" cy="57" r="1.5" fill="#fff" />
        <circle cx="71" cy="57" r="1.5" fill="#fff" />
        <ellipse cx="60" cy="66" rx="3" ry="2" fill="#1f2937" />
        <path d="M54 74 Q60 78 66 74" stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
      </SvgFrame>
    </div>
  );
}

export function PandaAvatar({ className = '' }) {
  return (
    <div className={className}>
      <SvgFrame bg="#f3f4f6">
        <circle cx="38" cy="36" r="14" fill="#111827" />
        <circle cx="82" cy="36" r="14" fill="#111827" />
        <circle cx="60" cy="62" r="30" fill="#fff" stroke="#e5e7eb" strokeWidth="2" />
        <ellipse cx="48" cy="66" rx="8" ry="6" fill="#fecaca" opacity="0.7" />
        <ellipse cx="72" cy="66" rx="8" ry="6" fill="#fecaca" opacity="0.7" />
        <ellipse cx="48" cy="58" rx="7" ry="9" fill="#111827" />
        <ellipse cx="72" cy="58" rx="7" ry="9" fill="#111827" />
        <circle cx="48" cy="60" r="2.5" fill="#fff" />
        <circle cx="72" cy="60" r="2.5" fill="#fff" />
        <ellipse cx="60" cy="68" rx="3" ry="2.5" fill="#111827" />
        <path d="M54 74 Q60 78 66 74" stroke="#111827" strokeWidth="2" fill="none" strokeLinecap="round" />
      </SvgFrame>
    </div>
  );
}

export function BunnyAvatar({ className = '' }) {
  return (
    <div className={className}>
      <SvgFrame bg="#fdf2f8">
        <ellipse cx="44" cy="28" rx="10" ry="24" fill="#fbcfe8" />
        <ellipse cx="76" cy="28" rx="10" ry="24" fill="#fbcfe8" />
        <ellipse cx="44" cy="30" rx="5" ry="16" fill="#fce7f3" />
        <ellipse cx="76" cy="30" rx="5" ry="16" fill="#fce7f3" />
        <circle cx="60" cy="64" r="28" fill="#fff" stroke="#fbcfe8" strokeWidth="2" />
        <circle cx="50" cy="60" r="4" fill="#1f2937" />
        <circle cx="70" cy="60" r="4" fill="#1f2937" />
        <circle cx="51" cy="59" r="1.5" fill="#fff" />
        <circle cx="71" cy="59" r="1.5" fill="#fff" />
        <ellipse cx="60" cy="68" rx="3" ry="2" fill="#f472b6" />
        <path d="M54 74 Q60 78 66 74" stroke="#be185d" strokeWidth="2" fill="none" strokeLinecap="round" />
      </SvgFrame>
    </div>
  );
}

export function OtterAvatar({ className = '' }) {
  return (
    <div className={className}>
      <SvgFrame bg="#ecfeff">
        <circle cx="38" cy="38" r="12" fill="#92400e" />
        <circle cx="82" cy="38" r="12" fill="#92400e" />
        <circle cx="60" cy="62" r="30" fill="#a16207" />
        <ellipse cx="60" cy="72" rx="18" ry="14" fill="#fde68a" />
        <circle cx="50" cy="58" r="4" fill="#1f2937" />
        <circle cx="70" cy="58" r="4" fill="#1f2937" />
        <circle cx="51" cy="57" r="1.5" fill="#fff" />
        <circle cx="71" cy="57" r="1.5" fill="#fff" />
        <ellipse cx="60" cy="66" rx="4" ry="3" fill="#1f2937" />
        <path d="M54 74 Q60 78 66 74" stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="42" cy="78" rx="8" ry="6" fill="#92400e" opacity="0.85" />
        <ellipse cx="78" cy="78" rx="8" ry="6" fill="#92400e" opacity="0.85" />
      </SvgFrame>
    </div>
  );
}

export const AVATAR_OPTIONS = [
  { id: 'fox', name: 'Finn the Fox', Component: FoxAvatar, personality: 'cheerful and energetic' },
  { id: 'panda', name: 'Pip the Panda', Component: PandaAvatar, personality: 'calm and caring' },
  { id: 'bunny', name: 'Bounce the Bunny', Component: BunnyAvatar, personality: 'playful and upbeat' },
  { id: 'otter', name: 'Splash the Otter', Component: OtterAvatar, personality: 'friendly and encouraging' },
];

export function getAvatarById(id) {
  return AVATAR_OPTIONS.find((a) => a.id === id) || AVATAR_OPTIONS[0];
}

export function AvatarPreview({ avatarId, className = 'w-16 h-16' }) {
  const avatar = getAvatarById(avatarId);
  const Comp = avatar.Component;
  return <Comp className={className} />;
}
