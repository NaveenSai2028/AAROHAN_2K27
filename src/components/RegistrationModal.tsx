'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  Users,
  Sparkles,
  Upload,
  Check,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  QrCode,
  Loader2,
  Ban,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EVENTS } from '@/data/events';
import { EventItem, FestConfig, Registration, TeamMember } from '@/lib/types';
import { getEffectiveEventScanner } from '@/lib/festConfigShared';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedEventId?: string;
  onSuccess: (registration: Registration) => void;
  events?: EventItem[];
  festConfig?: FestConfig | null;
}

const COLLEGES_LIST = [
  'Mother Theresa Institute of Engineering and Technology',
  'Sreenivasa Institute of Technology and Management Studies (SITAMS)',
  'Kuppam Engineering College (KEC)',
  'Sri Venkateswara College of Engineering (SVCE Tirupati)',
  'Madanapalle Institute of Technology and Science (MITS)',
  'Sree Vidyanikethan Engineering College (SVEC)',
  'JNTUA College of Engineering, Kalikiri',
  'JNTUA College of Engineering, Anantapur',
  'Other / External College',
];

const DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'CSE - Artificial Intelligence & Data Science (AI&DS)',
  'CSE - Data Science (DS)',
  'CSE Artificial Intelligence (AI)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Mechanical Engineering (MECH)',
  'Civil Engineering (CIVIL)',
  'Master of Computer Applications (MCA)',
  'Master of Business Administration (MBA)',
];

const USED_UTRS_STORAGE_KEY = 'aarohan_used_utrs';

function getLocallyUsedUtrs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USED_UTRS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map((u) => String(u).toUpperCase()) : [];
  } catch {
    return [];
  }
}

function saveLocallyUsedUtr(utr: string) {
  if (typeof window === 'undefined') return;
  try {
    const existing = getLocallyUsedUtrs();
    const upper = utr.toUpperCase();
    if (!existing.includes(upper)) {
      window.localStorage.setItem(USED_UTRS_STORAGE_KEY, JSON.stringify([...existing, upper]));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  preselectedEventId,
  onSuccess,
  events = EVENTS,
  festConfig,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    preselectedEventId || events[0].id
  );

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const activeScanner = getEffectiveEventScanner(festConfig, currentEvent.id);

  // Number of team members (default to event's minimum)
  const [memberCount, setMemberCount] = useState<number>(currentEvent.teamSize.min);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    customCollege: '',
    department: '',
    year: '',
    rollNo: '',
    teamName: '',
    utrNumber: '',
    agreeTerms: true,
  });

  // Array of additional team members (excluding lead)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [paymentScreenshot, setPaymentScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [utrCheckState, setUtrCheckState] = useState<'idle' | 'checking' | 'valid' | 'duplicate'>('idle');
  const [utrWarning, setUtrWarning] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setErrorMsg(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (preselectedEventId) {
      setSelectedEventId(preselectedEventId);
    }
  }, [preselectedEventId]);

  // When event changes, adjust member count and team members array
  useEffect(() => {
    const minMembers = currentEvent.teamSize.min;
    setMemberCount(minMembers);
    const additionalNeeded = minMembers - 1;
    const initialArr: TeamMember[] = [];
    for (let i = 0; i < additionalNeeded; i++) {
      initialArr.push({ name: '', phone: '', rollNo: '' });
    }
    setTeamMembers(initialArr);
  }, [selectedEventId, currentEvent]);

  // Live duplicate UTR verification when 12 alphanumeric characters are entered
  useEffect(() => {
    const cleanUtr = formData.utrNumber.trim().toUpperCase();
    if (!cleanUtr || cleanUtr.length < 12) {
      setUtrCheckState('idle');
      setUtrWarning(null);
      return;
    }

    // Immediate client-side duplicate block (catches same UTR entered/pasted again on this device)
    const localUsed = getLocallyUsedUtrs();
    if (localUsed.includes(cleanUtr)) {
      setUtrCheckState('duplicate');
      setUtrWarning('This UTR number has already been used on this device. Same UTR cannot be submitted twice.');
      return;
    }

    let cancelled = false;
    setUtrCheckState('checking');
    setUtrWarning(null);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/registrations/check-utr?utr=${encodeURIComponent(cleanUtr)}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.success && data.exists) {
          setUtrCheckState('duplicate');
          setUtrWarning('This 12-digit UTR code is already registered! Duplicate UTR numbers are blocked.');
        } else {
          setUtrCheckState('valid');
          setUtrWarning(null);
        }
      } catch {
        if (!cancelled) {
          setUtrCheckState('idle');
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [formData.utrNumber]);

  // When memberCount is changed by user dropdown, adjust additional teamMembers array
  const handleMemberCountChange = (newCount: number) => {
    setMemberCount(newCount);
    const additionalNeeded = newCount - 1;
    setTeamMembers((prev) => {
      const arr = [...prev];
      if (arr.length < additionalNeeded) {
        while (arr.length < additionalNeeded) {
          arr.push({ name: '', phone: '', rollNo: '' });
        }
      } else if (arr.length > additionalNeeded) {
        return arr.slice(0, additionalNeeded);
      }
      return arr;
    });
  };

  // Fixed team registration fee stays constant even if fewer members are selected (per sheet)
  const dynamicFee =
    currentEvent.feeType === 'per_team'
      ? currentEvent.fee
      : memberCount * currentEvent.fee;

  if (!isOpen) return null;

  const handleMemberChange = (idx: number, field: keyof TeamMember, val: string) => {
    const updated = [...teamMembers];
    updated[idx] = { ...updated[idx], [field]: val };
    setTeamMembers(updated);
  };

  const compressReceiptImage = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.onload = () => {
        const resultStr = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          const maxDim = 1080;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(resultStr);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          resolve(compressed.length < resultStr.length ? compressed : resultStr);
        };
        img.onerror = () => resolve(resultStr);
        img.src = resultStr;
      };
      reader.readAsDataURL(file);
    });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Payment screenshot size must be less than 10MB.');
      return;
    }

    try {
      const optimizedDataUrl = await compressReceiptImage(file);
      setPaymentScreenshot(optimizedDataUrl);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Unable to process payment screenshot. Please try another image.');
    }
  };

  const handleUtrInput = (raw: string) => {
    const sanitized = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12);
    setFormData((prev) => ({ ...prev, utrNumber: sanitized }));
    if (errorMsg) setErrorMsg(null);
  };

  // Step 1 -> Step 2 validation
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.rollNo.trim()) {
      setErrorMsg('Please fill in your Full Name, WhatsApp Phone, Roll Number, and Email Address.');
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit WhatsApp / Mobile Number for the Lead Participant.');
      return;
    }

    if (!formData.college) {
      setErrorMsg('Please select your College / Institution.');
      return;
    }

    if (formData.college === 'Other / External College' && !formData.customCollege.trim()) {
      setErrorMsg('Please enter your College / Institution name.');
      return;
    }

    if (!formData.department) {
      setErrorMsg('Please select your Department / Branch.');
      return;
    }

    if (!formData.year) {
      setErrorMsg('Please select your Year of Study.');
      return;
    }

    for (let i = 0; i < teamMembers.length; i++) {
      const m = teamMembers[i];
      if (!m.name.trim() || m.phone.replace(/\D/g, '').length !== 10) {
        setErrorMsg(`Please enter a valid Name and 10-digit Mobile Number for Team Member #${i + 2} (also unlocks Fest Chat).`);
        return;
      }
    }

    if (!formData.agreeTerms) {
      setErrorMsg('Please accept the AAROHAN-2K27 rules and guidelines before proceeding.');
      return;
    }

    setStep(2);
  };

  // Step 2 final submission
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanUtr = formData.utrNumber.trim().toUpperCase();
    if (!cleanUtr) {
      setErrorMsg('Please enter the 12-digit UPI Transaction ID / UTR code from your payment receipt.');
      return;
    }

    if (cleanUtr.length !== 12 || !/^[A-Z0-9]{12}$/.test(cleanUtr)) {
      setErrorMsg(`The UTR code must be exactly 12 alphanumeric characters (entered ${cleanUtr.length}/12).`);
      return;
    }

    if (utrCheckState === 'duplicate' || getLocallyUsedUtrs().includes(cleanUtr)) {
      setErrorMsg('This 12-digit UTR number has already been used for another registration. Duplicate UTR cannot be entered.');
      return;
    }

    if (!paymentScreenshot) {
      setErrorMsg('Please upload your payment screenshot/receipt photo for verification.');
      return;
    }

    const finalCollege =
      formData.college === 'Other / External College'
        ? formData.customCollege.trim() || 'External College'
        : formData.college;

    setLoading(true);

    try {
      const allMembersList = [
        { name: formData.name.trim(), phone: formData.phone.trim(), rollNo: formData.rollNo.trim().toUpperCase() },
        ...teamMembers,
      ];

      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          college: finalCollege,
          department: formData.department,
          year: formData.year,
          rollNo: formData.rollNo.trim().toUpperCase(),
          eventId: currentEvent.id,
          teamName: formData.teamName.trim() || (memberCount > 1 ? `Team ${formData.name.trim()}` : undefined),
          teamMembers: allMembersList,
          utrNumber: cleanUtr,
          paymentScreenshot: paymentScreenshot,
          scannerId: activeScanner.scannerId,
          scannerLabel: activeScanner.label,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 409) {
          setUtrCheckState('duplicate');
          setUtrWarning(data.error);
        }
        throw new Error(data.error || 'Registration failed');
      }

      saveLocallyUsedUtr(cleanUtr);

      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#439B4B', '#54AA5F', '#A9DDAF', '#FFB800'],
      });

      onClose();
      onSuccess(data.registration);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error saving registration. Please try again.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  // Generate options for number of team members
  const memberOptions: number[] = [];
  for (let n = currentEvent.teamSize.min; n <= currentEvent.teamSize.max; n++) {
    memberOptions.push(n);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/55 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Main Container */}
      <div className="relative w-full max-w-3xl max-h-[94vh] sm:max-h-[92vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-800 via-emerald-700 to-green-700 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors"
            aria-label="Close registration modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1 pr-8">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20">
              {step === 1 ? 'STEP 1 OF 2 • REGISTER' : 'STEP 2 OF 2 • PAYMENT'}
            </span>
            <span className="text-[11px] sm:text-xs text-emerald-100 font-semibold">
              Mother Theresa Institute of Engineering and Technology
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black pr-6">
            {step === 1 ? 'Register Details — AAROHAN-2K27' : 'Complete Payment & Generate E-Pass'}
          </h2>

          {/* Visual 2-Step Progress Bar */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => step === 2 && setStep(1)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left transition-all border ${
                step === 1
                  ? 'bg-white text-emerald-950 border-white shadow-md'
                  : 'bg-emerald-900/40 text-emerald-100 border-emerald-500/40 hover:bg-emerald-900/60 cursor-pointer'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                  step === 1 ? 'bg-emerald-700 text-white' : 'bg-emerald-400 text-emerald-950'
                }`}
              >
                {step === 2 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '1'}
              </span>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider font-extrabold opacity-75">
                  Page 1
                </div>
                <div className="text-xs font-black truncate">Participant &amp; Team</div>
              </div>
            </button>

            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                step === 2
                  ? 'bg-white text-emerald-950 border-white shadow-md'
                  : 'bg-emerald-900/25 text-emerald-100/80 border-white/15'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                  step === 2 ? 'bg-emerald-700 text-white' : 'bg-white/20 text-white'
                }`}
              >
                2
              </span>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider font-extrabold opacity-75">
                  Page 2
                </div>
                <div className="text-xs font-black truncate">Scan, Receipt &amp; UTR</div>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 1 BODY: REGISTRATION DETAILS */}
        {step === 1 && (
          <form
            onSubmit={handleProceedToPayment}
            className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 sm:space-y-6 text-emerald-950 text-sm"
          >
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-start gap-2.5 font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Section 1: Choose Event & Number of Members */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                1. Event &amp; Number of Team Members
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Event Dropdown */}
                <div className="sm:col-span-2">
                  <label className="text-xs text-emerald-900 font-semibold block mb-1">
                    Select Event
                  </label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    <optgroup label="Technical Events">
                      {events.filter((e) => e.category === 'technical').map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Non-Technical Events">
                      {events.filter((e) => e.category === 'non-technical').map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Number of Members Selector */}
                <div>
                  <label className="text-xs text-emerald-900 font-semibold block mb-1">
                    Number of Members
                  </label>
                  {memberOptions.length > 1 ? (
                    <select
                      value={memberCount}
                      onChange={(e) => handleMemberCountChange(Number(e.target.value))}
                      className="w-full bg-[#f4fbf5] border-2 border-emerald-500 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-emerald-950 font-bold focus:outline-none"
                    >
                      {memberOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt} {opt === 1 ? 'Member (Solo)' : 'Members (Team)'}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="w-full bg-[#edf7ef] border border-[#cbe9d0] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-emerald-950 font-bold">
                      {memberCount} {memberCount === 1 ? 'Member (Solo)' : 'Members (Fixed Team)'}
                    </div>
                  )}
                </div>
              </div>

              {/* Fee summary pill */}
              <div className="p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] space-y-1 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                  <div>
                    <span className="font-bold text-emerald-950">{currentEvent.name}</span>
                    <span className="text-emerald-800/80 ml-2">
                      ({memberCount} {memberCount === 1 ? 'Member' : 'Team Members'} • Limit: {currentEvent.teamSize.min === currentEvent.teamSize.max ? 'Solo' : `1–${currentEvent.teamSize.max}`})
                    </span>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold mr-1">
                      {currentEvent.feeType === 'per_team'
                        ? currentEvent.teamSize.max === 1
                          ? 'Fixed Fee (Solo):'
                          : 'Fixed Team Fee:'
                        : `Entrance Fee (₹${currentEvent.fee}/person):`}
                    </span>
                    <span className="text-base font-black text-emerald-950">₹{dynamicFee}/-</span>
                  </div>
                </div>
                {currentEvent.feeType === 'per_team' && currentEvent.teamSize.max > 1 && (
                  <p className="text-[10.5px] text-emerald-800 font-semibold">
                    Fixed registration fee of ₹{currentEvent.fee}/- applies per team (even if registering with fewer than {currentEvent.teamSize.max} members).
                  </p>
                )}
              </div>
            </div>

            {/* Section 2: Team Member 1 (Lead Participant) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                  2. Team Member #1 ({memberCount > 1 ? 'Team Lead / Primary Contact' : 'Participant Details'})
                </label>
                {memberCount > 1 && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Lead Participant
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Phone (WhatsApp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Enter Phone Number"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Roll Number / Student ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Roll Number / Student ID"
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 uppercase"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Enter Email Address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    College / Institution Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    className={`w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 ${
                      formData.college ? 'text-emerald-950' : 'text-gray-400'
                    }`}
                  >
                    <option value="">Enter your College / Institution</option>
                    {COLLEGES_LIST.map((col) => (
                      <option key={col} value={col} className="text-emerald-950">
                        {col}
                      </option>
                    ))}
                  </select>
                </div>

                {formData.college === 'Other / External College' && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-emerald-900 block mb-1">
                      Enter Your College / Institution Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your College / Institution Name"
                      value={formData.customCollege}
                      onChange={(e) => setFormData({ ...formData, customCollege: e.target.value })}
                      className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Department / Branch <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className={`w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 ${
                      formData.department ? 'text-emerald-950' : 'text-gray-400'
                    }`}
                  >
                    <option value="">Enter your Department</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} className="text-emerald-950">
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Year of Study <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className={`w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 ${
                      formData.year ? 'text-emerald-950' : 'text-gray-400'
                    }`}
                  >
                    <option value="">Enter Year of Study</option>
                    <option value="1st Year" className="text-emerald-950">1st Year</option>
                    <option value="2nd Year" className="text-emerald-950">2nd Year</option>
                    <option value="3rd Year" className="text-emerald-950">3rd Year</option>
                    <option value="4th Year" className="text-emerald-950">4th Year</option>
                    <option value="Post Graduate (MCA / MBA / M.Tech)" className="text-emerald-950">Post Graduate (MCA / MBA / M.Tech)</option>
                  </select>
                </div>

                {memberCount > 1 && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-emerald-900 block mb-1">
                      Team Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Team Name"
                      value={formData.teamName}
                      onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                      className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Additional Team Members Details (if memberCount > 1) */}
            {memberCount > 1 && (
              <div className="space-y-4 pt-4 border-t border-[#d6eed9]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                    3. Additional Team Members ({teamMembers.length} remaining)
                  </label>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    Total Squad: {memberCount} Persons
                  </span>
                </div>

                <div className="space-y-3">
                  {teamMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-700" />
                          Team Member #{idx + 2}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-semibold">
                          Teammate #{idx + 2}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="text-[11px] text-emerald-900 font-semibold block mb-0.5">
                            Member Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Enter Member Name"
                            value={member.name}
                            onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                            className="w-full bg-white border border-[#cbe9d0] rounded-xl px-3 py-1.5 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 font-medium"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] text-emerald-900 font-semibold block mb-0.5">
                            Phone / WhatsApp <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            placeholder="Enter Phone Number"
                            value={member.phone}
                            onChange={(e) =>
                              handleMemberChange(
                                idx,
                                'phone',
                                e.target.value.replace(/\D/g, '').slice(0, 10)
                              )
                            }
                            className="w-full bg-white border border-[#cbe9d0] rounded-xl px-3 py-1.5 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 font-medium"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] text-emerald-900 font-semibold block mb-0.5">
                            Roll No / ID
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Roll Number / ID"
                            value={member.rollNo || ''}
                            onChange={(e) => handleMemberChange(idx, 'rollNo', e.target.value)}
                            className="w-full bg-white border border-[#cbe9d0] rounded-xl px-3 py-1.5 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 uppercase font-medium"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Terms checkbox */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="terms"
                checked={formData.agreeTerms}
                onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
              />
              <label htmlFor="terms" className="text-xs text-emerald-900 font-medium">
                I agree to abide by the official rules and guidelines of AAROHAN-2K27.
              </label>
            </div>

            {/* Next Step Button -> Payment Page */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={!formData.agreeTerms}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm tracking-wide shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <span>Next: Proceed to Payment (₹{dynamicFee}/-)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2 BODY: PAYMENT SCANNER, RECEIPT PHOTO & UNIQUE 12-DIGIT UTR */}
        {step === 2 && (
          <form
            onSubmit={handleSubmitPayment}
            className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 text-emerald-950 text-sm"
          >
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-start gap-2.5 font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Review Strip */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#edf7ef] border border-[#cbe9d0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                  Selected Registration Summary
                </div>
                <div className="text-sm font-black text-emerald-950">
                  {currentEvent.name} • {memberCount} {memberCount === 1 ? 'Person' : 'Members'}
                </div>
                <div className="text-xs text-emerald-800 font-medium">
                  Lead: <span className="font-bold">{formData.name}</span> ({formData.rollNo.toUpperCase()}) • {formData.phone}
                </div>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                    Total Payable
                  </span>
                  <span className="text-2xl font-black text-emerald-950">₹{dynamicFee}/-</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#cbe9d0] text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Edit Details
                </button>
              </div>
            </div>

            {/* Scanner & Instructions Grid */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#f4fbf5] border border-[#cbe9d0] flex flex-col md:flex-row items-center gap-5">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="p-2.5 bg-white rounded-2xl border-2 border-emerald-600 shadow-md relative">
                  <img
                    src={activeScanner.imageData || '/payment-scanner.png'}
                    alt={`${currentEvent.name} Payment Scanner`}
                    className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-xl"
                  />
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-black">
                  <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                  Scan &amp; Pay ₹{dynamicFee}/-
                </span>
                <span className="mt-1 text-[10px] font-bold text-emerald-800 text-center">
                  {activeScanner.label}
                  {activeScanner.upiId ? ` • ${activeScanner.upiId}` : ''}
                </span>
              </div>

              <div className="flex-1 w-full space-y-4 text-xs">
                <div className="p-3.5 bg-white rounded-xl border border-[#cbe9d0] space-y-1.5">
                  <span className="text-[10px] uppercase font-black tracking-wider text-emerald-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Payment Verification Steps
                  </span>
                  <ol className="text-emerald-950 font-medium leading-relaxed space-y-1 list-decimal list-inside">
                    <li>Open PhonePe, Google Pay, Paytm, or BHIM.</li>
                    <li>Scan the QR scanner and pay exactly <strong>₹{dynamicFee}/-</strong>.</li>
                    <li>Upload your completed payment screenshot below.</li>
                    <li>Enter your unique <strong>12-digit UTR / Ref Number</strong> (one UTR per pass).</li>
                  </ol>
                </div>

                {/* Upload Image Section */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-emerald-900 block">
                    Upload Payment Screenshot / Receipt Photo <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center justify-center gap-2 p-3 bg-white border-2 border-dashed border-emerald-400 hover:border-emerald-600 rounded-xl cursor-pointer transition-colors shadow-sm">
                      <Upload className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-emerald-800">
                        {paymentScreenshot ? 'Change Payment Photo' : 'Choose Payment Screenshot Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    {paymentScreenshot && (
                      <div className="relative w-14 h-14 rounded-xl border-2 border-emerald-500 overflow-hidden shadow-sm flex-shrink-0">
                        <img
                          src={paymentScreenshot}
                          alt="Uploaded receipt"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-emerald-600/30 flex items-center justify-center">
                          <Check className="w-5 h-5 text-white stroke-[3]" />
                        </div>
                      </div>
                    )}
                  </div>
                  {paymentScreenshot && (
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      ✓ Payment photo successfully attached.
                    </p>
                  )}
                </div>

                {/* Unique 12-Digit UTR Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-900 block">
                      Unique 12-Digit UPI Transaction ID / UTR <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[10px] font-mono font-bold text-emerald-700">
                      {formData.utrNumber.length}/12
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={12}
                      placeholder="Enter 12-Digit UTR Number"
                      value={formData.utrNumber}
                      onChange={(e) => handleUtrInput(e.target.value)}
                      onPaste={(e) => {
                        const pasted = e.clipboardData.getData('text');
                        const clean = pasted.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12);
                        if (clean && getLocallyUsedUtrs().includes(clean)) {
                          e.preventDefault();
                          setFormData((prev) => ({ ...prev, utrNumber: clean }));
                          setUtrCheckState('duplicate');
                          setUtrWarning('This UTR was already used! Pasting the same UTR twice is not allowed.');
                        }
                      }}
                      className={`w-full bg-white border-2 rounded-xl pl-3.5 pr-9 py-2.5 text-xs sm:text-sm font-mono text-emerald-950 font-bold focus:outline-none uppercase tracking-wider transition-colors ${
                        utrCheckState === 'duplicate'
                          ? 'border-red-500 focus:border-red-600 bg-red-50/40'
                          : utrCheckState === 'valid'
                          ? 'border-emerald-600 focus:border-emerald-700'
                          : 'border-emerald-400 focus:border-emerald-600'
                      }`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {utrCheckState === 'checking' && (
                        <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
                      )}
                      {utrCheckState === 'valid' && (
                        <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                      )}
                      {utrCheckState === 'duplicate' && (
                        <Ban className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                  </div>

                  {utrCheckState === 'duplicate' && utrWarning ? (
                    <p className="text-[11px] text-red-600 font-bold flex items-center gap-1">
                      <Ban className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{utrWarning}</span>
                    </p>
                  ) : utrCheckState === 'valid' ? (
                    <p className="text-[11px] text-emerald-700 font-bold">
                      ✓ Valid unique 12-digit UTR code ready for submission.
                    </p>
                  ) : (
                    <p className="text-[10px] text-emerald-700">
                      Each registration requires a fresh 12-digit UTR. Reusing or pasting the same UTR is blocked.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(1);
                }}
                disabled={loading}
                className="sm:w-1/3 py-3.5 rounded-2xl bg-[#edf7ef] hover:bg-[#ddf0e1] border border-[#cbe9d0] text-emerald-900 font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={loading || utrCheckState === 'duplicate' || utrCheckState === 'checking'}
                className="sm:w-2/3 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm tracking-wide shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Payment &amp; Issuing Pass...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-200" />
                    <span>Confirm Payment (₹{dynamicFee}/-) &amp; View E-Pass</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
