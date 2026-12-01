import type { XvTemplateModule } from '../xv/registry';
import TemplateXvGala from '../templates/TemplateXvGala';
import WelcomeGala from './screens/WelcomeGala';
import SaveTheDateGala from './screens/SaveTheDateGala';
import AlbumGala from './screens/AlbumGala';
import PassGala from './screens/PassGala';
import { renderGalaQrPng } from './screens/galaCard';

// Spec 38 — módulo del template Gala para el registro de XV.
const gala: XvTemplateModule = {
  Template: TemplateXvGala,
  Welcome: WelcomeGala,
  SaveTheDate: SaveTheDateGala,
  Album: AlbumGala,
  Pass: PassGala,
  renderQrPng: renderGalaQrPng,
  openingImages: (images, wide) => [wide ? images.slots.hero || images.slots.heroMobile : images.slots.heroMobile || images.slots.hero, images.slots.welcome],
  musicClassName: 'xvg-music',
};

export default gala;
