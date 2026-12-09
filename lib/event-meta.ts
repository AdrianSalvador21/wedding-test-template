import type { EventType, WeddingData } from '../src/types/wedding';
import { getEventProfile, getEventType } from './event-types';
import { getEventIdentity } from './event-identity';

// Spec 35 — resumen público de un evento y textos para compartir (título, descripción).
// Es lógica pura: la usan la metadata (Node, con firebase-admin) y la imagen OG (edge, con la API
// REST de Firestore), así las dos dicen exactamente lo mismo.

export interface EventSummary {
  exists: boolean;
  eventType: EventType;
  title: string; // "Karen & Juan" · "Sofía" (getEventIdentity)
  names: string[];
  date: string | null; // ISO
  city: string; // nombre del lugar de la recepción, o de la ceremonia
  isDemo: boolean;
  unavailable?: boolean; // true = no se pudo leer (Firestore caído): no se redirige por segmento
  spanishOnly?: boolean; // Spec 40 — evento de empresa sin inglés: /en/ redirige a /es/
  eventName?: string; // Spec 40 — evento de empresa: "Comida de fin de año" (para el título al compartir)
  loader?: BrandLoader; // Spec 40 — carga con los anillos del sello de la plantilla Escritura
  card?: BrandCard; // Imagen para compartir propia (plantilla Temporada)
}

/** Datos para la imagen al compartir de la plantilla Temporada: logo, nombre y color de marca. */
export interface BrandCard {
  templateId: 'corporate-temporada';
  company: string;
  logoUrl: string | null;
  accent: string | null;
}

/** Datos para pintar la carga propia antes de tener el evento completo (plantilla Escritura). */
export interface BrandLoader {
  templateId: 'corporate-escritura';
  accent: string | null;
}

export type EventSubpageMeta = 'aparta-la-fecha' | 'fotos' | undefined;
type Lang = 'es' | 'en';

const lang = (locale: string | undefined): Lang => (locale === 'en' ? 'en' : 'es');

function localized(value: unknown, l: Lang): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const v = value as { es?: unknown; en?: unknown };
    const picked = l === 'en' ? v.en || v.es : v.es || v.en;
    return typeof picked === 'string' ? picked.trim() : '';
  }
  return '';
}

export function emptySummary(isDemo = false): EventSummary {
  return { exists: false, eventType: 'wedding', title: '', names: [], date: null, city: '', isDemo };
}

// Arma el resumen a partir del documento (de Firestore o de los datos de prueba).
export function summaryFromDoc(doc: Partial<WeddingData> | null | undefined, isDemo: boolean, locale?: string): EventSummary {
  if (!doc) return emptySummary(isDemo);
  const identity = getEventIdentity(doc);
  const l = lang(locale);
  const city = localized(doc.event?.receptionVenue?.name, l) || localized(doc.event?.ceremonyVenue?.name, l);
  const date = typeof doc.event?.date === 'string' && doc.event.date ? doc.event.date : null;
  const eventType = getEventType(doc);
  // En empresa el inglés se activa a propósito (casilla del editor); los textos EN de respaldo no cuentan.
  const spanishOnly = eventType === 'corporate' && doc.hasEnglish !== true;
  const eventName = eventType === 'corporate' ? localized(doc.corporate?.eventName, l) : '';
  const loader = eventType === 'corporate' && doc.template?.id === 'corporate-escritura' ? brandLoader(doc) : null;
  const card = eventType === 'corporate' && doc.template?.id === 'corporate-temporada' ? brandCard(doc) : null;
  return {
    exists: true,
    eventType,
    title: identity.title,
    names: identity.names,
    date,
    city,
    isDemo,
    ...(spanishOnly ? { spanishOnly } : {}),
    ...(eventName ? { eventName } : {}),
    ...(loader ? { loader } : {}),
    ...(card ? { card } : {}),
  };
}

function brandCard(doc: Partial<WeddingData>): BrandCard {
  const c = doc.corporate;
  const accent = c?.accent;
  const logo = typeof c?.logoUrl === 'string' ? c.logoUrl.trim() : '';
  return {
    templateId: 'corporate-temporada',
    company: (doc.honorees?.[0]?.name || '').trim() || getEventIdentity(doc).title, // la empresa va en honorees[0]
    logoUrl: logo || null,
    accent: typeof accent === 'string' && /^#[0-9a-f]{6}$/i.test(accent.trim()) ? accent.trim() : null,
  };
}

// La tinta de la carga es el color de marca del evento (sin él, la plantilla usa su vino).
function brandLoader(doc: Partial<WeddingData>): BrandLoader {
  const accent = doc.corporate?.accent;
  return {
    templateId: 'corporate-escritura',
    accent: typeof accent === 'string' && /^#[0-9a-f]{6}$/i.test(accent.trim()) ? accent.trim() : null,
  };
}

// "Sábado 13 de marzo de 2027" / "Saturday, March 13, 2027", en hora de CDMX. Vacío sin fecha válida.
export function formatEventDate(iso: string | null, locale?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const l = lang(locale);
  const text = d.toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Mexico_City',
  });
  if (l === 'en') return text;
  const clean = text.replace(',', '');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

const SUBPAGE_PREFIX: Record<Exclude<EventSubpageMeta, undefined>, Record<Lang, string>> = {
  'aparta-la-fecha': { es: 'Aparta la fecha · ', en: 'Save the date · ' },
  fotos: { es: 'Álbum · ', en: 'Album · ' },
};

// "Boda de Karen & Juan" · "XV años de Sofía" · "Karen & Juan's Wedding". Sin nombres: "Invitación".
export function eventMetaTitle(summary: EventSummary, locale?: string, sub?: EventSubpageMeta): string {
  const l = lang(locale);
  // Spec 40 — evento de empresa con nombre: "Comida de fin de año · Notaría 29".
  const base = summary.eventType === 'corporate' && summary.eventName && summary.title
    ? `${summary.eventName} · ${summary.title}`
    : summary.title
    ? getEventProfile(summary.eventType).metaTitle[l].replace('{names}', summary.title)
    : l === 'en'
      ? 'Invitation'
      : 'Invitación';
  return (sub ? SUBPAGE_PREFIX[sub][l] : '') + base;
}

// "Sábado 13 de marzo de 2027 · Hacienda Los Arcos". Sin lugar, solo la fecha; sin fecha, vacía.
export function eventMetaDescription(summary: EventSummary, locale?: string): string {
  const date = formatEventDate(summary.date, locale);
  if (!date) return '';
  return summary.city ? `${date} · ${summary.city}` : date;
}

// Convierte un documento de la API REST de Firestore (`fields` tipados) a un objeto plano.
type RestValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  timestampValue?: string;
  mapValue?: { fields?: Record<string, RestValue> };
  arrayValue?: { values?: RestValue[] };
};

function fromRestValue(v: RestValue): unknown {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('mapValue' in v) return fromRestFields(v.mapValue?.fields ?? {});
  if ('arrayValue' in v) return (v.arrayValue?.values ?? []).map(fromRestValue);
  return null;
}

export function fromRestFields(fields: Record<string, RestValue>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromRestValue(v)]));
}
