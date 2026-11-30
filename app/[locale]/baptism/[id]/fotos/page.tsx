import { albumRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baptism/[id]/fotos.
const route = albumRoute('baptism');
export const generateMetadata = route.generateMetadata;
export default route.Page;
