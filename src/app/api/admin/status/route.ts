import { NextRequest, NextResponse } from 'next/server';
import { updateRegistrationStatus } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { id, status } = await request.json();

    if (!id || !['pending', 'verified', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid ID or status value' },
        { status: 400 }
      );
    }

    const updated = await updateRegistrationStatus(id, status);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Registration not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      registration: updated,
    });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error updating status' },
      { status: 500 }
    );
  }
}
