import { invitationRoute } from './event-routes';

// Invitación de boda: /[locale]/wedding/[id]. Spec 35 — misma página para todos los tipos de evento.
const route = invitationRoute('wedding');
export const generateMetadata = route.generateMetadata;
export default route.Page;
