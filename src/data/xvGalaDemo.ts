import type { WeddingData } from '../types/wedding';
import { mockXvMaisonDemo } from './xvMaisonDemo';

// Spec 38 — demo pública del XV "Gala" (ID: xv-gala-demo). Mismo contenido que la demo de Maison con
// su propia quinceañera (Isabella), su paleta y los textos del prototipo de Gala. Las fotos con
// nombre viven en public/assets/wedding-images/xv-gala-demo/.
const base = mockXvMaisonDemo;

export const mockXvGalaDemo: WeddingData = {
  ...base,
  id: 'xv-gala-demo',
  honorees: [{ name: 'Isabella', fullName: 'Isabella Ríos Treviño' }],
  xv: {
    ...base.xv,
    reservedColor: { name: { es: 'champaña', en: 'champagne' }, hex: '#E2D2B2' },
  },
  couple: { ...base.couple, hashtag: '#XVIsabella' },
  event: {
    ...base.event,
    weddingId: 'xv-gala-demo',
    dressCode: {
      ...base.event.dressCode,
      description: {
        es: 'Vestido largo para ellas; traje oscuro y corbata para ellos. Los tonos joya brillan en una noche de gala.',
        en: 'Long dresses for her; dark suit and tie for him. Jewel tones shine on a gala night.',
      },
      colors: { recommended: ['#1F4A40', '#5B1F2C', '#1E2A4A', '#111111'], avoid: [] },
    },
  },
  giftRegistry: {
    ...base.giftRegistry,
    bankAccount: { ...base.giftRegistry.bankAccount!, accountName: 'Isabella Ríos Treviño' },
  },
  heroImage: { url: '', alt: 'Isabella con su vestido champaña' },
  theme: { id: 'elegant' },
  template: { id: 'xv-gala' },
};
