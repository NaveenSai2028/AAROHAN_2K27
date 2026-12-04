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
  Users,
  Calendar,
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
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onViewDetails,
  onRegister,
}) => {
  const IconComponent = ICON_MAP[event.iconName] || Sparkles;
  const isTechnical = event.category === 'technical';

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl bg-white p-6 border border-[#e6bec9] hover:border-[#800020] shadow-sm hover:shadow-md transition-all duration-200">
      <div>
        {/* Category & Subcategory Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isTechnical
                ? 'bg-rose-100 text-[#800020] border border-rose-300'
                : 'bg-[#f9e8ec] text-[#5c162b] border border-[#e2b6c2]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#800020]" />
            {event.category === 'technical' ? 'Technical' : 'Non-Technical'}
          </span>

          {event.subCategory && (
            <span className="text-[11px] font-semibold text-[#7f1d3a] bg-[#fdf4f6] px-2.5 py-0.5 rounded-md border border-[#e6bec9]">
              {event.subCategory}
            </span>
          )}
        </div>

        {/* Title & Tagline */}
        <div className="flex items-start gap-3.5 mb-3">
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${event.gradient} text-white flex items-center justify-center flex-shrink-0 shadow-sm`}
          >
            <IconComponent className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#3b0a18] group-hover:text-[#800020] transition-colors">
              {event.name}
            </h3>
            <p className="text-xs text-[#7f1d3a] font-medium line-clamp-1 mt-0.5">
              {event.tagline}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-[#5c162b]/85 line-clamp-2 leading-relaxed mb-4 font-normal">
          {event.description}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-5 bg-[#fdf7f8] p-3 rounded-xl border border-[#efd5dc]">
          <div className="flex items-center gap-1.5 text-[#3b0a18]">
            <Users className="w-3.5 h-3.5 text-[#800020]" />
            <span className="truncate font-medium">{event.teamSize.description}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-[#800020]" />
            <span className="font-extrabold text-[#800020]">
              ₹{event.fee} / Person
            </span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2 text-[#5c162b]">
            <Calendar className="w-3.5 h-3.5 text-[#800020]" />
            <span className="text-[11px] font-medium truncate">{event.date}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-[#f3dce2]">
        <button
          onClick={() => onViewDetails(event)}
          className="flex-1 py-2 px-3 rounded-xl text-xs font-bold text-[#3b0a18] bg-[#fdf4f6] hover:bg-rose-100 border border-[#e6bec9] transition-colors flex items-center justify-center gap-1.5"
        >
          <Info className="w-3.5 h-3.5 text-[#800020]" />
          Details &amp; Rules
        </button>

        <button
          onClick={() => onRegister(event.id)}
          className="flex-1 py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#800020] hover:bg-[#66001a] transition-colors shadow-sm flex items-center justify-center gap-1"
        >
          <span>Register</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
