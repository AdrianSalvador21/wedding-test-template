import type { XvTemplateModule } from '../xv/registry';
import TemplateCorporateGrabado from '../templates/TemplateCorporateGrabado';
import WelcomeGrabado from './screens/WelcomeGrabado';
import SaveTheDateGrabado from './screens/SaveTheDateGrabado';
import AlbumGrabado from './screens/AlbumGrabado';
import PassGrabado from './screens/PassGrabado';
import { renderGrabadoQrPng } from './screens/grabadoCard';

// Spec 40 — módulo de la plantilla de empresa Grabado en el registro de templates con módulo propio
// (el mismo de los XV: components/xv/registry.ts).
const grabado: XvTemplateModule = {
  Template: TemplateCorporateGrabado,
  Welcome: WelcomeGrabado,
  SaveTheDate: SaveTheDateGrabado,
  Album: AlbumGrabado,
  Pass: PassGrabado,
  renderQrPng: renderGrabadoQrPng,
  // La portada no lleva foto: la invitación no espera ninguna imagen al abrir.
  openingImages: () => [],
  musicClassName: 'cgr-music',
};

export default grabado;
