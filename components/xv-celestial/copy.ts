import { MAISON_COPY } from '../xv-maison/copy';

// Spec 38 — textos fijos de Celestial. Parten de los de Maison (mismas pantallas y mismos datos) y cambian
// donde el prototipo de Celestial (v3) dice otra cosa. `{name}` = nombre de la quinceañera.
const base = MAISON_COPY;

const es = {
  ...base.es,
  nav: { ...base.es.nav, celebration: 'Celebración' },
  celebration: {
    ...base.es.celebration,
    title: 'De la tarde a la noche',
    lead: '{dress}. Te espero en la misa y después en la recepción.',
    leadNoDress: 'Te espero en la misa y después en la recepción.',
    mass: 'Misa de acción de gracias',
    directions: 'Cómo llegar',
  },
  family: { ...base.es.family, eyebrow: 'Con la bendición de Dios y de mis padres' },
  itinerary: { ...base.es.itinerary, title: 'El orden', titleEm: 'de la noche' },
  stay: { ...base.es.stay, map: 'Ver hotel' },
  gifts: { ...base.es.gifts, copy: 'Copiar CLABE' },
  closing: { ...base.es.closing, eyebrow: 'Gracias por ser parte de mi noche' },
};

type Copy = typeof es;

const en: Copy = {
  ...base.en,
  nav: { ...base.en.nav, celebration: 'Celebration' },
  celebration: {
    ...base.en.celebration,
    title: 'From dusk to night',
    lead: '{dress}. Join me at mass and then at the reception.',
    leadNoDress: 'Join me at mass and then at the reception.',
    mass: 'Thanksgiving mass',
    directions: 'Directions',
  },
  family: { ...base.en.family, eyebrow: 'With the blessing of God and my parents' },
  itinerary: { ...base.en.itinerary, title: 'The order', titleEm: 'of the night' },
  stay: { ...base.en.stay, map: 'View hotel' },
  gifts: { ...base.en.gifts, copy: 'Copy CLABE' },
  closing: { ...base.en.closing, eyebrow: 'Thank you for being part of my night' },
};

export const CELESTIAL_COPY = { es, en };
