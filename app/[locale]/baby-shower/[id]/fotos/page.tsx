import { albumRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baby-shower/[id]/fotos.
const route = albumRoute('baby-shower');
export const generateMetadata = route.generateMetadata;
export default route.Page;
