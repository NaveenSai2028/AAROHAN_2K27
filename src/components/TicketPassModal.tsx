'use client';

import React from 'react';
import {
  X,
  Printer,
  CheckCircle,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import { Registration } from '@/lib/types';

interface TicketPassModalProps {
  registration: Registration | null;
  onClose: () => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  registration,
  onClose,
}) => {
  if (!registration) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `AAROHAN-2K27 Entry Pass - ${registration.eventName}`,
        text: `Hey, I just registered for ${registration.eventName} at AAROHAN-2K27 (Mother Theresa Institute of Engineering and Technology)! My Pass ID is ${registration.id}.`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(
        `I registered for ${registration.eventName} at AAROHAN-2K27! Registration ID: ${registration.id}`
      );
      alert('Pass details copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Pass Container */}
      <div className="relative w-full max-w-xl max-h-[94vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Action Bar */}
        <div className="p-3.5 sm:p-4 bg-[#edf7ef] border-b border-[#cbe9d0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="text-xs font-bold text-emerald-900">
              Registration Recorded Successfully!
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PRINTABLE PASS AREA */}
        <div id="ticket-pass-area" className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-4 sm:space-y-5 bg-white text-emerald-950">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#d6eed9] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center flex-shrink-0">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg sm:text-xl font-black text-emerald-950">
                    AAROHAN<span className="text-emerald-600">-2K27</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    E-PASS
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-emerald-900 font-bold mt-0.5 leading-snug">
                  Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)
                </p>
                <p className="text-[11px] text-emerald-800/80">
                  Palamaner, Chittoor Dist., AP • 22nd &amp; 23rd January, 2027
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-1 sm:pt-0">
              <div className="text-[10px] text-emerald-800 uppercase tracking-widest font-bold">
                Pass ID
              </div>
              <div className="font-mono text-sm sm:text-base font-black text-emerald-950 bg-[#edf7ef] px-2.5 py-1 rounded-lg border border-[#cbe9d0]">
                {registration.id}
              </div>
            </div>
          </div>

          {/* Event Info */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                Registered Event
              </span>
              <h3 className="text-base font-black text-emerald-950">{registration.eventName}</h3>
              <p className="text-xs text-emerald-800 font-semibold capitalize">
                {registration.eventCategory} Event
                {registration.teamName ? ` • Team: ${registration.teamName}` : ' • Solo Entry'}
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] text-emerald-700 uppercase font-bold block">Entrance Fee</span>
              <span className="text-lg font-black text-emerald-950">₹{registration.amount}/-</span>
            </div>
          </div>

          {/* Candidate Profile Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs bg-[#f4fbf5] p-3.5 sm:p-4 rounded-2xl border border-[#cbe9d0]">
            <div>
              <span className="text-[10px] text-emerald-700 block font-semibold">Participant Name</span>
              <span className="font-bold text-emerald-950">{registration.name}</span>
            </div>

            <div>
              <span className="text-[10px] text-emerald-700 block font-semibold">Roll / ID Number</span>
              <span className="font-bold text-emerald-950 uppercase">{registration.rollNo}</span>
            </div>

            <div>
              <span className="text-[10px] text-emerald-700 block font-semibold">Phone</span>
              <span className="font-bold text-emerald-950">{registration.phone}</span>
            </div>

            <div>
              <span className="text-[10px] text-emerald-700 block font-semibold">Department &amp; Year</span>
              <span className="font-bold text-emerald-950">{registration.department} ({registration.year})</span>
            </div>

            <div className="sm:col-span-2">
              <span className="text-[10px] text-emerald-700 block font-semibold">Institution</span>
              <span className="font-bold text-emerald-950 break-words block">{registration.college}</span>
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-[#cbe9d0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] text-emerald-700 block font-semibold">12-Digit UTR Number</span>
                <span className="font-mono font-bold text-emerald-950">{registration.utrNumber}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-emerald-100/80 border border-emerald-300">
                <span className="text-[10px] text-emerald-800 block font-bold uppercase tracking-wider">
                  6-Digit Chat Unlock PIN
                </span>
                <span className="font-mono font-black text-sm text-emerald-950 tracking-widest">
                  {(registration.utrNumber && registration.utrNumber.length >= 6 && registration.utrNumber !== 'NOT-PROVIDED'
                    ? registration.utrNumber.slice(-6)
                    : registration.phone.slice(-6)
                  ).toUpperCase()}
                </span>
                <span className="text-[9px] text-emerald-800/80 block">
                  (Or last 6 digits of phone: {registration.phone.slice(-6)})
                </span>
              </div>
            </div>
          </div>

          {/* Team Members List */}
          {registration.teamMembers && registration.teamMembers.length > 1 && (
            <div className="p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] text-xs">
              <span className="text-[10px] text-emerald-800 uppercase font-bold block mb-1.5">
                Team Members ({registration.teamMembers.length} Registered)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {registration.teamMembers.map((m, i) => (
                  <div key={i} className="text-emerald-950 flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-emerald-200 text-emerald-900 flex items-center justify-center text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <span className="font-semibold">{m.name}</span>
                    <span className="text-emerald-800/80 text-[10px]">({m.phone})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guidelines */}
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 space-y-1">
            <p className="font-bold text-emerald-950 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Entry Guidelines:
            </p>
            <p>• Please bring this E-Pass along with your College ID card.</p>
            <p>• Reporting time: 08:30 AM on 22nd/23rd January 2027 at APJ Block Auditorium (Central Registration Desk).</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-[#edf7ef] border-t border-[#cbe9d0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-white text-emerald-900 border border-[#cbe9d0] hover:bg-emerald-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>Print / Save Pass</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 border border-[#cbe9d0]"
              title="Share Pass"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
