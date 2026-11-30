import type { EventTypeProfile } from './types';

// Spec 34 — esqueleto apagado; se afina en el spec 47.
export const graduationProfile: EventTypeProfile = {
  type: 'graduation',
  enabled: false,
  label: 'Graduación',
  honorees: { min: 1, max: 1, label: 'Graduado(a)', labelPlural: 'Graduados' },
  defaults: {
    ceremony: { time: '17:00', duration: 120 }, // ceremonia académica
    reception: { time: '21:00', duration: 360 },
  },
  idStrategy: 'name-year',
  sponsorRoles: ['Padrinos de generación'],
  routeSegment: 'graduation',
  metaTitle: { es: 'Graduación de {names}', en: "{names}'s Graduation" },
  staffLabels: { the: 'el evento', this: 'este evento', other: 'otro evento' },
};
