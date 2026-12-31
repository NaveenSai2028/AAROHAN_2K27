'use client';

import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  Phone,
  Lock,
  LogOut,
  Users,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Search,
  Filter,
  Eye,
  Trash2,
  RefreshCw,
  PlusCircle,
  X,
  ExternalLink,
  ImageIcon,
  MessageSquare,
  Sliders,
} from 'lucide-react';
import { Registration, AdminStats } from '@/lib/types';
import { EVENTS } from '@/data/events';
import { FestChat } from '@/components/FestChat';
import { AdminConfigManager } from '@/components/AdminConfigManager';
import {
  REJECTION_REASON_PRESETS,
  RejectionReasonCode,
} from '@/lib/emailPresets';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminTab, setAdminTab] = useState<'registrations' | 'chat' | 'config'>('registrations');
  const [adminUser, setAdminUser] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterEvent, setFilterEvent] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Modals
  const [viewingRegistration, setViewingRegistration] = useState<Registration | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  // Status Decision + Reason + Email Notification Modal State
  const [statusModalTarget, setStatusModalTarget] = useState<{
    reg: Registration;
    status: 'verified' | 'rejected';
  } | null>(null);
  const [reasonCode, setReasonCode] = useState<RejectionReasonCode>('wrong_screenshot');
  const [reasonText, setReasonText] = useState<string>('');
  const [sendEmailOnUpdate, setSendEmailOnUpdate] = useState<boolean>(true);
  const [statusUpdating, setStatusUpdating] = useState<boolean>(false);
  const [toastBanner, setToastBanner] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  // On-Spot Registration Form State
  const [manualForm, setManualForm] = useState({
    name: '',
    email: '',
    phone: '',
    college: 'Mother Theresa Institute of Engineering and Technology',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    rollNo: '',
    eventId: EVENTS[0].id,
    teamName: '',
    utrNumber: 'DESK-SPOT-PAY',
    paymentStatus: 'verified' as 'verified' | 'pending',
  });

  useEffect(() => {
    const saved = sessionStorage.getItem('aarohan_admin_logged');
    if (saved === 'true') {
      setIsAuthenticated(true);
      fetchAdminData();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (
      (adminUser.toLowerCase() === 'admin' && (adminPassword === 'aarohan2027' || adminPassword === 'aarohan2026')) ||
      adminPassword === 'aarohan@2027' || adminPassword === 'aarohan@2026' ||
      adminPassword === '2027' || adminPassword === '2026'
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem('aarohan_admin_logged', 'true');
      sessionStorage.setItem('aarohan_admin_token', adminPassword);
      fetchAdminData();
    } else {
      setAuthError('Invalid credentials. Please enter username and password.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('aarohan_admin_logged');
    sessionStorage.removeItem('aarohan_admin_token');
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/registrations?stats=true');
      const data = await res.json();
      if (data.success) {
        setRegistrations(data.registrations);
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const openStatusDecisionModal = (reg: Registration, targetStatus: 'verified' | 'rejected') => {
    setStatusModalTarget({ reg, status: targetStatus });
    setSendEmailOnUpdate(true);
    if (targetStatus === 'verified') {
      setReasonText('Payment verified & Digital VIP E-Pass confirmed.');
    } else {
      setReasonCode('wrong_screenshot');
      setReasonText(REJECTION_REASON_PRESETS.wrong_screenshot.defaultText);
    }
  };

  const handleUpdateStatus = async (
    id: string,
    newStatus: 'verified' | 'pending' | 'rejected',
    options?: {
      reasonCode?: RejectionReasonCode;
      reasonText?: string;
      sendEmail?: boolean;
    }
  ) => {
    setStatusUpdating(true);
    try {
      const res = await fetch('/api/admin/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status: newStatus,
          reasonCode: options?.reasonCode,
          reasonText: options?.reasonText,
          sendEmail: options?.sendEmail ?? true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
        if (viewingRegistration && viewingRegistration.id === id) {
          setViewingRegistration(data.registration);
        }
        setStatusModalTarget(null);

        if (newStatus === 'verified' || newStatus === 'rejected') {
          if (data.emailResult?.sent) {
            setToastBanner({
              type: 'success',
              text: `Status set to ${newStatus.toUpperCase()} & automated email sent to ${data.registration.email}.`,
            });
          } else if (data.emailResult?.reason === 'BREVO_NOT_CONFIGURED') {
            setToastBanner({
              type: 'warning',
              text: `Status & reason saved! Configure email server credentials to auto-send notifications.`,
            });
          } else if (options?.sendEmail === false) {
            setToastBanner({
              type: 'success',
              text: `Status updated to ${newStatus.toUpperCase()} (email not sent per checkbox).`,
            });
          } else {
            setToastBanner({
              type: 'warning',
              text: `Status & reason saved, but email failed (${data.emailResult?.reason || 'error'}).`,
            });
          }
          setTimeout(() => setToastBanner(null), 6500);
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDeleteRegistration = async (id: string) => {
    if (!window.confirm(`Are you sure you want to delete registration ${id}?`)) {
      return;
    }
    try {
      const res = await fetch('/api/admin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
        if (viewingRegistration?.id === id) {
          setViewingRegistration(null);
        }
      }
    } catch (err) {
      console.error('Error deleting registration:', err);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...manualForm,
          skipInitialEmail: manualForm.paymentStatus === 'verified',
          teamMembers: [{ name: manualForm.name, phone: manualForm.phone, rollNo: manualForm.rollNo }],
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (manualForm.paymentStatus === 'verified') {
          await fetch('/api/admin/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: data.registration.id, status: 'verified' }),
          });
        }
        setIsManualModalOpen(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Manual registration error:', err);
    }
  };

  const filteredRegistrations = registrations.filter((r) => {
    const matchesSearch =
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.phone.includes(searchQuery) ||
      r.college.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.utrNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = filterCategory === 'all' || r.eventCategory === filterCategory;
    const matchesEvent = filterEvent === 'all' || r.eventId === filterEvent;
    const matchesStatus = filterStatus === 'all' || r.paymentStatus === filterStatus;

    return matchesSearch && matchesCategory && matchesEvent && matchesStatus;
  });

  // ================= LOGIN SCREEN =================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#edf7ef] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-white border border-[#cbe9d0] shadow-xl">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-white border border-[#cbe9d0] p-2 flex items-center justify-center shadow-md">
              <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-black text-emerald-950">AAROHAN-2K27</h1>
            <p className="text-xs uppercase tracking-widest text-emerald-700 font-bold mt-1">
              Admin Portal • Mother Theresa Institute of Engineering and Technology
            </p>
            <p className="text-xs text-emerald-900/70 mt-1">
              Review participants, verify payment screenshots & 12-digit UTR codes.
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-emerald-900 block mb-1">
                Enter ID
              </label>
              <input
                type="text"
                placeholder="Enter ID"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-4 py-2.5 text-sm text-emerald-950 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-emerald-900 block mb-1">
                Enter Password
              </label>
              <input
                type="password"
                placeholder="Enter Password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-4 py-2.5 text-sm text-emerald-950 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all"
            >
              Sign In to Admin Console
            </button>
          </form>

          <div className="mt-5 text-center text-[11px] text-emerald-800/80 font-bold">
            Mother Theresa Institute of Engineering and Technology
          </div>
        </div>
      </div>
    );
  }

  // ================= ADMIN DASHBOARD =================
  return (
    <div className="min-h-screen bg-[#edf7ef] text-emerald-950">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#cbe9d0] py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#cbe9d0] p-1 flex items-center justify-center shadow-sm">
              <img src="/college-logo.png" alt="MTIEAT Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-emerald-950">AAROHAN_2K27</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ADMIN CONSOLE
                </span>
              </div>
              <p className="text-[11px] text-emerald-800/80 font-bold hidden sm:block">
                Mother Theresa Institute of Engineering and Technology
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={fetchAdminData}
              disabled={loading}
              className="p-2 rounded-xl bg-[#edf7ef] text-emerald-900 hover:bg-emerald-100 border border-[#cbe9d0] transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <a
              href="/api/admin/export"
              target="_blank"
              download
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-emerald-900 border border-[#cbe9d0] hover:bg-emerald-50 text-xs font-bold transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">Export CSV</span>
            </a>

            <button
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">On-Spot Registration</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {toastBanner && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 shadow-sm ${
              toastBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 flex-shrink-0" />
              <span>{toastBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {/* ADMIN CONSOLE SECTION SWITCHER */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-[#cbe9d0] shadow-sm w-full sm:w-fit">
          <button
            onClick={() => setAdminTab('registrations')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              adminTab === 'registrations'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registrations &amp; Payments</span>
          </button>

          <button
            onClick={() => setAdminTab('chat')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              adminTab === 'chat'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Groups &amp; Announcements Chat</span>
          </button>

          <button
            onClick={() => setAdminTab('config')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              adminTab === 'config'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>SPOCs, Venues &amp; Scanners</span>
          </button>
        </div>

        {adminTab === 'config' ? (
          <AdminConfigManager
            registrations={registrations}
            onJumpToEventPayments={(eventId) => {
              setFilterEvent(eventId);
              setAdminTab('registrations');
            }}
          />
        ) : adminTab === 'chat' ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-black text-emerald-950 block">
                  Official Announcements &amp; Event Groups Upload Desk
                </span>
                <span className="text-emerald-800/80">
                  Select Official Announcements or any Event Group on the left, attach schedule images or type notices, and publish directly to the website chat.
                </span>
              </div>
              <a
                href="/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#edf7ef] text-emerald-800 font-bold border border-[#cbe9d0] hover:bg-emerald-100 self-start sm:self-auto flex-shrink-0"
              >
                <span>View Public Chat</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <FestChat forceAdminMode={true} heightClass="h-[660px]" />
          </div>
        ) : (
          <>
        {/* STATS METRIC CARDS */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Total Entries</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                {stats.totalRegistrations}
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">Registrations</div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Total Heads</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                {stats.totalParticipants}
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">With team members</div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Verified Fees</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                ₹{stats.totalRevenue}
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">Collected</div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Verified Paid</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
                {stats.verifiedCount}
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">UTR Confirmed</div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Pending Review</div>
              <div className="text-2xl sm:text-3xl font-black text-amber-700 mt-1">
                {stats.pendingCount}
              </div>
              <div className="text-[10px] text-amber-700 font-bold mt-0.5">Awaiting Check</div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
              <div className="text-[11px] text-emerald-800 font-semibold">Tech : Non-Tech</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                {stats.technicalCount} : {stats.nonTechnicalCount}
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">Ratio</div>
            </div>
          </div>
        )}

        {/* EVENT-WISE DISTRIBUTION */}
        {stats && stats.eventBreakdown && (
          <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-emerald-950 uppercase tracking-wider">
                Event-Wise Participant Count (Click to filter)
              </h3>
              <span className="text-[11px] font-semibold text-emerald-800">{EVENTS.length} Events</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {stats.eventBreakdown.map((item) => (
                <div
                  key={item.eventId}
                  onClick={() => setFilterEvent(filterEvent === item.eventId ? 'all' : item.eventId)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                    filterEvent === item.eventId
                      ? 'bg-emerald-100 border-emerald-600 shadow-sm'
                      : 'bg-[#f4fbf5] border-[#cbe9d0] hover:bg-emerald-50'
                  }`}
                >
                  <div className="text-[11px] font-bold text-emerald-950 truncate" title={item.eventName}>
                    {item.eventName}
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-base font-black text-emerald-950">{item.count}</span>
                    <span className="text-[10px] text-emerald-800 font-semibold font-mono">₹{item.revenue}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, Name, College, Roll No, Phone, or 12-digit UTR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl pl-9 pr-4 py-2 text-xs text-emerald-950 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 text-xs">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full sm:w-auto bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-medium focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>
              <option value="technical">Technical</option>
              <option value="non-technical">Non-Technical</option>
            </select>

            <select
              value={filterEvent}
              onChange={(e) => setFilterEvent(e.target.value)}
              className="w-full sm:w-auto bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-medium focus:outline-none focus:border-emerald-500 sm:max-w-xs"
            >
              <option value="all">All Events</option>
              {EVENTS.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full sm:w-auto bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-medium focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* REGISTRATIONS TABLE */}
        <div className="rounded-2xl bg-white border border-[#cbe9d0] overflow-hidden shadow-sm">
          <div className="p-3.5 bg-[#edf7ef] border-b border-[#cbe9d0] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-xs font-bold text-emerald-950">
              Registrations List ({filteredRegistrations.length} entries)
            </span>
            <span className="text-[11px] sm:text-xs text-emerald-800 font-bold">
              Mother Theresa Institute of Engineering and Technology
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f4fbf5] text-emerald-900 uppercase font-bold border-b border-[#cbe9d0]">
                <tr>
                  <th className="py-2.5 px-3.5">ID</th>
                  <th className="py-2.5 px-3.5">Participant & College</th>
                  <th className="py-2.5 px-3.5">Event</th>
                  <th className="py-2.5 px-3.5">Receipt</th>
                  <th className="py-2.5 px-3.5">12-Digit UTR</th>
                  <th className="py-2.5 px-3.5">Fee</th>
                  <th className="py-2.5 px-3.5">Payment Status</th>
                  <th className="py-2.5 px-3.5">Date</th>
                  <th className="py-2.5 px-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf7ef]">
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-gray-500">
                      No registrations match your search filters.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map((r) => (
                    <tr key={r.id} className="hover:bg-[#f4fbf5] transition-colors">
                      <td className="py-3 px-3.5 font-mono font-bold text-emerald-800">
                        {r.id}
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="font-bold text-emerald-950">{r.name}</div>
                        <div className="text-[11px] text-emerald-800/80 truncate max-w-[200px]" title={r.college}>
                          {r.college}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {r.department} • {r.rollNo} • {r.phone}
                        </div>
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="font-bold text-emerald-950">{r.eventName}</div>
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {r.eventCategory}
                        </span>
                      </td>

                      {/* Payment Screenshot Thumbnail */}
                      <td className="py-3 px-3.5">
                        {r.paymentScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setExpandedImage(r.paymentScreenshot!)}
                            className="group relative w-10 h-10 rounded-lg overflow-hidden border border-emerald-400 hover:border-emerald-600 shadow-sm"
                            title="Click to view full payment screenshot"
                          >
                            <img
                              src={r.paymentScreenshot}
                              alt="Receipt"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                          </button>
                        ) : (
                          <span className="text-gray-400 text-[10px]">No Photo</span>
                        )}
                      </td>

                      {/* 12-Digit UTR */}
                      <td className="py-3 px-3.5">
                        <span className="font-mono font-bold text-emerald-950 text-xs select-all block">
                          {r.utrNumber}
                        </span>
                        {r.scannerLabel && (
                          <span className="text-[10px] text-emerald-700 font-semibold block truncate max-w-[140px]" title={r.scannerLabel}>
                            QR: {r.scannerLabel}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="font-black text-emerald-950">₹{r.amount}/-</div>
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="space-y-1 max-w-[200px]">
                          <select
                            value={r.paymentStatus}
                            onChange={(e) => {
                              const nextStatus = e.target.value as 'verified' | 'pending' | 'rejected';
                              if (nextStatus === 'pending') {
                                handleUpdateStatus(r.id, 'pending');
                              } else {
                                openStatusDecisionModal(r, nextStatus);
                              }
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border focus:outline-none cursor-pointer ${
                              r.paymentStatus === 'verified'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : r.paymentStatus === 'pending'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-red-100 text-red-800 border-red-300'
                            }`}
                          >
                            <option value="verified">Verified</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Rejected</option>
                          </select>
                          {r.notes && (
                            <p
                              className={`text-[10px] leading-snug line-clamp-2 font-medium ${
                                r.paymentStatus === 'rejected' ? 'text-red-700' : 'text-emerald-800/80'
                              }`}
                              title={r.notes}
                            >
                              {r.notes}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3.5 text-[11px] text-gray-500 whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>

                      <td className="py-3 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingRegistration(r)}
                            className="p-1.5 rounded-lg bg-[#edf7ef] text-emerald-800 hover:bg-emerald-100"
                            title="View Full Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              openStatusDecisionModal(
                                r,
                                r.paymentStatus === 'rejected' ? 'rejected' : 'verified'
                              )
                            }
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                            title="Update Reason & Send Email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteRegistration(r.id)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </main>

      {/* DETAIL MODAL WITH PAYMENT PHOTO */}
      {viewingRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#cbe9d0] overflow-hidden shadow-2xl">
            <div className="p-5 bg-[#edf7ef] border-b border-[#cbe9d0] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-800">
                  Registration ID
                </span>
                <h3 className="text-lg font-black text-emerald-950">{viewingRegistration.id}</h3>
              </div>
              <button
                onClick={() => setViewingRegistration(null)}
                className="p-1.5 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs text-emerald-950 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-2.5 bg-[#f4fbf5] p-3.5 rounded-xl border border-[#cbe9d0]">
                <div>
                  <span className="text-emerald-700 block text-[10px] font-semibold">Participant Name</span>
                  <span className="font-bold">{viewingRegistration.name}</span>
                </div>
                <div>
                  <span className="text-emerald-700 block text-[10px] font-semibold">Roll No</span>
                  <span className="font-bold uppercase">{viewingRegistration.rollNo}</span>
                </div>
                <div>
                  <span className="text-emerald-700 block text-[10px] font-semibold">Phone</span>
                  <span className="font-bold">{viewingRegistration.phone}</span>
                </div>
                <div>
                  <span className="text-emerald-700 block text-[10px] font-semibold">Email</span>
                  <span className="font-bold truncate block">{viewingRegistration.email}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-emerald-700 block text-[10px] font-semibold">College</span>
                  <span className="font-bold">{viewingRegistration.college}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] flex items-center justify-between">
                <div>
                  <span className="font-bold text-emerald-950 block text-sm">
                    {viewingRegistration.eventName}
                  </span>
                  <span className="text-[11px] text-emerald-800 capitalize">
                    {viewingRegistration.eventCategory} Event
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-emerald-700 text-[10px] font-bold block">Fee</span>
                  <span className="text-base font-black text-emerald-950">
                    ₹{viewingRegistration.amount}/-
                  </span>
                </div>
              </div>

              {/* Payment Proof & 12-digit UTR Details */}
              <div className="p-3.5 rounded-xl bg-[#f4fbf5] border border-[#cbe9d0] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 block">12-Digit UTR Code:</span>
                    <span className="font-mono font-bold text-sm text-emerald-950 select-all">
                      {viewingRegistration.utrNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openStatusDecisionModal(viewingRegistration, 'verified')}
                      className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      Verify &amp; Email
                    </button>
                    <button
                      onClick={() => openStatusDecisionModal(viewingRegistration, 'rejected')}
                      className="px-3 py-1 rounded bg-red-100 text-red-700 text-xs font-bold hover:bg-red-200"
                    >
                      Reject with Reason
                    </button>
                  </div>
                </div>

                {viewingRegistration.notes && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs ${
                      viewingRegistration.paymentStatus === 'rejected'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider block">
                      Admin Verification / Rejection Reason:
                    </span>
                    <span className="font-semibold">{viewingRegistration.notes}</span>
                  </div>
                )}

                {/* Uploaded Receipt Image */}
                {viewingRegistration.paymentScreenshot && (
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 block mb-1">
                      Uploaded Payment Receipt Photo:
                    </span>
                    <div
                      onClick={() => setExpandedImage(viewingRegistration.paymentScreenshot!)}
                      className="cursor-pointer max-w-xs border border-emerald-400 rounded-xl overflow-hidden hover:opacity-90"
                    >
                      <img
                        src={viewingRegistration.paymentScreenshot}
                        alt="Payment Receipt"
                        className="w-full max-h-52 object-contain bg-white"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 italic mt-0.5 block">Click image to enlarge</span>
                  </div>
                )}
              </div>

              {/* Team Members */}
              {viewingRegistration.teamMembers && viewingRegistration.teamMembers.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] space-y-1.5">
                  <span className="text-[10px] text-emerald-800 uppercase font-bold block">
                    Team Members ({viewingRegistration.teamMembers.length})
                  </span>
                  {viewingRegistration.teamMembers.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-0.5">
                      <span className="font-medium">{idx + 1}. {m.name}</span>
                      <span className="text-emerald-800/80">{m.phone} {m.rollNo ? `(${m.rollNo})` : ''}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3.5 bg-[#edf7ef] border-t border-[#cbe9d0] text-right">
              <button
                onClick={() => setViewingRegistration(null)}
                className="px-4 py-1.5 rounded-xl bg-white border border-[#cbe9d0] text-emerald-950 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE LIGHTBOX */}
      {expandedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setExpandedImage(null)}
        >
          <div className="relative max-w-2xl max-h-[90vh] bg-white rounded-2xl p-2 shadow-2xl">
            <button
              onClick={() => setExpandedImage(null)}
              className="absolute -top-3 -right-3 p-1.5 rounded-full bg-red-600 text-white shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={expandedImage}
              alt="Full Payment Screenshot"
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* STATUS DECISION + REASON + EMAIL NOTIFICATION MODAL */}
      {statusModalTarget && (() => {
        const { reg, status } = statusModalTarget;
        const ev = EVENTS.find((e) => e.id === reg.eventId);
        const spocs = ev?.coordinators || [];

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white border border-[#cbe9d0] overflow-hidden shadow-2xl">
              <div
                className={`p-4 sm:p-5 border-b flex items-center justify-between ${
                  status === 'verified'
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-red-700 text-white border-red-800'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider opacity-85 block">
                    {status === 'verified' ? 'Approve & Send VIP Confirmation' : 'Reject & Notify Issue'}
                  </span>
                  <h3 className="text-base sm:text-lg font-black">
                    {reg.name} ({reg.id})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusModalTarget(null)}
                  className="p-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs text-emerald-950 max-h-[78vh] overflow-y-auto">
                <div className="p-3 rounded-xl bg-[#f4fbf5] border border-[#cbe9d0] space-y-1">
                  <div>
                    <span className="font-bold text-emerald-800">Registered Email:</span>{' '}
                    <span className="font-mono font-bold">{reg.email}</span>
                  </div>
                  <div>
                    <span className="font-bold text-emerald-800">Event &amp; UTR:</span>{' '}
                    <span className="font-bold">{reg.eventName}</span> •{' '}
                    <span className="font-mono font-bold">{reg.utrNumber}</span>
                  </div>
                  {spocs.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-900">
                      <Phone className="w-3 h-3 text-emerald-700" />
                      <span className="font-bold">Event SPOCs included in email:</span>
                      <span>
                        {spocs.map((c) => `${c.name} (${c.phone})`).join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {status === 'rejected' && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-emerald-950 block">
                      Select Rejection Reason (customizes email notification):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {(Object.keys(REJECTION_REASON_PRESETS) as RejectionReasonCode[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setReasonCode(code);
                            if (REJECTION_REASON_PRESETS[code].defaultText) {
                              setReasonText(REJECTION_REASON_PRESETS[code].defaultText);
                            } else {
                              setReasonText('');
                            }
                          }}
                          className={`text-left px-3 py-2 rounded-xl border text-[11px] font-bold transition-all ${
                            reasonCode === code
                              ? 'bg-red-50 border-red-500 text-red-900 shadow-sm'
                              : 'bg-white border-[#cbe9d0] text-emerald-900 hover:bg-emerald-50'
                          }`}
                        >
                          {REJECTION_REASON_PRESETS[code].label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-emerald-950 block">
                    {status === 'verified'
                      ? 'Confirmation Note (saved in Admin & included in email):'
                      : 'Exact Reason Shown in Admin Panel & Email:'}
                  </label>
                  <textarea
                    rows={3}
                    value={reasonText}
                    onChange={(e) => setReasonText(e.target.value)}
                    placeholder={
                      status === 'verified'
                        ? 'Enter confirmation note...'
                        : 'Explain why this payment/UTR/screenshot failed verification...'
                    }
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-3 text-xs text-emerald-950 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <label className="flex items-center gap-2 p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmailOnUpdate}
                    onChange={(e) => setSendEmailOnUpdate(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="font-bold text-emerald-950">
                    Auto-send notification email with Event SPOC contact details to {reg.email}
                  </span>
                </label>
              </div>

              <div className="p-4 bg-[#edf7ef] border-t border-[#cbe9d0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatusModalTarget(null)}
                  disabled={statusUpdating}
                  className="px-4 py-2 rounded-xl bg-white border border-[#cbe9d0] text-emerald-900 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={statusUpdating || (status === 'rejected' && !reasonText.trim())}
                  onClick={() =>
                    handleUpdateStatus(reg.id, status, {
                      reasonCode: status === 'rejected' ? reasonCode : undefined,
                      reasonText,
                      sendEmail: sendEmailOnUpdate,
                    })
                  }
                  className={`px-4 py-2 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50 ${
                    status === 'verified'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {statusUpdating
                      ? 'Saving & Sending...'
                      : status === 'verified'
                      ? 'Verify & Send Email'
                      : 'Reject & Send Reason Email'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ON-SPOT MANUAL REGISTRATION MODAL */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#cbe9d0] overflow-hidden shadow-2xl">
            <div className="p-5 bg-[#edf7ef] border-b border-[#cbe9d0] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-800">
                  MTIEAT Fest Desk
                </span>
                <h3 className="text-base font-black text-emerald-950">On-Spot Registration</h3>
              </div>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="p-1.5 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="text-emerald-900 font-bold block mb-1">Select Event</label>
                <select
                  value={manualForm.eventId}
                  onChange={(e) => setManualForm({ ...manualForm, eventId: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950"
                >
                  {EVENTS.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} (₹{ev.fee}/-)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-emerald-900 font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={manualForm.name}
                  onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-emerald-900 font-bold block mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950"
                  />
                </div>
                <div>
                  <label className="text-emerald-900 font-bold block mb-1">Roll No</label>
                  <input
                    type="text"
                    required
                    value={manualForm.rollNo}
                    onChange={(e) => setManualForm({ ...manualForm, rollNo: e.target.value })}
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="text-emerald-900 font-bold block mb-1">College Name</label>
                <input
                  type="text"
                  required
                  value={manualForm.college}
                  onChange={(e) => setManualForm({ ...manualForm, college: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950"
                />
              </div>

              <div>
                <label className="text-emerald-900 font-bold block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={manualForm.email}
                  onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950"
                />
              </div>

              <div>
                <label className="text-emerald-900 font-bold block mb-1">12-Digit UTR / Reference</label>
                <input
                  type="text"
                  value={manualForm.utrNumber}
                  onChange={(e) => setManualForm({ ...manualForm, utrNumber: e.target.value })}
                  className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl p-2 text-emerald-950 font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 text-emerald-900 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Register Participant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
