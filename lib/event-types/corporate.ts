import type { EventTypeProfile } from './types';

// Spec 40 — evento de empresa. Solo lo crea el operador (`enabled: false` lo oculta de la cuenta gratis).
// La empresa es `honorees[0]`.
export const corporateProfile: EventTypeProfile = {
  type: 'corporate',
  enabled: false,
  label: 'Evento de empresa',
  honorees: { min: 1, max: 1, label: 'Empresa', labelPlural: 'Empresas' },
  defaults: {
    ceremony: { time: '14:00', duration: 0 }, // sin ceremonia
    reception: { time: '14:00', duration: 300 },
  },
  idStrategy: 'name-year',
  sponsorRoles: [],
  routeSegment: 'evento',
  metaTitle: { es: '{names} · Te invitamos', en: '{names} · You are invited' },
  staffLabels: { the: 'el evento', this: 'este evento', other: 'otro evento' },
};
