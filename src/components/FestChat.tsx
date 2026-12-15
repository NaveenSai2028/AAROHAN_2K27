'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Search,
  Megaphone,
  ShieldCheck,
  Info,
  Paperclip,
  Send,
  Pin,
  Trash2,
  ArrowLeft,
  X,
  Lock,
  Unlock,
  KeyRound,
  UserPlus,
  CheckCircle2,
  Phone,
  Calendar,
  MapPin,
  Users,
  IndianRupee,
  Code,
  FileText,
  PenTool,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Camera,
  Compass,
  Smile,
  Eye,
  Film,
  Flame,
  Crosshair,
  Gamepad2,
  Bot,
} from 'lucide-react';
import { EVENTS, FEST_DETAILS } from '@/data/events';
import { ChatMessage, EventItem } from '@/lib/types';

interface UnlockedParticipant {
  id: string;
  name: string;
  eventId: string;
  eventName: string;
}

interface FestChatProps {
  /** When embedded inside /admin Console, pass true to unlock & enable composer immediately */
  forceAdminMode?: boolean;
  /** Optional height class override */
  heightClass?: string;
  /** Optional handler to open the Registration Modal directly from the Chat Lock screen */
  onOpenRegister?: () => void;
}

const EVENT_ICON_MAP: Record<string, React.ElementType> = {
  Code,
  HelpCircle,
  FileText,
  PenTool,
  Lightbulb,
  Sparkles,
  Camera,
  Compass,
  Smile,
  Eye,
  Film,
  Flame,
  Crosshair,
  Gamepad2,
  Bot,
};

export const FestChat: React.FC<FestChatProps> = ({
  forceAdminMode = false,
  heightClass = 'h-[660px]',
  onOpenRegister,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeChannelId, setActiveChannelId] = useState<string>('announcements');
  const [activeTab, setActiveTab] = useState<'all' | 'announcements' | 'groups'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Mobile master/detail switch
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);

  // Info drawer & Image Lightbox
  const [showInfoPanel, setShowInfoPanel] = useState<boolean>(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Access Control: Admin OR Registered Participant 6-digit PIN
  const [isAdmin, setIsAdmin] = useState<boolean>(forceAdminMode);
  const [chatPin, setChatPin] = useState<string>('');
  const [unlockedParticipant, setUnlockedParticipant] = useState<UnlockedParticipant | null>(null);

  // 6-digit OTP-style PIN input state
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [pinVerifying, setPinVerifying] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinShake, setPinShake] = useState<boolean>(false);
  const [justUnlockedAnim, setJustUnlockedAnim] = useState<boolean>(false);
  const pinInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Admin inline login prompt
  const [showAdminPrompt, setShowAdminPrompt] = useState<boolean>(false);
  const [adminPassInput, setAdminPassInput] = useState<string>('');
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  // Composer state (Admin only)
  const [draftText, setDraftText] = useState<string>('');
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [draftAttachmentName, setDraftAttachmentName] = useState<string>('');
  const [draftPinned, setDraftPinned] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [postError, setPostError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [liveConnected, setLiveConnected] = useState<boolean>(false);

  const getAdminHeaderToken = () => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('aarohan_admin_token');
      if (stored) return stored;
    }
    return 'aarohan-admin-session';
  };

  const fetchMessages = async (pinOverride?: string, adminOverride?: boolean, silent = false) => {
    const activeAdmin = adminOverride ?? isAdmin;
    const activePin = pinOverride ?? chatPin;
    if (!activeAdmin && !activePin) return;

    if (!silent) setLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (activeAdmin) {
        headers['x-admin-auth'] = getAdminHeaderToken();
      } else if (activePin) {
        headers['x-chat-pin'] = activePin;
      }

      const res = await fetch('/api/chat', { headers, cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.messages)) {
        setMessages((prev) => {
          // Only trigger re-render if message list actually changed
          if (
            prev.length === data.messages.length &&
            prev.every((m, idx) => m.id === data.messages[idx]?.id)
          ) {
            return prev;
          }
          return data.messages;
        });
      } else if (res.status === 401 && !activeAdmin) {
        // Stored PIN no longer valid
        setUnlockedParticipant(null);
        setChatPin('');
        sessionStorage.removeItem('aarohan_chat_pin');
        sessionStorage.removeItem('aarohan_chat_user');
      }
    } catch (err) {
      if (!silent) console.error('Failed to fetch chat messages:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Restore Admin or Registered Participant unlock from sessionStorage
  useEffect(() => {
    if (forceAdminMode) {
      setIsAdmin(true);
      fetchMessages(undefined, true);
      return;
    }

    if (typeof window !== 'undefined') {
      const savedAdmin = sessionStorage.getItem('aarohan_admin_logged') === 'true';
      if (savedAdmin) {
        setIsAdmin(true);
        fetchMessages(undefined, true);
        return;
      }

      const savedPin = sessionStorage.getItem('aarohan_chat_pin');
      const savedUserRaw = sessionStorage.getItem('aarohan_chat_user');
      if (savedPin && savedUserRaw) {
        try {
          const parsedUser = JSON.parse(savedUserRaw) as UnlockedParticipant;
          setChatPin(savedPin);
          setUnlockedParticipant(parsedUser);
          fetchMessages(savedPin, false);
        } catch {
          sessionStorage.removeItem('aarohan_chat_pin');
          sessionStorage.removeItem('aarohan_chat_user');
        }
      }
    }
  }, [forceAdminMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChannelId, messages.length]);

  const isUnlocked = isAdmin || Boolean(unlockedParticipant);

  // Instant Live Sync: SSE stream + BroadcastChannel + silent 2.5s background poll fallback
  useEffect(() => {
    if (!isUnlocked) {
      setLiveConnected(false);
      return;
    }

    const applyCreated = (incoming: ChatMessage) => {
      setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
    };
    const applyDeleted = (deletedId: string) => {
      setMessages((prev) => prev.filter((m) => m.id !== deletedId));
    };

    // 1. Server-Sent Events (SSE) for zero-refresh live delivery
    const streamParam = isAdmin
      ? `admin=${encodeURIComponent(getAdminHeaderToken())}`
      : `pin=${encodeURIComponent(chatPin)}`;
    const es = new EventSource(`/api/chat/stream?${streamParam}`);

    es.onopen = () => setLiveConnected(true);
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'connected') {
          setLiveConnected(true);
        } else if (payload.type === 'created' && payload.message) {
          applyCreated(payload.message);
        } else if (payload.type === 'deleted' && payload.id) {
          applyDeleted(payload.id);
        }
      } catch {
        // Ignore malformed event
      }
    };
    es.onerror = () => {
      setLiveConnected(false);
    };

    // 2. Cross-tab BroadcastChannel for instant multi-tab sync
    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      bc = new BroadcastChannel('aarohan_chat_sync');
      bc.onmessage = (e) => {
        const payload = e.data;
        if (payload?.type === 'created' && payload.message) {
          applyCreated(payload.message);
        } else if (payload?.type === 'deleted' && payload.id) {
          applyDeleted(payload.id);
        }
      };
    }

    // 3. Resilient fast background poll + focus sync (covers serverless multi-instance deployment)
    const intervalId = setInterval(() => {
      fetchMessages(chatPin, isAdmin, true);
    }, 2500);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchMessages(chatPin, isAdmin, true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      es.close();
      bc?.close();
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isUnlocked, isAdmin, chatPin]);

  // Trigger shake feedback cleanly
  const triggerPinShake = (message: string) => {
    setPinError(message);
    setPinShake(false);
    setTimeout(() => setPinShake(true), 10);
    setTimeout(() => setPinShake(false), 500);
  };

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (!clean) {
      const updated = [...pinDigits];
      updated[index] = '';
      setPinDigits(updated);
      setPinError(null);
      return;
    }

    // Handle multi-character input/paste inside a single box
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const updated = ['', '', '', '', '', ''];
      chars.forEach((ch, idx) => {
        updated[idx] = ch;
      });
      setPinDigits(updated);
      setPinError(null);
      const nextFocus = Math.min(chars.length, 5);
      pinInputRefs.current[nextFocus]?.focus();
      if (chars.length === 6) {
        verifyAndUnlockPin(updated.join(''));
      }
      return;
    }

    const updated = [...pinDigits];
    updated[index] = clean;
    setPinDigits(updated);
    setPinError(null);

    if (index < 5) {
      pinInputRefs.current[index + 1]?.focus();
    } else if (updated.every((d) => d !== '')) {
      verifyAndUnlockPin(updated.join(''));
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      pinInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      pinInputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 6);
    if (!pasted) return;
    const updated = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      updated[idx] = ch;
    });
    setPinDigits(updated);
    setPinError(null);
    const focusIdx = Math.min(pasted.length - 1, 5);
    if (focusIdx >= 0) pinInputRefs.current[focusIdx]?.focus();
    if (pasted.length === 6) {
      verifyAndUnlockPin(pasted);
    }
  };

  const verifyAndUnlockPin = async (pinString: string) => {
    const clean = pinString.trim().toUpperCase();
    if (clean.length !== 6) {
      triggerPinShake('Please enter all 6 characters/digits of your PIN.');
      return;
    }

    setPinVerifying(true);
    setPinError(null);

    try {
      const res = await fetch('/api/chat/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: clean }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        triggerPinShake(
          data.error ||
            'Invalid 6-digit PIN. Only registered AAROHAN-2K27 participants can unlock chat.'
        );
        return;
      }

      // Play smooth unlock pop animation before entering chat
      setJustUnlockedAnim(true);
      sessionStorage.setItem('aarohan_chat_pin', clean);
      sessionStorage.setItem('aarohan_chat_user', JSON.stringify(data.participant));

      setTimeout(() => {
        setChatPin(clean);
        setUnlockedParticipant(data.participant);
        if (data.participant?.eventId) {
          setActiveChannelId(data.participant.eventId);
        }
        setJustUnlockedAnim(false);
        fetchMessages(clean, false);
      }, 650);
    } catch {
      triggerPinShake('Verification failed. Please try again.');
    } finally {
      setPinVerifying(false);
    }
  };

  const handleLockChat = () => {
    setUnlockedParticipant(null);
    setChatPin('');
    setPinDigits(['', '', '', '', '', '']);
    setMessages([]);
    setPinError(null);
    sessionStorage.removeItem('aarohan_chat_pin');
    sessionStorage.removeItem('aarohan_chat_user');
  };

  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);
    const valid = ['aarohan2027', 'aarohan@2027', '2027', 'aarohan2026', 'aarohan@2026', '2026'];
    if (valid.includes(adminPassInput.trim())) {
      setIsAdmin(true);
      sessionStorage.setItem('aarohan_admin_logged', 'true');
      sessionStorage.setItem('aarohan_admin_token', adminPassInput.trim());
      setShowAdminPrompt(false);
      setAdminPassInput('');
      fetchMessages(undefined, true);
    } else {
      setAdminAuthError('Incorrect Admin Password.');
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setPostError('Attachment image must be under 4MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setDraftImage(reader.result as string);
      setDraftAttachmentName(file.name);
      setPostError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;
    if (!draftText.trim() && !draftImage) return;

    setSending(true);
    setPostError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-auth': getAdminHeaderToken(),
        },
        body: JSON.stringify({
          channelId: activeChannelId,
          content: draftText,
          imageData: draftImage,
          attachmentName: draftAttachmentName || undefined,
          isPinned: draftPinned,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to publish update');
      }

      setMessages((prev) =>
        prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
      );
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('aarohan_chat_sync');
        bc.postMessage({ type: 'created', message: data.message });
        bc.close();
      }
      setDraftText('');
      setDraftImage(null);
      setDraftAttachmentName('');
      setDraftPinned(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      setPostError(err.message || 'Could not post message.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!isAdmin) return;
    if (!window.confirm('Delete this post from the channel?')) return;

    try {
      const res = await fetch('/api/chat', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-auth': getAdminHeaderToken(),
        },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const bc = new BroadcastChannel('aarohan_chat_sync');
          bc.postMessage({ type: 'deleted', id });
          bc.close();
        }
      }
    } catch (err) {
      console.error('Delete message failed:', err);
    }
  };

  const activeEvent: EventItem | undefined =
    activeChannelId === 'announcements'
      ? undefined
      : EVENTS.find((e) => e.id === activeChannelId);

  const channelMessages = messages.filter((m) => m.channelId === activeChannelId);

  const filteredGroups = EVENTS.filter(
    (ev) =>
      ev.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.subCategory || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const showAnnouncementRow =
    (activeTab === 'all' || activeTab === 'announcements') &&
    ('official announcements aarohan 2k27 updates'.includes(searchQuery.toLowerCase()) ||
      searchQuery.trim() === '');

  const showGroupsSection = activeTab === 'all' || activeTab === 'groups';

  const getLatestMessage = (channelId: string) => {
    const list = messages.filter((m) => m.channelId === channelId);
    return list.length > 0 ? list[list.length - 1] : null;
  };

  const handleSelectChannel = (channelId: string) => {
    setActiveChannelId(channelId);
    setMobileShowChat(true);
    setShowInfoPanel(false);
    setPostError(null);
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  // ================= ANIMATED CHAT LOCK SCREEN (FOR UNREGISTERED / UNLOCKED CHECK) =================
  if (!isUnlocked) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl sm:rounded-3xl border border-[#cbe9d0] shadow-xl overflow-hidden relative flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-[#0c2316] via-[#133824] to-[#0a1d12]`}
      >
        {/* Subtle animated emerald ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #34d399 0%, transparent 40%), radial-gradient(circle at 80% 80%, #10b981 0%, transparent 40%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-pista-grid opacity-15" />

        {/* Frosted Silhouette Preview Hints behind Lock Card (no actual chat content leaked) */}
        <div className="pointer-events-none absolute inset-6 hidden lg:flex gap-6 opacity-15 blur-[3px] select-none">
          <div className="w-72 rounded-2xl bg-white/20 p-4 space-y-3">
            <div className="h-8 rounded-xl bg-white/30" />
            <div className="h-12 rounded-xl bg-white/25" />
            <div className="h-12 rounded-xl bg-white/20" />
            <div className="h-12 rounded-xl bg-white/25" />
            <div className="h-12 rounded-xl bg-white/20" />
          </div>
          <div className="flex-1 rounded-2xl bg-white/10 p-6 space-y-4">
            <div className="h-12 rounded-xl bg-white/20" />
            <div className="h-32 w-2/3 rounded-2xl bg-white/25" />
            <div className="h-24 w-1/2 rounded-2xl bg-white/20" />
          </div>
        </div>

        {/* Center Lock Card */}
        <div
          className={`relative z-10 w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl border-2 border-[#cbe9d0] shadow-2xl p-5 sm:p-7 text-center transition-all duration-300 ${
            pinShake ? 'animate-lock-shake border-red-400' : ''
          } ${justUnlockedAnim ? 'animate-unlock-pop border-emerald-500' : ''}`}
        >
          {/* Floating Lock Icon with Animated Pulse Rings */}
          <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <span
              className={`absolute inset-0 rounded-full ${
                justUnlockedAnim
                  ? 'bg-emerald-400/40 animate-ping'
                  : 'bg-emerald-400/30 animate-lock-ring'
              }`}
            />
            <span
              className="absolute inset-2 rounded-full bg-emerald-500/20 animate-lock-ring"
              style={{ animationDelay: '0.6s' }}
            />
            <div
              className={`relative w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 ${
                justUnlockedAnim
                  ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-white scale-110'
                  : 'bg-gradient-to-br from-emerald-700 to-green-700 text-white animate-lock-float'
              }`}
            >
              {justUnlockedAnim ? (
                <CheckCircle2 className="w-8 h-8 text-white" />
              ) : (
                <Lock className="w-7 h-7 text-emerald-100" />
              )}
            </div>
          </div>

          {/* Lock Heading */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Registered Participants Only
          </span>

          <h3 className="text-xl sm:text-2xl font-black text-emerald-950">
            {justUnlockedAnim ? 'Chat Unlocked!' : 'Unlock AAROHAN-2K27 Chat'}
          </h3>
          <p className="text-xs text-emerald-900/80 mt-1.5 leading-relaxed">
            {justUnlockedAnim
              ? 'Loading Official Announcements & Event Groups...'
              : 'Enter your 6-digit Chat PIN (last 6 digits of your 12-digit UTR or Registered Phone Number) to access Official Announcements & all 15 Event Groups.'}
          </p>

          {/* 6-Digit PIN Boxes Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyAndUnlockPin(pinDigits.join(''));
            }}
            className="mt-5 space-y-4"
          >
            <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
              {pinDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    pinInputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="text"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  onPaste={handleDigitPaste}
                  aria-label={`PIN digit ${idx + 1}`}
                  disabled={pinVerifying || justUnlockedAnim}
                  className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-black font-mono rounded-xl border-2 transition-all focus:outline-none uppercase ${
                    pinError
                      ? 'border-red-400 bg-red-50 text-red-900 focus:border-red-600'
                      : digit
                      ? 'border-emerald-600 bg-[#edf7ef] text-emerald-950 scale-[1.03] shadow-sm'
                      : 'border-[#cbe9d0] bg-[#f4fbf5] text-emerald-950 focus:border-emerald-600 focus:bg-white'
                  }`}
                />
              ))}
            </div>

            {pinError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold">
                {pinError}
              </div>
            )}

            <button
              type="submit"
              disabled={pinVerifying || justUnlockedAnim}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {pinVerifying ? (
                <span>Verifying PIN...</span>
              ) : justUnlockedAnim ? (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlocked!</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-yellow-200" />
                  <span>Unlock Event Groups &amp; Announcements</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Helpers: Register Now & Admin Login */}
          <div className="mt-5 pt-4 border-t border-[#e2f3e5] space-y-2.5">
            {onOpenRegister ? (
              <button
                type="button"
                onClick={onOpenRegister}
                className="w-full py-2.5 px-4 rounded-xl bg-[#edf7ef] hover:bg-emerald-100 text-emerald-900 border border-[#cbe9d0] text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-emerald-700" />
                <span>Not registered yet? Register to get your PIN</span>
              </button>
            ) : (
              <a
                href="/#events"
                className="w-full py-2.5 px-4 rounded-xl bg-[#edf7ef] hover:bg-emerald-100 text-emerald-900 border border-[#cbe9d0] text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-emerald-700" />
                <span>Not registered yet? Register to get your PIN</span>
              </a>
            )}

            {/* Discreet Admin Sign-In Option */}
            {showAdminPrompt ? (
              <form
                onSubmit={handleAdminUnlock}
                className="flex flex-wrap items-center gap-1.5 bg-[#f4fbf5] p-2 rounded-xl border border-[#cbe9d0]"
              >
                <input
                  type="password"
                  placeholder="Admin Password"
                  value={adminPassInput}
                  onChange={(e) => setAdminPassInput(e.target.value)}
                  className="flex-1 min-w-[120px] bg-white border border-[#cbe9d0] rounded-lg px-2.5 py-1.5 text-xs text-emerald-950 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminPrompt(false);
                    setAdminAuthError(null);
                  }}
                  className="px-2 py-1 text-[11px] font-bold text-emerald-800"
                >
                  Cancel
                </button>
                {adminAuthError && (
                  <span className="w-full text-[10px] text-red-600 font-semibold text-left">
                    {adminAuthError}
                  </span>
                )}
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdminPrompt(true)}
                className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:text-emerald-950 font-bold"
              >
                <Lock className="w-3 h-3" />
                <span>Organizer / Admin Login</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= UNLOCKED CHAT INTERFACE (GROUPS & ANNOUNCEMENTS ONLY) =================
  return (
    <div
      className={`w-full ${heightClass} rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-xl overflow-hidden flex flex-col md:flex-row relative animate-in fade-in duration-300`}
    >
      {/* ================= LEFT SIDEBAR (GROUPS & ANNOUNCEMENTS ONLY) ================= */}
      <aside
        className={`w-full md:w-80 lg:w-96 border-r border-[#cbe9d0] bg-white flex flex-col h-full flex-shrink-0 ${
          mobileShowChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Top Sidebar Header */}
        <div className="p-3.5 sm:p-4 border-b border-[#e2f3e5] flex items-center justify-between gap-2 bg-[#f4fbf5]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 border border-[#cbe9d0] flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-emerald-950 truncate">
                AAROHAN-2K27 Chat
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold whitespace-nowrap shadow-sm">
              {EVENTS.length + 1} Channels
            </span>
            {!forceAdminMode && !isAdmin && (
              <button
                onClick={handleLockChat}
                className="p-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 border border-[#cbe9d0]"
                title="Lock Chat"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Search + Scope Bar */}
        <div className="p-3 space-y-2.5 border-b border-[#e2f3e5]">
          <div className="relative">
            <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search event groups, announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl pl-9 pr-3 py-2 text-xs text-emerald-950 placeholder-emerald-800/50 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
              <span className="text-emerald-900 font-semibold truncate">
                {isAdmin ? (
                  <>
                    Role: <strong className="text-emerald-800">Fest Admin</strong>
                  </>
                ) : (
                  <>
                    Verified: <strong className="text-emerald-800">{unlockedParticipant?.name}</strong>
                  </>
                )}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white text-emerald-800 border border-[#cbe9d0] text-[10px] font-bold flex-shrink-0">
              {EVENTS.length} Groups
            </span>
          </div>

          {/* 3 Filter Tabs ONLY: All | Announce | Groups */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#f4fbf5] border border-[#cbe9d0]">
            {[
              { id: 'all', label: 'All' },
              { id: 'announcements', label: 'Announce' },
              { id: 'groups', label: 'Groups' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'all' | 'announcements' | 'groups')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-emerald-950 shadow-sm border border-[#cbe9d0]'
                    : 'text-emerald-800/80 hover:text-emerald-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Channel List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
          {/* Official Announcements Section */}
          {showAnnouncementRow && (
            <div className="space-y-1.5">
              <div className="px-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Official Announcements (1)
                </span>
                <span className="text-emerald-600">Pinned</span>
              </div>

              <button
                onClick={() => handleSelectChannel('announcements')}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-3 ${
                  activeChannelId === 'announcements'
                    ? 'bg-[#e2f3e5] border-emerald-500 shadow-sm'
                    : 'bg-white border-transparent hover:bg-[#f4fbf5] hover:border-[#cbe9d0]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center flex-shrink-0">
                  <Megaphone className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-black text-emerald-950 truncate">
                      AAROHAN-2K27 Announcements
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-200/80 text-emerald-900 text-[9px] font-black uppercase flex-shrink-0">
                      OFFICIAL
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800/80 truncate mt-0.5">
                    {getLatestMessage('announcements')?.content || 'Fest schedules & official notices'}
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* Event Groups Section */}
          {showGroupsSection && (
            <div className="space-y-1.5">
              <div className="px-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                <span>Event Groups ({filteredGroups.length})</span>
                <span className="text-emerald-700 font-semibold">Admin Updates</span>
              </div>

              <div className="space-y-1">
                {filteredGroups.map((ev) => {
                  const IconComp = EVENT_ICON_MAP[ev.iconName] || Sparkles;
                  const latest = getLatestMessage(ev.id);
                  const msgCount = messages.filter((m) => m.channelId === ev.id).length;
                  const isActive = activeChannelId === ev.id;

                  return (
                    <button
                      key={ev.id}
                      onClick={() => handleSelectChannel(ev.id)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-2.5 ${
                        isActive
                          ? 'bg-[#e2f3e5] border-emerald-500 shadow-sm'
                          : 'bg-white border-transparent hover:bg-[#f4fbf5] hover:border-[#cbe9d0]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${ev.gradient} text-white flex items-center justify-center flex-shrink-0 shadow-sm`}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-emerald-950 truncate">
                            {ev.name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase flex-shrink-0">
                            {ev.id === 'arvr-gaming-hub'
                              ? '₹50'
                              : ev.category === 'technical'
                              ? 'TECH'
                              : 'NON-TECH'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 mt-0.5">
                          <p className="text-[11px] text-emerald-800/75 truncate">
                            {latest
                              ? latest.imageData && !latest.content
                                ? `📎 ${latest.attachmentName || 'Image Attachment'}`
                                : latest.content
                              : ev.venue}
                          </p>
                          {msgCount > 0 && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white flex-shrink-0">
                              {msgCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ================= RIGHT CHAT WORKSPACE ================= */}
      <section
        className={`flex-1 flex flex-col h-full min-w-0 bg-[#f4fbf5] ${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        }`}
      >
        {/* Chat Header */}
        <div className="p-3 sm:p-4 bg-white border-b border-[#cbe9d0] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileShowChat(false)}
              className="md:hidden p-1.5 rounded-lg bg-[#edf7ef] text-emerald-900 border border-[#cbe9d0] flex-shrink-0"
              aria-label="Back to groups"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center flex-shrink-0">
              {activeChannelId === 'announcements' ? (
                <Megaphone className="w-5 h-5 text-emerald-700" />
              ) : (
                (() => {
                  const ActiveIcon = activeEvent
                    ? EVENT_ICON_MAP[activeEvent.iconName] || Sparkles
                    : Sparkles;
                  return <ActiveIcon className="w-5 h-5 text-emerald-700" />;
                })()
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-black text-emerald-950 truncate">
                  {activeEvent ? activeEvent.name : 'AAROHAN-2K27 Official Announcements'}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex-shrink-0">
                  {activeEvent ? 'EVENT GROUP' : 'OFFICIAL GROUP'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-800 font-medium truncate">
                {activeEvent
                  ? `${activeEvent.date} • ${activeEvent.time} • ${activeEvent.venue}`
                  : `• ${FEST_DETAILS.dates} • ${FEST_DETAILS.college}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-[#cbe9d0] text-[10px] font-bold text-emerald-800"
              title="Real-time live updates active"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-emerald-400'
                }`}
              />
              Live
            </span>

            <button
              onClick={() => setShowInfoPanel(!showInfoPanel)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors flex-shrink-0 ${
                showInfoPanel
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-emerald-800 border-[#cbe9d0] hover:bg-[#edf7ef]'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Info</span>
            </button>
          </div>
        </div>

        {/* Optional Group Info Drawer */}
        {showInfoPanel && (
          <div className="p-3.5 sm:p-4 bg-[#edf7ef] border-b border-[#cbe9d0] text-xs space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="font-black text-emerald-950 uppercase tracking-wider text-[11px]">
                {activeEvent ? `${activeEvent.name} — Quick Group Info` : 'AAROHAN-2K27 Official Desk'}
              </span>
              <button
                onClick={() => setShowInfoPanel(false)}
                className="text-emerald-800 hover:text-emerald-950"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {activeEvent ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded-xl bg-white border border-[#cbe9d0] flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span className="font-semibold text-emerald-950">{activeEvent.date}</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-[#cbe9d0] flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span className="font-semibold text-emerald-950 truncate">{activeEvent.venue}</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-[#cbe9d0] flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span className="font-semibold text-emerald-950">{activeEvent.teamSize.description}</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-[#cbe9d0] flex items-center gap-2">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span className="font-bold text-emerald-800">₹{activeEvent.fee} / Person</span>
                </div>
                <div className="sm:col-span-2 lg:col-span-4 p-2 rounded-xl bg-white border border-[#cbe9d0] flex flex-wrap items-center gap-3">
                  <span className="font-bold text-emerald-800 uppercase text-[10px]">SPOC Contacts:</span>
                  {activeEvent.coordinators.map((c, idx) => (
                    <a
                      key={idx}
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1 font-bold text-emerald-950 hover:text-emerald-700"
                    >
                      <Phone className="w-3 h-3 text-emerald-600" />
                      {c.name}: {c.phone}
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-emerald-900">
                Faculty Coordinator: <strong>{FEST_DETAILS.facultyCoordinator.name}</strong> ({FEST_DETAILS.facultyCoordinator.phone}) • Email: {FEST_DETAILS.email}
              </p>
            )}
          </div>
        )}

        {/* Messages Feed Area */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 bg-[#0d2417] relative">
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 25%, #34d399 0%, transparent 45%), radial-gradient(circle at 80% 75%, #10b981 0%, transparent 45%)',
            }}
          />

          <div className="relative z-10 space-y-4 max-w-3xl">
            {loading ? (
              <div className="text-center py-10 text-emerald-200 text-xs font-semibold">
                Loading group messages...
              </div>
            ) : channelMessages.length === 0 ? (
              <div className="text-center py-10 text-emerald-100/80 text-xs bg-white/10 rounded-2xl p-6 border border-white/10">
                No announcements posted in this group yet. Admin updates will appear here.
              </div>
            ) : (
              channelMessages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3 group">
                  <div className="w-8 h-8 rounded-full bg-white border-2 border-emerald-400 p-0.5 flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
                    <img
                      src="/college-logo.png"
                      alt="Admin"
                      className="w-full h-full object-contain rounded-full"
                    />
                  </div>

                  <div className="bg-white rounded-2xl rounded-tl-sm p-3.5 sm:p-4 shadow-lg border border-[#cbe9d0] max-w-xl w-full relative">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-black text-emerald-800">
                          {msg.senderName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider border border-emerald-200">
                          {msg.senderRole}
                        </span>
                        {msg.isPinned && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-bold">
                            <Pin className="w-2.5 h-2.5" />
                            Pinned
                          </span>
                        )}
                      </div>

                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                          title="Delete post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {msg.imageData && (
                      <div
                        onClick={() => setLightboxImage(msg.imageData!)}
                        className="mb-2.5 rounded-xl overflow-hidden border border-[#cbe9d0] bg-[#f4fbf5] cursor-pointer hover:opacity-95 transition-opacity"
                      >
                        <img
                          src={msg.imageData}
                          alt={msg.attachmentName || 'Uploaded notice'}
                          className="w-full max-h-96 object-contain bg-white"
                        />
                        {msg.attachmentName && (
                          <div className="px-2.5 py-1 bg-[#edf7ef] border-t border-[#cbe9d0] text-[10px] text-emerald-800 font-semibold truncate">
                            📎 {msg.attachmentName} (Click to zoom)
                          </div>
                        )}
                      </div>
                    )}

                    {msg.content && (
                      <p className="text-xs sm:text-[13px] text-emerald-950 whitespace-pre-line leading-relaxed font-medium">
                        {msg.content}
                      </p>
                    )}

                    <div className="mt-2 text-right text-[10px] text-emerald-700/70 font-semibold">
                      {formatTime(msg.createdAt)}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Composer (Admin) OR Official Read-Only Bar (Registered Participants) */}
        <div className="p-3 sm:p-3.5 bg-white border-t border-[#cbe9d0]">
          {postError && (
            <div className="mb-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {postError}
            </div>
          )}

          {isAdmin ? (
            <form onSubmit={handleSendMessage} className="space-y-2">
              {draftImage && (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#edf7ef] border border-[#cbe9d0]">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={draftImage}
                      alt="Preview"
                      className="w-10 h-10 rounded-lg object-cover border border-emerald-400"
                    />
                    <span className="text-xs font-bold text-emerald-900 truncate">
                      {draftAttachmentName || 'Attached image ready'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftImage(null);
                      setDraftAttachmentName('');
                    }}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-xl bg-[#f4fbf5] hover:bg-emerald-100 text-emerald-700 border border-[#cbe9d0] transition-colors flex-shrink-0"
                  title="Upload schedule / detail image"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDraftPinned(!draftPinned)}
                  className={`p-2.5 rounded-xl border transition-colors flex-shrink-0 ${
                    draftPinned
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-[#f4fbf5] text-emerald-700 border-[#cbe9d0] hover:bg-emerald-50'
                  }`}
                  title="Pin announcement"
                >
                  <Pin className="w-4 h-4" />
                </button>

                <textarea
                  rows={1}
                  placeholder={`Post update in ${activeEvent ? activeEvent.name : 'Official Announcements'}... (Enter to send)`}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-[#f4fbf5] border border-[#cbe9d0] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 placeholder-emerald-800/50 focus:outline-none focus:border-emerald-500 resize-none"
                />

                <button
                  type="submit"
                  disabled={sending || (!draftText.trim() && !draftImage)}
                  className="p-2.5 sm:px-4 sm:py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold shadow-sm disabled:opacity-50 transition-all flex items-center gap-1.5 flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs">{sending ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="font-semibold">
                  Unlocked for {unlockedParticipant?.name} • Official Admin updates &amp; event attachments only.
                </span>
              </div>
              <button
                type="button"
                onClick={handleLockChat}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#edf7ef] hover:bg-emerald-100 text-emerald-800 border border-[#cbe9d0] text-[11px] font-bold self-start sm:self-auto flex-shrink-0"
              >
                <Lock className="w-3 h-3" />
                <span>Lock Chat</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox for Enlarging Uploaded Chat Images */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-white rounded-2xl p-2 shadow-2xl">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-3 -right-3 p-1.5 rounded-full bg-red-600 text-white shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage}
              alt="Enlarged attachment"
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
