import fs from 'fs';
import path from 'path';
import { ChatMessage } from './types';
import { EVENTS } from '@/data/events';

let memoryMessages: ChatMessage[] | null = null;

const DATA_DIR = path.join(process.cwd(), 'data');
const CHAT_FILE = path.join(DATA_DIR, 'chat_messages.json');

function buildInitialMessages(): ChatMessage[] {
  const baseTime = new Date('2026-12-14T09:00:00+05:30').getTime();

  const seeded: ChatMessage[] = [
    {
      id: 'MSG-ANN-01',
      channelId: 'announcements',
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      isPinned: true,
      content:
        'Welcome to the Official AAROHAN-2K27 Announcements & Event Groups Hub!\n\nDates: 21st & 22nd January, 2027\nVenue: Mother Theresa Institute of Engineering and Technology (UGC-Autonomous), Melumoi (Post), Palamaner-517408.\n\nAll official schedule updates, room allotments, reporting times, and result notices will be posted here by the Fest Organizing Committee.',
      createdAt: new Date(baseTime).toISOString(),
    },
    {
      id: 'MSG-ANN-02',
      channelId: 'announcements',
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      content:
        'Special Attraction Alert: AR/VR Gaming Hub is open on BOTH Days (21st & 22nd Jan, 2027) at Visweswaraya Block! Registration fee is ₹50/- per person. Select the AR/VR Gaming Hub group on the left for slot details.',
      createdAt: new Date(baseTime + 3600000).toISOString(),
    },
  ];

  EVENTS.forEach((ev, idx) => {
    const spocText = ev.coordinators
      .map((c) => `${c.name} (${c.phone})`)
      .join(' | ');

    seeded.push({
      id: `MSG-GRP-${ev.id.toUpperCase()}`,
      channelId: ev.id,
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      isPinned: true,
      content:
        `Official ${ev.name} Group\n\n` +
        `Date: ${ev.date}\n` +
        `Timing: ${ev.time}\n` +
        `Venue: ${ev.venue}\n` +
        `Team Size: ${ev.teamSize.description}\n` +
        `Entrance Fee: ₹${ev.fee}/- per person\n` +
        `SPOC Contacts: ${spocText}\n\n` +
        `Check this group regularly for batch schedules, hall numbers, and coordinator uploads.`,
      createdAt: new Date(baseTime + (idx + 2) * 60000).toISOString(),
    });
  });

  return seeded;
}

function loadMessagesFromFile(): ChatMessage[] {
  try {
    if (fs.existsSync(CHAT_FILE)) {
      const raw = fs.readFileSync(CHAT_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read chat messages file, using initial seeds:', err);
  }
  return buildInitialMessages();
}

function saveMessagesToFile(data: ChatMessage[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(CHAT_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not save chat messages to file (common in serverless):', err);
  }
}

function getStore(): ChatMessage[] {
  if (!memoryMessages) {
    memoryMessages = loadMessagesFromFile();
  }
  return memoryMessages;
}

export async function getChatMessages(channelId?: string): Promise<ChatMessage[]> {
  const store = getStore();
  const filtered = channelId
    ? store.filter((m) => m.channelId === channelId)
    : store;

  return [...filtered].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export async function createChatMessage(
  input: Omit<ChatMessage, 'id' | 'createdAt'>
): Promise<ChatMessage> {
  const store = getStore();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const newMsg: ChatMessage = {
    ...input,
    id: `MSG-${Date.now()}-${suffix}`,
    createdAt: new Date().toISOString(),
  };

  store.push(newMsg);
  memoryMessages = store;
  saveMessagesToFile(store);

  return newMsg;
}

export async function deleteChatMessage(id: string): Promise<boolean> {
  const store = getStore();
  const idx = store.findIndex((m) => m.id === id);
  if (idx === -1) return false;

  store.splice(idx, 1);
  memoryMessages = store;
  saveMessagesToFile(store);

  return true;
}
