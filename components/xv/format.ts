import type { WeddingData } from '../../src/types/wedding';

// Spec 38 — formato común de los templates de XV (nombres, lugar, fechas, horas, mapas). Salió de
// components/xv-maison/useMaison.ts para que los cuatro templates lo compartan.
export type XvLang = 'es' | 'en';

export const XV_TIME_ZONE = 'America/Mexico_City';

export function bi(value: unknown, lang: XvLang): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const v = value as { es?: string; en?: string };
    return (lang === 'en' ? v.en || v.es : v.es || v.en) || '';
  }
  return '';
}

export function honoreeName(wedding: Partial<WeddingData>): string {
  return (wedding.honorees?.[0]?.name || '').trim();
}

export function eventPlace(wedding: Partial<WeddingData>): string {
  return (wedding.xv?.place || wedding.saveTheDate?.place || '').trim();
}

export function eventDate(wedding: Partial<WeddingData>): Date | null {
  const raw = wedding.event?.date;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

const locale = (lang: XvLang) => (lang === 'en' ? 'en-US' : 'es-MX');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "Sábado 13 de marzo, 2027" / "Saturday, March 13, 2027"
export function longDate(date: Date, lang: XvLang): string {
  if (lang === 'en') {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: XV_TIME_ZONE });
  }
  const weekday = date.toLocaleDateString('es-MX', { weekday: 'long', timeZone: XV_TIME_ZONE });
  const dm = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: XV_TIME_ZONE });
  const year = date.toLocaleDateString('es-MX', { year: 'numeric', timeZone: XV_TIME_ZONE });
  return `${cap(weekday)} ${dm}, ${year}`;
}

// "Sábado 13 de marzo de 2027" / "Saturday, March 13, 2027"
export function longDateDe(date: Date, lang: XvLang): string {
  if (lang === 'en') return longDate(date, lang);
  return cap(date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: XV_TIME_ZONE }));
}

// "13 de marzo" / "March 13"
export function dayMonth(date: Date, lang: XvLang): string {
  return date.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', timeZone: XV_TIME_ZONE });
}

// "13 de febrero de 2027" / "February 13, 2027"
export function fullDate(date: Date, lang: XvLang): string {
  return date.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: XV_TIME_ZONE });
}

export function dateParts(date: Date, lang: XvLang) {
  const parts = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: XV_TIME_ZONE }).formatToParts(date);
  const num = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const monthName = cap(date.toLocaleDateString(locale(lang), { month: 'long', timeZone: XV_TIME_ZONE }));
  const weekday = cap(date.toLocaleDateString(locale(lang), { weekday: 'long', timeZone: XV_TIME_ZONE }));
  return { day: num('day'), month: num('month'), year: num('year'), monthName, weekday };
}

// "13 · 03 · 2027"
export function dotDate(date: Date): string {
  const p = dateParts(date, 'es');
  const two = (n: number) => (n < 10 ? `0${n}` : String(n));
  return `${two(p.day)} · ${two(p.month)} · ${p.year}`;
}

export function toRoman(n: number): string {
  const map: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  let rest = Math.max(0, Math.floor(n));
  for (const [v, s] of map) {
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  }
  return out;
}

// "XIII · III · MMXXVII"
export function romanDate(date: Date): string {
  const p = dateParts(date, 'es');
  return `${toRoman(p.day)} · ${toRoman(p.month)} · ${toRoman(p.year)}`;
}

// "17:00" → "17:00 h" en español; en inglés se deja igual.
export function hourLabel(time: string | undefined, lang: XvLang): string {
  if (!time) return '';
  return lang === 'en' ? time : `${time} h`;
}

export function mapsLinks(venue: { name?: unknown; address?: string; mapsUrl?: string } | undefined, lang: XvLang) {
  const name = bi(venue?.name, lang);
  const query = [name, venue?.address].filter(Boolean).join(', ');
  return {
    maps: venue?.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    waze: `https://waze.com/ul?q=${encodeURIComponent(query)}`,
  };
}

export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
