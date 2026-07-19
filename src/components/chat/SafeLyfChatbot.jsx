import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Send, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAvatarCompanion } from '@/lib/avatarCompanion';
import { askSafeLyfAssistant } from '@/lib/rag/assistant';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-[var(--muted-text)]"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ message, avatarArt: AvatarArt }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && AvatarArt && (
        <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-black/8 flex-shrink-0 overflow-hidden mt-0.5">
          <AvatarArt className="w-full h-full" />
        </div>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-[var(--accent)] text-white rounded-br-md'
            : 'bg-[var(--surface)] border border-black/8 text-[var(--text)] rounded-bl-md shadow-sm'
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export default function SafeLyfChatbot() {
  const {
    avatar,
    chatOpen,
    setChatOpen,
    chatMinimized,
    setChatMinimized,
  } = useAvatarCompanion();

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi! I'm ${avatar.name}, your SafeLyf AI assistant. Ask me about SipSafe, BreatheSafe, HearSafe, safety thresholds, or anything about your health devices.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const AvatarArt = avatar.Component;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (chatOpen && !chatMinimized) {
      scrollToBottom();
    }
  }, [messages, isTyping, chatOpen, chatMinimized, scrollToBottom]);

  useEffect(() => {
    if (chatOpen && !chatMinimized) {
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  }, [chatOpen, chatMinimized]);

  const handleClose = () => {
    setChatOpen(false);
    setChatMinimized(false);
  };

  const handleMinimize = () => {
    setChatMinimized(true);
  };

  const handleRestore = () => {
    setChatMinimized(false);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMessage = { role: 'user', content: text };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await askSafeLyfAssistant({
        query: text,
        conversationHistory: messages,
        avatarName: avatar.name,
        avatarPersonality: avatar.personality,
      });

      await new Promise((r) => setTimeout(r, reply.delayMs));

      setMessages((prev) => [...prev, { role: 'assistant', content: reply.content }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I had trouble searching the knowledge base. Please try again.' },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!chatOpen) return null;

  return (
    <AnimatePresence>
      {chatMinimized ? (
        <motion.button
          key="minimized"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          type="button"
          onClick={handleRestore}
          className="fixed bottom-24 right-4 z-50 flex items-center gap-2 bg-[var(--surface)] border border-black/8 rounded-full shadow-lg px-4 py-2.5 hover:shadow-xl transition-shadow"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
            <AvatarArt className="w-full h-full" />
          </div>
          <span className="text-sm font-semibold text-[var(--text)]">{avatar.name}</span>
          <Sparkles size={14} className="text-[var(--accent)]" />
        </motion.button>
      ) : (
        <motion.div
          key="chat"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="fixed bottom-24 right-4 z-50 w-[min(22rem,calc(100vw-2rem))] h-[min(32rem,calc(100vh-8rem))] flex flex-col bg-[var(--surface)] border border-black/8 rounded-2xl shadow-2xl overflow-hidden backdrop-blur"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/6 bg-gradient-to-r from-[var(--accent)]/10 to-transparent">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-black/8">
                <AvatarArt className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text)] truncate">{avatar.name}</p>
                <p className="text-[10px] text-[var(--muted-text)] flex items-center gap-1">
                  <Sparkles size={10} className="text-[var(--accent)]" />
                  SafeLyf AI · Typesense
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleMinimize}
                className="p-1.5 rounded-lg text-[var(--muted-text)] hover:text-[var(--text)] hover:bg-black/5 transition-colors"
                aria-label="Minimize chat"
              >
                <Minus size={18} />
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[var(--muted-text)] hover:text-[var(--text)] hover:bg-black/5 transition-colors"
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 scroll-smooth">
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} avatarArt={AvatarArt} />
            ))}
            {isTyping && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-black/8 flex-shrink-0 overflow-hidden">
                  <AvatarArt className="w-full h-full" />
                </div>
                <div className="bg-[var(--surface)] border border-black/8 rounded-2xl rounded-bl-md shadow-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-black/6 bg-[var(--bg)]/50">
            <div className="flex items-end gap-2 bg-[var(--surface)] border border-black/8 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[var(--accent)]/30 transition-shadow">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about SafeLyf devices..."
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted-text)] outline-none max-h-24 py-1"
                style={{ minHeight: '24px' }}
                disabled={isTyping}
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                className="p-2 rounded-lg bg-[var(--accent)] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex-shrink-0"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-[10px] text-[var(--muted-text)] mt-1.5 text-center">
              Enter to send · Shift+Enter for new line
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
