import type { EventType } from '../src/types/wedding';
import { getEventProfile, segmentToEventType } from './event-types';

// Spec 35 — único lugar que arma los links públicos de un evento (`/wedding/{id}`, `/xv/{id}`…).
// Para una boda produce exactamente los mismos links que la app armaba a mano antes de este spec:
// cada lugar conserva su forma de prefijo de idioma.

export type EventSubpage = 'aparta-la-fecha' | 'fotos';

// 'always'    → `/es/…` o `/en/…` (link personal de la invitación, panel, QR de entrada)
// 'as-needed' → sin prefijo en español y `/en/…` en inglés (álbum con dominio de producción)
// 'none'      → sin prefijo (álbum general del operador)
export type LocalePrefix = 'always' | 'as-needed' | 'none';

export interface EventPathOptions {
  eventType: EventType | undefined; // ausente = boda
  id: string;
  locale?: string; // 'es' | 'en'; cualquier otro valor se trata como 'es'
  prefix?: LocalePrefix; // default 'always'
  sub?: EventSubpage;
  guestId?: string | null;
  query?: Record<string, string | null | undefined>; // preview, invitado… (en este orden, después de guest)
}

export function eventPath({ eventType, id, locale, prefix = 'always', sub, guestId, query }: EventPathOptions): string {
  const lang = locale === 'en' ? 'en' : 'es';
  const segment = getEventProfile(eventType ?? 'wedding').routeSegment;
  const localePart = prefix === 'none' ? '' : prefix === 'as-needed' ? (lang === 'en' ? '/en' : '') : `/${lang}`;
  const params: string[] = [];
  if (guestId) params.push(`guest=${encodeURIComponent(guestId)}`);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value) params.push(`${key}=${encodeURIComponent(value)}`);
  });
  return `${localePart}/${segment}/${encodeURIComponent(id)}${sub ? `/${sub}` : ''}${params.length ? `?${params.join('&')}` : ''}`;
}

export function eventUrl(origin: string, options: EventPathOptions): string {
  return `${origin}${eventPath(options)}`;
}

// Lee una ruta pública: `/es/xv/sofia-2027/fotos` → { eventType: 'xv', id: 'sofia-2027', sub: 'fotos' }.
const EVENT_PATH = /^(?:\/(?:es|en))?\/([a-z-]+)\/([^/?#]+)(?:\/(aparta-la-fecha|fotos))?\/?$/;

export function parseEventPath(pathname: string): { eventType: EventType; segment: string; id: string; sub?: EventSubpage } | null {
  const match = EVENT_PATH.exec(pathname);
  if (!match) return null;
  const eventType = segmentToEventType(match[1]);
  if (!eventType) return null;
  return { eventType, segment: match[1], id: decodeURIComponent(match[2]), sub: match[3] as EventSubpage | undefined };
}
