import { NextRequest } from 'next/server';
import { subscribeChatUpdates } from '@/lib/chatDb';
import { verifyRegistrationPin } from '@/lib/db';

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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const pin = searchParams.get('pin') || '';
  const adminToken = searchParams.get('admin') || '';

  const isAdmin = VALID_ADMIN_PASSWORDS.has(adminToken.trim());
  const verifiedUser = !isAdmin && pin ? await verifyRegistrationPin(pin) : null;

  if (!isAdmin && !verifiedUser) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;

      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };

      // Confirm live connection immediately
      safeEnqueue(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

      const unsubscribe = subscribeChatUpdates((event) => {
        safeEnqueue(`data: ${JSON.stringify(event)}\n\n`);
      });

      const heartbeat = setInterval(() => {
        safeEnqueue(`: keepalive\n\n`);
      }, 20000);

      request.signal.addEventListener('abort', () => {
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
