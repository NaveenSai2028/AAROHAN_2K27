import fs from 'fs';
import path from 'path';
import { Registration, AdminStats, EventCategory } from './types';
import { EVENTS } from '@/data/events';

// In-memory store (shared across serverless requests in same instance)
let memoryRegistrations: Registration[] | null = null;

// File path for local persistent storage
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');

// Initial seed data with realistic registrations from Mother Theresa Institute & surrounding engineering colleges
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
      { name: 'V. Naveen Kumar', phone: '9848099887', rollNo: '23MT1A0556' }
    ],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR412093847291',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    notes: 'Paid via PhonePe - Verified by Accounts desk',
  },
  {
    id: 'ARH-26-8045',
    name: 'P. Bhavana Reddy',
    email: 'bhavana.reddy@gmail.com',
    phone: '9700144556',
    college: 'Sreenivasa Institute of Technology and Management Studies (SITAMS)',
    department: 'Artificial Intelligence & Data Science',
    year: '4th Year',
    rollNo: '21SIT0512',
    eventId: 'ai-visual-generation',
    eventName: 'AI Visual Generation',
    eventCategory: 'technical',
    teamMembers: [],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR412884729102',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    notes: 'Google Pay transaction confirmed',
  },
  {
    id: 'ARH-26-8091',
    name: 'D. Vinay Kumar',
    email: 'vinaykumar.d@mtiet.edu.in',
    phone: '9502033445',
    college: 'Mother Theresa Institute of Engineering and Technology',
    department: 'Electronics & Communication Engineering',
    year: '2nd Year',
    rollNo: '24MT1A0419',
    eventId: 'treasure-hunt',
    eventName: 'Treasure Hunt',
    eventCategory: 'non-technical',
    teamName: 'Shadow Hunters',
    teamMembers: [
      { name: 'D. Vinay Kumar', phone: '9502033445', rollNo: '24MT1A0419' },
      { name: 'M. Harish', phone: '9502011223', rollNo: '24MT1A0433' },
      { name: 'R. Gopi', phone: '9502088776', rollNo: '24MT1A0408' },
      { name: 'S. Tharun', phone: '9502044551', rollNo: '24MT1A0452' }
    ],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR413992817263',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'ARH-26-8114',
    name: 'M. Shiva Shankar',
    email: 'shivashankar@gmail.com',
    phone: '8008033441',
    college: 'Kuppam Engineering College (KEC)',
    department: 'Mechanical Engineering',
    year: '3rd Year',
    rollNo: '23KEC0311',
    eventId: 'free-fire',
    eventName: 'Free Fire',
    eventCategory: 'non-technical',
    teamName: 'GodLike Squad',
    teamMembers: [
      { name: 'M. Shiva Shankar', phone: '8008033441', rollNo: '23KEC0311' },
      { name: 'T. Charan', phone: '8008033442', rollNo: '23KEC0312' },
      { name: 'K. Balaji', phone: '8008033443', rollNo: '23KEC0313' },
      { name: 'P. Sanjay', phone: '8008033444', rollNo: '23KEC0314' }
    ],
    amount: 100,
    paymentStatus: 'pending',
    utrNumber: 'UTR414002938174',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    notes: 'Awaiting UTR payment confirmation',
  },
  {
    id: 'ARH-26-8150',
    name: 'G. Tharun Kumar',
    email: 'tharun.g@mtiet.edu.in',
    phone: '8919022334',
    college: 'Mother Theresa Institute of Engineering and Technology',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    rollNo: '23MT1A0518',
    eventId: 'project-expo',
    eventName: 'Project Expo',
    eventCategory: 'technical',
    teamName: 'AgroSense AI',
    teamMembers: [
      { name: 'G. Tharun Kumar', phone: '8919022334', rollNo: '23MT1A0518' },
      { name: 'A. Divya', phone: '8919055443', rollNo: '23MT1A0504' },
      { name: 'N. Rajesh', phone: '8919077665', rollNo: '23MT1A0539' }
    ],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR414110928374',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'ARH-26-8188',
    name: 'R. Pradeep',
    email: 'pradeep.r@gmail.com',
    phone: '8897044332',
    college: 'Sri Venkateswara College of Engineering (SVCE Tirupati)',
    department: 'Electronics & Communication Engineering',
    year: '4th Year',
    rollNo: '21SVC0432',
    eventId: 'cinema-quiz',
    eventName: 'Cinema Quiz',
    eventCategory: 'non-technical',
    teamName: 'Blockbuster Boys',
    teamMembers: [
      { name: 'R. Pradeep', phone: '8897044332', rollNo: '21SVC0432' },
      { name: 'K. Mahesh', phone: '8897088990', rollNo: '21SVC0455' }
    ],
    amount: 100,
    paymentStatus: 'verified',
    utrNumber: 'UTR414229102938',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  }
];

// Helper to ensure file exists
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

// Memory singleton initialized on first use
function getStore(): Registration[] {
  if (!memoryRegistrations) {
    memoryRegistrations = loadFromFile();
  }
  return memoryRegistrations;
}

export async function getRegistrations(): Promise<Registration[]> {
  const store = getStore();
  // Return descending by creation date
  return [...store].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getRegistrationById(id: string): Promise<Registration | null> {
  const store = getStore();
  return store.find((r) => r.id === id) || null;
}

export async function createRegistration(
  input: Omit<Registration, 'id' | 'createdAt'>
): Promise<Registration> {
  const store = getStore();
  
  // Generate distinct ID like ARH-26-XXXX
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newRegistration: Registration = {
    ...input,
    id: `ARH-27-${randomSuffix}`,
    createdAt: new Date().toISOString(),
  };

  store.unshift(newRegistration);
  memoryRegistrations = store;
  saveToFile(store);

  return newRegistration;
}

export async function updateRegistrationStatus(
  id: string,
  status: 'pending' | 'verified' | 'rejected'
): Promise<Registration | null> {
  const store = getStore();
  const index = store.findIndex((r) => r.id === id);
  if (index === -1) return null;

  store[index].paymentStatus = status;
  memoryRegistrations = store;
  saveToFile(store);

  return store[index];
}

export async function deleteRegistration(id: string): Promise<boolean> {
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
  
  // Total participants counts individual head counts (lead participant + team members)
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

  // Breakdown per event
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
  const cleanPin = (pin || '').trim().toUpperCase();
  if (cleanPin.length !== 6) return null;

  const regs = await getRegistrations();

  for (const reg of regs) {
    const cleanUtr = (reg.utrNumber || '').replace(/\s+/g, '').toUpperCase();
    const utrLast6 = cleanUtr.length >= 6 && cleanUtr !== 'NOT-PROVIDED' ? cleanUtr.slice(-6) : '';

    const cleanPhone = (reg.phone || '').replace(/\D/g, '');
    const phoneLast6 = cleanPhone.length >= 6 ? cleanPhone.slice(-6) : '';

    const teammateMatch = (reg.teamMembers || []).some((m) => {
      const mPhone = (m.phone || '').replace(/\D/g, '');
      return mPhone.length >= 6 && mPhone.slice(-6) === cleanPin;
    });

    if (
      (utrLast6 && utrLast6 === cleanPin) ||
      (phoneLast6 && phoneLast6 === cleanPin) ||
      teammateMatch
    ) {
      return {
        id: reg.id,
        name: reg.name,
        eventId: reg.eventId,
        eventName: reg.eventName,
      };
    }
  }

  return null;
}
