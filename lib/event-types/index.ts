import type { EventType } from '../../src/types/wedding';
import type { EventTypeProfile } from './types';
import { weddingProfile } from './wedding';
import { xvProfile } from './xv';
import { baptismProfile } from './baptism';
import { babyShowerProfile } from './babyShower';
import { graduationProfile } from './graduation';
import { corporateProfile } from './corporate';

export type { EventTypeProfile, EventRouteSegment } from './types';

// Spec 34 — una sola fuente de verdad por tipo de evento.
export const EVENT_TYPES: Record<EventType, EventTypeProfile> = {
  wedding: weddingProfile,
  xv: xvProfile,
  baptism: baptismProfile,
  baby_shower: babyShowerProfile,
  graduation: graduationProfile,
  corporate: corporateProfile,
};

export function isEventType(value: unknown): value is EventType {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(EVENT_TYPES, value);
}

// Ausente o desconocido = 'wedding': así ningún documento existente cambia de comportamiento.
export function getEventType(data: { eventType?: unknown } | null | undefined): EventType {
  const value = data?.eventType;
  return isEventType(value) ? value : 'wedding';
}

export function getEventProfile(type: EventType): EventTypeProfile {
  return EVENT_TYPES[type];
}

export function isEventTypeEnabled(type: EventType): boolean {
  return EVENT_TYPES[type].enabled;
}

// Spec 35 — segmentos de ruta pública, en el orden de EVENT_TYPES ('wedding' primero).
export const EVENT_SEGMENTS: readonly string[] = Object.values(EVENT_TYPES).map((p) => p.routeSegment);

export function segmentToEventType(segment: string): EventType | null {
  const found = Object.values(EVENT_TYPES).find((p) => p.routeSegment === segment);
  return found ? found.type : null;
}
