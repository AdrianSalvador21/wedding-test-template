import type { WeddingData } from '../types/wedding';
import { mockXvMaisonDemo } from './xvMaisonDemo';

// Spec 38 — demo pública del XV "Romance" (ID: xv-romance-demo). Mismo contenido que la demo de Maison
// con su propia quinceañera (Ximena), su paleta y los textos del prototipo de Romance. Las fotos con
// nombre viven en public/assets/wedding-images/xv-romance-demo/.
const base = mockXvMaisonDemo;

export const mockXvRomanceDemo: WeddingData = {
  ...base,
  id: 'xv-romance-demo',
  honorees: [{ name: 'Ximena', fullName: 'Ximena Ríos Treviño' }],
  xv: {
    ...base.xv,
    reservedColor: { name: { es: 'rosa', en: 'pink' }, hex: '#E9C2C4' },
  },
  family: base.family && {
    ...base.family,
    // La quinceañera de la demo se llama Ximena: la dama "Ximena Soto" de la base pasa a Paulina Soto.
    court: base.family.court?.map((g) => ({ ...g, names: g.names.map((n) => (n === 'Ximena Soto' ? 'Paulina Soto' : n)) })),
  },
  couple: { ...base.couple, hashtag: '#XVXimena' },
  event: {
    ...base.event,
    weddingId: 'xv-romance-demo',
    dressCode: {
      ...base.event.dressCode,
      colors: { recommended: ['#6E7F6A', '#2F3B57', '#D9C7A7', '#5B2A33'], avoid: [] },
    },
  },
  giftRegistry: {
    ...base.giftRegistry,
    bankAccount: { ...base.giftRegistry.bankAccount!, accountName: 'Ximena Ríos Treviño' },
  },
  heroImage: { url: '', alt: 'Ximena con su vestido rosa' },
  theme: { id: 'elegant' },
  template: { id: 'xv-romance' },
};
