import type { EventTypeProfile } from './types';

// Spec 34 — esqueleto apagado; se afina en el spec 48. El nombre del bebé es opcional (min 0):
// el id usa entonces al primer anfitrión.
export const babyShowerProfile: EventTypeProfile = {
  type: 'baby_shower',
  enabled: false,
  label: 'Baby shower',
  honorees: { min: 0, max: 2, label: 'Bebé', labelPlural: 'Bebés' },
  defaults: {
    ceremony: { time: '13:00', duration: 0 },
    reception: { time: '13:00', duration: 240 },
  },
  idStrategy: 'name-year',
  sponsorRoles: [],
  routeSegment: 'baby-shower',
  metaTitle: { es: 'Baby shower de {names}', en: "{names}'s Baby Shower" },
  staffLabels: { the: 'el evento', this: 'este evento', other: 'otro evento' },
};
