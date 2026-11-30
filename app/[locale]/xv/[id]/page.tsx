import { invitationRoute } from '../../wedding/[id]/event-routes';

// Spec 35 — /[locale]/xv/[id]: reexporta la página de /wedding con su segmento.
const route = invitationRoute('xv');
export const generateMetadata = route.generateMetadata;
export default route.Page;
