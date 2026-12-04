'use client';

import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { EventCard } from '@/components/EventCard';
import { EventModal } from '@/components/EventModal';
import { RegistrationModal } from '@/components/RegistrationModal';
import { TicketPassModal } from '@/components/TicketPassModal';
import { Footer } from '@/components/Footer';
import { EVENTS } from '@/data/events';
import { EventItem, Registration } from '@/lib/types';

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventForModal, setSelectedEventForModal] = useState<EventItem | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | undefined>(undefined);
  const [confirmedRegistration, setConfirmedRegistration] = useState<Registration | null>(null);
  const [scheduleDay, setScheduleDay] = useState<1 | 2>(1);

  const isGamingEvent = (subCategory?: string) =>
    Boolean(subCategory?.includes('Esports') || subCategory?.includes('AR/VR'));

  const filteredEvents = EVENTS.filter((event) => {
    const matchesCategory =
      selectedCategory === 'all'
        ? true
        : selectedCategory === 'technical'
        ? event.category === 'technical'
        : selectedCategory === 'gaming'
        ? isGamingEvent(event.subCategory)
        : event.category === 'non-technical' && !isGamingEvent(event.subCategory);

    const matchesSearch =
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleOpenRegister = (eventId?: string) => {
    setPreselectedEventId(eventId || EVENTS[0].id);
    setRegisterModalOpen(true);
  };

  const handleRegistrationSuccess = (newReg: Registration) => {
    setConfirmedRegistration(newReg);
  };

  return (
    <div className="relative min-h-screen bg-[#fdf4f6] text-[#3b0a18]">
      {/* Top Navbar */}
      <Navbar onOpenRegister={handleOpenRegister} />

      {/* Hero Section */}
      <Hero onOpenRegister={handleOpenRegister} />

      {/* ================= ABOUT FEST ================= */}
      <section id="about" className="py-16 md:py-20 relative bg-[#f9e8ec] border-y border-[#e6bec9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-[#3b0a18] mb-4">
            About AAROHAN-2K27
          </h2>

          <p className="text-sm sm:text-base text-[#5c162b]/90 leading-relaxed max-w-3xl mx-auto mb-10 font-normal">
            <strong>Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)</strong> is organizing the Technical and Cultural Fest <strong>AAROHAN-2K27</strong> on <strong>21st &amp; 22nd January, 2027</strong> at our campus in Melumoi (Post), Palamaner-517408, Chittoor District, Andhra Pradesh. This fest unites collegiate visionaries, coders, research scholars, creative artists, and gaming enthusiasts for two days of competition and brilliance.
          </p>

          {/* Clean Metric Cards - NO CASH PRIZE */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto mb-4">
            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] shadow-sm text-center">
              <div className="text-2xl font-black text-[#800020] mb-1">Trophies &amp; Shields</div>
              <div className="text-xs font-bold text-[#3b0a18]">Awards &amp; Recognition</div>
              <p className="text-[11px] text-[#7f1d3a]/85 mt-1">Champion trophies, shields &amp; merit certificates</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] shadow-sm text-center">
              <div className="text-2xl font-black text-[#800020] mb-1">Entrance Fee</div>
              <div className="text-xs font-bold text-[#3b0a18]">₹100/- &amp; ₹50/-</div>
              <p className="text-[11px] text-[#7f1d3a]/85 mt-1">₹100/person for Events • ₹50/person for ARVR Hub</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] shadow-sm text-center">
              <div className="text-2xl font-black text-[#800020] mb-1">Food Provided</div>
              <div className="text-xs font-bold text-[#3b0a18]">Hospitality &amp; Refreshments</div>
              <p className="text-[11px] text-[#7f1d3a]/85 mt-1">(Food will be provided for all participants)</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= EVENTS SHOWCASE ================= */}
      <section id="events" className="py-20 relative bg-[#fdf4f6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#800020] mb-2 block">
              {EVENTS.length} TECHNICAL &amp; NON-TECHNICAL EVENTS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#3b0a18] mb-3">
              Explore Events
            </h2>
            <p className="text-xs sm:text-sm text-[#5c162b]/85">
              Detailed instructions, rounds, and rules are provided for every event. Entrance fee is ₹100/- per person (₹50/- per person for ARVR Gaming Hub).
            </p>
          </div>

          {/* Filter Bar & Search */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-[#e6bec9]">
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {[
                { id: 'all', label: `All Events (${EVENTS.length})` },
                { id: 'technical', label: `Technical (${EVENTS.filter((e) => e.category === 'technical').length})` },
                { id: 'non-technical', label: `Non-Technical (${EVENTS.filter((e) => e.category === 'non-technical' && !isGamingEvent(e.subCategory)).length})` },
                { id: 'gaming', label: `Gaming & Esports (${EVENTS.filter((e) => isGamingEvent(e.subCategory)).length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === tab.id
                      ? 'bg-[#800020] text-white shadow-sm'
                      : 'bg-white text-[#3b0a18] border border-[#e6bec9] hover:bg-rose-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-[#800020] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search event name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#e6bec9] rounded-xl pl-9 pr-4 py-2 text-xs text-[#3b0a18] placeholder-gray-400 focus:outline-none focus:border-[#800020] shadow-sm"
              />
            </div>
          </div>

          {/* Events Grid */}
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#e6bec9]">
              <p className="text-gray-500 text-xs">No events found matching your search.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-2 text-xs font-bold text-[#800020] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onViewDetails={(ev) => setSelectedEventForModal(ev)}
                  onRegister={(eventId) => handleOpenRegister(eventId)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= SCHEDULE ================= */}
      <section id="schedule" className="py-16 md:py-20 relative bg-[#f9e8ec] border-y border-[#e6bec9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#800020] mb-2 block">
              SCHEDULE &amp; TIMINGS
            </span>
            <h2 className="text-3xl font-black text-[#3b0a18]">
              Event Timeline
            </h2>
            <p className="text-xs text-[#5c162b]/85 mt-1">
              Scheduled on 21st &amp; 22nd January, 2027.
            </p>

            <div className="inline-flex p-1 rounded-xl bg-white border border-[#e6bec9] mt-4 shadow-sm">
              <button
                onClick={() => setScheduleDay(1)}
                className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  scheduleDay === 1
                    ? 'bg-[#800020] text-white'
                    : 'text-[#3b0a18] hover:bg-rose-50'
                }`}
              >
                Day 1 • 21st Jan 2027
              </button>
              <button
                onClick={() => setScheduleDay(2)}
                className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  scheduleDay === 2
                    ? 'bg-[#800020] text-white'
                    : 'text-[#3b0a18] hover:bg-rose-50'
                }`}
              >
                Day 2 • 22nd Jan 2027
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {scheduleDay === 1 ? (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      08:30 AM - 10:00 AM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Central Registration &amp; Inauguration</h4>
                    <p className="text-xs text-[#5c162b]/75">APJ Block Auditorium • Lamp Lighting &amp; Keynote</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">All Participants</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      10:00 AM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">ARVR Gaming Hub (Day 1 &amp; Day 2)</h4>
                    <p className="text-xs text-[#5c162b]/75">AR/VR Experience Zone (Visweswaraya Block) • ₹50/- per person</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">AR/VR &amp; Gaming</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      10:30 AM - 01:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Paper Presentation, Web Designing &amp; Logo Designing</h4>
                    <p className="text-xs text-[#5c162b]/75">Visweswaraya Block Seminar Hall • 11 Domain Tracks &amp; Coding Lab</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">Technical Events</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      02:00 PM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Technical Quiz, Act and Guess, Free Fire</h4>
                    <p className="text-xs text-[#5c162b]/75">Seminar Hall • Quiz, Charades &amp; Esports Battles</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">Afternoon Sessions</span>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      09:30 AM - 01:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Poster Presentations &amp; Project Expo</h4>
                    <p className="text-xs text-[#5c162b]/75">Visweswaraya Block Seminar Hall • Concept Displays &amp; Working Models</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">Technical Symposium</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      10:00 AM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">ARVR Gaming Hub (Day 1 &amp; Day 2)</h4>
                    <p className="text-xs text-[#5c162b]/75">AR/VR Experience Zone (Visweswaraya Block) • ₹50/- per person</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">AR/VR &amp; Gaming</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      01:30 PM - 04:30 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Campus Treasure Hunt, Cinema Quiz &amp; BGMI Finals</h4>
                    <p className="text-xs text-[#5c162b]/75">College Quadrangle &amp; Seminar Hall</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">Grand Finals</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#e6bec9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#800020] bg-rose-100 px-2 py-0.5 rounded">
                      05:00 PM - 07:00 PM
                    </span>
                    <h4 className="font-bold text-[#3b0a18] text-sm mt-1">Valedictory Ceremony &amp; Prize Distribution</h4>
                    <p className="text-xs text-[#5c162b]/75">APJ Block Auditorium • Trophies, Shields &amp; Merit Certificates</p>
                  </div>
                  <span className="text-xs font-bold text-[#800020]">Prize Ceremony</span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ================= GUIDELINES ================= */}
      <section id="guidelines" className="py-16 md:py-20 relative bg-[#fdf4f6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#800020] mb-2 block">
              RULES &amp; GUIDELINES
            </span>
            <h2 className="text-3xl font-black text-[#3b0a18]">
              General Instructions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-[#3b0a18] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#800020]" />
                Eligibility
              </h3>
              <p className="text-xs text-[#5c162b]/85 leading-relaxed">
                Students enrolled in B.Tech, B.E., MCA, MBA, or Polytechnic courses from recognized institutions are eligible to participate.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-[#3b0a18] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#800020]" />
                Entrance Fee
              </h3>
              <p className="text-xs text-[#5c162b]/85 leading-relaxed">
                Entrance fee is ₹100/- per person across events (₹50/- per person for ARVR Gaming Hub). Food will be provided for all registered participants.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-[#3b0a18] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#800020]" />
                Identification
              </h3>
              <p className="text-xs text-[#5c162b]/85 leading-relaxed">
                Carrying your original College Identity Card and generated AAROHAN Digital E-Pass is mandatory for entry and verification.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#e6bec9] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-[#3b0a18] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#800020]" />
                Certificates &amp; Awards
              </h3>
              <p className="text-xs text-[#5c162b]/85 leading-relaxed">
                Trophies, shields, and Merit Certificates will be awarded to 1st and 2nd rankers. All participants will receive authenticated Participation Certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div id="contact">
        <Footer />
      </div>

      {/* Modals */}
      <EventModal
        event={selectedEventForModal}
        onClose={() => setSelectedEventForModal(null)}
        onRegister={(eventId) => handleOpenRegister(eventId)}
      />

      <RegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        preselectedEventId={preselectedEventId}
        onSuccess={handleRegistrationSuccess}
      />

      <TicketPassModal
        registration={confirmedRegistration}
        onClose={() => setConfirmedRegistration(null)}
      />
    </div>
  );
}
