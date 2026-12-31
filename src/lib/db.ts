import fs from 'fs';
import path from 'path';
import { Registration, AdminStats, EventCategory, TeamMember } from './types';
import { EVENTS } from '@/data/events';
import { getSupabaseAdmin } from './supabaseAdmin';

// In-memory store (fallback when Supabase env vars are not configured)
let memoryRegistrations: Registration[] | null = null;

// File path for local persistent fallback storage
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');

interface SupabaseRegistrationRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year: string;
  roll_no: string;
  event_id: string;
  event_name: string;
  event_category: EventCategory;
  team_name: string | null;
  team_members: TeamMember[] | null;
  amount: number;
  payment_status: 'pending' | 'verified' | 'rejected';
  utr_number: string;
  payment_screenshot: string | null;
  scanner_id: string | null;
  scanner_label: string | null;
  notes: string | null;
  created_at: string;
}

function rowToRegistration(row: SupabaseRegistrationRow): Registration {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    college: row.college,
    department: row.department,
    year: row.year,
    rollNo: row.roll_no,
    eventId: row.event_id,
    eventName: row.event_name,
    eventCategory: row.event_category,
    teamName: row.team_name || undefined,
    teamMembers: Array.isArray(row.team_members) ? row.team_members : [],
    amount: row.amount,
    paymentStatus: row.payment_status,
    utrNumber: row.utr_number,
    paymentScreenshot: row.payment_screenshot || undefined,
    scannerId: row.scanner_id || undefined,
    scannerLabel: row.scanner_label || undefined,
    notes: row.notes || undefined,
    createdAt: row.created_at,
  };
}

// Initial seed data (used only in local fallback mode when no data file exists)
const INITIAL_SEEDS: Registration[] = [
  {
    id: 'ARH-26-8012',
    name: 'K. Sai Charan',
    email: 'saicharan.k@mtiet.edu.in',
    phone: '9848011223',
    college: 'Mother Theresa Institute of Engineering and Technology',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    rollNo: '23MT1A0542',
    eventId: 'web-designing',
    eventName: 'Web Designing',
    eventCategory: 'technical',
    teamName: 'Pixel Pioneers',
    teamMembers: [
      { name: 'K. Sai Charan', phone: '9848011223', rollNo: '23MT1A0542' },
      { name: 'V. Naveen Kumar', phone: '9848099887', rollNo: '23MT1A0556' },
    ],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR412093847291',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    notes: 'Paid via PhonePe - Verified by Accounts desk',
  },
];

function loadFromFile(): Registration[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read persistent file, falling back to memory/seeds', err);
  }
  return INITIAL_SEEDS;
}

function saveToFile(data: Registration[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not save to file (common in read-only serverless environments):', err);
  }
}

function getStore(): Registration[] {
  if (!memoryRegistrations) {
    memoryRegistrations = loadFromFile();
  }
  return memoryRegistrations;
}

export async function getRegistrations(): Promise<Registration[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase getRegistrations error:', error);
      throw new Error('Failed to fetch registrations from database');
    }

    return (data as SupabaseRegistrationRow[]).map(rowToRegistration);
  }

  const store = getStore();
  return [...store].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function checkUtrExists(utr: string): Promise<boolean> {
  const cleanUtr = (utr || '').trim().toUpperCase();
  if (!cleanUtr || cleanUtr === 'DESK-SPOT-PAY' || cleanUtr === 'NOT-PROVIDED') {
    return false;
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('registrations')
      .select('id, utr_number, payment_status')
      .neq('payment_status', 'rejected')
      .ilike('utr_number', cleanUtr)
      .limit(1);

    if (error) {
      console.error('Supabase checkUtrExists error:', error);
      throw new Error('Failed to verify UTR uniqueness');
    }

    return Array.isArray(data) && data.length > 0;
  }

  const store = getStore();
  return store.some(
    (reg) =>
      reg.paymentStatus !== 'rejected' &&
      (reg.utrNumber || '').trim().toUpperCase() === cleanUtr
  );
}

export async function getRegistrationById(id: string): Promise<Registration | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('registrations')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Supabase getRegistrationById error:', error);
      throw new Error('Failed to fetch registration');
    }

    return data ? rowToRegistration(data as SupabaseRegistrationRow) : null;
  }

  const store = getStore();
  return store.find((r) => r.id === id) || null;
}

export async function createRegistration(
  input: Omit<Registration, 'id' | 'createdAt'>
): Promise<Registration> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newRegistration: Registration = {
    ...input,
    id: `ARH-27-${randomSuffix}`,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('registrations')
      .insert({
        id: newRegistration.id,
        name: newRegistration.name,
        email: newRegistration.email,
        phone: newRegistration.phone,
        college: newRegistration.college,
        department: newRegistration.department,
        year: newRegistration.year,
        roll_no: newRegistration.rollNo,
        event_id: newRegistration.eventId,
        event_name: newRegistration.eventName,
        event_category: newRegistration.eventCategory,
        team_name: newRegistration.teamName || null,
        team_members: newRegistration.teamMembers || [],
        amount: newRegistration.amount,
        payment_status: newRegistration.paymentStatus,
        utr_number: newRegistration.utrNumber,
        payment_screenshot: newRegistration.paymentScreenshot || null,
        scanner_id: newRegistration.scannerId || null,
        scanner_label: newRegistration.scannerLabel || null,
        notes: newRegistration.notes || null,
        created_at: newRegistration.createdAt,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('DUPLICATE_UTR');
      }
      console.error('Supabase createRegistration error:', error);
      throw new Error('Failed to save registration to database');
    }

    return rowToRegistration(data as SupabaseRegistrationRow);
  }

  const store = getStore();
  store.unshift(newRegistration);
  memoryRegistrations = store;
  saveToFile(store);

  return newRegistration;
}

export async function updateRegistrationStatus(
  id: string,
  status: 'pending' | 'verified' | 'rejected',
  notes?: string
): Promise<Registration | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const updatePayload: { payment_status: 'pending' | 'verified' | 'rejected'; notes?: string | null } = {
      payment_status: status,
    };
    if (notes !== undefined) {
      updatePayload.notes = notes.trim() || null;
    }

    const { data, error } = await supabase
      .from('registrations')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Supabase updateRegistrationStatus error:', error);
      throw new Error('Failed to update registration status');
    }

    return data ? rowToRegistration(data as SupabaseRegistrationRow) : null;
  }

  const store = getStore();
  const index = store.findIndex((r) => r.id === id);
  if (index === -1) return null;

  store[index].paymentStatus = status;
  if (notes !== undefined) {
    store[index].notes = notes.trim() || undefined;
  }
  memoryRegistrations = store;
  saveToFile(store);

  return store[index];
}

export async function deleteRegistration(id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('registrations')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      console.error('Supabase deleteRegistration error:', error);
      throw new Error('Failed to delete registration');
    }

    return Array.isArray(data) && data.length > 0;
  }

  const store = getStore();
  const index = store.findIndex((r) => r.id === id);
  if (index === -1) return false;

  store.splice(index, 1);
  memoryRegistrations = store;
  saveToFile(store);

  return true;
}

export async function getAdminStats(): Promise<AdminStats> {
  const regs = await getRegistrations();

  const totalRegistrations = regs.length;

  const totalParticipants = regs.reduce((sum, r) => {
    const teamCount = r.teamMembers && r.teamMembers.length > 0 ? r.teamMembers.length : 1;
    return sum + teamCount;
  }, 0);

  const totalRevenue = regs
    .filter((r) => r.paymentStatus === 'verified')
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  const verifiedCount = regs.filter((r) => r.paymentStatus === 'verified').length;
  const pendingCount = regs.filter((r) => r.paymentStatus === 'pending').length;
  const rejectedCount = regs.filter((r) => r.paymentStatus === 'rejected').length;

  const technicalCount = regs.filter((r) => r.eventCategory === 'technical').length;
  const nonTechnicalCount = regs.filter((r) => r.eventCategory === 'non-technical').length;

  const eventBreakdown = EVENTS.map((event) => {
    const eventRegs = regs.filter((r) => r.eventId === event.id);
    const count = eventRegs.length;
    const revenue = eventRegs
      .filter((r) => r.paymentStatus === 'verified')
      .reduce((sum, r) => sum + r.amount, 0);

    return {
      eventId: event.id,
      eventName: event.name,
      category: event.category as EventCategory,
      count,
      revenue,
    };
  });

  return {
    totalRegistrations,
    totalParticipants,
    totalRevenue,
    verifiedCount,
    pendingCount,
    rejectedCount,
    technicalCount,
    nonTechnicalCount,
    eventBreakdown,
  };
}

export async function verifyRegistrationPin(pin: string): Promise<{
  id: string;
  name: string;
  eventId: string;
  eventName: string;
} | null> {
  const cleanPin = (pin || '').replace(/\D/g, '');
  if (cleanPin.length !== 6) return null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    // Select only minimal fields needed for PIN matching (skips heavy payment_screenshot)
    const { data, error } = await supabase
      .from('registrations')
      .select('id, name, phone, event_id, event_name, team_members, payment_status')
      .neq('payment_status', 'rejected')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase verifyRegistrationPin error:', error);
      return null;
    }

    for (const row of (data || []) as Array<{
      id: string;
      name: string;
      phone: string;
      event_id: string;
      event_name: string;
      team_members: TeamMember[] | null;
      payment_status: string;
    }>) {
      const cleanPhone = (row.phone || '').replace(/\D/g, '');
      const leadMatch = cleanPhone.length >= 6 && cleanPhone.slice(-6) === cleanPin;

      const matchedMember = (Array.isArray(row.team_members) ? row.team_members : []).find((m) => {
        const mPhone = (m.phone || '').replace(/\D/g, '');
        return mPhone.length >= 6 && mPhone.slice(-6) === cleanPin;
      });

      if (leadMatch || matchedMember) {
        return {
          id: row.id,
          name: leadMatch ? row.name : matchedMember?.name || row.name,
          eventId: row.event_id,
          eventName: row.event_name,
        };
      }
    }

    return null;
  }

  const regs = await getRegistrations();

  for (const reg of regs) {
    if (reg.paymentStatus === 'rejected') continue;

    const cleanPhone = (reg.phone || '').replace(/\D/g, '');
    const leadMatch = cleanPhone.length >= 6 && cleanPhone.slice(-6) === cleanPin;

    const matchedMember = (reg.teamMembers || []).find((m) => {
      const mPhone = (m.phone || '').replace(/\D/g, '');
      return mPhone.length >= 6 && mPhone.slice(-6) === cleanPin;
    });

    if (leadMatch || matchedMember) {
      return {
        id: reg.id,
        name: leadMatch ? reg.name : matchedMember?.name || reg.name,
        eventId: reg.eventId,
        eventName: reg.eventName,
      };
    }
  }

  return null;
}
