import { NextRequest, NextResponse } from 'next/server';
import { verifyRegistrationPin } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pin = String(body?.pin || '').replace(/\D/g, '');

    if (pin.length !== 6) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a valid 6-digit PIN (last 6 digits of your registered mobile number).',
        },
        { status: 400 }
      );
    }

    const participant = await verifyRegistrationPin(pin);
    if (!participant) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid PIN. Enter the last 6 digits of a registered Lead or Team Member mobile number.',
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      participant,
    });
  } catch (error) {
    console.error('Error verifying chat PIN:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify PIN' },
      { status: 500 }
    );
  }
}
