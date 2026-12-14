import { NextRequest, NextResponse } from 'next/server';
import { getChatMessages, createChatMessage, deleteChatMessage } from '@/lib/chatDb';
import { verifyRegistrationPin } from '@/lib/db';
import { EVENTS } from '@/data/events';

export const dynamic = 'force-dynamic';

const VALID_ADMIN_PASSWORDS = new Set([
  'aarohan2027',
  'aarohan@2027',
  '2027',
  'aarohan2026',
  'aarohan@2026',
  '2026',
  'aarohan-admin-session',
]);

function isAuthorizedAdmin(request: NextRequest): boolean {
  const authToken = request.headers.get('x-admin-auth') || '';
  return VALID_ADMIN_PASSWORDS.has(authToken.trim());
}

export async function GET(request: NextRequest) {
  try {
    const chatPin = request.headers.get('x-chat-pin') || '';
    const isAdmin = isAuthorizedAdmin(request);
    const verifiedUser = !isAdmin && chatPin ? await verifyRegistrationPin(chatPin) : null;

    if (!isAdmin && !verifiedUser) {
      return NextResponse.json(
        { success: false, error: 'Chat locked. Please enter your 6-digit registration PIN.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId') || undefined;
    const messages = await getChatMessages(channelId);

    return NextResponse.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return NextResponse.json(
        { success: false, error: 'Only authorized Admins can post updates or upload details.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { channelId, content, imageData, attachmentName, isPinned, senderName } = body;

    if (!channelId || (!content?.trim() && !imageData)) {
      return NextResponse.json(
        { success: false, error: 'Channel ID and message text or image are required.' },
        { status: 400 }
      );
    }

    const validChannel =
      channelId === 'announcements' || EVENTS.some((ev) => ev.id === channelId);

    if (!validChannel) {
      return NextResponse.json(
        { success: false, error: 'Invalid event group or announcement channel.' },
        { status: 400 }
      );
    }

    const newMessage = await createChatMessage({
      channelId,
      senderName: senderName?.trim() || 'AAROHAN-2K27 Admin',
      senderRole: 'ADMIN',
      content: (content || '').trim(),
      imageData: imageData || undefined,
      attachmentName: attachmentName || undefined,
      isPinned: Boolean(isPinned),
    });

    return NextResponse.json(
      {
        success: true,
        message: newMessage,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating chat message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to post chat message' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return NextResponse.json(
        { success: false, error: 'Admin authorization required to delete messages.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Message ID is required.' },
        { status: 400 }
      );
    }

    const deleted = await deleteChatMessage(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Message not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete chat message' },
      { status: 500 }
    );
  }
}
