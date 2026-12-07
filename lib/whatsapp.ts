// Spec 28 — mensaje prearmado de WhatsApp y link `wa.me`. Se abre el WhatsApp de la pareja con
// el texto escrito; la pareja pulsa enviar desde su número (sin WhatsApp Business API).
import { eventUrl } from './event-links';
import type { EventType, FirebaseGuest, WeddingData } from '../src/types/wedding';
import { getEventType } from './event-types';
import { getEventIdentity } from './event-identity';
import { normalizePhone } from './phone';
import { resolveHasEnglish } from './wedding-language';
import { SITE } from './site';

export type WhatsAppMessageKind = 'invitation' | 'saveTheDate' | 'album';

type Templates = Record<'es' | 'en', Record<WhatsAppMessageKind, string>>;

// Plantillas de boda (sin cambios desde el spec 28/30).
const WEDDING_TEMPLATES: Templates = {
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

// Spec 36 — XV años, en la voz de la quinceañera.
const XV_TEMPLATES: Templates = {
  es: {
    invitation:
      '¡Hola, {nombre}! 💌\nCon mucha ilusión quiero invitarte a mis XV años el {fecha}.\nAquí está tu invitación con todos los detalles y para confirmar tu asistencia:\n{link}\nCon cariño, {novios}',
    saveTheDate:
      '¡Hola, {nombre}! Aparta la fecha: celebro mis XV años el {fecha}. ✨\nAgrégalo a tu calendario aquí:\n{link}\nPronto te llegará la invitación formal.\n{novios}',
    album:
      '¡Hola, {nombre}! Gracias por acompañarme en mis XV años el {fecha}. En este enlace puedes subir las fotos que tomes y ver las de todos:\n{link}\nCon cariño, {novios}',
  },
  en: {
    invitation:
      'Hi {nombre}! 💌\nI would love for you to join me at my quinceañera on {fecha}.\nHere is your invitation with all the details and your RSVP:\n{link}\nWith love, {novios}',
    saveTheDate:
      "Hi {nombre}! Save the date: I'm celebrating my quinceañera on {fecha}. ✨\nAdd it to your calendar here:\n{link}\nFormal invitation to follow.\n{novios}",
    album:
      "Hi {nombre}! Thank you for celebrating my quinceañera with me on {fecha}. Use this link to upload the photos you take and see everyone's:\n{link}\nWith love, {novios}",
  },
};

// Spec 36 — tipos sin textos propios todavía (bautizo, baby shower, graduación hasta sus specs):
// mensaje neutro, para que nunca digan "nos casamos".
const NEUTRAL_TEMPLATES: Templates = {
  es: {
    invitation:
      '¡Hola, {nombre}! 💌\nCon mucha ilusión queremos invitarte a celebrar con nosotros el {fecha}.\nAquí está tu invitación con todos los detalles y para confirmar tu asistencia:\n{link}\nCon cariño, {novios}',
    saveTheDate:
      '¡Hola, {nombre}! Aparta la fecha: celebramos el {fecha}. ✨\nAgrégalo a tu calendario aquí:\n{link}\nPronto te llegará la invitación formal.\n{novios}',
    album:
      '¡Hola, {nombre}! Gracias por celebrar con nosotros el {fecha}. En este enlace puedes subir las fotos que tomes y ver las de todos:\n{link}\nCon cariño, {novios}',
  },
  en: {
    invitation:
      'Hi {nombre}! 💌\nWe would love for you to celebrate with us on {fecha}.\nHere is your invitation with all the details and your RSVP:\n{link}\nWith love, {novios}',
    saveTheDate:
      "Hi {nombre}! Save the date: we're celebrating on {fecha}. ✨\nAdd it to your calendar here:\n{link}\nFormal invitation to follow.\n{novios}",
    album:
      "Hi {nombre}! Thank you for celebrating with us on {fecha}. Use this link to upload the photos you take and see everyone's:\n{link}\nWith love, {novios}",
  },
};

const TEMPLATES_BY_TYPE: Partial<Record<EventType, Templates>> = { wedding: WEDDING_TEMPLATES, xv: XV_TEMPLATES };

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
  // Spec 36 — la firma sale de la identidad: "Karen & Juan" (igual que antes) o "Sofía".
  const values: Record<string, string> = {
    nombre: guest.name,
    novios: getEventIdentity(wedding).title,
    fecha: formatWeddingDate(wedding.event?.date, lang),
    link: invitationUrl,
  };

  // Una línea cuya variable queda vacía (p. ej. {fecha} sin fecha de boda) se quita completa.
  const templates = TEMPLATES_BY_TYPE[getEventType(wedding)] ?? NEUTRAL_TEMPLATES;
  return templates[lang][kind]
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
