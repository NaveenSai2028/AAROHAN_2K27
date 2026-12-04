'use client';

import React from 'react';
import {
  X,
  Clock,
  MapPin,
  Users,
  IndianRupee,
  Trophy,
  CheckCircle2,
  Phone,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { EventItem } from '@/lib/types';

interface EventModalProps {
  event: EventItem | null;
  onClose: () => void;
  onRegister: (eventId: string) => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  event,
  onClose,
  onRegister,
}) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#2a0410]/55 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white border border-[#e6bec9] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Burgundy banner */}
        <div className="p-6 sm:p-7 bg-gradient-to-r from-[#68001a] to-[#9f1239] text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20">
              {event.category.toUpperCase()} EVENT
            </span>
            {event.subCategory && (
              <span className="px-3 py-0.5 rounded-full text-[10px] font-semibold bg-white/10">
                {event.subCategory}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-black">{event.name}</h2>
          <p className="text-xs sm:text-sm text-rose-100 font-medium mt-1">{event.tagline}</p>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-7 space-y-6 text-[#3b0a18] text-sm">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-[#fdf4f6] border border-[#e6bec9]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#800020]" />
              <div>
                <div className="text-[10px] text-[#7f1d3a] font-medium">Team Size</div>
                <div className="font-bold text-xs text-[#3b0a18]">{event.teamSize.description}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#800020]" />
              <div>
                <div className="text-[10px] text-[#7f1d3a] font-medium">Entrance Fee</div>
                <div className="font-extrabold text-xs text-[#3b0a18]">
                  ₹{event.fee} / Person
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#800020]" />
              <div>
                <div className="text-[10px] text-[#7f1d3a] font-medium">Timing</div>
                <div className="font-bold text-xs text-[#3b0a18]">{event.time}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#800020]" />
              <div>
                <div className="text-[10px] text-[#7f1d3a] font-medium">Venue</div>
                <div className="font-bold text-xs text-[#3b0a18] truncate">{event.venue}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#800020] mb-2">
              Event Overview
            </h4>
            <p className="text-[#5c162b]/90 leading-relaxed text-xs sm:text-sm">{event.description}</p>
          </div>

          {/* Rules & Guidelines */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#800020] mb-3 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-[#800020]" />
              Rules &amp; Instructions
            </h4>
            <div className="space-y-2 bg-[#fdf7f8] p-4 rounded-2xl border border-[#e6bec9]">
              {event.rules.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-[#3b0a18]">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rose-200 text-[#3b0a18] flex items-center justify-center font-bold text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 whitespace-pre-line leading-relaxed">{rule}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rounds Breakdown */}
          {event.rounds && event.rounds.length > 0 && (
            <div>
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#800020] mb-3">
                Rounds &amp; Competition Format
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {event.rounds.map((round) => (
                  <div
                    key={round.roundNumber}
                    className="p-3.5 rounded-xl bg-white border border-[#e6bec9]"
                  >
                    <span className="text-[10px] uppercase font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      Round {round.roundNumber}
                    </span>
                    <h5 className="font-bold text-[#3b0a18] text-xs mt-2 mb-1">{round.title}</h5>
                    <p className="text-[11px] text-[#5c162b]/85 leading-relaxed">{round.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prizes */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#800020] mb-3 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-600" />
              Awards &amp; Recognition
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 flex items-center gap-3">
                <div className="text-xl font-black text-[#800020]">1st</div>
                <div>
                  <div className="text-[10px] text-[#800020] font-bold uppercase">First Prize</div>
                  <div className="text-xs font-bold text-[#3b0a18]">{event.prizes.first}</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-300 flex items-center gap-3">
                <div className="text-xl font-black text-gray-700">2nd</div>
                <div>
                  <div className="text-[10px] text-gray-600 font-bold uppercase">Second Prize</div>
                  <div className="text-xs font-bold text-gray-900">{event.prizes.second}</div>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-[#7f1d3a] mt-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#800020]" />
              {event.prizes.certificate}
            </p>
          </div>

          {/* SPOC (Single Point of Contact) */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#800020] mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#800020]" />
              SPOC
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {event.coordinators.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#fdf7f8] border border-[#e6bec9]"
                >
                  <div>
                    <span className="font-bold text-[#3b0a18] block">{c.name}</span>
                    <span className="text-[10px] text-[#800020] font-bold px-1.5 py-0.5 rounded bg-rose-100 border border-rose-200">
                      {c.role || 'SPOC'}
                    </span>
                  </div>
                  <a
                    href={`tel:${c.phone}`}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#800020] bg-white px-2 py-1 rounded-lg border border-[#e6bec9]"
                  >
                    <Phone className="w-3 h-3 text-[#800020]" />
                    <span>{c.phone}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-[#fdf7f8] border-t border-[#e6bec9] flex items-center justify-between gap-4">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#5c162b] hover:text-[#3b0a18]"
          >
            Close
          </button>

          <button
            onClick={() => {
              onClose();
              onRegister(event.id);
            }}
            className="px-6 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001a] text-white font-bold text-xs shadow-sm flex items-center gap-2"
          >
            <span>Proceed to Registration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
