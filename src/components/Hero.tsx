'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Sparkles, ArrowRight, Gamepad2, Bot, Info, MessageSquare, Music } from 'lucide-react';
import { EVENTS } from '@/data/events';
import { EventItem } from '@/lib/types';

interface HeroProps {
  onOpenRegister: (eventId?: string) => void;
  onViewEvent?: (eventId: string) => void;
  events?: EventItem[];
}

export const Hero: React.FC<HeroProps> = ({ onOpenRegister, onViewEvent, events = EVENTS }) => {
  const roboEvent = events.find((e) => e.id === 'robo-race');
  const arvrEvent = events.find((e) => e.id === 'arvr-gaming-hub');
  const targetDate = new Date('2027-01-29T09:00:00+05:30').getTime();

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <section className="relative pt-32 pb-12 sm:pt-36 md:pt-36 md:pb-24 overflow-hidden bg-[#edf7ef] bg-pista-grid">
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Hero Row: Left (ROBO RACE) | Center (AAROHAN 2K27 + Countdown) | Right (AR/VR GAMING HUB) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch mb-10 sm:mb-14">
          {/* Left Column (Desktop): ROBO RACE Vertical Banner */}
          <div className="lg:col-span-3 order-2 lg:order-1 flex">
            <div className="relative w-full min-h-[330px] sm:min-h-[370px] lg:min-h-[430px] rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#a5d8ac] shadow-xl group flex flex-col justify-between p-4 sm:p-5 text-left bg-[#1f120b]">
              {/* Custom Robo Race Vector Artwork */}
              <img
                src="/robo-race-banner.svg"
                alt="Robo Race - Speed. Strategy. Synergy."
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              {/* Light upper scrim so robots in center-upper area shine clearly, rich bottom scrim for legible white text */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/25" />

              {/* Top Badges */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-600/95 border border-orange-300/40 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                  <Bot className="w-3 h-3 text-yellow-200" />
                  Technical Day
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/95 text-emerald-900 text-[10px] font-black uppercase tracking-wider shadow-sm">
                  Both Days • 29 &amp; 30 Jan
                </span>
              </div>

              {/* Bottom Info + Details & Register Buttons */}
              <div className="relative z-10 space-y-2.5 mt-auto pt-24 sm:pt-28">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-300 block mb-0.5">
                    {roboEvent?.venue || 'Vishveshwarya Block • Room 302'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight">
                    ROBO RACE
                  </h2>
                  <p className="text-[11px] text-gray-100/95 mt-1 leading-snug">
                    Speed. Strategy. Synergy. Race custom wired/wireless bots through high-speed obstacle tracks!
                  </p>
                </div>

                {/* Fee & Team Pill */}
                <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-emerald-200 font-bold block">
                      Registration Fee
                    </span>
                    <span className="text-base sm:text-lg font-black text-white">
                      ₹200/- <span className="text-[10px] font-bold text-emerald-200">/ team</span>
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-orange-200 bg-orange-950/70 border border-orange-400/30 px-2 py-1 rounded-lg flex-shrink-0">
                    1–2 Members
                  </span>
                </div>

                {/* Details & Register Buttons */}
                <div className="grid grid-cols-5 gap-2">
                  {onViewEvent && (
                    <button
                      onClick={() => onViewEvent('robo-race')}
                      className="col-span-2 py-2.5 px-2 rounded-xl bg-white/95 hover:bg-white text-emerald-950 font-extrabold text-[11px] shadow-md transition-all flex items-center justify-center gap-1"
                    >
                      <Info className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                      <span>Details</span>
                    </button>
                  )}
                  <button
                    onClick={() => onOpenRegister('robo-race')}
                    className={`${
                      onViewEvent ? 'col-span-3' : 'col-span-5'
                    } py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-[11px] sm:text-xs shadow-lg border border-emerald-300/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5`}
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column: AAROHAN 2K27 + Dates + Countdown + Primary CTAs */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center text-center px-1 sm:px-2">
            {/* Fest Title */}
            <h1 className="text-[2.35rem] sm:text-5xl xl:text-6xl font-black tracking-tight uppercase leading-none mb-2.5 sm:mb-3">
              <span className="text-emerald-950">AAROHAN</span>
              <span className="text-emerald-600 ml-2 sm:ml-3">2K27</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-xl font-bold text-emerald-800/90 max-w-xl mb-4 sm:mb-5">
              Technical &amp; Cultural Fest
            </p>

            {/* Date Badge */}
            <div className="flex items-center justify-center mb-6 sm:mb-7">
              <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-white border border-[#c2e2c6] shadow-sm text-xs sm:text-sm text-emerald-950">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="font-bold">29th &amp; 30th January, 2027</span>
              </div>
            </div>

            {/* Countdown Timer (Clean 24-hour format) */}
            <div className="w-full max-w-lg mb-7 sm:mb-8">
              <p className="text-[11px] sm:text-xs uppercase tracking-widest text-emerald-800 font-bold mb-2.5 sm:mb-3">
                Fest Kickoff Countdown
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { label: 'Days', value: timeLeft.days },
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Minutes', value: timeLeft.minutes },
                  { label: 'Seconds', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 text-center border border-[#c2e2c6] shadow-sm hover:border-emerald-500 transition-colors"
                  >
                    <div className="text-xl sm:text-3xl xl:text-4xl font-black text-emerald-950 font-mono">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] sm:text-[11px] uppercase tracking-normal sm:tracking-wider text-emerald-700 font-bold mt-0.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onOpenRegister()}
                className="w-full sm:w-auto px-7 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 text-white font-extrabold text-sm sm:text-base tracking-wide shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
              >
                <Sparkles className="w-5 h-5 text-yellow-200" />
                Register
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#chat"
                className="w-full sm:w-auto px-7 py-3 sm:py-3.5 rounded-full bg-white hover:bg-emerald-50 border border-[#b8dfbd] text-emerald-900 font-bold text-sm sm:text-base transition-all hover:scale-105 shadow-sm flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                View Chat
              </a>
            </div>
          </div>

          {/* Right Column (Desktop): Vertical AR/VR Gaming Hub Banner */}
          <div className="lg:col-span-3 order-3 flex">
            <div className="relative w-full min-h-[330px] sm:min-h-[370px] lg:min-h-[430px] rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#a5d8ac] shadow-xl group flex flex-col justify-between p-4 sm:p-5 text-left bg-[#2b0614]">
              {/* Same Attractive Background Image visualizing Students playing VR Gaming */}
              <img
                src="/arvr-gaming-banner.svg"
                alt="Students experiencing AR/VR Gaming at AR/VR Gaming Hub"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              {/* Clean neutral-dark scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/55" />

              {/* Top Banner Badges */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-700/90 border border-emerald-300/40 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                  <Gamepad2 className="w-3 h-3 text-cyan-300" />
                  Special Attraction
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/95 text-emerald-800 text-[10px] font-black uppercase tracking-wider shadow-sm">
                  Both Days • 29 &amp; 30 Jan
                </span>
              </div>

              {/* Bottom Banner Info + Dedicated ₹50 Registration CTA */}
              <div className="relative z-10 space-y-2.5 mt-auto pt-16 lg:pt-20">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 block mb-0.5">
                    {arvrEvent?.venue || 'Vishveshwarya Block • Room 314'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight">
                    AR/VR GAMING HUB
                  </h2>
                  <p className="text-[11px] text-gray-100/95 mt-1 leading-snug">
                    Immersive VR headsets, motion gaming &amp; AR challenges across both fest days.
                  </p>
                </div>

                {/* Clear ₹50 Registration Callout Pill */}
                <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-emerald-200 font-bold block">
                      Registration Fee
                    </span>
                    <span className="text-base sm:text-lg font-black text-white">
                      ₹50/- <span className="text-[10px] font-bold text-emerald-200">Solo</span>
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-cyan-200 bg-cyan-950/60 border border-cyan-400/30 px-2 py-1 rounded-lg flex-shrink-0">
                    Solo Only
                  </span>
                </div>

                {/* Details & Register Buttons */}
                <div className="grid grid-cols-5 gap-2">
                  {onViewEvent && (
                    <button
                      onClick={() => onViewEvent('arvr-gaming-hub')}
                      className="col-span-2 py-2.5 px-2 rounded-xl bg-white/95 hover:bg-white text-emerald-950 font-extrabold text-[11px] shadow-md transition-all flex items-center justify-center gap-1"
                    >
                      <Info className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                      <span>Details</span>
                    </button>
                  )}
                  <button
                    onClick={() => onOpenRegister('arvr-gaming-hub')}
                    className={`${
                      onViewEvent ? 'col-span-3' : 'col-span-5'
                    } py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-[11px] sm:text-xs shadow-lg border border-emerald-300/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5`}
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Highlights Strip - NO CASH PRIZE */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 max-w-5xl mx-auto pt-5 sm:pt-6 border-t border-[#c2e2c6] text-center">
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm flex flex-col justify-center">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800">{EVENTS.length} Mega Events</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">Tech, Non-Tech, Esports &amp; AR/VR</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm flex flex-col justify-center">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800 leading-tight">Awards &amp; Certifications</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">Merit Certificates for Winners</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm flex flex-col justify-center">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800">Entrance Fee</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">₹200 / team • ₹500 Expo • ₹50 AR/VR</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white rounded-xl sm:rounded-2xl border border-emerald-500/40 shadow-md hover:shadow-lg transition-all flex flex-col items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[9px] font-black uppercase tracking-wider text-yellow-200 mb-1">
                <Music className="w-2.5 h-2.5" />
                <span>Cultural Spotlight</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white leading-tight">Dance Competition</div>
              <div className="text-[10px] text-emerald-100 font-semibold mt-0.5">Solo / Duet / Group • ₹200/-</div>
            </div>
            <button
              onClick={() => onOpenRegister('dance-competition')}
              className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 font-black text-[11px] sm:text-xs shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 group"
            >
              <span>Register for Dance</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-700 transition-transform group-hover:translate-x-0.5 flex-shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
