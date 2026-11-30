import { saveTheDateRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baptism/[id]/aparta-la-fecha.
const route = saveTheDateRoute('baptism');
export const generateMetadata = route.generateMetadata;
export default route.Page;
