'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Ticket,
  Search,
  AlertCircle,
  Loader2,
  Sparkles,
  History,
} from 'lucide-react';
import { Registration } from '@/lib/types';

interface ViewPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFound: (registration: Registration) => void;
  onOpenRegister?: () => void;
}

const RECENT_PASSES_KEY = 'aarohan_recent_passes';

export function saveRecentPassId(passId: string) {
  if (typeof window === 'undefined' || !passId) return;
  try {
    const raw = window.localStorage.getItem(RECENT_PASSES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed.map(String) : [];
    const updated = [passId, ...list.filter((id) => id !== passId)].slice(0, 3);
    window.localStorage.setItem(RECENT_PASSES_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export const ViewPassModal: React.FC<ViewPassModalProps> = ({
  isOpen,
  onClose,
  onFound,
  onOpenRegister,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recentPassIds, setRecentPassIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      try {
        const raw = window.localStorage.getItem(RECENT_PASSES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        setRecentPassIds(Array.isArray(parsed) ? parsed.map(String) : []);
      } catch {
        setRecentPassIds([]);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const lookupPass = async (searchText: string) => {
    const clean = searchText.trim();
    if (!clean) {
      setErrorMsg('Please enter your Pass ID (e.g. ARH-27-...), 12-digit UTR, or 10-digit Phone Number.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/registrations/pass?query=${encodeURIComponent(clean)}`);
      const data = await res.json();

      if (!res.ok || !data.success || !data.registration) {
        throw new Error(data.error || 'No pass found matching your details.');
      }

      saveRecentPassId(data.registration.id);
      onClose();
      onFound(data.registration);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to retrieve your pass.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupPass(query);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#063b27] via-[#0c5c3c] to-[#167d4e] text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors"
            aria-label="Close View Pass dialog"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-300 text-emerald-950 text-[10px] font-black uppercase tracking-wider mb-2">
            <Ticket className="w-3 h-3" />
            VIP DIGITAL PASS
          </div>
          <h3 className="text-xl sm:text-2xl font-black">View Your E-Pass</h3>
          <p className="text-xs text-emerald-100 mt-1">
            Already registered? Retrieve &amp; print your AAROHAN-2K27 E-Pass anytime.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 text-emerald-950">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-start gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-emerald-900 block">
              Enter Pass ID, 12-Digit UTR, or Registered Phone
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. ARH-27-1234 or 412093847291 or 9848012345"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-full bg-[#f4fbf5] border-2 border-[#cbe9d0] focus:border-emerald-600 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-emerald-950 placeholder-gray-400 focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          {recentPassIds.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                <History className="w-3 h-3" />
                Recent Passes on This Device
              </span>
              <div className="flex flex-wrap gap-2">
                {recentPassIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setQuery(id);
                      lookupPass(id);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#edf7ef] hover:bg-emerald-100 border border-[#cbe9d0] text-xs font-mono font-black text-emerald-900 transition-colors"
                  >
                    {id}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching Your Pass...</span>
              </>
            ) : (
              <>
                <Ticket className="w-4 h-4 text-amber-200" />
                <span>View E-Pass</span>
              </>
            )}
          </button>

          {onOpenRegister && (
            <div className="pt-2 border-t border-[#e2f3e5] text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRegister();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Not registered yet? Register now
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
