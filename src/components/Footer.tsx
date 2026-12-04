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

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-[#fdf4f6] border-t border-[#e6bec9] pt-14 pb-10 text-[#3b0a18] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#e6bec9] p-1 flex items-center justify-center flex-shrink-0 shadow-sm">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-lg font-black text-[#3b0a18] tracking-wide block">
                  AAROHAN<span className="text-[#800020]">_2K27</span>
                </span>
                <span className="text-[10px] text-[#7f1d3a] font-semibold block">
                  Mother Theresa Institute of Engineering and Technology
                </span>
              </div>
            </div>
            <p className="text-[#5c162b]/85 leading-relaxed">
              Technical and Cultural Fest organized by Mother Theresa Institute of Engineering and Technology (UGC-Autonomous), Palamaner.
            </p>
            <div className="flex items-center gap-2 text-[#800020] font-bold text-xs pt-1">
              <Calendar className="w-4 h-4 text-[#800020]" />
              <span>21st &amp; 22nd January, 2027</span>
            </div>
          </div>

          {/* Col 2 - HOST INSTITUTION WITH mtieat.org LINK */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-[#800020] uppercase tracking-wider">
              Host Institution
            </h4>
            <p className="text-[#3b0a18] font-bold leading-snug">
              MOTHER THERESA INSTITUTE OF ENGINEERING AND TECHNOLOGY
              <span className="block text-[11px] text-[#800020] font-extrabold mt-0.5">(UGC-AUTONOMOUS)</span>
            </p>
            <p className="text-[#5c162b]/90 leading-relaxed">
              Melumoi (Post), Palamaner-517408, Chittoor dist., A.P.
            </p>
            <p className="text-[11px] text-[#5c162b]/85 leading-relaxed">
              Approved by AICTE &amp; Affiliated to JNTUA, Anantapuramu, Accredited by NBA (ECE &amp; CSE) &amp; NAAC with A+ Grade • An ISO 9001:2015 Certified Institute
            </p>
            <a
              href="https://mtieat.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#800020] hover:text-[#3b0a18] font-bold pt-1"
            >
              <Globe className="w-3.5 h-3.5 text-[#800020]" />
              <span>mtieat.org</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-[#800020] uppercase tracking-wider">
              Fest Segments
            </h4>
            <ul className="space-y-1.5 text-[#3b0a18]/90 font-medium">
              <li>• Technical: Paper Presentation &amp; Poster Presentations</li>
              <li>• Technical: Technical Quiz &amp; Web Designing</li>
              <li>• Technical: Project Expo, Logo Designing &amp; AI Visual</li>
              <li>• Non-Tech: Photography &amp; Treasure Hunt</li>
              <li>• Non-Tech: Act and Guess (Dumb Charades)</li>
              <li>• Non-Tech: Logo Identification &amp; Cinema Quiz</li>
              <li>• Gaming &amp; Esports: ARVR Gaming Hub, Free Fire &amp; BGMI</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-[#800020] uppercase tracking-wider">
              Campus &amp; Contact
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#800020] flex-shrink-0 mt-0.5" />
              <span className="text-[#5c162b]/90">
                Melumoi (Post), Palamaner-517408, Chittoor dist., Andhra Pradesh.
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#800020] flex-shrink-0" />
              <span className="text-[#5c162b]/90 font-medium">Email: mtieat@gmail.com</span>
            </div>

            {/* Faculty Coordinator - Bold with larger font, no box */}
            <div className="pt-2 space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#800020] block">
                Faculty Coordinator:
              </span>
              <p className="text-sm font-black text-[#3b0a18] leading-snug">
                Dr. D. R. Srinivas
              </p>
              <p className="text-xs font-bold text-[#7f1d3a] leading-snug">
                Prof &amp; HOD of ECE and IQAC Coordinator
              </p>
              <a
                href="tel:+919494555001"
                className="inline-flex items-center gap-1.5 text-[#800020] hover:text-[#3b0a18] font-black text-xs pt-0.5"
              >
                <Phone className="w-3.5 h-3.5 text-[#800020]" />
                <span>+91 94945 55001</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar - College Name Only */}
        <div className="border-t border-[#e6bec9] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#7f1d3a] text-[11px]">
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
