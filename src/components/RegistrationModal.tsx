'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  Users,
  Sparkles,
  Upload,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EVENTS, FEST_DETAILS } from '@/data/events';
import { EventItem, Registration, TeamMember } from '@/lib/types';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedEventId?: string;
  onSuccess: (registration: Registration) => void;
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

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  preselectedEventId,
  onSuccess,
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string>(
    preselectedEventId || EVENTS[0].id
  );

  const currentEvent = EVENTS.find((e) => e.id === selectedEventId) || EVENTS[0];

  // Number of team members (default to event's minimum)
  const [memberCount, setMemberCount] = useState<number>(currentEvent.teamSize.min);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    college: 'Mother Theresa Institute of Engineering and Technology',
    customCollege: '',
    department: DEPARTMENTS[0],
    year: '3rd Year',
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

  // Per-person entrance fee based on selected event (e.g. ₹100/person or ₹50/person for AR/VR Gaming Hub)
  const dynamicFee = memberCount * currentEvent.fee;

  if (!isOpen) return null;

  const handleMemberChange = (idx: number, field: keyof TeamMember, val: string) => {
    const updated = [...teamMembers];
    updated[idx] = { ...updated[idx], [field]: val };
    setTeamMembers(updated);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('Payment screenshot size must be less than 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentScreenshot(reader.result as string);
        setErrorMsg(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.name || !formData.email || !formData.phone || !formData.rollNo) {
      setErrorMsg('Please enter your contact details and roll number.');
      return;
    }

    // Validate additional team members
    for (let i = 0; i < teamMembers.length; i++) {
      const m = teamMembers[i];
      if (!m.name.trim() || !m.phone.trim()) {
        setErrorMsg(`Please fill in Name and Phone number for Team Member #${i + 2}.`);
        return;
      }
    }

    // 12-digit UTR validation
    const cleanUtr = formData.utrNumber.trim();
    if (!cleanUtr) {
      setErrorMsg('Please enter the 12-digit UPI Transaction ID / UTR code from your payment receipt.');
      return;
    }

    if (cleanUtr.length !== 12) {
      setErrorMsg(`The UTR code must be exactly 12 digits/characters (you entered ${cleanUtr.length} characters). Please check your receipt.`);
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
        { name: formData.name, phone: formData.phone, rollNo: formData.rollNo },
        ...teamMembers,
      ];

      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          college: finalCollege,
          department: formData.department,
          year: formData.year,
          rollNo: formData.rollNo,
          eventId: currentEvent.id,
          teamName: formData.teamName || (memberCount > 1 ? `Team ${formData.name}` : undefined),
          teamMembers: allMembersList,
          utrNumber: cleanUtr,
          paymentScreenshot: paymentScreenshot,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Registration failed');
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#439B4B', '#54AA5F', '#A9DDAF', '#FFB800'],
      });

      onClose();
      onSuccess(data.registration);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving registration. Please try again.');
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
        className="fixed inset-0 bg-emerald-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Main Container */}
      <div className="relative w-full max-w-3xl max-h-[94vh] sm:max-h-[92vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-7 bg-gradient-to-r from-emerald-800 to-green-700 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1 pr-8">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20">
              OFFICIAL REGISTRATION
            </span>
            <span className="text-[11px] sm:text-xs text-emerald-100 font-semibold">
              Mother Theresa Institute of Engineering and Technology
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black pr-6">
            Register for AAROHAN-2K27
          </h2>
          <p className="text-[11px] sm:text-sm text-emerald-100 mt-1">
            Enter team member details, scan PhonePe QR, upload payment receipt &amp; 12-digit UTR.
          </p>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 sm:space-y-6 text-emerald-950 text-sm">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Choose Event & Number of Members */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
              1. Event & Number of Team Members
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
                    {EVENTS.filter((e) => e.category === 'technical').map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Non-Technical Events">
                    {EVENTS.filter((e) => e.category === 'non-technical').map((e) => (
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
            <div className="p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 text-xs">
              <div>
                <span className="font-bold text-emerald-950">{currentEvent.name}</span>
                <span className="text-emerald-800/80 ml-2">
                  ({memberCount} {memberCount === 1 ? 'Participant' : 'Team Members'})
                </span>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] text-emerald-700 uppercase font-bold mr-1">Entrance Fee (₹{currentEvent.fee}/person):</span>
                <span className="text-base font-black text-emerald-950">₹{dynamicFee}/-</span>
              </div>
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
                  placeholder="e.g. S. Harsha Vardhan"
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
                  placeholder="e.g. 9848012345"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                  placeholder="e.g. 23MT1A0501"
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
                  placeholder="e.g. student@mtieat.org"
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
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 font-medium focus:outline-none focus:border-emerald-500"
                >
                  {COLLEGES_LIST.map((col) => (
                    <option key={col} value={col}>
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
                    placeholder="e.g. S.V. University College of Engineering"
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
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 font-medium focus:outline-none focus:border-emerald-500"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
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
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-950 font-medium focus:outline-none focus:border-emerald-500"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Post Graduate (MCA / MBA / M.Tech)">Post Graduate (MCA / MBA / M.Tech)</option>
                </select>
              </div>

              {memberCount > 1 && (
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-emerald-900 block mb-1">
                    Team Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Pixel Pioneers / Tech Titans"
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
                          placeholder="Teammate Full Name"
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
                          placeholder="Phone Number"
                          value={member.phone}
                          onChange={(e) => handleMemberChange(idx, 'phone', e.target.value)}
                          className="w-full bg-white border border-[#cbe9d0] rounded-xl px-3 py-1.5 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500 font-medium"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-emerald-900 font-semibold block mb-0.5">
                          Roll No / ID
                        </label>
                        <input
                          type="text"
                          placeholder="Roll Number"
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

          {/* Section 4: Scanner Image & Verification (Payment Proof & 12-digit UTR) */}
          <div className="space-y-4 pt-4 border-t border-[#d6eed9]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                4. Payment Scanner & Verification
              </label>
              <div className="text-right">
                <span className="text-xs text-emerald-800 font-semibold">Entrance Fee: </span>
                <span className="text-lg font-black text-emerald-950">₹{dynamicFee}/-</span>
              </div>
            </div>

            {/* Scanner Image Box */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#f4fbf5] border border-[#cbe9d0] flex flex-col md:flex-row items-center gap-4 sm:gap-6">
              <div className="flex flex-col items-center">
                <div className="p-2 bg-white rounded-2xl border-2 border-emerald-600 shadow-md">
                  <img
                    src="/payment-scanner.png"
                    alt="PhonePe UPI Payment Scanner"
                    className="w-44 h-44 sm:w-52 sm:h-52 object-contain rounded-xl"
                  />
                </div>
                <span className="text-[11px] font-bold text-emerald-800 mt-2 text-center">
                  Scan & Pay ₹{dynamicFee}/- via PhonePe / GPay / Paytm
                </span>
              </div>

              <div className="flex-1 space-y-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-[#cbe9d0] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                    Payment Instructions:
                  </span>
                  <p className="text-emerald-950 font-medium leading-relaxed">
                    1. Open any UPI app (PhonePe, Google Pay, Paytm, BHIM).<br />
                    2. Scan the QR code scanner on the left.<br />
                    3. Pay exactly <strong>₹{dynamicFee}/-</strong>.<br />
                    4. Take a screenshot of the payment receipt.<br />
                    5. Upload the screenshot below and enter the <strong>12-digit UTR code</strong>.
                  </p>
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

                {/* 12-Digit UTR Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-emerald-900 block">
                    12-Digit UPI Transaction ID / UTR Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="Enter exactly 12-digit UTR code (e.g. 412093847291)"
                    value={formData.utrNumber}
                    onChange={(e) => setFormData({ ...formData, utrNumber: e.target.value.replace(/\s+/g, '') })}
                    className="w-full bg-white border-2 border-emerald-400 focus:border-emerald-600 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-mono text-emerald-950 font-bold focus:outline-none uppercase tracking-wider"
                  />
                  <p className="text-[10px] text-emerald-700">
                    Find this 12-digit number on your Google Pay / PhonePe / Paytm completed payment receipt.
                  </p>
                </div>
              </div>
            </div>
          </div>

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

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !formData.agreeTerms}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm tracking-wide shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Submitting Registration & Verifying...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-yellow-200" />
                  <span>Confirm Registration (₹{dynamicFee}/-) & Get E-Pass</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
