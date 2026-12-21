import { NextRequest, NextResponse } from 'next/server';
import { checkUtrExists } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawUtr = (searchParams.get('utr') || '').trim().toUpperCase();

    if (!rawUtr || rawUtr === 'DESK-SPOT-PAY' || rawUtr === 'NOT-PROVIDED') {
      return NextResponse.json({ success: true, exists: false });
    }

    const exists = await checkUtrExists(rawUtr);

    return NextResponse.json({ success: true, exists });
  } catch (err) {
    console.error('GET /api/registrations/check-utr error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to verify UTR uniqueness' },
      { status: 500 }
    );
  }
}
