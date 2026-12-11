'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Sparkles, ArrowRight, Gamepad2 } from 'lucide-react';
import { EVENTS } from '@/data/events';

interface HeroProps {
  onOpenRegister: (eventId?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenRegister }) => {
  const targetDate = new Date('2027-01-21T09:00:00+05:30').getTime();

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
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Hero Row: Left (AAROHAN 2K27 + Countdown) | Right (Vertical AR/VR Gaming Hub Banner) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-stretch mb-10 sm:mb-14">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start justify-center text-center lg:text-left">
            {/* Fest Title */}
            <h1 className="text-[2.35rem] sm:text-6xl md:text-7xl font-black tracking-tight uppercase leading-none mb-2.5 sm:mb-3">
              <span className="text-emerald-950">AAROHAN</span>
              <span className="text-emerald-600 ml-2 sm:ml-4">2K27</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-xl md:text-2xl font-bold text-emerald-800/90 max-w-2xl mb-4 sm:mb-5">
              Technical &amp; Cultural Fest
            </p>

            {/* Date Badge Only */}
            <div className="flex items-center justify-center lg:justify-start mb-6 sm:mb-8">
              <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-white border border-[#c2e2c6] shadow-sm text-xs sm:text-sm text-emerald-950">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="font-bold">21st &amp; 22nd January, 2027</span>
              </div>
            </div>

            {/* Countdown Timer (Clean 24-hour format) */}
            <div className="w-full max-w-xl mb-7 sm:mb-9">
              <p className="text-[11px] sm:text-xs uppercase tracking-widest text-emerald-800 font-bold mb-2.5 sm:mb-3">
                Fest Kickoff Countdown
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {[
                  { label: 'Days', value: timeLeft.days },
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Minutes', value: timeLeft.minutes },
                  { label: 'Seconds', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-4 text-center border border-[#c2e2c6] shadow-sm hover:border-emerald-500 transition-colors"
                  >
                    <div className="text-xl sm:text-4xl font-black text-emerald-950 font-mono">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] sm:text-xs uppercase tracking-normal sm:tracking-wider text-emerald-700 font-bold mt-0.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 w-full sm:w-auto">
              <button
                onClick={() => onOpenRegister()}
                className="w-full sm:w-auto px-7 sm:px-8 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 text-white font-extrabold text-sm sm:text-base tracking-wide shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
              >
                <Sparkles className="w-5 h-5 text-yellow-200" />
                Register
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#events"
                className="w-full sm:w-auto px-7 sm:px-8 py-3 sm:py-3.5 rounded-full bg-white hover:bg-emerald-50 border border-[#b8dfbd] text-emerald-900 font-bold text-sm sm:text-base transition-all hover:scale-105 shadow-sm flex items-center justify-center gap-2"
              >
                Explore All {EVENTS.length} Events
              </a>
            </div>
          </div>

          {/* Right Column: Vertical AR/VR Gaming Hub Registration Banner beside 2K27 & Seconds */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[340px] sm:min-h-[380px] lg:min-h-[430px] rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#a5d8ac] shadow-xl group flex flex-col justify-between p-4 sm:p-6 text-left bg-[#2b0614]">
              {/* Same Attractive Background Image visualizing Students playing VR Gaming */}
              <img
                src="/arvr-gaming-banner.svg"
                alt="Students experiencing AR/VR Gaming at AR/VR Gaming Hub"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              {/* Clean neutral-dark scrim preserving original image appearance & readable white text */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/55" />

              {/* Top Banner Badges */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-700/90 border border-emerald-300/40 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-sm">
                  <Gamepad2 className="w-3.5 h-3.5 text-cyan-300" />
                  Special Attraction
                </span>
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white/95 text-emerald-800 text-[10px] font-black uppercase tracking-wider shadow-sm">
                  Both Days • 21 &amp; 22 Jan
                </span>
              </div>

              {/* Bottom Banner Info + Dedicated ₹50 Registration CTA */}
              <div className="relative z-10 space-y-2.5 sm:space-y-3 mt-auto pt-14 sm:pt-24">
                <div>
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-cyan-300 block mb-1">
                    Virtual &amp; Augmented Reality Zone
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
                    AR/VR GAMING HUB
                  </h2>
                  <p className="text-[11px] sm:text-xs text-gray-100/95 mt-1 leading-relaxed">
                    Experience immersive VR headsets, motion gaming &amp; interactive AR challenges across both fest days.
                  </p>
                </div>

                {/* Clear ₹50 Registration Callout Pill */}
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold block">
                      Registration Fee
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-white">
                      ₹50/- <span className="text-[11px] sm:text-xs font-bold text-emerald-200">per person</span>
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-cyan-200 bg-cyan-950/60 border border-cyan-400/30 px-2.5 py-1 rounded-lg flex-shrink-0">
                    Solo / Duo
                  </span>
                </div>

                <button
                  onClick={() => onOpenRegister('arvr-gaming-hub')}
                  className="w-full py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg border border-emerald-300/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Gamepad2 className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                  <span>Register AR/VR Gaming Hub (₹50/-)</span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Highlights Strip - NO CASH PRIZE - (Food will be provided) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 max-w-5xl mx-auto pt-5 sm:pt-6 border-t border-[#c2e2c6] text-center">
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800">{EVENTS.length} Mega Events</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">Tech, Non-Tech &amp; AR/VR Gaming</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800 leading-tight">Awards &amp; Certifications</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">Merit Certificates for Winners</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800">Entrance Fee</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">₹100 / person • ₹50 AR/VR Hub</div>
          </div>
          <div className="p-3 sm:p-3.5 bg-white rounded-xl sm:rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-base sm:text-xl md:text-2xl font-black text-emerald-800">Food Provided</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-900/80 font-semibold mt-0.5">(Food will be provided)</div>
          </div>
        </div>
      </div>
    </section>
  );
};
