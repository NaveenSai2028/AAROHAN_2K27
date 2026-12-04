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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#2a0410]/55 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Pass Container */}
      <div className="relative w-full max-w-xl flex flex-col rounded-3xl bg-white border border-[#e6bec9] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Action Bar */}
        <div className="p-4 bg-[#fdf4f6] border-b border-[#e6bec9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-[#800020]" />
            <span className="text-xs font-bold text-[#3b0a18]">
              Registration Recorded Successfully!
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-rose-100 text-[#800020] hover:bg-rose-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PRINTABLE PASS AREA */}
        <div id="ticket-pass-area" className="p-6 sm:p-7 space-y-5 bg-white text-[#3b0a18]">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[#efd5dc] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#e6bec9] p-1 flex items-center justify-center flex-shrink-0">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-[#3b0a18]">
                    AAROHAN<span className="text-[#800020]">-2K27</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-rose-100 text-[#800020] border border-rose-300">
                    E-PASS
                  </span>
                </div>
                <p className="text-xs text-[#3b0a18] font-bold mt-0.5">
                  Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)
                </p>
                <p className="text-[11px] text-[#7f1d3a]">
                  Palamaner, Chittoor Dist., AP • 21st &amp; 22nd January, 2027
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-[#800020] uppercase tracking-widest font-bold">
                Pass ID
              </div>
              <div className="font-mono text-base font-black text-[#3b0a18] bg-[#fdf4f6] px-2.5 py-1 rounded-lg border border-[#e6bec9]">
                {registration.id}
              </div>
            </div>
          </div>

          {/* Event Info */}
          <div className="p-4 rounded-2xl bg-[#fdf4f6] border border-[#e6bec9] flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#800020] block">
                Registered Event
              </span>
              <h3 className="text-base font-black text-[#3b0a18]">{registration.eventName}</h3>
              <p className="text-xs text-[#7f1d3a] font-semibold capitalize">
                {registration.eventCategory} Event
                {registration.teamName ? ` • Team: ${registration.teamName}` : ' • Solo Entry'}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-[#800020] uppercase font-bold block">Entrance Fee</span>
              <span className="text-lg font-black text-[#3b0a18]">₹{registration.amount}/-</span>
            </div>
          </div>

          {/* Candidate Profile Details */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#fdf7f8] p-4 rounded-2xl border border-[#e6bec9]">
            <div>
              <span className="text-[10px] text-[#800020] block font-semibold">Participant Name</span>
              <span className="font-bold text-[#3b0a18]">{registration.name}</span>
            </div>

            <div>
              <span className="text-[10px] text-[#800020] block font-semibold">Roll / ID Number</span>
              <span className="font-bold text-[#3b0a18] uppercase">{registration.rollNo}</span>
            </div>

            <div>
              <span className="text-[10px] text-[#800020] block font-semibold">Phone</span>
              <span className="font-bold text-[#3b0a18]">{registration.phone}</span>
            </div>

            <div>
              <span className="text-[10px] text-[#800020] block font-semibold">Department &amp; Year</span>
              <span className="font-bold text-[#3b0a18]">{registration.department} ({registration.year})</span>
            </div>

            <div className="col-span-2">
              <span className="text-[10px] text-[#800020] block font-semibold">Institution</span>
              <span className="font-bold text-[#3b0a18] truncate block">{registration.college}</span>
            </div>

            <div className="col-span-2 pt-2 border-t border-[#e6bec9]">
              <span className="text-[10px] text-[#800020] block font-semibold">12-Digit UTR Number</span>
              <span className="font-mono font-bold text-[#3b0a18]">{registration.utrNumber}</span>
            </div>
          </div>

          {/* Team Members List */}
          {registration.teamMembers && registration.teamMembers.length > 1 && (
            <div className="p-3 rounded-xl bg-[#fdf4f6] border border-[#e6bec9] text-xs">
              <span className="text-[10px] text-[#800020] uppercase font-bold block mb-1.5">
                Team Members ({registration.teamMembers.length} Registered)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {registration.teamMembers.map((m, i) => (
                  <div key={i} className="text-[#3b0a18] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-rose-200 text-[#3b0a18] flex items-center justify-center text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <span className="font-semibold">{m.name}</span>
                    <span className="text-[#7f1d3a] text-[10px]">({m.phone})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guidelines */}
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-[#5c162b] space-y-1">
            <p className="font-bold text-[#3b0a18] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#800020]" />
              Entry Guidelines:
            </p>
            <p>• Please bring this E-Pass along with your College ID card.</p>
            <p>• Reporting time: 08:30 AM on 21st/22nd January 2027 at MTIEAT Central Registration Desk.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-[#fdf4f6] border-t border-[#e6bec9] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-white text-[#3b0a18] border border-[#e6bec9] hover:bg-rose-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4 text-[#800020]" />
              <span>Print / Save Pass</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-white text-[#800020] hover:bg-rose-50 border border-[#e6bec9]"
              title="Share Pass"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#800020] hover:bg-[#66001a] text-white font-bold text-xs shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
