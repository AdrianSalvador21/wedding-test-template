import { albumRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/xv/[id]/fotos.
const route = albumRoute('xv');
export const generateMetadata = route.generateMetadata;
export default route.Page;
