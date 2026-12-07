import { invitationRoute } from '../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/baptism/[id]: reexporta la página de /wedding con su segmento.
const route = invitationRoute('baptism');
export const generateMetadata = route.generateMetadata;
export default route.Page;
