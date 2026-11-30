// Spec 28 — mensaje prearmado de WhatsApp y link `wa.me`. Se abre el WhatsApp de la pareja con
// el texto escrito; la pareja pulsa enviar desde su número (sin WhatsApp Business API).
import { eventUrl } from './event-links';
import type { EventType } from '../src/types/wedding';
import type { FirebaseGuest, WeddingData } from '../src/types/wedding';
import { normalizePhone } from './phone';
import { resolveHasEnglish } from './wedding-language';
import { SITE } from './site';

export type WhatsAppMessageKind = 'invitation' | 'saveTheDate' | 'album';

const TEMPLATES: Record<'es' | 'en', Record<WhatsAppMessageKind, string>> = {
  es: {
    invitation:
      '¡Hola, {nombre}! 💌\nCon mucha ilusión queremos invitarte a nuestra boda el {fecha}.\nAquí está tu invitación con todos los detalles y para confirmar tu asistencia:\n{link}\nCon cariño, {novios}',
    saveTheDate:
      '¡Hola, {nombre}! Aparta la fecha: nos casamos el {fecha}. 💍\nAgrégalo a tu calendario aquí:\n{link}\nPronto te llegará la invitación formal.\n{novios}',
    // Spec 30 — link personal del álbum de fotos (bodas sin invitación).
    album:
      '¡Hola {nombre}! Gracias por acompañarnos en nuestra boda el {fecha}. En este enlace puedes subir las fotos que tomes y ver las de todos:\n{link}\nCon cariño, {novios}',
  },
  en: {
    invitation:
      'Hi {nombre}! 💌\nWe would love for you to join us at our wedding on {fecha}.\nHere is your invitation with all the details and your RSVP:\n{link}\nWith love, {novios}',
    saveTheDate:
      "Hi {nombre}! Save the date: we're getting married on {fecha}. 💍\nAdd it to your calendar here:\n{link}\nFormal invitation to follow.\n{novios}",
    album:
      "Hi {nombre}! Thank you for celebrating our wedding with us on {fecha}. Use this link to upload the photos you take and see everyone's:\n{link}\nWith love, {novios}",
  },
};

// Mismo link que copia `handleCopyLink` en la Lista de invitados.
// Spec 35 — la ruta depende del tipo de evento (`/wedding/`, `/xv/`…); sin tipo = boda, igual que antes.
export function buildGuestInvitationUrl(
  origin: string,
  weddingId: string,
  guest: Pick<FirebaseGuest, 'guestId' | 'language'>,
  eventType?: EventType
): string {
  return eventUrl(origin, { eventType, id: weddingId, locale: guest.language || 'es', prefix: 'always', guestId: guest.guestId });
}

// Spec 30 — link personal del álbum (`/fotos?guest=`), siempre con el dominio de producción.
// En español va sin prefijo de idioma (/es/... redirige ahí).
export function buildGuestAlbumUrl(weddingId: string, guest: Pick<FirebaseGuest, 'guestId' | 'language'>, eventType?: EventType): string {
  return eventUrl(SITE.url, { eventType, id: weddingId, locale: guest.language, prefix: 'as-needed', sub: 'fotos', guestId: guest.guestId });
}

// "14 de marzo de 2027" / "March 14, 2027". Vacío si la boda no tiene fecha válida.
function formatWeddingDate(rawDate: string | undefined, lang: 'es' | 'en'): string {
  if (!rawDate) return '';
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function buildDefaultWhatsAppMessage(
  kind: WhatsAppMessageKind,
  guest: FirebaseGuest,
  wedding: WeddingData,
  invitationUrl: string
): string {
  const lang: 'es' | 'en' = resolveHasEnglish(wedding) && guest.language === 'en' ? 'en' : 'es';
  const bride = wedding.couple?.bride?.name?.trim() || '';
  const groom = wedding.couple?.groom?.name?.trim() || '';
  const values: Record<string, string> = {
    nombre: guest.name,
    novios: [bride, groom].filter(Boolean).join(' & '),
    fecha: formatWeddingDate(wedding.event?.date, lang),
    link: invitationUrl,
  };

  // Una línea cuya variable queda vacía (p. ej. {fecha} sin fecha de boda) se quita completa.
  return TEMPLATES[lang][kind]
    .split('\n')
    .filter((line) => !Object.keys(values).some((key) => line.includes(`{${key}}`) && !values[key]))
    .map((line) => line.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match))
    .join('\n');
}

// Con teléfono válido abre el chat de ese número; sin teléfono (o `phone = null`) abre WhatsApp
// para que la pareja elija el contacto.
export function buildWhatsAppUrl(phone: string | null | undefined, text: string): string {
  const normalized = normalizePhone(phone);
  const encoded = encodeURIComponent(text);
  if (normalized.valid && normalized.value) {
    return `https://wa.me/${normalized.value.slice(1)}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
