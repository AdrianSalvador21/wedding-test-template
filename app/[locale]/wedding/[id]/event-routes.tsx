// Spec 35 — las tres páginas públicas de un evento (invitación, aparta la fecha, álbum) para cada
// segmento de ruta. /wedding/[id] y las carpetas delgadas (/xv/[id], /baptism/[id]…) solo
// reexportan lo de aquí indicando su segmento. No es una ruta.
import GuestAlbum from '../../../../components/album/GuestAlbum';
import type { EventRouteSegment } from '../../../../lib/event-types';
import { getEventSummary } from '../../../../lib/event-server';
import { EventTypeProvider } from '../../../../lib/translations';
import { eventMetadataFor, redirectIfWrongSegment, renderWeddingPage, type WeddingPageProps } from './wedding-page';

type AlbumProps = {
  params: { locale: string; id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export function invitationRoute(segment: EventRouteSegment) {
  return {
    generateMetadata: eventMetadataFor(undefined, segment),
    Page: function EventInvitationPage({ params, searchParams }: WeddingPageProps) {
      return renderWeddingPage(params, searchParams, false, segment);
    },
  };
}

// Spec 27 — el mismo link del evento, pero siempre muestra el save the date (aunque el interruptor
// esté apagado). Lo usan el botón "Ver save the date" del Editor y las demos (?invitado=).
export function saveTheDateRoute(segment: EventRouteSegment) {
  return {
    generateMetadata: eventMetadataFor('aparta-la-fecha', segment),
    Page: function EventSaveTheDatePage({ params, searchParams }: WeddingPageProps) {
      return renderWeddingPage(params, searchParams, true, segment);
    },
  };
}

// Spec 29 — álbum de fotos de los invitados. Con ?guest= las fotos se atribuyen a esa invitación;
// sin él (QR general) se usa un id anónimo del dispositivo. La página no se indexa.
export function albumRoute(segment: EventRouteSegment) {
  return {
    generateMetadata: eventMetadataFor('fotos', segment),
    Page: async function EventAlbumPage({ params, searchParams }: AlbumProps) {
      const summary = await getEventSummary(params.id, params.locale);
      redirectIfWrongSegment(summary, segment, params, searchParams, 'fotos');
      const guest = typeof searchParams.guest === 'string' && searchParams.guest.trim() ? searchParams.guest.trim() : null;
      // Spec 36 — los textos del álbum ("Álbum de mis XV años"…) toman el tipo del evento.
      return (
        <EventTypeProvider eventType={summary.eventType}>
          <GuestAlbum weddingId={params.id} locale={params.locale === 'en' ? 'en' : 'es'} guestId={guest} />
        </EventTypeProvider>
      );
    },
  };
}
