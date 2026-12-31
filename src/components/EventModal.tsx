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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[94vh] sm:max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Emerald banner */}
        <div className="p-4 sm:p-7 bg-gradient-to-r from-emerald-800 to-green-700 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2 pr-8">
            <span className="px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20">
              {event.category.toUpperCase()} EVENT
            </span>
            {event.subCategory && (
              <span className="px-3 py-0.5 rounded-full text-[10px] font-semibold bg-white/10">
                {event.subCategory}
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-3xl font-black pr-6">{event.name}</h2>
          <p className="text-xs sm:text-sm text-emerald-100 font-medium mt-1">{event.tagline}</p>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 sm:space-y-6 text-emerald-950 text-sm">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0]">
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-emerald-800 font-medium">Team Size</div>
                <div className="font-bold text-xs text-emerald-950 leading-tight">{event.teamSize.description}</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-emerald-800 font-medium">Registration Fee</div>
                <div className="font-extrabold text-xs text-emerald-950">
                  ₹{event.fee}/- {event.teamSize.max === 1 ? 'Solo' : 'per team'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-emerald-800 font-medium">Timing</div>
                <div className="font-bold text-xs text-emerald-950 leading-tight">{event.time}</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-emerald-800 font-medium">Venue</div>
                <div className="font-bold text-xs text-emerald-950 leading-tight break-words">{event.venue}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 mb-2">
              Event Overview
            </h4>
            <p className="text-emerald-900/90 leading-relaxed text-xs sm:text-sm">{event.description}</p>
          </div>

          {/* Rules & Guidelines */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 mb-3 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-emerald-700" />
              Rules &amp; Instructions
            </h4>
            <div className="space-y-2 bg-[#f4fbf5] p-4 rounded-2xl border border-[#cbe9d0]">
              {event.rules.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-emerald-950">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-200 text-emerald-900 flex items-center justify-center font-bold text-[10px]">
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
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 mb-3">
                Rounds &amp; Competition Format
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {event.rounds.map((round) => (
                  <div
                    key={round.roundNumber}
                    className="p-3.5 rounded-xl bg-white border border-[#cbe9d0]"
                  >
                    <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      Round {round.roundNumber}
                    </span>
                    <h5 className="font-bold text-emerald-950 text-xs mt-2 mb-1">{round.title}</h5>
                    <p className="text-[11px] text-emerald-900/80 leading-relaxed">{round.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prizes */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 mb-3 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-600" />
              Awards &amp; Recognition
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-3">
                <div className="text-xl font-black text-emerald-800">1st</div>
                <div>
                  <div className="text-[10px] text-emerald-700 font-bold uppercase">First Prize</div>
                  <div className="text-xs font-bold text-emerald-950">{event.prizes.first}</div>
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
            <p className="text-[11px] text-emerald-800/80 mt-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {event.prizes.certificate}
            </p>
          </div>

          {/* SPOC (Single Point of Contact) */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              SPOC
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {event.coordinators.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#f4fbf5] border border-[#cbe9d0]"
                >
                  <div>
                    <span className="font-bold text-emerald-950 block">{c.name}</span>
                    <span className="text-[10px] text-emerald-800 font-bold px-1.5 py-0.5 rounded bg-emerald-100 border border-emerald-200">
                      {c.role || 'SPOC'}
                    </span>
                  </div>
                  <a
                    href={`tel:${c.phone}`}
                    className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-white px-2 py-1 rounded-lg border border-[#cbe9d0]"
                  >
                    <Phone className="w-3 h-3 text-emerald-600" />
                    <span>{c.phone}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-[#f4fbf5] border-t border-[#cbe9d0] flex items-center justify-between gap-4">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-emerald-900 hover:text-emerald-950"
          >
            Close
          </button>

          <button
            onClick={() => {
              onClose();
              onRegister(event.id);
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-2"
          >
            <span>Proceed to Registration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
