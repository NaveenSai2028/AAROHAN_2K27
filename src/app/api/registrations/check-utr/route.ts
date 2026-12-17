import { NextRequest, NextResponse } from 'next/server';
import { getRegistrations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawUtr = (searchParams.get('utr') || '').trim().toUpperCase();

    if (!rawUtr || rawUtr === 'DESK-SPOT-PAY' || rawUtr === 'NOT-PROVIDED') {
      return NextResponse.json({ success: true, exists: false });
    }

    const registrations = await getRegistrations();
    const exists = registrations.some(
      (reg) =>
        reg.paymentStatus !== 'rejected' &&
        (reg.utrNumber || '').trim().toUpperCase() === rawUtr
    );

    return NextResponse.json({ success: true, exists });
  } catch (err) {
    console.error('GET /api/registrations/check-utr error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to verify UTR uniqueness' },
      { status: 500 }
    );
  }
}
