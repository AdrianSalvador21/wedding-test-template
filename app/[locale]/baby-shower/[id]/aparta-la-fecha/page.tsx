import { saveTheDateRoute } from '../../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baby-shower/[id]/aparta-la-fecha.
const route = saveTheDateRoute('baby-shower');
export const generateMetadata = route.generateMetadata;
export default route.Page;
