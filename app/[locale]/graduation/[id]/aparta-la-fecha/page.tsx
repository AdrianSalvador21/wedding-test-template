import { saveTheDateRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/graduation/[id]/aparta-la-fecha.
const route = saveTheDateRoute('graduation');
export const generateMetadata = route.generateMetadata;
export default route.Page;
