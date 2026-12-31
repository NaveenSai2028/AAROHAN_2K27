import { NextRequest, NextResponse } from 'next/server';
import { getFestConfig, saveFestConfig } from '@/lib/configDb';
import { getEffectiveEventScanner } from '@/lib/festConfigShared';
import { getRegistrations } from '@/lib/db';
import { EVENTS } from '@/data/events';
import { EventCoordinator, EventScannerConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

export interface ScannerHistoryItem {
  scannerId: string;
  scannerLabel: string;
  totalPayments: number;
  verifiedPayments: number;
  pendingPayments: number;
  totalAmount: number;
  verifiedAmount: number;
  isActive: boolean;
}

export interface EventScannerStats {
  eventId: string;
  activeScannerId: string;
  activeScannerLabel: string;
  activePaymentsCount: number;
  activeVerifiedCount: number;
  activePendingCount: number;
  activeAmountTotal: number;
  totalEventPaymentsCount: number;
  totalEventAmount: number;
  rejectedCount: number;
  scannerBreakdown: ScannerHistoryItem[];
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeStats = searchParams.get('includeStats') === 'true';

    const config = await getFestConfig();

    if (!includeStats) {
      return NextResponse.json({ success: true, config });
    }

    const registrations = await getRegistrations();
    const scannerStats: Record<string, EventScannerStats> = {};

    for (const ev of EVENTS) {
      const activeScanner = getEffectiveEventScanner(config, ev.id);
      const evRegs = registrations.filter((r) => r.eventId === ev.id);
      const activeRegs = evRegs.filter((r) => r.paymentStatus !== 'rejected');
      const rejectedCount = evRegs.filter((r) => r.paymentStatus === 'rejected').length;

      const byScanner = new Map<string, ScannerHistoryItem>();

      // Ensure currently active scanner always appears in breakdown
      byScanner.set(activeScanner.scannerId, {
        scannerId: activeScanner.scannerId,
        scannerLabel: activeScanner.label,
        totalPayments: 0,
        verifiedPayments: 0,
        pendingPayments: 0,
        totalAmount: 0,
        verifiedAmount: 0,
        isActive: true,
      });

      for (const r of activeRegs) {
        // Group legacy/untagged rows with this event's default scanner
        const scId = r.scannerId || `DEFAULT-${ev.id}`;
        const scLabel =
          r.scannerLabel ||
          (scId === activeScanner.scannerId
            ? activeScanner.label
            : `${ev.name} Default QR`);

        const existing = byScanner.get(scId) || {
          scannerId: scId,
          scannerLabel: scLabel,
          totalPayments: 0,
          verifiedPayments: 0,
          pendingPayments: 0,
          totalAmount: 0,
          verifiedAmount: 0,
          isActive: scId === activeScanner.scannerId,
        };

        existing.totalPayments += 1;
        existing.totalAmount += r.amount || 0;
        if (r.paymentStatus === 'verified') {
          existing.verifiedPayments += 1;
          existing.verifiedAmount += r.amount || 0;
        } else if (r.paymentStatus === 'pending') {
          existing.pendingPayments += 1;
        }

        byScanner.set(scId, existing);
      }

      const activeBucket = byScanner.get(activeScanner.scannerId)!;

      scannerStats[ev.id] = {
        eventId: ev.id,
        activeScannerId: activeScanner.scannerId,
        activeScannerLabel: activeScanner.label,
        activePaymentsCount: activeBucket.totalPayments,
        activeVerifiedCount: activeBucket.verifiedPayments,
        activePendingCount: activeBucket.pendingPayments,
        activeAmountTotal: activeBucket.totalAmount,
        totalEventPaymentsCount: activeRegs.length,
        totalEventAmount: activeRegs.reduce((sum, r) => sum + (r.amount || 0), 0),
        rejectedCount,
        scannerBreakdown: Array.from(byScanner.values()),
      };
    }

    return NextResponse.json({ success: true, config, scannerStats });
  } catch (err) {
    console.error('GET /api/config error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load fest configuration' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };

    if (action === 'update_faculty') {
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const role = String(body.role || 'Faculty Coordinator').trim();

      if (!name || !phone) {
        return NextResponse.json(
          { success: false, error: 'Faculty Coordinator name and phone are required.' },
          { status: 400 }
        );
      }

      const updated = await saveFestConfig((curr) => ({
        ...curr,
        facultyCoordinator: { name, phone, role },
      }));

      return NextResponse.json({ success: true, config: updated });
    }

    if (action === 'update_event_details') {
      const eventId = String(body.eventId || '').trim();
      const ev = EVENTS.find((e) => e.id === eventId);
      if (!ev) {
        return NextResponse.json(
          { success: false, error: 'Invalid event ID.' },
          { status: 400 }
        );
      }

      const venue = String(body.venue || '').trim();
      const rawCoords = Array.isArray(body.coordinators) ? body.coordinators : [];
      const cleanCoords: EventCoordinator[] = rawCoords
        .map((c: Partial<EventCoordinator>) => ({
          name: String(c?.name || '').trim(),
          phone: String(c?.phone || '').trim(),
          role: String(c?.role || 'SPOC').trim() || 'SPOC',
        }))
        .filter((c: EventCoordinator) => c.name.length > 0 && c.phone.length > 0);

      if (!venue) {
        return NextResponse.json(
          { success: false, error: 'Event venue/location cannot be empty.' },
          { status: 400 }
        );
      }

      if (cleanCoords.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Please include at least one Event SPOC with name and phone.' },
          { status: 400 }
        );
      }

      const updated = await saveFestConfig((curr) => ({
        ...curr,
        eventOverrides: {
          ...curr.eventOverrides,
          [eventId]: {
            ...(curr.eventOverrides[eventId] || { eventId }),
            eventId,
            venue,
            coordinators: cleanCoords,
          },
        },
      }));

      return NextResponse.json({ success: true, config: updated });
    }

    if (action === 'update_scanner') {
      const eventId = String(body.eventId || '').trim();
      const ev = EVENTS.find((e) => e.id === eventId);
      if (!ev) {
        return NextResponse.json(
          { success: false, error: 'Invalid event ID.' },
          { status: 400 }
        );
      }

      const imageData = String(body.imageData || '').trim();
      const label = String(body.label || `${ev.name} Payment QR`).trim();
      const upiId = typeof body.upiId === 'string' ? body.upiId.trim() : undefined;
      const keepScannerId = Boolean(body.keepScannerId);

      if (!imageData) {
        return NextResponse.json(
          { success: false, error: 'Please upload a scanner QR image.' },
          { status: 400 }
        );
      }

      const updated = await saveFestConfig((curr) => {
        const existingOverride = curr.eventOverrides[eventId] || { eventId };
        const existingScanner = existingOverride.scanner;
        const nextScanner: EventScannerConfig = {
          scannerId:
            keepScannerId && existingScanner?.scannerId
              ? existingScanner.scannerId
              : `SCN-${eventId}-${Date.now()}`,
          label,
          imageData,
          upiId: upiId || undefined,
          updatedAt: new Date().toISOString(),
        };

        return {
          ...curr,
          eventOverrides: {
            ...curr.eventOverrides,
            [eventId]: {
              ...existingOverride,
              eventId,
              scanner: nextScanner,
            },
          },
        };
      });

      return NextResponse.json({ success: true, config: updated });
    }

    if (action === 'reset_scanner') {
      const eventId = String(body.eventId || '').trim();
      const updated = await saveFestConfig((curr) => {
        const existingOverride = curr.eventOverrides[eventId];
        if (!existingOverride) return curr;
        const { scanner: _removed, ...restOverride } = existingOverride;
        return {
          ...curr,
          eventOverrides: {
            ...curr.eventOverrides,
            [eventId]: restOverride,
          },
        };
      });

      return NextResponse.json({ success: true, config: updated });
    }

    return NextResponse.json(
      { success: false, error: 'Unsupported config action.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('POST /api/config error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update fest configuration' },
      { status: 500 }
    );
  }
}
