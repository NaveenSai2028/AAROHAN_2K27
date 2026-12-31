'use client';

import React from 'react';
import {
  Code,
  HelpCircle,
  FileText,
  PenTool,
  Lightbulb,
  Sparkles,
  Camera,
  Compass,
  Smile,
  Eye,
  Film,
  Flame,
  Crosshair,
  Gamepad2,
  Bot,
  Music,
  Cpu,
  BrainCircuit,
  Terminal,
  Layout,
  Clapperboard,
  Briefcase,
  Users,
  Calendar,
  MapPin,
  IndianRupee,
  ChevronRight,
  Info,
} from 'lucide-react';
import { EventItem } from '@/lib/types';

interface EventCardProps {
  event: EventItem;
  onViewDetails: (event: EventItem) => void;
  onRegister: (eventId: string) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Code,
  HelpCircle,
  FileText,
  PenTool,
  Lightbulb,
  Sparkles,
  Camera,
  Compass,
  Smile,
  Eye,
  Film,
  Flame,
  Crosshair,
  Gamepad2,
  Bot,
  Music,
  Cpu,
  BrainCircuit,
  Terminal,
  Layout,
  Clapperboard,
  Briefcase,
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onViewDetails,
  onRegister,
}) => {
  const IconComponent = ICON_MAP[event.iconName] || Sparkles;
  const isTechnical = event.category === 'technical';

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl bg-white p-4 sm:p-6 border border-[#cbe9d0] hover:border-emerald-500 shadow-sm hover:shadow-md transition-all duration-200">
      <div>
        {/* Category & Subcategory Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 sm:mb-4">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isTechnical
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-green-100 text-green-900 border border-green-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            {event.category === 'technical' ? 'Technical' : 'Non-Technical'}
          </span>

          {event.subCategory && (
            <span className="text-[11px] font-semibold text-emerald-800/80 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-[#cbe9d0]">
              {event.subCategory}
            </span>
          )}
        </div>

        {/* Title & Tagline */}
        <div className="flex items-start gap-3.5 mb-3">
          <div
            className={`w-11 h-11 rounded-xl bg-emerald-700 bg-gradient-to-br ${event.gradient} text-white flex items-center justify-center flex-shrink-0 shadow-md ring-1 ring-emerald-950/10`}
          >
            <IconComponent className="w-5 h-5 text-white stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-lg font-black text-emerald-950 group-hover:text-emerald-700 transition-colors">
              {event.name}
            </h3>
            <p className="text-xs text-emerald-800 font-medium line-clamp-1 mt-0.5">
              {event.tagline}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-emerald-900/80 line-clamp-2 leading-relaxed mb-4 font-normal">
          {event.description}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-4 sm:mb-5 bg-[#f4fbf5] p-3 rounded-xl border border-[#d6eed9]">
          <div className="flex items-center gap-1.5 text-emerald-900">
            <Users className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span className="font-medium leading-tight">{event.teamSize.description}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span className="font-extrabold text-emerald-800">
              ₹{event.fee}/- {event.teamSize.max === 1 ? 'Solo' : 'per team'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:col-span-2 text-emerald-900/90">
            <Calendar className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span className="text-[11px] font-medium leading-tight">{event.date}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:col-span-2 text-emerald-900/90">
            <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span className="text-[11px] font-semibold leading-tight">{event.venue}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-[#e2f3e5]">
        <button
          onClick={() => onViewDetails(event)}
          className="flex-1 py-2.5 sm:py-2 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold text-emerald-900 bg-[#edf7ef] hover:bg-emerald-100 border border-[#cbe9d0] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Info className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
          Details &amp; Rules
        </button>

        <button
          onClick={() => onRegister(event.id)}
          className="flex-1 py-2.5 sm:py-2 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <span>Register</span>
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
};
