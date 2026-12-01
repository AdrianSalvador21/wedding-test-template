import type { XvTemplateModule } from '../xv/registry';
import TemplateXvMaison from '../templates/TemplateXvMaison';
import WelcomeMaison from './screens/WelcomeMaison';
import SaveTheDateMaison from './screens/SaveTheDateMaison';
import AlbumMaison from './screens/AlbumMaison';
import EventDayPassMaison from './screens/EventDayPassMaison';
import { renderMaisonQrPng } from './screens/albumCardMaison';
import { maisonOpeningImages } from '../../hooks/useEventImagesReady';

// Spec 38 — módulo del template Maison para el registro de XV (los mismos componentes del spec 37).
const maison: XvTemplateModule = {
  Template: TemplateXvMaison,
  Welcome: WelcomeMaison,
  SaveTheDate: SaveTheDateMaison,
  Album: AlbumMaison,
  Pass: EventDayPassMaison,
  renderQrPng: renderMaisonQrPng,
  openingImages: maisonOpeningImages,
  musicClassName: 'xvm-music',
};

export default maison;
