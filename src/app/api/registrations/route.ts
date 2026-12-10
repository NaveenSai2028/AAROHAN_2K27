import { NextRequest, NextResponse } from 'next/server';
import { createRegistration, getRegistrations, getAdminStats } from '@/lib/db';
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
      notes,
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

    // Entrance fee per person based on selected event (e.g. ₹100 or ₹50 for AR/VR Gaming Hub)
    const memberCount = (teamMembers && teamMembers.length > 0) ? teamMembers.length : 1;
    const calculatedAmount = memberCount * event.fee;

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
      utrNumber: utrNumber ? utrNumber.trim() : 'NOT-PROVIDED',
      paymentScreenshot: paymentScreenshot || undefined,
      notes: notes ? notes.trim() : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        registration: newReg,
        message: 'Registration created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating registration:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit registration' },
      { status: 500 }
    );
  }
}
