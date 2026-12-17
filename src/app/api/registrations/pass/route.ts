import { NextRequest, NextResponse } from 'next/server';
import { getRegistrations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = (searchParams.get('query') || '').trim();

    if (!rawQuery) {
      return NextResponse.json(
        { success: false, error: 'Please enter your Pass ID, 12-digit UTR, or 10-digit Phone Number.' },
        { status: 400 }
      );
    }

    const upperQuery = rawQuery.toUpperCase();
    const digitsOnly = rawQuery.replace(/\D/g, '');
    const registrations = await getRegistrations();

    // Match exact Pass ID (case-insensitive), exact 12-char UTR (excluding desk/unprovided), or exact 10-digit Phone
    const matches = registrations.filter((reg) => {
      const regId = (reg.id || '').trim().toUpperCase();
      const regUtr = (reg.utrNumber || '').trim().toUpperCase();
      const regPhone = (reg.phone || '').replace(/\D/g, '');

      if (regId && regId === upperQuery) return true;
      if (
        regUtr &&
        regUtr !== 'DESK-SPOT-PAY' &&
        regUtr !== 'NOT-PROVIDED' &&
        regUtr === upperQuery
      ) {
        return true;
      }
      if (digitsOnly.length === 10 && regPhone === digitsOnly) return true;

      return false;
    });

    if (matches.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No pass found matching that Pass ID, UTR Number, or Phone Number.',
        },
        { status: 404 }
      );
    }

    // Prefer the most recent non-rejected match, or latest match if all are rejected
    const activeMatch =
      matches.find((m) => m.paymentStatus !== 'rejected') || matches[0];

    // Strip heavy base64 screenshot payload so View Pass lookup stays fast and lightweight
    const { paymentScreenshot: _omitted, ...safePass } = activeMatch;

    return NextResponse.json({
      success: true,
      registration: safePass,
      totalMatches: matches.length,
    });
  } catch (err) {
    console.error('GET /api/registrations/pass error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve E-Pass' },
      { status: 500 }
    );
  }
}
