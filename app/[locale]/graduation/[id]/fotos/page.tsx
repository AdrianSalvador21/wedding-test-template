import { albumRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/graduation/[id]/fotos.
const route = albumRoute('graduation');
export const generateMetadata = route.generateMetadata;
export default route.Page;
