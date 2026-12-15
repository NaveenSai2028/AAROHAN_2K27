import fs from 'fs';
import path from 'path';
import { ChatMessage } from './types';
import { EVENTS } from '@/data/events';

export type ChatStreamEvent =
  | { type: 'created'; message: ChatMessage }
  | { type: 'deleted'; id: string };

type ChatListener = (event: ChatStreamEvent) => void;

const globalForChat = globalThis as unknown as {
  __aarohanChatMessages?: ChatMessage[] | null;
  __aarohanChatListeners?: Set<ChatListener>;
};

if (!globalForChat.__aarohanChatListeners) {
  globalForChat.__aarohanChatListeners = new Set<ChatListener>();
}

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
        'Welcome to the Official AAROHAN-2K27 Announcements & Event Groups Hub!\n\nDates: 22nd & 23rd January, 2027\nCentral Registration & Inauguration: APJ Block - Auditorium\nEvent Blocks: Vishveshwarya Block (Rooms 302, 303, 304, 305, 314) & APJ Block (Rooms 110, 111, 210, 211, 310, 311)\n\nAll official schedule updates, room allotments, reporting times, and result notices will be posted here live by the Fest Organizing Committee.',
      createdAt: new Date(baseTime).toISOString(),
    },
    {
      id: 'MSG-ANN-02',
      channelId: 'announcements',
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      content:
        'Special Attraction Alert: AR/VR Gaming Hub is open on BOTH Days (22nd & 23rd January, 2027) at Vishveshwarya Block - Room 314! Registration fee is ₹50/- per person (Solo Only). Check the AR/VR Gaming Hub group on the left for live updates.',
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
        `Check this group regularly for live room updates, batch schedules, and coordinator uploads.`,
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
  if (!globalForChat.__aarohanChatMessages) {
    globalForChat.__aarohanChatMessages = loadMessagesFromFile();
  }
  return globalForChat.__aarohanChatMessages;
}

function notifyChatListeners(event: ChatStreamEvent): void {
  const listeners = globalForChat.__aarohanChatListeners;
  if (!listeners) return;
  listeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // Ignore stale listener errors
    }
  });
}

export function subscribeChatUpdates(listener: ChatListener): () => void {
  if (!globalForChat.__aarohanChatListeners) {
    globalForChat.__aarohanChatListeners = new Set<ChatListener>();
  }
  globalForChat.__aarohanChatListeners.add(listener);
  return () => {
    globalForChat.__aarohanChatListeners?.delete(listener);
  };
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
  globalForChat.__aarohanChatMessages = store;
  saveMessagesToFile(store);
  notifyChatListeners({ type: 'created', message: newMsg });

  return newMsg;
}

export async function deleteChatMessage(id: string): Promise<boolean> {
  const store = getStore();
  const idx = store.findIndex((m) => m.id === id);
  if (idx === -1) return false;

  store.splice(idx, 1);
  globalForChat.__aarohanChatMessages = store;
  saveMessagesToFile(store);
  notifyChatListeners({ type: 'deleted', id });

  return true;
}
