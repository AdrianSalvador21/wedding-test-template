import { MAISON_COPY } from '../xv-maison/copy';

// Spec 38 — textos fijos de Romance. Parten de los de Maison (mismas pantallas y mismos datos) y cambian
// donde el prototipo de Romance (v3) dice otra cosa. `{name}` = nombre de la quinceañera.
const base = MAISON_COPY;

const es = {
  ...base.es,
  nav: { ...base.es.nav, celebration: 'Celebración' },
  hero: { eyebrow: 'Mis quince años' },
  celebration: {
    ...base.es.celebration,
    lead: '{dress}. Te espero en la misa y después en la recepción.',
    leadNoDress: 'Te espero en la misa y después en la recepción.',
    mass: 'Misa de acción de gracias',
    directions: 'Cómo llegar',
  },
  family: { ...base.es.family, eyebrow: 'Con la bendición de Dios y de mis padres' },
  itinerary: { ...base.es.itinerary, title: 'El orden', titleEm: 'de la noche' },
  gallery: { ...base.es.gallery, title: 'Antes de', titleEm: 'la gran noche' },
  stay: { ...base.es.stay, map: 'Ver hotel' },
  gifts: { ...base.es.gifts, copy: 'Copiar CLABE' },
  rsvp: {
    ...base.es.rsvp,
    title: 'R.S.V.P.',
    deadline: 'Favor de confirmar antes del {date}.',
    yes: 'Sí, asistiremos',
    thanksYes: '¡Gracias!',
    thanksNo: 'Te extrañaremos',
  },
  closing: { ...base.es.closing, eyebrow: 'Gracias por ser parte de mi historia' },
  std: { ...base.es.std, formal: 'la invitación formal llegará pronto' },
  albumPage: { ...base.es.albumPage, ofMonth: 'De {month}' },
  pass: { ...base.es.pass, today: 'Hoy es el gran día', companionShort: 'acompañante', youShort: 'tú' },
};

type Copy = typeof es;

const en: Copy = {
  ...base.en,
  nav: { ...base.en.nav, celebration: 'Celebration' },
  hero: { eyebrow: 'My Quinceañera' },
  celebration: {
    ...base.en.celebration,
    lead: '{dress}. Join me at mass and then at the reception.',
    leadNoDress: 'Join me at mass and then at the reception.',
    mass: 'Thanksgiving mass',
    directions: 'Directions',
  },
  family: { ...base.en.family, eyebrow: 'With the blessing of God and my parents' },
  itinerary: { ...base.en.itinerary, title: 'The order', titleEm: 'of the night' },
  gallery: { ...base.en.gallery, title: 'Before', titleEm: 'the big night' },
  stay: { ...base.en.stay, map: 'View hotel' },
  gifts: { ...base.en.gifts, copy: 'Copy CLABE' },
  rsvp: {
    ...base.en.rsvp,
    title: 'R.S.V.P.',
    deadline: 'Kindly reply before {date}.',
    yes: 'Yes, we’ll attend',
    thanksYes: 'Thank you!',
    thanksNo: 'We’ll miss you',
  },
  closing: { ...base.en.closing, eyebrow: 'Thank you for being part of my story' },
  std: { ...base.en.std, formal: 'the formal invitation will follow soon' },
  albumPage: { ...base.en.albumPage, ofMonth: '{month}' },
  pass: { ...base.en.pass, today: 'Today is the day', companionShort: 'guest', youShort: 'you' },
};

export const ROMANCE_COPY = { es, en };
