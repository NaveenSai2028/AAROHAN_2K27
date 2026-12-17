'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Menu, X, Ticket } from 'lucide-react';

interface NavbarProps {
  onOpenRegister: (eventId?: string) => void;
  onOpenViewPass?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRegister, onOpenViewPass }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'About', href: '#about' },
    { label: 'Events', href: '#events' },
    { label: 'Chat', href: '#chat' },
    { label: 'Schedule', href: '#schedule' },
    { label: 'Guidelines', href: '#guidelines' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#edf7ef]/95 backdrop-blur-md border-b border-[#c8e6cb] shadow-sm py-2 sm:py-2.5'
          : 'bg-[#edf7ef]/90 backdrop-blur-sm border-b border-[#d6eed9]/70 py-2.5 sm:py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Logo & Official College Header Details */}
          <a href="#" className="flex items-center gap-2.5 sm:gap-3 group max-w-2xl min-w-0">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm flex-shrink-0">
              <img
                src="/college-logo.png"
                alt="Mother Theresa Institute Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 leading-tight">
                <span className="text-[11px] sm:text-sm lg:text-[15px] font-black tracking-tight text-emerald-950 uppercase leading-tight">
                  Mother Theresa Institute of Engineering and Technology
                </span>
                <span className="text-[8px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-700 text-white tracking-wider uppercase flex-shrink-0">
                  UGC-Autonomous
                </span>
              </div>
              <p className="text-[9.5px] sm:text-[11px] text-emerald-800 font-bold leading-snug mt-0.5">
                Melumoi (Post), Palamaner-517408, Chittoor dist., A.P.
              </p>
              <p className="text-[9.5px] sm:text-[10px] text-emerald-900/85 font-semibold leading-snug hidden sm:block">
                Approved by AICTE &amp; Affiliated to JNTUA, Anantapuramu • Accredited by NBA (ECE &amp; CSE) &amp; NAAC with A+ Grade
                <span className="block whitespace-nowrap">An ISO 9001:2015 Certified Institute</span>
              </p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 flex-shrink-0">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-emerald-950/80 hover:text-emerald-700 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
            {onOpenViewPass && (
              <button
                onClick={onOpenViewPass}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-extrabold text-emerald-900 bg-white hover:bg-emerald-50 border border-[#b8dfbd] rounded-full transition-all hover:scale-105 shadow-sm whitespace-nowrap"
              >
                <Ticket className="w-4 h-4 text-emerald-700" />
                View Pass
              </button>
            )}
            <button
              onClick={() => onOpenRegister()}
              className="relative inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-white transition-all duration-200 bg-gradient-to-r from-emerald-600 to-green-600 rounded-full hover:shadow-md hover:scale-105 active:scale-95 group shadow-sm whitespace-nowrap"
            >
              <span className="relative flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-200" />
                Register
              </span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-emerald-900 p-2 rounded-lg bg-white border border-[#c8e6cb] flex-shrink-0"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-emerald-700" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pb-4 pt-2 border-t border-[#c8e6cb] bg-white rounded-2xl px-4 shadow-xl">
            <p className="text-[10px] text-emerald-900 font-semibold pb-2 mb-1 border-b border-emerald-100 sm:hidden">
              Approved by AICTE &amp; Affiliated to JNTUA, Anantapuramu • Accredited by NBA (ECE &amp; CSE) &amp; NAAC with A+ Grade
              <span className="block whitespace-nowrap">An ISO 9001:2015 Certified Institute</span>
            </p>
            <div className="flex flex-col gap-2 py-2">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-semibold text-emerald-950 hover:text-emerald-600 py-1.5"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 border-t border-emerald-100 grid grid-cols-2 gap-2">
                {onOpenViewPass && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenViewPass();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-3 text-center text-sm font-extrabold text-emerald-950 bg-[#edf7ef] border border-[#b8dfbd] rounded-xl shadow-sm"
                  >
                    <Ticket className="w-4 h-4 text-emerald-700" />
                    View Pass
                  </button>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenRegister();
                  }}
                  className={`w-full flex items-center justify-center gap-2 py-3 text-center text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-green-600 rounded-xl shadow-md ${
                    onOpenViewPass ? '' : 'col-span-2'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-yellow-200" />
                  Register
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
