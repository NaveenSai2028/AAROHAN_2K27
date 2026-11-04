'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenRegister: (eventId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRegister }) => {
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
    { label: 'Schedule', href: '#schedule' },
    { label: 'Guidelines', href: '#guidelines' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#edf7ef]/95 backdrop-blur-md border-b border-[#c8e6cb] shadow-sm py-3'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & College Name Brand */}
          <a href="#" className="flex items-center gap-3 group max-w-xl">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm flex-shrink-0">
              <img
                src="/college-logo.png"
                alt="Mother Theresa Institute Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-sm sm:text-base md:text-lg font-black tracking-tight text-emerald-950 leading-tight">
                Mother Theresa Institute of Engineering and Technology
              </div>
              <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5 mt-0.5">
                <span>AAROHAN-2K26</span>
                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                <span>National Level Fest</span>
              </p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-emerald-950/80 hover:text-emerald-700 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Action Button */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => onOpenRegister()}
              className="relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white transition-all duration-200 bg-gradient-to-r from-emerald-600 to-green-600 rounded-full hover:shadow-md hover:scale-105 active:scale-95 group shadow-sm"
            >
              <span className="relative flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-200" />
                Register (₹100/-)
              </span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-emerald-900 p-2 rounded-lg bg-white border border-[#c8e6cb]"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-emerald-700" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pb-4 pt-2 border-t border-[#c8e6cb] bg-white rounded-2xl px-4 shadow-xl">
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
              <div className="pt-2 border-t border-emerald-100">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenRegister();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 text-center text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-green-600 rounded-xl shadow-md"
                >
                  <Sparkles className="w-4 h-4 text-yellow-200" />
                  Register for Events (₹100/-)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
