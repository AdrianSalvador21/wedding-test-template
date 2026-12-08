import { invitationRoute } from '../../wedding/[id]/event-routes';

// Spec 40 — /[locale]/evento/[id]: evento de empresa; reexporta la página de /wedding con su segmento.
const route = invitationRoute('evento');
export const generateMetadata = route.generateMetadata;
export default route.Page;
