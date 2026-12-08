import type { XvTemplateModule } from '../xv/registry';
import TemplateCorporateEscritura from '../templates/TemplateCorporateEscritura';
import WelcomeEscritura from './screens/WelcomeEscritura';
import SaveTheDateEscritura from './screens/SaveTheDateEscritura';
import AlbumEscritura from './screens/AlbumEscritura';
import PassEscritura from './screens/PassEscritura';
import { renderEscrituraQrPng } from './screens/escrituraCard';

// Spec 40 — módulo de la plantilla de empresa Escritura en el registro de templates con módulo propio (el
// mismo de los XV: components/xv/registry.ts).
const escritura: XvTemplateModule = {
  Template: TemplateCorporateEscritura,
  Welcome: WelcomeEscritura,
  SaveTheDate: SaveTheDateEscritura,
  Album: AlbumEscritura,
  Pass: PassEscritura,
  renderQrPng: renderEscrituraQrPng,
  // La bienvenida es el sello y la portada es tipográfica: la invitación no espera ninguna foto al abrir.
  openingImages: () => [],
  musicClassName: 'ces-music',
};

export default escritura;
