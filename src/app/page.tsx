'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { EventCard } from '@/components/EventCard';
import { EventModal } from '@/components/EventModal';
import { RegistrationModal } from '@/components/RegistrationModal';
import { TicketPassModal } from '@/components/TicketPassModal';
import { FestChat } from '@/components/FestChat';
import { Footer } from '@/components/Footer';
import { EVENTS } from '@/data/events';
import { EventItem, FestConfig, Registration } from '@/lib/types';
import {
  getEffectiveFacultyCoordinator,
  mergeEventsWithConfig,
} from '@/lib/festConfigShared';

export default function HomePage() {
  const [festConfig, setFestConfig] = useState<FestConfig | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventForModal, setSelectedEventForModal] = useState<EventItem | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | undefined>(undefined);
  const [confirmedRegistration, setConfirmedRegistration] = useState<Registration | null>(null);
  const [scheduleDay, setScheduleDay] = useState<1 | 2>(1);

  useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.config) {
          setFestConfig(data.config);
        }
      })
      .catch(() => {});
  }, []);

  const dynamicEvents = mergeEventsWithConfig(EVENTS, festConfig);
  const facultyCoordinator = getEffectiveFacultyCoordinator(festConfig);

  const isGamingEvent = (subCategory?: string) =>
    Boolean(subCategory?.includes('Esports') || subCategory?.includes('AR/VR'));

  const filteredEvents = dynamicEvents.filter((event) => {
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
    setPreselectedEventId(eventId || dynamicEvents[0].id);
    setRegisterModalOpen(true);
  };

  const handleRegistrationSuccess = (newReg: Registration) => {
    setConfirmedRegistration(newReg);
  };

  return (
    <div className="relative min-h-screen bg-[#edf7ef] text-emerald-950">
      {/* Top Navbar */}
      <Navbar onOpenRegister={handleOpenRegister} />

      {/* Hero Section */}
      <Hero
        events={dynamicEvents}
        onOpenRegister={handleOpenRegister}
        onViewEvent={(eventId) => {
          const ev = dynamicEvents.find((e) => e.id === eventId);
          if (ev) setSelectedEventForModal(ev);
        }}
      />

      {/* ================= ABOUT FEST ================= */}
      <section id="about" className="py-12 sm:py-16 md:py-20 relative bg-[#e2f3e5] border-y border-[#c8e6cb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-4xl font-black text-emerald-950 mb-3 sm:mb-4">
            About AAROHAN-2K27
          </h2>

          <p className="text-xs sm:text-base text-emerald-900/90 leading-relaxed max-w-3xl mx-auto mb-8 sm:mb-10 font-normal">
            <strong>Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)</strong> is organizing the Technical and Cultural Fest <strong>AAROHAN-2K27</strong> on <strong>22nd &amp; 23rd January, 2027</strong> at our campus in Melumoi (Post), Palamaner-517408, Chittoor District, Andhra Pradesh. This fest unites collegiate visionaries, coders, research scholars, creative artists, and gaming enthusiasts for two days of competition and brilliance.
          </p>

          {/* Clean Metric Cards - NO CASH PRIZE */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto mb-2 sm:mb-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-800 mb-1">Awards &amp; Certifications</div>
              <div className="text-xs font-bold text-emerald-950">Recognition &amp; Merit</div>
              <p className="text-[11px] text-emerald-800/80 mt-1">Official awards &amp; merit certificates for participants</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-800 mb-1">Entrance Fee</div>
              <div className="text-xs font-bold text-emerald-950">₹100/- &amp; ₹50/-</div>
              <p className="text-[11px] text-emerald-800/80 mt-1">₹100/person for Events • ₹50/person for AR/VR Hub</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-800 mb-1">Food Provided</div>
              <div className="text-xs font-bold text-emerald-950">Hospitality &amp; Refreshments</div>
              <p className="text-[11px] text-emerald-800/80 mt-1">(Food will be provided for all participants)</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= EVENTS SHOWCASE ================= */}
      <section id="events" className="py-14 sm:py-20 relative bg-[#edf7ef]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              {EVENTS.length} TECHNICAL &amp; NON-TECHNICAL EVENTS
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-emerald-950 mb-2.5 sm:mb-3">
              Explore Events
            </h2>
            <p className="text-xs sm:text-sm text-emerald-900/80">
              Detailed instructions, rounds, and rules are provided for every event. Entrance fee is ₹100/- per person (₹50/- per person for AR/VR Gaming Hub).
            </p>
          </div>

          {/* Filter Bar & Search */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 pb-4 border-b border-[#c8e6cb]">
            {/* Filter Tabs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto">
              {[
                { id: 'all', label: `All Events (${EVENTS.length})` },
                { id: 'technical', label: `Technical (${EVENTS.filter((e) => e.category === 'technical').length})` },
                { id: 'non-technical', label: `Non-Technical (${EVENTS.filter((e) => e.category === 'non-technical' && !isGamingEvent(e.subCategory)).length})` },
                { id: 'gaming', label: `Gaming & Esports (${EVENTS.filter((e) => isGamingEvent(e.subCategory)).length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all text-center whitespace-nowrap ${
                    selectedCategory === tab.id
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white text-emerald-900 border border-[#cbe9d0] hover:bg-emerald-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search event name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#cbe9d0] rounded-xl pl-9 pr-4 py-2 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 shadow-sm"
              />
            </div>
          </div>

          {/* Events Grid */}
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#cbe9d0]">
              <p className="text-gray-500 text-xs">No events found matching your search.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-2 text-xs font-bold text-emerald-700 hover:underline"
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

      {/* ================= EVENT GROUPS & ANNOUNCEMENTS CHAT ================= */}
      <section id="chat" className="py-12 sm:py-16 md:py-20 relative bg-[#e2f3e5] border-t border-[#c8e6cb]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-1.5 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                LIVE EVENT CHANNELS &amp; ANNOUNCEMENTS
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-emerald-950">
                Official Announcements &amp; Event Groups
              </h2>
              <p className="text-xs sm:text-sm text-emerald-900/80 mt-1">
                Select Announcements or any Event Group to view official schedules, hall updates, and coordinator uploads.
              </p>
            </div>

            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-[#cbe9d0] text-xs font-bold shadow-sm self-start sm:self-auto flex-shrink-0 transition-colors"
            >
              <span>Open Fullscreen Chat</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <FestChat
            heightClass="h-[600px] sm:h-[650px]"
            onOpenRegister={() => handleOpenRegister()}
          />
        </div>
      </section>

      {/* ================= SCHEDULE ================= */}
      <section id="schedule" className="py-12 sm:py-16 md:py-20 relative bg-[#e2f3e5] border-y border-[#c8e6cb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              SCHEDULE &amp; TIMINGS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-emerald-950">
              Event Timeline
            </h2>
            <p className="text-xs text-emerald-900/80 mt-1">
              Scheduled on 22nd &amp; 23rd January, 2027.
            </p>

            <div className="flex sm:inline-flex w-full sm:w-auto p-1 rounded-xl bg-white border border-[#c2e2c6] mt-4 shadow-sm">
              <button
                onClick={() => setScheduleDay(1)}
                className={`flex-1 sm:flex-initial px-3 sm:px-5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                  scheduleDay === 1
                    ? 'bg-emerald-600 text-white'
                    : 'text-emerald-900 hover:bg-emerald-50'
                }`}
              >
                Day 1 • 22nd Jan 2027
              </button>
              <button
                onClick={() => setScheduleDay(2)}
                className={`flex-1 sm:flex-initial px-3 sm:px-5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                  scheduleDay === 2
                    ? 'bg-emerald-600 text-white'
                    : 'text-emerald-900 hover:bg-emerald-50'
                }`}
              >
                Day 2 • 23rd Jan 2027
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {scheduleDay === 1 ? (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      08:30 AM - 10:00 AM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Central Registration &amp; Inauguration</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">APJ Block - Auditorium • Lamp Lighting &amp; Keynote</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">All Participants</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      10:00 AM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">AR/VR Gaming Hub (Day 1 &amp; Day 2)</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">Vishveshwarya Block - Room 314 • ₹50/- Solo Only</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">AR/VR &amp; Gaming</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      10:30 AM - 01:30 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Paper Presentation, Web Designing, Logo Designing &amp; Logo Identification</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">Vishveshwarya Block (Rooms 302, 303, 304, 305, 314) &amp; APJ Block (Room 211)</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Morning Sessions</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      11:00 AM - 04:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Robo Race (Technical Day Arena)</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">Vishveshwarya Block - Room 302 &amp; Arena Track • Speed, Strategy, Synergy</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Technical Event</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      02:00 PM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Technical Quiz, AI Visual Generation, Act and Guess &amp; Free Fire</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">APJ Block (Rooms 110, 111, 210, 311) &amp; Vishveshwarya Block (Room 314)</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Afternoon Sessions</span>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      09:30 AM - 01:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Poster Presentations &amp; Project Expo</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">Vishveshwarya Block - Rooms 302, 303, 304 &amp; 305</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Technical Symposium</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      10:00 AM - 05:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">AR/VR Gaming Hub (Day 1 &amp; Day 2)</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">Vishveshwarya Block - Room 314 • ₹50/- Solo Only</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">AR/VR &amp; Gaming</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      11:00 AM - 04:30 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Cinema Quiz, Campus Treasure Hunt &amp; BGMI Finals</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">APJ Block - Rooms 111, 310, 311 &amp; College Central Quadrangle</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Grand Finals</span>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#cbe9d0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      05:00 PM - 07:00 PM
                    </span>
                    <h4 className="font-bold text-emerald-950 text-sm mt-1">Valedictory Ceremony &amp; Prize Distribution</h4>
                    <p className="text-xs text-emerald-900/75 font-medium">APJ Block - Auditorium • Awards &amp; Certifications</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">Prize Ceremony</span>
                </div>
              </>
            )}
          </div>

          {/* Campus Block & Room Numbers Guide */}
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-3 text-center sm:text-left">
              Campus Blocks &amp; Event Room Directory
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#f4fbf5] border border-[#d6eed9]">
                <span className="text-[11px] font-black text-emerald-800 block">
                  APJ Block - Auditorium
                </span>
                <p className="text-[11px] text-emerald-950 font-semibold mt-1">
                  Central Registration, Inauguration &amp; Valedictory Ceremony
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#f4fbf5] border border-[#d6eed9]">
                <span className="text-[11px] font-black text-emerald-800 block">
                  Vishveshwarya Block
                </span>
                <p className="text-[11px] text-emerald-950 font-semibold mt-1">
                  Rooms: 302, 303, 304, 305, 314
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#f4fbf5] border border-[#d6eed9]">
                <span className="text-[11px] font-black text-emerald-800 block">
                  APJ Block
                </span>
                <p className="text-[11px] text-emerald-950 font-semibold mt-1">
                  Rooms: 110, 111, 210, 211, 310, 311
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= GUIDELINES ================= */}
      <section id="guidelines" className="py-16 md:py-20 relative bg-[#edf7ef]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              RULES &amp; GUIDELINES
            </span>
            <h2 className="text-3xl font-black text-emerald-950">
              General Instructions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Eligibility
              </h3>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Students enrolled in B.Tech, B.E., MCA, MBA, or Polytechnic courses from recognized institutions are eligible to participate.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Entrance Fee
              </h3>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Entrance fee is ₹100/- per person across events (₹50/- per person for AR/VR Gaming Hub). Food will be provided for all registered participants.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Identification
              </h3>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Carrying your original College Identity Card and generated AAROHAN Digital E-Pass is mandatory for entry and verification.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] space-y-2 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Certificates &amp; Awards
              </h3>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Awards and Merit Certificates will be awarded to 1st and 2nd rankers. All participants will receive authenticated Participation Certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div id="contact">
        <Footer facultyCoordinator={facultyCoordinator} />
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
        events={dynamicEvents}
        festConfig={festConfig}
      />

      <TicketPassModal
        registration={confirmedRegistration}
        onClose={() => setConfirmedRegistration(null)}
        events={dynamicEvents}
        onOpenChat={() => {
          const el = document.getElementById('chat');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
}
