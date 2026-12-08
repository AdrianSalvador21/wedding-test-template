import type { XvTemplateModule } from '../xv/registry';
import TemplateCorporatePase from '../templates/TemplateCorporatePase';
import WelcomePase from './screens/WelcomePase';
import SaveTheDatePase from './screens/SaveTheDatePase';
import AlbumPase from './screens/AlbumPase';
import PassPase from './screens/PassPase';
import { renderPaseQrPng } from './screens/paseCard';

// Spec 40 — módulo de la plantilla de empresa Pase de acceso en el registro de templates con módulo
// propio (el mismo de los XV: components/xv/registry.ts).
const pase: XvTemplateModule = {
  Template: TemplateCorporatePase,
  Welcome: WelcomePase,
  SaveTheDate: SaveTheDatePase,
  Album: AlbumPase,
  Pass: PassPase,
  renderQrPng: renderPaseQrPng,
  // La portada es un boleto, sin foto: la invitación no espera ninguna imagen al abrir.
  openingImages: () => [],
  musicClassName: 'cpa-music',
};

export default pase;
