import { NextRequest, NextResponse } from 'next/server';
import { createRegistration, getRegistrations, getAdminStats, checkUtrExists } from '@/lib/db';
import { getFestConfig } from '@/lib/configDb';
import { getEffectiveEventScanner } from '@/lib/festConfigShared';
import { sendRegistrationEmail, sendRegistrationEmailForRecord } from '@/lib/brevo';
import { EVENTS } from '@/data/events';
import { EventCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const withStats = searchParams.get('stats') === 'true';

    const registrations = await getRegistrations();

    if (withStats) {
      const stats = await getAdminStats();
      return NextResponse.json({
        success: true,
        registrations,
        stats,
      });
    }

    return NextResponse.json({
      success: true,
      registrations,
    });
  } catch (error) {
    console.error('Error fetching registrations:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve registrations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      phone,
      college,
      department,
      year,
      rollNo,
      eventId,
      teamName,
      teamMembers,
      utrNumber,
      paymentScreenshot,
      scannerId,
      scannerLabel,
      notes,
      skipInitialEmail,
    } = body;

    // Basic validation
    if (!name || !email || !phone || !college || !department || !year || !rollNo || !eventId) {
      return NextResponse.json(
        { success: false, error: 'Please fill in all required contact and academic fields.' },
        { status: 400 }
      );
    }

    // Match event
    const event = EVENTS.find((e) => e.id === eventId);
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Selected event does not exist.' },
        { status: 400 }
      );
    }

    // Fixed team fee (remains same even for fewer members) or per-person fee
    const memberCount = (teamMembers && teamMembers.length > 0) ? teamMembers.length : 1;
    const calculatedAmount =
      event.feeType === 'per_team' ? event.fee : memberCount * event.fee;

    // Validate & enforce unique 12-character UTR (admin desk spot payments bypass duplicate check)
    const cleanUtr = typeof utrNumber === 'string' ? utrNumber.trim().toUpperCase() : '';
    if (!cleanUtr || cleanUtr === 'NOT-PROVIDED') {
      return NextResponse.json(
        { success: false, error: 'Please enter the 12-digit UPI Transaction ID / UTR Number.' },
        { status: 400 }
      );
    }

    if (cleanUtr !== 'DESK-SPOT-PAY') {
      if (!/^[A-Z0-9]{12}$/.test(cleanUtr)) {
        await sendRegistrationEmail({
          scenario: 'invalid_utr',
          toEmail: email.trim().toLowerCase(),
          toName: name.trim(),
          eventId: event.id,
          eventName: event.name,
          amount: calculatedAmount,
          utrNumber: cleanUtr,
          phone: phone.trim(),
          issueReason: `Your registration could not be submitted because the UTR code entered (${cleanUtr}) must be exactly 12 alphanumeric digits/characters (entered ${cleanUtr.length}).`,
        });

        return NextResponse.json(
          {
            success: false,
            error: `UTR number must be exactly 12 alphanumeric characters (got ${cleanUtr.length}).`,
          },
          { status: 400 }
        );
      }

      const duplicateUtr = await checkUtrExists(cleanUtr);

      if (duplicateUtr) {
        await sendRegistrationEmail({
          scenario: 'duplicate_upi',
          toEmail: email.trim().toLowerCase(),
          toName: name.trim(),
          eventId: event.id,
          eventName: event.name,
          amount: calculatedAmount,
          utrNumber: cleanUtr,
          phone: phone.trim(),
          issueReason: `Your submission was blocked because the 12-digit UTR number (${cleanUtr}) has already been used for another AAROHAN-2K27 registration.`,
        });

        return NextResponse.json(
          {
            success: false,
            error:
              'This 12-digit UTR number has already been submitted for a registration. Same UTR cannot be reused.',
          },
          { status: 409 }
        );
      }
    }

    const festConfig = await getFestConfig();
    const activeScanner = getEffectiveEventScanner(festConfig, event.id);

    const newReg = await createRegistration({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      college: college.trim(),
      department: department.trim(),
      year: year.trim(),
      rollNo: rollNo.trim().toUpperCase(),
      eventId: event.id,
      eventName: event.name,
      eventCategory: event.category as EventCategory,
      teamName: teamName ? teamName.trim() : undefined,
      teamMembers: Array.isArray(teamMembers) ? teamMembers : [],
      amount: calculatedAmount,
      paymentStatus: 'pending',
      utrNumber: cleanUtr,
      paymentScreenshot: paymentScreenshot || undefined,
      scannerId:
        typeof scannerId === 'string' && scannerId.trim()
          ? scannerId.trim()
          : activeScanner.scannerId,
      scannerLabel:
        typeof scannerLabel === 'string' && scannerLabel.trim()
          ? scannerLabel.trim()
          : activeScanner.label,
      notes: notes ? notes.trim() : undefined,
    });

    const emailResult = skipInitialEmail
      ? { sent: false, reason: 'SKIPPED_BY_ADMIN_VERIFY' }
      : await sendRegistrationEmailForRecord(newReg, 'registered_pending');

    return NextResponse.json(
      {
        success: true,
        registration: newReg,
        emailResult,
        message: 'Registration created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'DUPLICATE_UTR') {
      return NextResponse.json(
        {
          success: false,
          error:
            'This 12-digit UTR number has already been submitted for a registration. Same UTR cannot be reused.',
        },
        { status: 409 }
      );
    }
    console.error('Error creating registration:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit registration' },
      { status: 500 }
    );
  }
}
