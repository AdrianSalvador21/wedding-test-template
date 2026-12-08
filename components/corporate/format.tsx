import { Fragment, type ReactNode } from 'react';
import type { CorporateData, WeddingData } from '../../src/types/wedding';
import { bi, dateParts, eventDate, fullDate, type XvLang } from '../xv/format';

// Spec 40 — formato común de las plantillas de evento de empresa (Grabado, Pase de acceso, Editorial).
// La empresa es `honorees[0]`; los textos propios viven en `corporate`.

export const corp = (wedding: Partial<WeddingData>): Partial<CorporateData> => wedding.corporate ?? {};

export function companyName(wedding: Partial<WeddingData>): string {
  return (wedding.honorees?.[0]?.name || '').trim();
}

/** "Grupo Altavista" → "GA"; una sola palabra → sus dos primeras letras. */
export function companyInitials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** `*texto*` se pinta en itálica (el acento del diseño); el resto, tal cual. */
export function Em({ text }: { text: string }): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((p, i) => (i % 2 === 1 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>));
}

/** Quita los `*` de acento (para textos planos: atributos, títulos del calendario). */
export const plain = (text: string) => text.replace(/\*/g, '');

/** Párrafos separados por una línea en blanco. */
export const paragraphs = (value: unknown, lang: XvLang): string[] =>
  bi(value, lang)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const accessTime = (wedding: Partial<WeddingData>): string => (wedding.event?.time || '').trim();

/** "16 de diciembre" → { day: 16, month: 'de diciembre' } / { day: 16, month: 'December' } */
export function dayAndMonth(wedding: Partial<WeddingData>, lang: XvLang) {
  const date = eventDate(wedding);
  if (!date) return null;
  const p = dateParts(date, lang);
  return { day: p.day, month: lang === 'en' ? p.monthName : `de ${p.monthName.toLowerCase()}`, weekday: p.weekday, year: p.year };
}

/** Fecha límite (YYYY-MM-DD) como "11 de diciembre" / "December 11". */
export function deadlineLabel(deadline: string | undefined, lang: XvLang): string {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return '';
  const d = new Date(`${deadline}T18:00:00.000Z`);
  const full = fullDate(d, lang);
  // Sin año: el evento es del mismo año casi siempre.
  return full.replace(/ de \d{4}$/, '').replace(/, \d{4}$/, '');
}

const icsUtc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/**
 * Google Calendar con la hora de acceso (America/Mexico_City) y 5 horas de duración. El título es el
 * del evento ("Comida de fin de año · Grupo Altavista"), sin textos de boda ni XV.
 */
export function corporateCalendarUrl(wedding: Partial<WeddingData>, lang: XvLang, invitationUrl: string): string | null {
  const date = eventDate(wedding);
  if (!date) return null;
  const p = dateParts(date, 'es');
  const [h, m] = (accessTime(wedding) || '12:00').split(':').map((n) => Number(n) || 0);
  // Ciudad de México no tiene horario de verano desde 2022: UTC−6 todo el año.
  const start = new Date(Date.UTC(p.year, p.month - 1, p.day, h + 6, m));
  const end = new Date(start.getTime() + 5 * 36e5);
  const venue = wedding.event?.receptionVenue;
  const title = [plain(bi(corp(wedding).eventName, lang)), companyName(wedding)].filter(Boolean).join(' · ');
  const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${icsUtc(start)}/${icsUtc(end)}`, details: invitationUrl });
  const location = [bi(venue?.name, lang), venue?.address].filter(Boolean).join(', ');
  if (location) params.set('location', location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Número para mostrar y su link de WhatsApp (solo dígitos; 10 dígitos = México). */
export function phoneLinks(phone: string | undefined) {
  const shown = (phone || '').trim();
  const digits = shown.replace(/\D/g, '');
  const wa = digits.length === 10 ? `52${digits}` : digits;
  return { shown, wa: wa ? `https://wa.me/${wa}` : null };
}
