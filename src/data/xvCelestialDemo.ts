import type { WeddingData } from '../types/wedding';
import { mockXvMaisonDemo } from './xvMaisonDemo';

// Spec 38 — demo pública del XV "Celestial" (ID: xv-celestial-demo). Mismo contenido que la demo de
// Maison con su propia quinceañera (Regina), su paleta y los textos del prototipo de Celestial. Las
// fotos con nombre viven en public/assets/wedding-images/xv-celestial-demo/.
const base = mockXvMaisonDemo;

// Las damas "Regina Lara" y "Ximena Soto" de la base cambian para no repetir los nombres de las demos.
const RENAMED: Record<string, string> = { 'Regina Lara': 'Sofía Lara', 'Ximena Soto': 'Andrea Soto' };

export const mockXvCelestialDemo: WeddingData = {
  ...base,
  id: 'xv-celestial-demo',
  honorees: [{ name: 'Regina', fullName: 'Regina Ríos Treviño' }],
  xv: {
    ...base.xv,
    reservedColor: { name: { es: 'azul medianoche', en: 'midnight blue' }, hex: '#16224F' },
  },
  family: base.family && {
    ...base.family,
    court: base.family.court?.map((g) => ({ ...g, names: g.names.map((n) => RENAMED[n] ?? n) })),
  },
  couple: { ...base.couple, hashtag: '#XVRegina' },
  event: {
    ...base.event,
    weddingId: 'xv-celestial-demo',
    dressCode: {
      ...base.event.dressCode,
      description: {
        es: 'Vestido largo para ellas; traje oscuro y corbata para ellos.',
        en: 'Long dresses for her; dark suit and tie for him.',
      },
      colors: { recommended: ['#C9CED8', '#D9C7A7', '#4E2A3A', '#111111'], avoid: [] },
    },
  },
  giftRegistry: {
    ...base.giftRegistry,
    bankAccount: { ...base.giftRegistry.bankAccount!, accountName: 'Regina Ríos Treviño' },
  },
  heroImage: { url: '', alt: 'Regina recargada en una pérgola con su vestido azul medianoche y tiara' },
  theme: { id: 'elegant' },
  template: { id: 'xv-celestial' },
};
