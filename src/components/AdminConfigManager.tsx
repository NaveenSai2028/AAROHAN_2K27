'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Users,
  QrCode,
  Upload,
  Save,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Search,
  Edit3,
  Eye,
  GraduationCap,
  IndianRupee,
} from 'lucide-react';
import { EVENTS } from '@/data/events';
import {
  EventCoordinator,
  EventItem,
  FacultyCoordinatorConfig,
  FestConfig,
  Registration,
} from '@/lib/types';
import {
  getEffectiveEventScanner,
  getEffectiveFacultyCoordinator,
  mergeEventsWithConfig,
} from '@/lib/festConfigShared';
import type { EventScannerStats } from '@/app/api/config/route';

interface AdminConfigManagerProps {
  registrations: Registration[];
  onJumpToEventPayments?: (eventId: string) => void;
}

export const AdminConfigManager: React.FC<AdminConfigManagerProps> = ({
  registrations,
  onJumpToEventPayments,
}) => {
  const [config, setConfig] = useState<FestConfig | null>(null);
  const [scannerStats, setScannerStats] = useState<Record<string, EventScannerStats>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Faculty coordinator draft state
  const [facultyDraft, setFacultyDraft] = useState<FacultyCoordinatorConfig>({
    name: '',
    phone: '',
    role: 'Faculty Coordinator',
  });
  const [savingFaculty, setSavingFaculty] = useState(false);

  // Event drafts (venue + SPOC coordinators) keyed by eventId
  const [eventDrafts, setEventDrafts] = useState<
    Record<string, { venue: string; coordinators: EventCoordinator[] }>
  >({});
  const [savingEventId, setSavingEventId] = useState<string | null>(null);

  // Scanner editor modal / state keyed by eventId
  const [editingScannerEventId, setEditingScannerEventId] = useState<string | null>(null);
  const [scannerLabelDraft, setScannerLabelDraft] = useState('');
  const [scannerUpiDraft, setScannerUpiDraft] = useState('');
  const [scannerImageDraft, setScannerImageDraft] = useState('');
  const [scannerImageChanged, setScannerImageChanged] = useState(false);
  const [savingScanner, setSavingScanner] = useState(false);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const fetchConfigAndStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config?includeStats=true');
      const data = await res.json();
      if (data.success && data.config) {
        const cfg = data.config as FestConfig;
        setConfig(cfg);
        setScannerStats(data.scannerStats || {});
        setFacultyDraft(getEffectiveFacultyCoordinator(cfg));

        const merged = mergeEventsWithConfig(EVENTS, cfg);
        const drafts: Record<string, { venue: string; coordinators: EventCoordinator[] }> = {};
        merged.forEach((ev) => {
          drafts[ev.id] = {
            venue: ev.venue,
            coordinators: ev.coordinators.map((c) => ({ ...c })),
          };
        });
        setEventDrafts(drafts);
      }
    } catch {
      showFeedback('error', 'Failed to load dynamic settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigAndStats();
  }, []);

  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFaculty(true);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_faculty',
          ...facultyDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update faculty coordinator');
      }
      setConfig(data.config);
      showFeedback('success', 'Faculty Coordinator details updated across website & emails.');
    } catch (err: unknown) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Unable to save faculty coordinator.'
      );
    } finally {
      setSavingFaculty(false);
    }
  };

  const handleEventVenueChange = (eventId: string, venue: string) => {
    setEventDrafts((prev) => ({
      ...prev,
      [eventId]: { ...prev[eventId], venue },
    }));
  };

  const handleSpocFieldChange = (
    eventId: string,
    idx: number,
    field: keyof EventCoordinator,
    value: string
  ) => {
    setEventDrafts((prev) => {
      const current = prev[eventId];
      if (!current) return prev;
      const updatedCoords = current.coordinators.map((c, i) =>
        i === idx ? { ...c, [field]: value } : c
      );
      return {
        ...prev,
        [eventId]: { ...current, coordinators: updatedCoords },
      };
    });
  };

  const handleAddSpoc = (eventId: string) => {
    setEventDrafts((prev) => {
      const current = prev[eventId];
      if (!current) return prev;
      return {
        ...prev,
        [eventId]: {
          ...current,
          coordinators: [
            ...current.coordinators,
            { name: '', phone: '', role: 'SPOC' },
          ],
        },
      };
    });
  };

  const handleRemoveSpoc = (eventId: string, idx: number) => {
    setEventDrafts((prev) => {
      const current = prev[eventId];
      if (!current || current.coordinators.length <= 1) return prev;
      return {
        ...prev,
        [eventId]: {
          ...current,
          coordinators: current.coordinators.filter((_, i) => i !== idx),
        },
      };
    });
  };

  const handleSaveEventDetails = async (eventId: string) => {
    const draft = eventDrafts[eventId];
    if (!draft) return;
    setSavingEventId(eventId);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_event_details',
          eventId,
          venue: draft.venue,
          coordinators: draft.coordinators,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update event details');
      }
      setConfig(data.config);
      showFeedback('success', 'Event Venue & SPOC details saved cleanly.');
    } catch (err: unknown) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Unable to update event details.'
      );
    } finally {
      setSavingEventId(null);
    }
  };

  const openScannerEditor = (ev: EventItem) => {
    const active = getEffectiveEventScanner(config, ev.id);
    setEditingScannerEventId(ev.id);
    setScannerLabelDraft(active.label);
    setScannerUpiDraft(active.upiId || '');
    setScannerImageDraft(active.imageData);
    setScannerImageChanged(false);
  };

  const compressQrFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read QR image.'));
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          const maxDim = 900;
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
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(rawUrl);
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });

  const handleScannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      showFeedback('error', 'QR scanner image must be under 6MB.');
      return;
    }
    const compressed = await compressQrFile(file);
    setScannerImageDraft(compressed);
    setScannerImageChanged(true);
  };

  const handleSaveScanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScannerEventId) return;
    setSavingScanner(true);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_scanner',
          eventId: editingScannerEventId,
          label: scannerLabelDraft,
          upiId: scannerUpiDraft,
          imageData: scannerImageDraft,
          keepScannerId: !scannerImageChanged,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save scanner');
      }
      setEditingScannerEventId(null);
      await fetchConfigAndStats();
      showFeedback('success', 'Event Payment Scanner updated and live for participants.');
    } catch (err: unknown) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Unable to save scanner.'
      );
    } finally {
      setSavingScanner(false);
    }
  };

  const handleResetScanner = async (eventId: string) => {
    if (!window.confirm('Reset this event back to the default fest scanner?')) return;
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_scanner', eventId }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchConfigAndStats();
        showFeedback('success', 'Scanner reset to default QR.');
      }
    } catch {
      showFeedback('error', 'Failed to reset scanner.');
    }
  };

  const mergedEvents = mergeEventsWithConfig(EVENTS, config).filter((ev) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    const draft = eventDrafts[ev.id];
    const spocMatch = (draft?.coordinators || ev.coordinators).some(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
    return (
      ev.name.toLowerCase().includes(q) ||
      (draft?.venue || ev.venue).toLowerCase().includes(q) ||
      spocMatch
    );
  });

  const totalScannerPayments = Object.values(scannerStats).reduce(
    (sum, s) => sum + s.totalEventPaymentsCount,
    0
  );
  const customScannerCount = EVENTS.filter(
    (e) => Boolean(config?.eventOverrides?.[e.id]?.scanner)
  ).length;

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Overview + Faculty Coordinator Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Global Faculty Coordinator Form */}
        <form
          onSubmit={handleSaveFaculty}
          className="lg:col-span-2 p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-emerald-950 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-700" />
                Faculty Coordinator Details (Live Site &amp; Emails)
              </h3>
              <p className="text-xs text-emerald-800/80">
                Edit Faculty Coordinator details directly here without changing code.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-emerald-900 block mb-1">Coordinator Name</label>
              <input
                type="text"
                required
                value={facultyDraft.name}
                onChange={(e) =>
                  setFacultyDraft({ ...facultyDraft, name: e.target.value })
                }
                placeholder="Enter Faculty Name"
                className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-semibold focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="font-bold text-emerald-900 block mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={facultyDraft.phone}
                onChange={(e) =>
                  setFacultyDraft({ ...facultyDraft, phone: e.target.value })
                }
                placeholder="Enter Phone Number"
                className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-semibold focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="font-bold text-emerald-900 block mb-1">Role / Title</label>
              <input
                type="text"
                required
                value={facultyDraft.role}
                onChange={(e) =>
                  setFacultyDraft({ ...facultyDraft, role: e.target.value })
                }
                placeholder="Faculty Coordinator"
                className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-semibold focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingFaculty || loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingFaculty ? 'Saving...' : 'Save Faculty Details'}</span>
            </button>
          </div>
        </form>

        {/* Scanner Fleet Summary */}
        <div className="p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <h3 className="text-sm font-black text-emerald-950 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-emerald-700" />
              Scanner Payment Tracker
            </h3>
            <p className="text-xs text-emerald-800/80 mt-0.5">
              Per-event QR scanners &amp; verified/pending payment totals.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0]">
              <div className="text-[10px] font-bold uppercase text-emerald-700">
                Custom Scanners
              </div>
              <div className="text-2xl font-black text-emerald-950">
                {customScannerCount}/{EVENTS.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#edf7ef] border border-[#cbe9d0]">
              <div className="text-[10px] font-bold uppercase text-emerald-700">
                Total Payments
              </div>
              <div className="text-2xl font-black text-emerald-950">
                {totalScannerPayments}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchConfigAndStats}
            className="w-full py-2 rounded-xl bg-[#f4fbf5] hover:bg-emerald-50 border border-[#cbe9d0] text-xs font-bold text-emerald-900"
          >
            Refresh Scanner Counts
          </button>
        </div>
      </div>

      {/* Filter Events Bar */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-emerald-950">
            Per-Event SPOCs, Venues &amp; Individual Scanners ({mergedEvents.length})
          </h3>
          <p className="text-[11px] text-emerald-800/80">
            Add or edit SPOC contacts, locations, and upload/re-edit separate UPI scanners per event.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by event, venue, or SPOC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl pl-9 pr-3 py-2 text-xs text-emerald-950 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Per-Event Cards */}
      <div className="space-y-4">
        {mergedEvents.map((ev) => {
          const draft = eventDrafts[ev.id] || {
            venue: ev.venue,
            coordinators: ev.coordinators,
          };
          const activeScanner = getEffectiveEventScanner(config, ev.id);
          const hasCustomScanner = Boolean(config?.eventOverrides?.[ev.id]?.scanner);
          const stats = scannerStats[ev.id];
          const eventPaymentsOrdered = registrations
            .filter((r) => r.eventId === ev.id)
            .slice()
            .sort(
              (a, b) =>
                new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

          return (
            <div
              key={ev.id}
              className="p-4 sm:p-5 rounded-2xl bg-white border border-[#cbe9d0] shadow-sm space-y-4"
            >
              {/* Event Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#e2f3e5]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-black text-emerald-950">{ev.name}</h4>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {ev.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#edf7ef] text-emerald-900 border border-[#cbe9d0]">
                      ₹{ev.fee}/- {ev.teamSize.max === 1 ? 'Solo' : 'per team'}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800/80 mt-0.5">
                    {ev.date} • {ev.time}
                  </p>
                </div>

                {onJumpToEventPayments && (
                  <button
                    type="button"
                    onClick={() => onJumpToEventPayments(ev.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#edf7ef] hover:bg-emerald-100 border border-[#cbe9d0] text-xs font-bold text-emerald-900 self-start sm:self-auto"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-700" />
                    <span>View Event Payments ({stats?.totalEventPaymentsCount || 0})</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                {/* Left: Venue & SPOC Editor */}
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <label className="font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      Event Venue / Location
                    </label>
                    <input
                      type="text"
                      value={draft.venue}
                      onChange={(e) => handleEventVenueChange(ev.id, e.target.value)}
                      placeholder="Enter Room / Block Location"
                      className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 text-emerald-950 font-semibold focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-emerald-900 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-emerald-700" />
                        Event SPOC Details ({draft.coordinators.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => handleAddSpoc(ev.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#edf7ef] hover:bg-emerald-100 text-emerald-900 font-bold text-[11px] border border-[#cbe9d0]"
                      >
                        <Plus className="w-3 h-3" />
                        Add SPOC
                      </button>
                    </div>

                    <div className="space-y-2">
                      {draft.coordinators.map((spoc, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-[#f4fbf5] border border-[#d6eed9] items-center"
                        >
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              value={spoc.name}
                              onChange={(e) =>
                                handleSpocFieldChange(ev.id, idx, 'name', e.target.value)
                              }
                              placeholder="Enter SPOC Name"
                              className="w-full bg-white border border-[#cbe9d0] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-950 focus:outline-none focus:border-emerald-600"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <div className="relative">
                              <Phone className="w-3 h-3 text-emerald-600 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={spoc.phone}
                                onChange={(e) =>
                                  handleSpocFieldChange(ev.id, idx, 'phone', e.target.value)
                                }
                                placeholder="Enter Phone"
                                className="w-full bg-white border border-[#cbe9d0] rounded-lg pl-7 pr-2.5 py-1.5 text-xs font-semibold text-emerald-950 focus:outline-none focus:border-emerald-600"
                              />
                            </div>
                          </div>
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={spoc.role}
                              onChange={(e) =>
                                handleSpocFieldChange(ev.id, idx, 'role', e.target.value)
                              }
                              placeholder="Role (SPOC)"
                              className="w-full bg-white border border-[#cbe9d0] rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-900 focus:outline-none focus:border-emerald-600"
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleRemoveSpoc(ev.id, idx)}
                              disabled={draft.coordinators.length <= 1}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-30"
                              title="Remove SPOC"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={savingEventId === ev.id}
                    onClick={() => handleSaveEventDetails(ev.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {savingEventId === ev.id ? 'Saving...' : 'Save Venue & SPOCs'}
                    </span>
                  </button>
                </div>

                {/* Right: Individual Event Scanner + Live Payment Counter */}
                <div className="lg:col-span-5 p-3.5 rounded-2xl bg-[#f4fbf5] border border-[#cbe9d0] space-y-3 flex flex-col justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-20 h-20 rounded-xl bg-white border-2 border-emerald-500 p-1 flex-shrink-0 shadow-sm overflow-hidden">
                      <img
                        src={activeScanner.imageData || '/payment-scanner.png'}
                        alt={`${ev.name} Scanner`}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                            hasCustomScanner
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-[#cbe9d0] text-emerald-800'
                          }`}
                        >
                          {hasCustomScanner ? 'Custom Event QR' : 'Default Fest QR'}
                        </span>
                      </div>
                      <div className="font-black text-emerald-950 truncate" title={activeScanner.label}>
                        {activeScanner.label}
                      </div>
                      {activeScanner.upiId && (
                        <div className="font-mono text-[11px] text-emerald-800 truncate">
                          {activeScanner.upiId}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => openScannerEditor(ev)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{hasCustomScanner ? 'Edit / Change Scanner' : 'Set Event Scanner'}</span>
                        </button>

                        {hasCustomScanner && (
                          <button
                            type="button"
                            onClick={() => handleResetScanner(ev.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-red-50 border border-[#cbe9d0] text-red-700 font-bold text-[11px]"
                            title="Revert to Default QR"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Per-Scanner Payment Count Tracker */}
                  <div className="p-2.5 rounded-xl bg-white border border-[#d6eed9] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                        Payments on Active Scanner
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-950">
                        <IndianRupee className="w-3 h-3 text-emerald-700" />
                        {stats?.activeAmountTotal || 0}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="p-1.5 rounded-lg bg-[#edf7ef]">
                        <div className="text-sm font-black text-emerald-950">
                          {stats?.activePaymentsCount || 0}
                        </div>
                        <div className="text-[9px] font-bold text-emerald-800">Active Count</div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-emerald-50">
                        <div className="text-sm font-black text-emerald-700">
                          {stats?.activeVerifiedCount || 0}
                        </div>
                        <div className="text-[9px] font-bold text-emerald-800">Verified</div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-amber-50">
                        <div className="text-sm font-black text-amber-700">
                          {stats?.activePendingCount || 0}
                        </div>
                        <div className="text-[9px] font-bold text-amber-800">Pending</div>
                      </div>
                    </div>

                    {stats && stats.scannerBreakdown.length > 1 && (
                      <div className="pt-1.5 border-t border-[#e2f3e5] space-y-1">
                        <span className="text-[9px] font-black uppercase text-emerald-800 block">
                          History Across Changed Scanners:
                        </span>
                        {stats.scannerBreakdown.map((item) => (
                          <div
                            key={item.scannerId}
                            className="flex items-center justify-between text-[10px] text-emerald-950"
                          >
                            <span className="truncate font-semibold max-w-[160px]">
                              {item.scannerLabel} {item.isActive ? '(Active)' : ''}
                            </span>
                            <span className="font-mono font-bold">
                              {item.totalPayments} pay • ₹{item.totalAmount}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Order-Wise Payments List for This Event */}
                  <div className="p-2.5 rounded-xl bg-white border border-[#d6eed9] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                        All Payments (Order-Wise: {eventPaymentsOrdered.length})
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">
                        #1 → Latest
                      </span>
                    </div>

                    {eventPaymentsOrdered.length === 0 ? (
                      <p className="text-[11px] text-gray-500 py-2 text-center">
                        No payments received for {ev.name} yet.
                      </p>
                    ) : (
                      <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                        {eventPaymentsOrdered.map((pay, payIdx) => (
                          <div
                            key={pay.id}
                            className="p-2 rounded-lg bg-[#f9fdf9] border border-[#e2f3e5] flex items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="min-w-0 flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-black text-[10px] flex items-center justify-center flex-shrink-0">
                                {payIdx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-emerald-950 truncate">
                                  {pay.name}{' '}
                                  <span className="font-mono text-[10px] text-emerald-700">
                                    ({pay.id})
                                  </span>
                                </div>
                                <div className="text-[10px] text-emerald-800/85 font-mono truncate">
                                  UTR: {pay.utrNumber}
                                  {pay.scannerLabel ? ` • ${pay.scannerLabel}` : ''}
                                </div>
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <div className="font-black text-emerald-950">₹{pay.amount}/-</div>
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                  pay.paymentStatus === 'verified'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : pay.paymentStatus === 'pending'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {pay.paymentStatus}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scanner Upload / Re-Edit Modal */}
      {editingScannerEventId && (() => {
        const ev = EVENTS.find((e) => e.id === editingScannerEventId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <form
              onSubmit={handleSaveScanner}
              className="w-full max-w-md rounded-2xl bg-white border border-[#cbe9d0] shadow-2xl overflow-hidden text-xs text-emerald-950"
            >
              <div className="p-4 sm:p-5 bg-emerald-700 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-100 block">
                    Payment Scanner Editor
                  </span>
                  <h4 className="text-base font-black">{ev?.name}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingScannerEventId(null)}
                  className="px-2.5 py-1 rounded-lg bg-black/20 hover:bg-black/30 text-white font-bold"
                >
                  Close
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-40 h-40 rounded-2xl bg-[#f4fbf5] border-2 border-emerald-500 p-2 flex items-center justify-center">
                    <img
                      src={scannerImageDraft || '/payment-scanner.png'}
                      alt="QR Preview"
                      className="w-full h-full object-contain rounded-xl"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#edf7ef] hover:bg-emerald-100 border border-emerald-400 cursor-pointer font-bold text-emerald-900">
                    <Upload className="w-4 h-4 text-emerald-700" />
                    <span>{scannerImageChanged ? 'Change Selected QR Image' : 'Upload New QR Scanner Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleScannerFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="font-bold text-emerald-900 block mb-1">
                    Scanner Label (used in payment counts)
                  </label>
                  <input
                    type="text"
                    required
                    value={scannerLabelDraft}
                    onChange={(e) => setScannerLabelDraft(e.target.value)}
                    placeholder="Enter Scanner Label (e.g. Paper Presentation PhonePe QR)"
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="font-bold text-emerald-900 block mb-1">
                    UPI ID / PhonePe Handle (Optional)
                  </label>
                  <input
                    type="text"
                    value={scannerUpiDraft}
                    onChange={(e) => setScannerUpiDraft(e.target.value)}
                    placeholder="Enter UPI ID (Optional)"
                    className="w-full bg-[#f4fbf5] border border-[#cbe9d0] rounded-xl px-3 py-2 font-mono font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="p-4 bg-[#edf7ef] border-t border-[#cbe9d0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingScannerEventId(null)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#cbe9d0] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingScanner}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-sm disabled:opacity-50"
                >
                  {savingScanner ? 'Saving Scanner...' : 'Save Scanner'}
                </button>
              </div>
            </form>
          </div>
        );
      })()}
    </div>
  );
};
