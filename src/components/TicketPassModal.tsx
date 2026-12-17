'use client';

import React, { useState } from 'react';
import {
  X,
  Printer,
  CheckCircle,
  ShieldCheck,
  Share2,
  Ticket,
  Calendar,
  MapPin,
  Copy,
  Check,
  Clock,
  AlertTriangle,
  MessageSquare,
  Users,
  Sparkles,
} from 'lucide-react';
import { Registration } from '@/lib/types';
import { EVENTS } from '@/data/events';

interface TicketPassModalProps {
  registration: Registration | null;
  onClose: () => void;
  onOpenChat?: () => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  registration,
  onClose,
  onOpenChat,
}) => {
  const [copiedField, setCopiedField] = useState<'id' | 'pin' | null>(null);

  if (!registration) return null;

  const eventMeta = EVENTS.find((e) => e.id === registration.eventId);

  const chatPin = (
    registration.utrNumber &&
    registration.utrNumber.length >= 6 &&
    registration.utrNumber !== 'NOT-PROVIDED' &&
    registration.utrNumber !== 'DESK-SPOT-PAY'
      ? registration.utrNumber.slice(-6)
      : registration.phone.replace(/\D/g, '').slice(-6)
  ).toUpperCase();

  // Generate deterministic decorative barcode bars from Pass ID
  const barcodeBars = (registration.id + (registration.utrNumber || 'AAROHAN'))
    .split('')
    .slice(0, 28)
    .map((ch, idx) => {
      const code = ch.charCodeAt(0);
      const width = (code % 3) + 1;
      const tall = idx % 7 === 0 || idx % 5 === 0;
      return { width, tall, gap: (code % 2) + 1 };
    });

  const handleCopy = (value: string, field: 'id' | 'pin') => {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    }).catch(() => {});
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const shareText = `I registered for ${registration.eventName} at AAROHAN-2K27 (MTIEAT)! Pass ID: ${registration.id}`;
    if (navigator.share) {
      navigator.share({
        title: `AAROHAN-2K27 E-Pass - ${registration.eventName}`,
        text: shareText,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Pass details copied to clipboard!');
    }
  };

  const statusConfig = {
    verified: {
      label: 'VERIFIED E-PASS',
      bg: 'bg-emerald-500/20 text-emerald-100 border-emerald-300/50',
      icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />,
    },
    pending: {
      label: 'PENDING APPROVAL',
      bg: 'bg-amber-400/20 text-amber-100 border-amber-300/50',
      icon: <Clock className="w-3.5 h-3.5 text-amber-300" />,
    },
    rejected: {
      label: 'PAYMENT REJECTED',
      bg: 'bg-red-500/25 text-red-100 border-red-300/50',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-red-300" />,
    },
  }[registration.paymentStatus];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Shell */}
      <div className="relative w-full max-w-2xl max-h-[95vh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#edf7ef] border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Control Bar */}
        <div className="px-4 py-3 bg-white border-b border-[#cbe9d0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
            <div>
              <span className="text-xs sm:text-sm font-black text-emerald-950 block leading-tight">
                Official AAROHAN-2K27 Digital E-Pass
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold">
                Save or Print for Gate Entry &amp; Event Check-in
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors"
            aria-label="Close pass modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PRINTABLE PASS AREA */}
        <div id="ticket-pass-area" className="flex-1 overflow-y-auto p-3 sm:p-5">
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-emerald-700/20 shadow-xl overflow-hidden">
            {/* VIP HEADER BANNER */}
            <div className="relative bg-gradient-to-br from-[#063b27] via-[#0c5c3c] to-[#167d4e] text-white p-4 sm:p-6 overflow-hidden">
              {/* Decorative radial glow */}
              <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-amber-300/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

              <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center flex-shrink-0 shadow-md border border-emerald-200">
                    <img
                      src="/college-logo.png"
                      alt="MTIEAT Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 text-emerald-950 text-[10px] font-black uppercase tracking-wider shadow-sm">
                        <Sparkles className="w-3 h-3" />
                        VIP E-PASS
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${statusConfig.bg}`}
                      >
                        {statusConfig.icon}
                        {statusConfig.label}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1.5">
                      AAROHAN<span className="text-amber-300">-2K27</span>
                    </h2>
                    <p className="text-[11px] sm:text-xs text-emerald-100 font-bold leading-snug">
                      Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-emerald-200/90 font-medium">
                      Palamaner, Chittoor Dist., AP • 22nd &amp; 23rd January, 2027
                    </p>
                  </div>
                </div>

                {/* Pass ID Pill */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 flex-shrink-0">
                  <span className="text-[9px] uppercase tracking-widest font-extrabold text-emerald-200">
                    PASS ID
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(registration.id, 'id')}
                    className="flex items-center gap-1.5 font-mono text-sm sm:text-base font-black text-white hover:text-amber-300 transition-colors"
                    title="Copy Pass ID"
                  >
                    <span>{registration.id}</span>
                    {copiedField === 'id' ? (
                      <Check className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-75" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* PERFORATED BOARDING-PASS DIVIDER */}
            <div className="relative flex items-center bg-[#f4fbf5] py-1">
              <div className="w-5 h-5 -ml-2.5 rounded-full bg-[#edf7ef] border border-emerald-700/20 flex-shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-emerald-300 mx-1" />
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-[9px] font-black uppercase tracking-widest text-emerald-800">
                PARTICIPANT ADMIT ONE
              </span>
              <div className="flex-1 border-t-2 border-dashed border-emerald-300 mx-1" />
              <div className="w-5 h-5 -mr-2.5 rounded-full bg-[#edf7ef] border border-emerald-700/20 flex-shrink-0" />
            </div>

            {/* PASS BODY */}
            <div className="p-4 sm:p-6 space-y-4 text-emerald-950">
              {/* Highlighted Event & Venue Block */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#edf7ef] to-[#e2f3e5] border border-[#b9e2c0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider">
                      {registration.eventCategory} Event
                    </span>
                    <span className="text-xs font-extrabold text-emerald-900">
                      {registration.teamName ? `Team: ${registration.teamName}` : 'Solo Entry'}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-emerald-950 leading-tight">
                    {registration.eventName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-emerald-800 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                      {eventMeta?.date || '22nd & 23rd Jan 2027'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      {eventMeta?.venue || 'APJ / Vishveshwarya Block'}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between bg-white px-3.5 py-2 rounded-xl border border-[#cbe9d0] shadow-sm flex-shrink-0">
                  <span className="text-[10px] text-emerald-700 uppercase font-extrabold">
                    Fee Paid
                  </span>
                  <span className="text-xl font-black text-emerald-950">₹{registration.amount}/-</span>
                </div>
              </div>

              {/* Participant Details Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#f9fdf9] p-3.5 sm:p-4 rounded-2xl border border-[#cbe9d0]">
                <div className="col-span-2 sm:col-span-2">
                  <span className="text-[10px] text-emerald-700 block font-bold uppercase tracking-wider">
                    Lead Participant
                  </span>
                  <span className="text-sm font-black text-emerald-950">{registration.name}</span>
                </div>

                <div>
                  <span className="text-[10px] text-emerald-700 block font-bold uppercase tracking-wider">
                    Roll / ID No
                  </span>
                  <span className="font-mono font-black text-emerald-950 uppercase">{registration.rollNo}</span>
                </div>

                <div>
                  <span className="text-[10px] text-emerald-700 block font-bold uppercase tracking-wider">
                    Phone
                  </span>
                  <span className="font-bold text-emerald-950">{registration.phone}</span>
                </div>

                <div className="col-span-2">
                  <span className="text-[10px] text-emerald-700 block font-bold uppercase tracking-wider">
                    Department &amp; Year
                  </span>
                  <span className="font-bold text-emerald-950">
                    {registration.department} ({registration.year})
                  </span>
                </div>

                <div className="col-span-2">
                  <span className="text-[10px] text-emerald-700 block font-bold uppercase tracking-wider">
                    Institution
                  </span>
                  <span className="font-bold text-emerald-950 break-words block">
                    {registration.college}
                  </span>
                </div>
              </div>

              {/* Security Stub: Barcode + 6-Digit Chat Unlock PIN */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-stretch">
                {/* Left: UTR + Decorative Barcode */}
                <div className="sm:col-span-3 p-3.5 rounded-2xl bg-[#f4fbf5] border border-[#cbe9d0] flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-emerald-700 uppercase font-extrabold block">
                        12-Digit UTR / Transaction Ref
                      </span>
                      <span className="font-mono text-sm font-black text-emerald-950 tracking-wider">
                        {registration.utrNumber}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-[#cbe9d0] text-emerald-800">
                      {registration.teamMembers?.length || 1} {(registration.teamMembers?.length || 1) === 1 ? 'Pass' : 'Seats'}
                    </span>
                  </div>

                  {/* Crisp Entry Barcode */}
                  <div className="mt-3 pt-2 border-t border-[#d6eed9] flex flex-col items-center">
                    <div className="flex items-end justify-center gap-[2px] h-9 w-full overflow-hidden px-2 bg-white rounded-lg py-1.5 border border-[#e0f0e3]">
                      {barcodeBars.map((bar, i) => (
                        <span
                          key={i}
                          className="bg-emerald-950 inline-block rounded-[1px]"
                          style={{
                            width: `${bar.width * 2}px`,
                            height: bar.tall ? '100%' : '72%',
                            marginRight: `${bar.gap}px`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[9px] font-bold tracking-[0.25em] text-emerald-800 mt-1">
                      *{registration.id}*
                    </span>
                  </div>
                </div>

                {/* Right: 6-Digit Chat Unlock PIN */}
                <div className="sm:col-span-2 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-800 to-green-700 text-white flex flex-col justify-between shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-black tracking-wider text-amber-300">
                      Chat Unlock PIN
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(chatPin, 'pin')}
                      className="p-1 rounded bg-white/15 hover:bg-white/25 text-white transition-colors"
                      title="Copy 6-Digit PIN"
                    >
                      {copiedField === 'pin' ? (
                        <Check className="w-3.5 h-3.5 text-amber-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="my-2 py-2 px-3 rounded-xl bg-black/25 border border-white/15 text-center">
                    <span className="font-mono text-xl sm:text-2xl font-black tracking-[0.22em] text-white">
                      {chatPin}
                    </span>
                  </div>

                  <p className="text-[10px] text-emerald-100 leading-tight font-medium">
                    Enter these 6 digits in <strong>Fest Chat</strong> to join event groups &amp; updates.
                  </p>
                </div>
              </div>

              {/* Team Members List */}
              {registration.teamMembers && registration.teamMembers.length > 1 && (
                <div className="p-3.5 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0] text-xs">
                  <span className="text-[10px] text-emerald-800 uppercase font-black tracking-wider flex items-center gap-1.5 mb-2">
                    <Users className="w-3.5 h-3.5 text-emerald-700" />
                    Registered Squad Members ({registration.teamMembers.length} Total)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {registration.teamMembers.map((m, i) => (
                      <div
                        key={i}
                        className="text-emerald-950 flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-[#d6eed9]"
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] font-black flex-shrink-0">
                          {i + 1}
                        </span>
                        <div className="min-w-0 truncate">
                          <span className="font-bold">{m.name}</span>
                          <span className="text-emerald-800/80 text-[10px] ml-1.5">
                            ({m.phone})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Entry Guidelines */}
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 space-y-1">
                <p className="font-black text-emerald-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  Gate Entry &amp; Reporting Guidelines:
                </p>
                <p>• Bring this Digital E-Pass (printed or on phone) along with your College ID card.</p>
                <p>• Reporting time: 08:30 AM on 22nd &amp; 23rd January 2027 at APJ Block Auditorium (Central Registration Desk).</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="px-4 py-3 bg-white border-t border-[#cbe9d0] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-[#edf7ef] text-emerald-950 border border-[#cbe9d0] hover:bg-emerald-100 text-xs font-black transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>Print / Save Pass</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-xl bg-[#edf7ef] text-emerald-800 hover:bg-emerald-100 border border-[#cbe9d0]"
              title="Share Pass"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {onOpenChat && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChat();
                }}
                className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-300 text-xs font-black flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                <span>Fest Chat</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-xs shadow-sm transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
