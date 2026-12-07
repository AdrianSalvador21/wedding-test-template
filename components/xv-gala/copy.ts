import { MAISON_COPY } from '../xv-maison/copy';

// Spec 38 — textos fijos de Gala. Parten de los de Maison (mismas pantallas y mismos datos) y cambian
// donde el prototipo de Gala dice otra cosa. `{name}` = nombre de la quinceañera.
const base = MAISON_COPY;

const es = {
  ...base.es,
  nav: { ...base.es.nav, celebration: 'Celebración' },
  hero: { eyebrow: 'Mis quince años' },
  celebration: {
    ...base.es.celebration,
    title: 'Una noche de gala',
    lead: '{dress}. Te espero en la misa y después en la recepción.',
    leadNoDress: 'Te espero en la misa y después en la recepción.',
    mass: 'Misa de acción de gracias',
  },
  itinerary: { ...base.es.itinerary, title: 'El orden de la noche', titleEm: '' },
  gallery: { ...base.es.gallery, title: 'Antes de la gran noche', titleEm: '' },
  stay: { ...base.es.stay, map: 'Ver hotel' },
  gifts: { ...base.es.gifts, copy: 'Copiar CLABE' },
  rsvp: { ...base.es.rsvp, title: '¿Me acompañas?', titleEm: '' },
  pass: {
    ...base.es.pass,
    table: 'Mesa',
    passOf: 'Pase de',
    andCompanions: 'y {n} acompañantes',
    andCompanion: 'y 1 acompañante',
    hint: 'Muéstralo al llegar. Si no lo traes a la mano, te buscan por nombre.',
  },
  albumPage: { ...base.es.albumPage, soon: 'Muy pronto', tonight: 'Hoy es la noche' },
};

type Copy = typeof es;

const en: Copy = {
  ...base.en,
  nav: { ...base.en.nav, celebration: 'Celebration' },
  hero: { eyebrow: 'My Quinceañera' },
  celebration: {
    ...base.en.celebration,
    title: 'A gala night',
    lead: '{dress}. Join me at mass and then at the reception.',
    leadNoDress: 'Join me at mass and then at the reception.',
    mass: 'Thanksgiving mass',
  },
  itinerary: { ...base.en.itinerary, title: 'The order of the night', titleEm: '' },
  gallery: { ...base.en.gallery, title: 'Before the big night', titleEm: '' },
  stay: { ...base.en.stay, map: 'View hotel' },
  gifts: { ...base.en.gifts, copy: 'Copy CLABE' },
  rsvp: { ...base.en.rsvp, title: 'Will you join me?', titleEm: '' },
  pass: {
    ...base.en.pass,
    table: 'Table',
    passOf: 'Pass for',
    andCompanions: 'and {n} guests',
    andCompanion: 'and 1 guest',
    hint: 'Show it when you arrive. If you don’t have it handy, they will find you by name.',
  },
  albumPage: { ...base.en.albumPage, soon: 'Coming soon', tonight: 'Tonight is the night' },
};

export const GALA_COPY = { es, en };
export type GalaCopy = Copy;
