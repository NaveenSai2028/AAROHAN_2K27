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
        title: `AAROHAN-2K26 Entry Pass - ${registration.eventName}`,
        text: `Hey, I just registered for ${registration.eventName} at AAROHAN-2K26 (Mother Theresa Institute of Engineering and Technology)! My Pass ID is ${registration.id}.`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(
        `I registered for ${registration.eventName} at AAROHAN-2K26! Registration ID: ${registration.id}`
      );
      alert('Pass details copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Pass Container */}
      <div className="relative w-full max-w-xl flex flex-col rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Action Bar */}
        <div className="p-4 bg-[#edf7ef] border-b border-[#cbe9d0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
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
        <div id="ticket-pass-area" className="p-6 sm:p-7 space-y-5 bg-white text-emerald-950">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[#d6eed9] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center flex-shrink-0">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-emerald-950">
                    AAROHAN<span className="text-emerald-600">-2K26</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    E-PASS
                  </span>
                </div>
                <p className="text-xs text-emerald-900 font-bold mt-0.5">
                  Mother Theresa Institute of Engineering and Technology
                </p>
                <p className="text-[11px] text-emerald-800/80">
                  Palamaner, Chittoor Dist., AP • 14th & 15th December, 2026
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-emerald-800 uppercase tracking-widest font-bold">
                Pass ID
              </div>
              <div className="font-mono text-base font-black text-emerald-950 bg-[#edf7ef] px-2.5 py-1 rounded-lg border border-[#cbe9d0]">
                {registration.id}
              </div>
            </div>
          </div>

          {/* Event Info */}
          <div className="p-4 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0] flex items-center justify-between">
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

            <div className="text-right">
              <span className="text-[10px] text-emerald-700 uppercase font-bold block">Entrance Fee</span>
              <span className="text-lg font-black text-emerald-950">₹{registration.amount}/-</span>
            </div>
          </div>

          {/* Candidate Profile Details */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#f4fbf5] p-4 rounded-2xl border border-[#cbe9d0]">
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
              <span className="text-[10px] text-emerald-700 block font-semibold">Department & Year</span>
              <span className="font-bold text-emerald-950">{registration.department} ({registration.year})</span>
            </div>

            <div className="col-span-2">
              <span className="text-[10px] text-emerald-700 block font-semibold">Institution</span>
              <span className="font-bold text-emerald-950 truncate block">{registration.college}</span>
            </div>

            <div className="col-span-2 pt-2 border-t border-[#cbe9d0]">
              <span className="text-[10px] text-emerald-700 block font-semibold">12-Digit UTR Number</span>
              <span className="font-mono font-bold text-emerald-950">{registration.utrNumber}</span>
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
            <p>• Reporting time: 08:30 AM on 14th/15th December 2026 at MTIEAT Central Registration Desk.</p>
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
              className="px-4 py-2 rounded-xl bg-white text-emerald-900 border border-[#cbe9d0] hover:bg-emerald-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Share2 className="w-4 h-4 text-emerald-700" />
              <span>Share</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
