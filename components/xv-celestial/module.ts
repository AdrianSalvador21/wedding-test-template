import type { XvTemplateModule } from '../xv/registry';
import TemplateXvCelestial from '../templates/TemplateXvCelestial';
import WelcomeCelestial from './screens/WelcomeCelestial';
import SaveTheDateCelestial from './screens/SaveTheDateCelestial';
import AlbumCelestial from './screens/AlbumCelestial';
import PassCelestial from './screens/PassCelestial';
import { renderCelestialQrPng } from './screens/celestialCard';

// Spec 38 — módulo del template Celestial para el registro de XV.
const celestial: XvTemplateModule = {
  Template: TemplateXvCelestial,
  Welcome: WelcomeCelestial,
  SaveTheDate: SaveTheDateCelestial,
  Album: AlbumCelestial,
  Pass: PassCelestial,
  renderQrPng: renderCelestialQrPng,
  openingImages: (images, wide) => [wide ? images.slots.hero || images.slots.heroMobile : images.slots.heroMobile || images.slots.hero, images.slots.welcome],
  musicClassName: 'xvc-music',
};

export default celestial;
