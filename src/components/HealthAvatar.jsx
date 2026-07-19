import React from 'react';
import { Bell, X } from 'lucide-react';
import { useAvatarCompanion } from '@/lib/avatarCompanion';
import SafeLyfChatbot from './chat/SafeLyfChatbot';

export default function HealthAvatar() {
  const {
    avatar,
    activeNotification,
    panelOpen,
    dismissActive,
    notifications,
    setChatOpen,
    setChatMinimized,
    chatOpen,
  } = useAvatarCompanion();

  const AvatarArt = avatar.Component;
  const hasUnread = notifications.length > 0;

  const openChat = () => {
    setChatOpen(true);
    setChatMinimized(false);
  };

  return (
    <>
      <SafeLyfChatbot />

      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 max-w-[min(18rem,calc(100vw-2rem))] pointer-events-none">
        {panelOpen && activeNotification && !chatOpen && (
          <div className="pointer-events-auto bg-[var(--surface)] border border-black/8 rounded-2xl shadow-lg p-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <Bell size={14} className={activeNotification.type === 'streak' ? 'text-[#e69d35]' : 'text-[var(--accent)]'} />
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-text)]">
                  {activeNotification.type === 'streak' ? 'Streak reminder' : 'Daily health'}
                </span>
              </div>
              <button onClick={dismissActive} className="text-[var(--muted-text)] hover:text-[var(--text)]" aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text)]">{activeNotification.message}</p>
            <button
              onClick={dismissActive}
              className="mt-3 text-xs font-semibold text-[var(--accent)]"
            >
              Got it
            </button>
          </div>
        )}

        {!chatOpen && (
          <button
            type="button"
            onClick={openChat}
            className="pointer-events-auto relative w-16 h-16 rounded-full bg-[var(--surface)] border border-black/8 shadow-md hover:shadow-lg transition-shadow overflow-hidden"
            aria-label={`Open ${avatar.name} AI assistant`}
            title={`Chat with ${avatar.name}`}
          >
            <AvatarArt className="w-full h-full" />
            {hasUnread && (
              <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-[var(--surface)]" />
            )}
          </button>
        )}
      </div>
    </>
  );
}
