import type { XvTemplateModule } from '../xv/registry';
import TemplateCorporateTemporada from '../templates/TemplateCorporateTemporada';
import WelcomeTemporada from './screens/WelcomeTemporada';
import SaveTheDateTemporada from './screens/SaveTheDateTemporada';
import AlbumTemporada from './screens/AlbumTemporada';
import PassTemporada from './screens/PassTemporada';
import { renderTemporadaQrPng } from './screens/temporadaCard';

// Módulo de la plantilla de empresa Temporada (variante de fin de año de Escritura) en el registro de templates con módulo propio (el
// mismo de los XV: components/xv/registry.ts).
const temporada: XvTemplateModule = {
  Template: TemplateCorporateTemporada,
  Welcome: WelcomeTemporada,
  SaveTheDate: SaveTheDateTemporada,
  Album: AlbumTemporada,
  Pass: PassTemporada,
  renderQrPng: renderTemporadaQrPng,
  // La bienvenida es el logo y la portada es tipográfica: la invitación no espera ninguna foto al abrir.
  openingImages: () => [],
  musicClassName: 'cet-music',
};

export default temporada;
