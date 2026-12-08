// Lógica compartida por /wedding/[id], /wedding/[id]/aparta-la-fecha, /wedding/[id]/fotos y sus
// equivalentes por tipo de evento (/xv/[id]…, spec 35). No es una ruta: los page.tsx solo pueden
// exportar lo que Next.js reconoce, así que viven aquí.
import type { Metadata } from 'next';
import { permanentRedirect, redirect } from 'next/navigation';
import WeddingPageClient from '../../../../components/WeddingPageClient';
import { isSaveTheDateDemo, sanitizeDemoGuestName } from '../../../../lib/save-the-date-demos';
import { getEventSummary } from '../../../../lib/event-server';
import { eventMetaDescription, eventMetaTitle, type EventSummary } from '../../../../lib/event-meta';
import { eventPath, type EventSubpage } from '../../../../lib/event-links';
import { getEventProfile, type EventRouteSegment } from '../../../../lib/event-types';

export interface WeddingPageProps {
  params: { id: string; locale: string };
  searchParams: { guest?: string; preview?: string; vista?: string; invitado?: string };
}

type SearchParams = Record<string, string | string[] | undefined>;

// Spec 35 — título, descripción y vista previa al compartir, iguales para todos los tipos de evento
// y para las demos. La imagen la pone `opengraph-image.tsx` de cada ruta.
// La redirección del segmento equivocado se lanza aquí: la metadata se resuelve antes de enviar la
// página, así sale como un 308 real (desde la página, con `loading.tsx`, Next ya empezó a transmitir
// y la convierte en un meta refresh con estado 200).
export function eventMetadataFor(sub?: EventSubpage, segment: EventRouteSegment = 'wedding') {
  return async function generateMetadata({
    params,
    searchParams = {},
  }: {
    params: { id: string; locale: string };
    searchParams?: SearchParams;
  }): Promise<Metadata> {
    const summary = await getEventSummary(params.id, params.locale);
    redirectIfWrongSegment(summary, segment, params, searchParams, sub);
    const title = eventMetaTitle(summary, params.locale, sub);
    const description = eventMetaDescription(summary, params.locale) || undefined;
    return {
      title,
      description,
      openGraph: { title, description, type: 'website', siteName: 'Invyta' },
      twitter: { card: 'summary_large_image', title, description },
      robots: { index: false, follow: false }, // Las invitaciones no se indexan
    };
  };
}

// Spec 35 — si el evento se abrió con el segmento de otro tipo (un XV en /wedding/, una boda en
// /xv/), redirige con 308 a su ruta conservando idioma, subruta y toda la consulta. Una boda, un id
// que no existe o una demo se resuelven en /wedding/. Si Firestore no se pudo leer, no redirige.
export function redirectIfWrongSegment(
  summary: EventSummary,
  segment: EventRouteSegment,
  params: { id: string; locale: string },
  searchParams: SearchParams,
  sub?: EventSubpage
) {
  if (summary.unavailable) return;
  const expected = getEventProfile(summary.eventType).routeSegment;
  if (expected === segment) return;
  const query: Record<string, string> = {};
  Object.entries(searchParams).forEach(([key, value]) => {
    const v = Array.isArray(value) ? value[0] : value;
    if (typeof v === 'string' && key !== 'guest') query[key] = v;
  });
  const guestValue = searchParams.guest;
  const guestId = typeof guestValue === 'string' ? guestValue : Array.isArray(guestValue) ? guestValue[0] : undefined;
  permanentRedirect(
    eventPath({ eventType: summary.eventType, id: params.id, locale: params.locale, prefix: 'as-needed', sub, guestId, query })
  );
}

const LEGACY_PREVIEW: Record<string, string> = { completa: 'full', 'aparta-la-fecha': 'save-the-date', dia: 'event-day' };

// Compartido con /wedding/[id]/aparta-la-fecha (spec 27), que fuerza la vista del save the date.
export async function renderWeddingPage(
  params: WeddingPageProps['params'],
  searchParams: WeddingPageProps['searchParams'],
  forceSaveTheDate: boolean,
  segment: EventRouteSegment = 'wedding'
) {
  const weddingId = params.id;
  const summary = await getEventSummary(weddingId, params.locale);
  redirectIfWrongSegment(summary, segment, params, searchParams as SearchParams, forceSaveTheDate ? 'aparta-la-fecha' : undefined);
  // Spec 40 — un evento de empresa sin textos en inglés siempre se ve en español, aunque el navegador
  // tenga guardada la preferencia de inglés (la ruta con /es/ además deja la preferencia en español).
  if (summary.spanishOnly && params.locale === 'en') {
    const qs = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      const v = Array.isArray(value) ? value[0] : value;
      if (typeof v === 'string') qs.set(key, v);
    });
    const query = qs.toString();
    redirect(`/es/${segment}/${weddingId}${forceSaveTheDate ? '/aparta-la-fecha' : ''}${query ? `?${query}` : ''}`);
  }

  const guestId = searchParams.guest || null;
  // Vistas previas que abren los botones del Editor: ?preview=full | save-the-date | event-day.
  // `?vista=completa | aparta-la-fecha | dia` (nombres anteriores) se sigue aceptando por si alguien
  // guardó un link viejo.
  const preview = searchParams.preview || LEGACY_PREVIEW[searchParams.vista || ''] || '';
  // Spec 27 — vista previa de la invitación completa mientras el save the date está activo
  const previewFull = preview === 'full';
  // y vista previa del save the date aunque el interruptor esté apagado
  const previewSaveTheDate = forceSaveTheDate || preview === 'save-the-date';
  // Solo en las demos de save the date: nombre de invitado de muestra por ?invitado=
  const demoGuestName = isSaveTheDateDemo(weddingId) ? sanitizeDemoGuestName(searchParams.invitado) : null;
  // Spec 32 — vista previa del pase del día del evento (botón "Ver pase" del Editor)
  const previewEventDay = preview === 'event-day';

  return <WeddingPageClient weddingId={weddingId} guestId={guestId} previewFull={previewFull} previewSaveTheDate={previewSaveTheDate} demoGuestName={demoGuestName} previewEventDay={previewEventDay} brandLoader={summary.loader ?? null} />;
}
