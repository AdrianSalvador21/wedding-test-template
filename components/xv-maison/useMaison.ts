'use client';

import { createContext, useContext } from 'react';
import type { WeddingData } from '../../src/types/wedding';
import type { EventImages } from '../../hooks/useEventImages';
import { MAISON_COPY, type MaisonLang } from './copy';

// Spec 37 — datos comunes de Maison para todas sus secciones y pantallas.
export const MAISON_TIME_ZONE = 'America/Mexico_City';

// Fotos con nombre que Maison espera (solo para el aviso en desarrollo de las que faltan).
export const MAISON_SLOTS = ['hero', 'heroMobile', 'message', 'celebration', 'itinerary', 'album', 'closing', 'welcome', 'pass', 'card'] as const;

export interface MaisonContextValue {
  wedding: WeddingData;
  lang: MaisonLang;
  images: EventImages;
  visible: (key: string) => boolean;
}

export const MaisonContext = createContext<MaisonContextValue | null>(null);

export function useMaison() {
  const value = useContext(MaisonContext);
  if (!value) throw new Error('useMaison fuera de TemplateXvMaison');
  return value;
}

export function maisonCopy(lang: MaisonLang) {
  return MAISON_COPY[lang];
}

export function bi(value: unknown, lang: MaisonLang): string {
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

function validDate(raw: string | undefined): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function eventDate(wedding: Partial<WeddingData>): Date | null {
  return validDate(wedding.event?.date);
}

const locale = (lang: MaisonLang) => (lang === 'en' ? 'en-US' : 'es-MX');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "Sábado 13 de marzo, 2027" / "Saturday, March 13, 2027"
export function longDate(date: Date, lang: MaisonLang): string {
  if (lang === 'en') {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: MAISON_TIME_ZONE });
  }
  const weekday = date.toLocaleDateString('es-MX', { weekday: 'long', timeZone: MAISON_TIME_ZONE });
  const dayMonth = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: MAISON_TIME_ZONE });
  const year = date.toLocaleDateString('es-MX', { year: 'numeric', timeZone: MAISON_TIME_ZONE });
  return `${cap(weekday)} ${dayMonth}, ${year}`;
}

// "13 de marzo" / "March 13"
export function dayMonth(date: Date, lang: MaisonLang): string {
  return date.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', timeZone: MAISON_TIME_ZONE });
}

// "13 de febrero de 2027" / "February 13, 2027"
export function fullDate(date: Date, lang: MaisonLang): string {
  return date.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: MAISON_TIME_ZONE });
}

// "13 · 03 · 2027"
export function dotDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: MAISON_TIME_ZONE }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('day')} · ${get('month')} · ${get('year')}`;
}

export function dateParts(date: Date, lang: MaisonLang) {
  const parts = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: MAISON_TIME_ZONE }).formatToParts(date);
  const num = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const monthName = cap(date.toLocaleDateString(locale(lang), { month: 'long', timeZone: MAISON_TIME_ZONE }));
  const weekday = cap(date.toLocaleDateString(locale(lang), { weekday: 'long', timeZone: MAISON_TIME_ZONE }));
  return { day: num('day'), month: num('month'), year: num('year'), monthName, weekday };
}

// "17:00" → "17:00 h" en español; en inglés se deja igual.
export function hourLabel(time: string | undefined, lang: MaisonLang): string {
  if (!time) return '';
  return lang === 'en' ? time : `${time} h`;
}

export function mapsLinks(venue: { name?: unknown; address?: string; mapsUrl?: string } | undefined, lang: MaisonLang) {
  const name = bi(venue?.name, lang);
  const query = [name, venue?.address].filter(Boolean).join(', ');
  return {
    maps: venue?.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    waze: `https://waze.com/ul?q=${encodeURIComponent(query)}`,
  };
}

export type { WeddingData };
