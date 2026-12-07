import { invitationRoute } from '../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baby-shower/[id]: reexporta la página de /wedding con su segmento.
const route = invitationRoute('baby-shower');
export const generateMetadata = route.generateMetadata;
export default route.Page;
