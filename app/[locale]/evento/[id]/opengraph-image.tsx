import { headers } from 'next/headers';
import { eventOgImage } from '../../../../lib/event-og';
import { SITE } from '../../../../lib/site';

// Spec 35/40 — imagen para compartir de la invitación (también la usan aparta la fecha y el álbum).
export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Invitación';

export default function EventOgImage({ params }: { params: { id: string; locale: string } }) {
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? (host?.startsWith('localhost') ? 'http' : 'https');
  return eventOgImage(params, host ? `${proto}://${host}` : SITE.url);
}
