import type { EventTypeProfile } from './types';

// Spec 34 — XV años. Spec 39 — encendido: la cuenta gratis ya puede crear un XV.
export const xvProfile: EventTypeProfile = {
  type: 'xv',
  enabled: true,
  label: 'XV años',
  honorees: { min: 1, max: 1, label: 'Quinceañera', labelPlural: 'Quinceañeras' },
  defaults: {
    ceremony: { time: '17:00', duration: 60 }, // misa
    reception: { time: '21:00', duration: 360 },
  },
  idStrategy: 'name-year',
  sponsorRoles: ['Velación', 'Tiara', 'Anillo', 'Zapatillas', 'Ramo', 'Última muñeca', 'Cojín', 'Medalla', 'Libro y rosario'],
  routeSegment: 'xv',
  metaTitle: { es: 'XV años de {names}', en: "{names}'s Quinceañera" },
  staffLabels: { the: 'los XV años', this: 'estos XV años', other: 'otro evento' },
};
