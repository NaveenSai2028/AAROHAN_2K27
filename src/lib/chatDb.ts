import fs from 'fs';
import path from 'path';
import { ChatMessage } from './types';
import { EVENTS } from '@/data/events';
import { getSupabaseAdmin } from './supabaseAdmin';

export type ChatStreamEvent =
  | { type: 'created'; message: ChatMessage }
  | { type: 'deleted'; id: string };

type ChatListener = (event: ChatStreamEvent) => void;

const globalForChat = globalThis as unknown as {
  __aarohanChatMessages?: ChatMessage[] | null;
  __aarohanChatListeners?: Set<ChatListener>;
  __aarohanChatSeeded?: boolean;
};

if (!globalForChat.__aarohanChatListeners) {
  globalForChat.__aarohanChatListeners = new Set<ChatListener>();
}

const DATA_DIR = path.join(process.cwd(), 'data');
const CHAT_FILE = path.join(DATA_DIR, 'chat_messages.json');

interface SupabaseChatRow {
  id: string;
  channel_id: string;
  sender_name: string;
  sender_role: 'ADMIN' | 'SPOC';
  content: string;
  attachment_image: string | null;
  attachment_name: string | null;
  is_pinned: boolean;
  created_at: string;
}

function rowToChatMessage(row: SupabaseChatRow): ChatMessage {
  return {
    id: row.id,
    channelId: row.channel_id,
    senderName: row.sender_name,
    senderRole: row.sender_role,
    content: row.content,
    imageData: row.attachment_image || undefined,
    attachmentName: row.attachment_name || undefined,
    isPinned: row.is_pinned,
    createdAt: row.created_at,
  };
}

export function buildInitialMessages(): ChatMessage[] {
  const baseTime = new Date('2026-12-14T09:00:00+05:30').getTime();

  const seeded: ChatMessage[] = [
    {
      id: 'MSG-ANN-01',
      channelId: 'announcements',
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      isPinned: true,
      content:
        'Welcome to the Official AAROHAN-2K27 Announcements & Event Groups Hub!\n\nDates: 29th & 30th January, 2027\nCentral Registration & Inauguration: APJ Block - Auditorium\nEvent Blocks: Vishveshwarya Block (Rooms 302, 303, 304, 305, 314) & APJ Block (Rooms 110, 111, 210, 211, 310, 311)\n\nAll official schedule updates, room allotments, reporting times, and result notices will be posted here live by the Fest Organizing Committee.',
      createdAt: new Date(baseTime).toISOString(),
    },
    {
      id: 'MSG-ANN-02',
      channelId: 'announcements',
      senderName: 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      content:
        'Special Attraction Alert: AR/VR Gaming Hub is open on BOTH Days (29th & 30th January, 2027) at Vishveshwarya Block - Room 314! Registration fee is ₹50/- (Solo Only). Check the AR/VR Gaming Hub group on the left for live updates.',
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
        `Team Limit: ${ev.teamSize.description}\n` +
        `Registration Fee: ₹${ev.fee}/-${ev.teamSize.max === 1 ? ' (Solo)' : ' fixed per team'}\n` +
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

async function ensureSupabaseChatSeeded() {
  const supabase = getSupabaseAdmin();
  if (!supabase || globalForChat.__aarohanChatSeeded) return;

  const seeds = buildInitialMessages().map((msg) => ({
    id: msg.id,
    channel_id: msg.channelId,
    sender_name: msg.senderName,
    sender_role: msg.senderRole,
    content: msg.content,
    attachment_image: msg.imageData || null,
    attachment_name: msg.attachmentName || null,
    is_pinned: Boolean(msg.isPinned),
    created_at: msg.createdAt,
  }));

  await supabase
    .from('chat_messages')
    .upsert(seeds, { onConflict: 'id', ignoreDuplicates: false });

  const activeGroupIds = new Set(seeds.map((s) => s.id));
  const { data: existingGroupRows } = await supabase
    .from('chat_messages')
    .select('id')
    .like('id', 'MSG-GRP-%');

  const staleIds = (existingGroupRows || [])
    .map((r: { id: string }) => r.id)
    .filter((id: string) => !activeGroupIds.has(id));

  if (staleIds.length > 0) {
    await supabase.from('chat_messages').delete().in('id', staleIds);
  }

  globalForChat.__aarohanChatSeeded = true;
}

export async function getChatMessages(channelId?: string): Promise<ChatMessage[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    await ensureSupabaseChatSeeded();

    let query = supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (channelId) {
      query = query.eq('channel_id', channelId);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Supabase getChatMessages error:', error);
      throw new Error('Failed to load chat messages');
    }

    return (data as SupabaseChatRow[]).map(rowToChatMessage);
  }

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
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const newMsg: ChatMessage = {
    ...input,
    id: `MSG-${Date.now()}-${suffix}`,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        id: newMsg.id,
        channel_id: newMsg.channelId,
        sender_name: newMsg.senderName,
        sender_role: newMsg.senderRole,
        content: newMsg.content,
        attachment_image: newMsg.imageData || null,
        attachment_name: newMsg.attachmentName || null,
        is_pinned: Boolean(newMsg.isPinned),
        created_at: newMsg.createdAt,
      })
      .select('*')
      .single();

    if (error) {
      console.error('Supabase createChatMessage error:', error);
      throw new Error('Failed to save chat message');
    }

    const saved = rowToChatMessage(data as SupabaseChatRow);
    notifyChatListeners({ type: 'created', message: saved });
    return saved;
  }

  const store = getStore();
  store.push(newMsg);
  globalForChat.__aarohanChatMessages = store;
  saveMessagesToFile(store);
  notifyChatListeners({ type: 'created', message: newMsg });

  return newMsg;
}

export async function deleteChatMessage(id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      console.error('Supabase deleteChatMessage error:', error);
      throw new Error('Failed to delete chat message');
    }

    const deleted = Array.isArray(data) && data.length > 0;
    if (deleted) {
      notifyChatListeners({ type: 'deleted', id });
    }
    return deleted;
  }

  const store = getStore();
  const idx = store.findIndex((m) => m.id === id);
  if (idx === -1) return false;

  store.splice(idx, 1);
  globalForChat.__aarohanChatMessages = store;
  saveMessagesToFile(store);
  notifyChatListeners({ type: 'deleted', id });

  return true;
}
