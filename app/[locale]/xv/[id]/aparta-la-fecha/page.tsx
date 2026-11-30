import { saveTheDateRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/xv/[id]/aparta-la-fecha.
const route = saveTheDateRoute('xv');
export const generateMetadata = route.generateMetadata;
export default route.Page;
