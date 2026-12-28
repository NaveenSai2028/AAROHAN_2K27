import { NextRequest, NextResponse } from 'next/server';
import { updateRegistrationStatus } from '@/lib/db';
import {
  EmailScenario,
  REJECTION_REASON_PRESETS,
  sendRegistrationEmailForRecord,
} from '@/lib/brevo';

export const dynamic = 'force-dynamic';

type RejectionReasonCode = keyof typeof REJECTION_REASON_PRESETS;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      status,
      reasonCode,
      reasonText,
      sendEmail = true,
    } = body as {
      id?: string;
      status?: 'pending' | 'verified' | 'rejected';
      reasonCode?: RejectionReasonCode;
      reasonText?: string;
      sendEmail?: boolean;
    };

    if (!id || !status || !['pending', 'verified', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid ID or status value' },
        { status: 400 }
      );
    }

    let finalNotes: string | undefined;
    if (status === 'verified') {
      finalNotes =
        typeof reasonText === 'string' && reasonText.trim()
          ? reasonText.trim()
          : 'Payment verified & Digital VIP E-Pass confirmed.';
    } else if (status === 'rejected') {
      const preset =
        reasonCode && reasonCode in REJECTION_REASON_PRESETS
          ? REJECTION_REASON_PRESETS[reasonCode].defaultText
          : '';
      finalNotes =
        (typeof reasonText === 'string' && reasonText.trim()) ||
        preset ||
        'Payment verification rejected by Admin Desk.';
    } else if (typeof reasonText === 'string') {
      finalNotes = reasonText.trim();
    }

    const updated = await updateRegistrationStatus(id, status, finalNotes);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Registration not found' },
        { status: 404 }
      );
    }

    let emailResult: { sent: boolean; reason?: string; messageId?: string } = {
      sent: false,
      reason: 'NOT_REQUESTED',
    };

    if (sendEmail && (status === 'verified' || status === 'rejected')) {
      let scenario: EmailScenario = 'verified';
      if (status === 'rejected') {
        scenario =
          reasonCode && reasonCode in REJECTION_REASON_PRESETS
            ? reasonCode
            : 'rejected_custom';
      }
      emailResult = await sendRegistrationEmailForRecord(updated, scenario, finalNotes);
    }

    return NextResponse.json({
      success: true,
      registration: updated,
      emailResult,
    });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error updating status' },
      { status: 500 }
    );
  }
}
