import type { CorporateData } from '../src/types/wedding';
import { normalizeSearch } from './checkIn';

// Spec 40 — confirmación abierta de un evento de empresa (un solo link para todos). Funciones puras:
// las usan la ruta de servidor (`/api/events/[id]/rsvp`) y el formulario de cada plantilla.

export const CORPORATE_RSVP_LIMITS = { name: 120, area: 80, dietary: 200, message: 600, phone: 30 } as const;

/** Teléfono con al menos 10 dígitos (acepta +, espacios, guiones y paréntesis). */
export function isValidPhone(value: string): boolean {
  return value.replace(/\D/g, '').length >= 10 && /^[+\d\s()-]+$/.test(value.trim());
}

export interface CorporateRsvpInput {
  name: string;
  attending: boolean;
  area?: string;
  dietaryRestrictions?: string;
  message?: string;
  phone?: string;
  /** guestId recordado por el dispositivo: si existe en el evento, se actualiza ese invitado. */
  guestId?: string;
  lang?: 'es' | 'en';
}

export type CorporateRsvpError = 'invalid_name' | 'invalid_attending' | 'invalid_phone' | 'too_long';

/** Clave para detectar duplicados: sin acentos, en minúsculas y con espacios simples. */
export function nameKey(name: string): string {
  return normalizeSearch(name);
}

const clean = (value: unknown, max: number): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  return v ? v.slice(0, max) : undefined;
};

/** Valida y limpia lo que manda el formulario. */
export function parseCorporateRsvp(body: unknown): { ok: true; value: CorporateRsvpInput } | { ok: false; error: CorporateRsvpError } {
  const b = (body ?? {}) as Record<string, unknown>;
  const rawName = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  if (rawName.length < 2) return { ok: false, error: 'invalid_name' };
  if (rawName.length > CORPORATE_RSVP_LIMITS.name) return { ok: false, error: 'too_long' };
  if (typeof b.attending !== 'boolean') return { ok: false, error: 'invalid_attending' };
  return {
    ok: true,
    value: {
      name: rawName,
      attending: b.attending,
      area: clean(b.area, CORPORATE_RSVP_LIMITS.area),
      dietaryRestrictions: clean(b.dietaryRestrictions, CORPORATE_RSVP_LIMITS.dietary),
      message: clean(b.message, CORPORATE_RSVP_LIMITS.message),
      phone: clean(b.phone, CORPORATE_RSVP_LIMITS.phone),
      guestId: clean(b.guestId, 160),
      lang: b.lang === 'en' ? 'en' : 'es',
    },
  };
}

/** Día de hoy en la Ciudad de México (YYYY-MM-DD): la fecha límite se cuenta en hora local. */
export function todayInMexico(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Cerrada cuando ya pasó el último día para confirmar. Sin fecha límite, siempre abierta. */
export function isCorporateRsvpClosed(corporate: Pick<CorporateData, 'rsvp'> | null | undefined, now: Date = new Date()): boolean {
  const deadline = corporate?.rsvp?.deadline;
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  return todayInMexico(now) > deadline;
}

/** Clave de localStorage donde el dispositivo recuerda su confirmación. */
export const corporateRsvpStorageKey = (eventId: string) => `invyta-rsvp-${eventId}`;
