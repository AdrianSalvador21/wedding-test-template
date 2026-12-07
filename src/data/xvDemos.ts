import type { WeddingData } from '../types/wedding';
import { mockXvMaisonDemo } from './xvMaisonDemo';
import { mockXvGalaDemo } from './xvGalaDemo';
import { mockXvRomanceDemo } from './xvRomanceDemo';
import { mockXvCelestialDemo } from './xvCelestialDemo';

// Spec 38 — demo de cada template de XV, por su id de template (vistas previas /dev/xv/{nombre}/…).
export const XV_DEMOS: Record<string, WeddingData> = {
  'xv-maison': mockXvMaisonDemo,
  'xv-gala': mockXvGalaDemo,
  'xv-romance': mockXvRomanceDemo,
  'xv-celestial': mockXvCelestialDemo,
};
