import { albumRoute } from '../../../wedding/[id]/event-routes';

// Spec 40 — /[locale]/evento/[id]/fotos.
const route = albumRoute('evento');
export const generateMetadata = route.generateMetadata;
export default route.Page;
