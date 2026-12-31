'use client';

import React from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Calendar,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { FEST_DETAILS } from '@/data/events';
import { FacultyCoordinatorConfig } from '@/lib/types';

interface FooterProps {
  facultyCoordinator?: FacultyCoordinatorConfig;
}

export const Footer: React.FC<FooterProps> = ({ facultyCoordinator }) => {
  const fc = facultyCoordinator?.name
    ? facultyCoordinator
    : FEST_DETAILS.facultyCoordinator;
  return (
    <footer className="relative bg-[#edf7ef] border-t border-[#c8e6cb] pt-10 pb-8 sm:pt-14 sm:pb-10 text-emerald-950 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-10">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center flex-shrink-0 shadow-sm">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-lg font-black text-emerald-950 tracking-wide block">
                  AAROHAN<span className="text-emerald-600">_2K27</span>
                </span>
                <span className="text-[10px] text-emerald-800 font-semibold block">
                  Mother Theresa Institute of Engineering and Technology
                </span>
              </div>
            </div>
            <p className="text-emerald-900/80 leading-relaxed">
              Technical and Cultural Fest organized by Mother Theresa Institute of Engineering and Technology (UGC-Autonomous), Palamaner.
            </p>
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs pt-1">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>22nd &amp; 23rd January, 2027</span>
            </div>
          </div>

          {/* Col 2 - HOST INSTITUTION WITH mtieat.org LINK */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider">
              Host Institution
            </h4>
            <p className="text-emerald-950 font-bold leading-snug">
              MOTHER THERESA INSTITUTE OF ENGINEERING AND TECHNOLOGY
              <span className="block text-[11px] text-emerald-700 font-extrabold mt-0.5">(UGC-AUTONOMOUS)</span>
            </p>
            <p className="text-emerald-900/80 leading-relaxed">
              Melumoi (Post), Palamaner-517408, Chittoor dist., A.P.
            </p>
            <p className="text-[11px] text-emerald-900/75 leading-relaxed">
              Approved by AICTE &amp; Affiliated to JNTUA, Anantapuramu, Accredited by NBA (ECE &amp; CSE) &amp; NAAC with A+ Grade • An ISO 9001:2015 Certified Institute
            </p>
            <a
              href="https://mtieat.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-900 font-bold pt-1"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>mtieat.org</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider">
              Fest Segments
            </h4>
            <ul className="space-y-1.5 text-emerald-900/90 font-medium">
              <li>• Technical: Paper Presentation &amp; Poster Presentation</li>
              <li>• Technical: Project Expo &amp; Robo Race</li>
              <li>• Technical: Technical Quiz &amp; Coding Contest</li>
              <li>• Technical: Web Designing &amp; AI Visual Genius</li>
              <li>• Non-Tech: Video Contest &amp; Treasure Hunt</li>
              <li>• Non-Tech: Business Quiz &amp; Logo Identification</li>
              <li>• Non-Tech: Dance Competition, Free Fire &amp; BGMI</li>
              <li>• Special Attraction: AR/VR Gaming Hub (Solo)</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider">
              Campus &amp; Contact
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span className="text-emerald-900/90">
                Melumoi (Post), Palamaner-517408, Chittoor dist., Andhra Pradesh.
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="text-emerald-900/90 font-medium">Email: mtieat@gmail.com</span>
            </div>

            {/* Faculty Coordinator - Bold with larger font, no box */}
            <div className="pt-2 space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 block">
                {fc.role || 'Faculty Coordinator'}:
              </span>
              <p className="text-sm font-black text-emerald-950 leading-snug">
                {fc.name}
              </p>
              <a
                href={`tel:${fc.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-emerald-800 hover:text-emerald-950 font-black text-xs pt-0.5"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>{fc.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar - College Name Only */}
        <div className="border-t border-[#c8e6cb] pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-emerald-800 text-[11px] text-center sm:text-left">
          <div>
            © 2027 <strong>Mother Theresa Institute of Engineering and Technology</strong>. All rights reserved.
          </div>
          <div className="flex items-center gap-1 font-medium">
            <span>Melumoi (Post), Palamaner-517408, Chittoor dist., A.P.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
