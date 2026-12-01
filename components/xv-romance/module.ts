import type { XvTemplateModule } from '../xv/registry';
import TemplateXvRomance from '../templates/TemplateXvRomance';
import WelcomeRomance from './screens/WelcomeRomance';
import SaveTheDateRomance from './screens/SaveTheDateRomance';
import AlbumRomance from './screens/AlbumRomance';
import PassRomance from './screens/PassRomance';
import { renderRomanceQrPng } from './screens/romanceCard';

// Spec 38 — módulo del template Romance para el registro de XV.
const romance: XvTemplateModule = {
  Template: TemplateXvRomance,
  Welcome: WelcomeRomance,
  SaveTheDate: SaveTheDateRomance,
  Album: AlbumRomance,
  Pass: PassRomance,
  renderQrPng: renderRomanceQrPng,
  openingImages: (images, wide) => [wide ? images.slots.hero || images.slots.heroMobile : images.slots.heroMobile || images.slots.hero, images.slots.welcome],
  musicClassName: 'xvr-music',
};

export default romance;
