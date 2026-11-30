import type { EventTypeProfile } from './types';
import { WEDDING_DEFAULT_SCHEDULE } from './weddingSchedule';

// Spec 34 — la boda replica exactamente los valores actuales. Los horarios salen de la misma
// constante que usa `createInitialWeddingData`, así no pueden desalinearse.
export const weddingProfile: EventTypeProfile = {
  type: 'wedding',
  enabled: true,
  label: 'Boda',
  honorees: { min: 2, max: 2, label: 'Persona', labelPlural: 'Pareja' }, // se guardan en `couple`
  defaults: {
    ceremony: { ...WEDDING_DEFAULT_SCHEDULE.ceremony },
    reception: { ...WEDDING_DEFAULT_SCHEDULE.reception },
  },
  idStrategy: 'couple',
  sponsorRoles: ['Velación', 'Lazo', 'Arras', 'Anillos', 'Biblia y rosario', 'Cojines', 'Ramo'],
  routeSegment: 'wedding',
  metaTitle: { es: 'Boda de {names}', en: "{names}'s Wedding" },
  staffLabels: { the: 'la boda', this: 'esta boda', other: 'otra boda' },
};
