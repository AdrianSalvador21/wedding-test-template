import type { EventTypeProfile } from './types';

// Spec 34 — esqueleto apagado; se afina en el spec 46.
export const baptismProfile: EventTypeProfile = {
  type: 'baptism',
  enabled: false,
  label: 'Bautizo',
  honorees: { min: 1, max: 3, label: 'Bebé', labelPlural: 'Bebés' },
  defaults: {
    ceremony: { time: '12:00', duration: 60 },
    reception: { time: '14:00', duration: 300 },
  },
  idStrategy: 'name-year',
  sponsorRoles: ['Padrinos de bautizo'],
  routeSegment: 'baptism',
  metaTitle: { es: 'Bautizo de {names}', en: "{names}'s Baptism" },
  staffLabels: { the: 'el evento', this: 'este evento', other: 'otro evento' },
};
