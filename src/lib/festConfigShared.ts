import { EVENTS, FEST_DETAILS } from '@/data/events';
import {
  EventItem,
  EventScannerConfig,
  FacultyCoordinatorConfig,
  FestConfig,
} from '@/lib/types';

export function getDefaultFestConfig(): FestConfig {
  return {
    facultyCoordinator: {
      name: FEST_DETAILS.facultyCoordinator.name,
      phone: FEST_DETAILS.facultyCoordinator.phone,
      role: FEST_DETAILS.facultyCoordinator.role,
    },
    eventOverrides: {},
    updatedAt: new Date(0).toISOString(),
  };
}

export function mergeEventsWithConfig(
  baseEvents: EventItem[],
  config?: FestConfig | null
): EventItem[] {
  if (!config || !config.eventOverrides) return baseEvents;
  return baseEvents.map((ev) => {
    const override = config.eventOverrides[ev.id];
    if (!override) return ev;
    return {
      ...ev,
      venue: override.venue && override.venue.trim() ? override.venue.trim() : ev.venue,
      coordinators:
        Array.isArray(override.coordinators) && override.coordinators.length > 0
          ? override.coordinators
          : ev.coordinators,
    };
  });
}

export function getEffectiveFacultyCoordinator(
  config?: FestConfig | null
): FacultyCoordinatorConfig {
  const fc = config?.facultyCoordinator;
  if (!fc || !fc.name?.trim()) {
    return { ...FEST_DETAILS.facultyCoordinator };
  }
  return {
    name: fc.name.trim(),
    phone: fc.phone?.trim() || FEST_DETAILS.facultyCoordinator.phone,
    role: fc.role?.trim() || FEST_DETAILS.facultyCoordinator.role,
  };
}

export function getEffectiveEventScanner(
  config: FestConfig | null | undefined,
  eventId: string
): EventScannerConfig {
  const custom = config?.eventOverrides?.[eventId]?.scanner;
  if (custom && custom.imageData) {
    return custom;
  }
  const ev = EVENTS.find((e) => e.id === eventId);
  return {
    scannerId: `DEFAULT-${eventId}`,
    label: `${ev?.name || 'Event'} Default QR`,
    imageData: '/payment-scanner.png',
    upiId: FEST_DETAILS.upiId,
    updatedAt: config?.updatedAt || new Date(0).toISOString(),
  };
}
