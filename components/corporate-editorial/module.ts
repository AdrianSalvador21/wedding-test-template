import type { XvTemplateModule } from '../xv/registry';
import TemplateCorporateEditorial from '../templates/TemplateCorporateEditorial';
import WelcomeEditorial from './screens/WelcomeEditorial';
import SaveTheDateEditorial from './screens/SaveTheDateEditorial';
import AlbumEditorial from './screens/AlbumEditorial';
import PassEditorial from './screens/PassEditorial';
import { renderEditorialQrPng } from './screens/editorialCard';

// Spec 40 — módulo de la plantilla de empresa Editorial en el registro de templates con módulo propio
// (el mismo de los XV: components/xv/registry.ts).
const editorial: XvTemplateModule = {
  Template: TemplateCorporateEditorial,
  Welcome: WelcomeEditorial,
  SaveTheDate: SaveTheDateEditorial,
  Album: AlbumEditorial,
  Pass: PassEditorial,
  renderQrPng: renderEditorialQrPng,
  // La portada no lleva foto: la invitación no espera ninguna imagen al abrir.
  openingImages: () => [],
  musicClassName: 'ced-music',
};

export default editorial;
