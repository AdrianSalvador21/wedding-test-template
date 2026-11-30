import type { EventHost, EventType, WeddingData } from '../src/types/wedding';
import { getEventType } from './event-types';

// Spec 34 — quién celebra el evento, sin importar el tipo. Una boda sigue leyendo `couple` (no se
// migra nada); los demás tipos leen `honorees` y `hosts`. Ningún render lo usa todavía: los specs
// 36-38 cambian los componentes para que pasen por aquí.
export interface EventIdentity {
  eventType: EventType;
  names: string[]; // sin vacíos, en orden de despliegue
  title: string; // "Karen & Juan" · "Sofía"
  initials: string[]; // ["K", "J"] · ["S"]
  contacts: EventHost[]; // boda: desde bride/groom · otros: hosts
}

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export function getEventIdentity(data: Partial<WeddingData>): EventIdentity {
  const eventType = getEventType(data);

  if (eventType === 'wedding') {
    const bride = data.couple?.bride;
    const groom = data.couple?.groom;
    const names = [clean(bride?.name), clean(groom?.name)].filter(Boolean);
    const contacts: EventHost[] = [
      { key: 'bride', person: bride },
      { key: 'groom', person: groom },
    ]
      .filter(({ person }) => clean(person?.name))
      .map(({ key, person }) => ({
        id: key,
        name: clean(person?.name),
        phone: person?.phone || undefined,
        email: person?.email || undefined,
        instagram: person?.instagram || undefined,
        facebook: person?.facebook || undefined,
      }));
    return { eventType, names, title: names.join(' & '), initials: names.map((n) => n.charAt(0).toUpperCase()), contacts };
  }

  const names = (data.honorees ?? []).map((h) => clean(h?.name)).filter(Boolean);
  return {
    eventType,
    names,
    title: names.join(' & '),
    initials: names.map((n) => n.charAt(0).toUpperCase()),
    contacts: (data.hosts ?? []).filter((h) => clean(h?.name)),
  };
}

// ¿El documento tiene datos reales o es un evento vacío? Para una boda es exactamente la expresión
// anterior (`bride.name || groom.name || event.date`): el resultado no cambia para ninguna boda.
export function hasEventBasicInfo(data: Partial<WeddingData> | Record<string, unknown> | null | undefined): boolean {
  if (!data) return false;
  const doc = data as Partial<WeddingData>;
  if (getEventType(doc) === 'wedding') {
    return Boolean(doc.couple?.bride?.name || doc.couple?.groom?.name || doc.event?.date);
  }
  return Boolean((doc.honorees ?? []).some((h) => clean(h?.name)) || doc.event?.date);
}
