import { saveTheDateRoute } from '../event-routes';

// Spec 27 — /[locale]/wedding/[id]/aparta-la-fecha: siempre muestra el save the date.
const route = saveTheDateRoute('wedding');
export const generateMetadata = route.generateMetadata;
export default route.Page;
