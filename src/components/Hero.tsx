'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Sparkles, ArrowRight, ShieldCheck, Trophy, Award } from 'lucide-react';
import { FEST_DETAILS } from '@/data/events';

interface HeroProps {
  onOpenRegister: (eventId?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenRegister }) => {
  const targetDate = new Date('2026-12-14T09:00:00+05:30').getTime();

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
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60)),
          minutes: Math.floor((difference % (1000 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <section className="relative pt-28 pb-16 md:pt-32 md:pb-24 flex flex-col items-center justify-center overflow-hidden bg-[#edf7ef] bg-pista-grid">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* College Header Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#c2e2c6] shadow-sm mb-6">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-xs sm:text-sm font-black text-emerald-900 tracking-wide">
            MTIEAT PALAMANER (Autonomous)
          </span>
        </div>

        {/* Fest Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight uppercase leading-none mb-3">
          <span className="text-emerald-950">AAROHAN</span>
          <span className="text-emerald-600 ml-2 sm:ml-4">2K26</span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl md:text-2xl font-bold text-emerald-800/90 max-w-2xl mx-auto mb-6">
          National Level Technical & Cultural Fest
        </p>

        {/* Date & Location Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-emerald-950 mb-10">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#c2e2c6] shadow-sm">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span className="font-bold">14th & 15th December, 2026</span>
            <span className="text-emerald-700/80 text-xs font-semibold">(Tentative)</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#c2e2c6] shadow-sm">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">MTIEAT Campus, Palamaner, Chittoor Dist.</span>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="max-w-xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-widest text-emerald-800 font-bold mb-3">
            Fest Kickoff Countdown
          </p>
          <div className="grid grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Days', value: timeLeft.days },
              { label: 'Hours', value: timeLeft.hours },
              { label: 'Minutes', value: timeLeft.minutes },
              { label: 'Seconds', value: timeLeft.seconds },
            ].map((unit) => (
              <div
                key={unit.label}
                className="bg-white rounded-2xl p-3 sm:p-4 text-center border border-[#c2e2c6] shadow-sm hover:border-emerald-500 transition-colors"
              >
                <div className="text-2xl sm:text-4xl font-black text-emerald-950 font-mono">
                  {String(unit.value).padStart(2, '0')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-emerald-700 font-bold mt-0.5">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          <button
            onClick={() => onOpenRegister()}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 text-white font-extrabold text-sm sm:text-base tracking-wide shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            <Sparkles className="w-5 h-5 text-yellow-200" />
            Register for Events (₹50 / ₹100)
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <a
            href="#events"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-emerald-50 border border-[#b8dfbd] text-emerald-900 font-bold text-sm sm:text-base transition-all hover:scale-105 shadow-sm flex items-center justify-center gap-2"
          >
            Explore All 13 Events
          </a>
        </div>

        {/* Quick Highlights Strip - NO CASH PRIZE */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto pt-6 border-t border-[#c2e2c6]">
          <div className="p-3.5 bg-white rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-xl sm:text-2xl font-black text-emerald-800">13 Mega Events</div>
            <div className="text-[11px] text-emerald-900/80 font-semibold mt-0.5">Tech, Non-Tech & Esports</div>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-xl sm:text-2xl font-black text-emerald-800">Trophies & Shields</div>
            <div className="text-[11px] text-emerald-900/80 font-semibold mt-0.5">Merit Certificates for Winners</div>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-xl sm:text-2xl font-black text-emerald-800">Entrance Fee</div>
            <div className="text-[11px] text-emerald-900/80 font-semibold mt-0.5">₹50 / ₹100 per event</div>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border border-[#cce8d0] shadow-sm">
            <div className="text-xl sm:text-2xl font-black text-emerald-800">Autonomous</div>
            <div className="text-[11px] text-emerald-900/80 font-semibold mt-0.5">MTIEAT PALAMANER</div>
          </div>
        </div>
      </div>
    </section>
  );
};
