import { NextResponse } from 'next/server';
import { getRegistrations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const registrations = await getRegistrations();

    // CSV Headers
    const headers = [
      'Registration ID',
      'Created At',
      'Participant Name',
      'Email',
      'Phone',
      'College',
      'Department',
      'Year',
      'Roll No',
      'Category',
      'Event Name',
      'Team Name',
      'Team Members Count',
      'Team Members Details',
      'Fee Amount (INR)',
      'Payment Status',
      'UTR Number',
      'Notes',
    ];

    const escapeCsv = (str: string | undefined | null) => {
      if (!str) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = registrations.map((r) => {
      const teamDetailStr = (r.teamMembers || [])
        .map((m, idx) => `${idx + 1}. ${m.name} (${m.phone || 'No phone'}${m.rollNo ? `, ${m.rollNo}` : ''})`)
        .join('; ');

      return [
        escapeCsv(r.id),
        escapeCsv(new Date(r.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })),
        escapeCsv(r.name),
        escapeCsv(r.email),
        escapeCsv(r.phone),
        escapeCsv(r.college),
        escapeCsv(r.department),
        escapeCsv(r.year),
        escapeCsv(r.rollNo),
        escapeCsv(r.eventCategory),
        escapeCsv(r.eventName),
        escapeCsv(r.teamName || 'Solo'),
        escapeCsv(String(r.teamMembers?.length || 1)),
        escapeCsv(teamDetailStr || 'N/A'),
        escapeCsv(String(r.amount)),
        escapeCsv(r.paymentStatus.toUpperCase()),
        escapeCsv(r.utrNumber),
        escapeCsv(r.notes || ''),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="AAROHAN_2K26_Registrations_${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate export' },
      { status: 500 }
    );
  }
}
