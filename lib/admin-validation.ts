// Validaciones compartidas por el panel del operador y sus rutas de servidor (spec 08).
import type { EventType } from '../src/types/wedding';
import { isXvTemplate, type XvTemplateId } from './xv/templates';
import { isCorporateTemplate, type CorporateTemplateId } from './corporate/templates';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const TEMPLATE_OPTIONS = [
  { id: 'template-01', name: 'Clásico', description: 'Serif elegante, monograma en sello y detalles botánicos mínimos.' },
  { id: 'template-02', name: 'Moderno', description: 'Sans-serif geométrica, anillos concéntricos y acentos de línea botánica.' },
  { id: 'template-03', name: 'Botánica Editorial', description: 'Fotografía en arco, motivos botánicos y countdown en vivo.' },
  { id: 'template-04', name: 'Jardín Editorial', description: 'Verde oliva oscuro y papel crema, fotos en arco y numerales romanos.' },
] as const;

export type TemplateId = (typeof TEMPLATE_OPTIONS)[number]['id'];

export const isTemplateId = (value: unknown): value is TemplateId => TEMPLATE_OPTIONS.some((t) => t.id === value);

// Spec 39 — los templates de XV (Maison, Gala, Romance, Celestial) con su descripción para el selector
// del operador. Los ids viven en lib/xv/templates.ts.
export const XV_TEMPLATE_OPTIONS = [
  { id: 'xv-maison', name: 'Maison', description: 'Blanco y negro editorial, Bodoni y foto a sangre.' },
  { id: 'xv-gala', name: 'Gala', description: 'Esmeralda y oro, arcos y puertas que se abren.' },
  { id: 'xv-romance', name: 'Romance', description: 'Crema y vino, caligrafía y sello de lacre.' },
  { id: 'xv-celestial', name: 'Celestial', description: 'Medianoche y perla, estrellas y luna.' },
] as const satisfies readonly { id: XvTemplateId; name: string; description: string }[];

// Spec 40 — plantillas de evento de empresa. Los ids viven en lib/corporate/templates.ts.
export const CORPORATE_TEMPLATE_OPTIONS = [
  { id: 'corporate-pase', name: 'Pase de acceso', description: 'Boleto con talón perforado, folio y sello.' },
  { id: 'corporate-grabado', name: 'Grabado', description: 'Papelería fina, marco doble y la fecha como protagonista.' },
  { id: 'corporate-editorial', name: 'Editorial', description: 'Verde bosque, tipografía gigante, como informe anual.' },
  { id: 'corporate-escritura', name: 'Escritura', description: 'Hoja clara con margen de protocolo, cláusulas y sello.' },
  { id: 'corporate-temporada', name: 'Temporada', description: 'Escritura para fin de año: verde pino y vino, más cálida y sin sello.' },
] as const satisfies readonly { id: CorporateTemplateId; name: string; description: string }[];

// Spec 39 — un template es válido según el tipo de evento: boda → template-01…04; XV → los de XV.
// Los demás tipos aún no tienen templates.
export function isTemplateIdFor(eventType: EventType, value: unknown): boolean {
  if (eventType === 'wedding') return isTemplateId(value);
  if (eventType === 'xv') return typeof value === 'string' && isXvTemplate(value);
  if (eventType === 'corporate') return typeof value === 'string' && isCorporateTemplate(value);
  return false;
}

// Template de cualquier tipo (validación previa, antes de leer el documento).
export const isAnyTemplateId = (value: unknown): value is string =>
  isTemplateId(value) || (typeof value === 'string' && (isXvTemplate(value) || isCorporateTemplate(value)));

// Template por defecto de cada tipo, cuando el documento no trae uno válido.
export const defaultTemplateFor = (eventType: EventType): string =>
  eventType === 'xv' ? 'xv-maison' : eventType === 'corporate' ? 'corporate-pase' : 'template-01';

export const MAX_OWNER_EMAILS = 6;

export const isValidEmail = (value: string) => value.length <= 120 && EMAIL_RE.test(value);

// 'YYYY-MM-DD' que además sea una fecha real (rechaza 2026-02-31).
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

// Normaliza a minúsculas, sin espacios ni duplicados; devuelve null si alguno no es un correo válido.
export function normalizeEmailList(values: unknown, min: number, max: number): string[] | null {
  if (!Array.isArray(values)) return null;
  const unique = Array.from(new Set(values.map((v) => (typeof v === 'string' ? v.trim().toLowerCase() : ''))));
  if (unique.length < min || unique.length > max) return null;
  return unique.every(isValidEmail) ? unique : null;
}
