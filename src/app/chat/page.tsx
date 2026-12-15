'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { FestChat } from '@/components/FestChat';
import { RegistrationModal } from '@/components/RegistrationModal';
import { TicketPassModal } from '@/components/TicketPassModal';
import { Registration } from '@/lib/types';

export default function ChatPage() {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [confirmedReg, setConfirmedReg] = useState<Registration | null>(null);

  return (
    <div className="min-h-screen bg-[#edf7ef] text-emerald-950 flex flex-col">
      {/* Compact Top Navigation Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#cbe9d0] py-2.5 px-3 sm:px-6 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#edf7ef] hover:bg-emerald-100 text-emerald-900 border border-[#cbe9d0] text-xs font-bold transition-colors flex-shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Back to Portal</span>
              <span className="sm:hidden">Home</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white border border-[#cbe9d0] p-0.5 flex-shrink-0">
                <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xs sm:text-sm font-black text-emerald-950 truncate flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span>AAROHAN-2K27 Announcements &amp; Event Groups</span>
                </h1>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRegisterOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex-shrink-0 shadow-sm"
          >
            Register
          </button>
        </div>
      </header>

      {/* Main Split Chat Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2.5 sm:p-4 lg:p-6">
        <FestChat
          heightClass="h-[calc(100vh-5.5rem)] min-h-[560px]"
          onOpenRegister={() => setRegisterOpen(true)}
        />
      </main>

      <RegistrationModal
        isOpen={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onSuccess={(reg) => setConfirmedReg(reg)}
      />

      <TicketPassModal
        registration={confirmedReg}
        onClose={() => setConfirmedReg(null)}
      />
    </div>
  );
}
