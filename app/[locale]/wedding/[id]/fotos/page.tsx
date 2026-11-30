import { albumRoute } from '../event-routes';

// Spec 29 — álbum de fotos de los invitados: /[locale]/wedding/[id]/fotos.
const route = albumRoute('wedding');
export const generateMetadata = route.generateMetadata;
export default route.Page;
