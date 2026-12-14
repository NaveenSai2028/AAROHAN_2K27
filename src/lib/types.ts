export type EventCategory = 'technical' | 'non-technical';

export interface EventItem {
  id: string;
  name: string;
  category: EventCategory;
  subCategory?: string;
  tagline: string;
  description: string;
  feeType: 'per_head' | 'per_team';
  fee: number; // 50 or 100
  teamSize: {
    min: number;
    max: number;
    description: string;
  };
  date: string;
  time: string;
  venue: string;
  rules: string[];
  rounds: {
    roundNumber: number;
    title: string;
    description: string;
  }[];
  judgingCriteria: string[];
  prizes: {
    first: string;
    second: string;
    third?: string;
    certificate: string;
  };
  coordinators: {
    name: string;
    phone: string;
    role: string;
  }[];
  iconName: string;
  gradient: string;
}

export interface TeamMember {
  name: string;
  phone: string;
  rollNo?: string;
  email?: string;
}

export interface Registration {
  id: string; // e.g. ARH-26-4891
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year: string;
  rollNo: string;
  eventId: string;
  eventName: string;
  eventCategory: EventCategory;
  teamName?: string;
  teamMembers: TeamMember[];
  amount: number;
  paymentStatus: 'pending' | 'verified' | 'rejected';
  utrNumber: string;
  paymentScreenshot?: string; // Base64 data URL
  createdAt: string;
  notes?: string;
}

export interface AdminStats {
  totalRegistrations: number;
  totalParticipants: number;
  totalRevenue: number;
  verifiedCount: number;
  pendingCount: number;
  rejectedCount: number;
  technicalCount: number;
  nonTechnicalCount: number;
  eventBreakdown: {
    eventId: string;
    eventName: string;
    category: EventCategory;
    count: number;
    revenue: number;
  }[];
}

export interface ChatMessage {
  id: string;
  channelId: string; // 'announcements' or event.id
  senderName: string;
  senderRole: 'ADMIN' | 'SPOC';
  content: string;
  imageData?: string; // Base64 image data URL
  attachmentName?: string;
  isPinned?: boolean;
  createdAt: string;
}
