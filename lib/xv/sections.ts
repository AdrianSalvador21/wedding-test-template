import type { WeddingData } from '../../src/types/wedding';
import { isAlbumEnabled } from '../album';

// Spec 37 — qué secciones de un template de XV tienen datos. La usan el template (qué pintar), la nav
// y la barra móvil (a qué enlazar): una sección sin datos no aparece y nadie apunta a ella.
// Es la misma regla para Maison y para los templates 37b-d.
export type XvSectionKey =
  | 'message'
  | 'countdown'
  | 'celebration'
  | 'family'
  | 'itinerary'
  | 'court'
  | 'gallery'
  | 'venues'
  | 'dress'
  | 'stay'
  | 'note'
  | 'gifts'
  | 'album'
  | 'rsvp';

const text = (value: unknown): string => {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const v = value as { es?: string; en?: string };
    return (v.es || v.en || '').trim();
  }
  return '';
};

export function hasVenue(wedding: Partial<WeddingData>): { ceremony: boolean; reception: boolean } {
  return {
    ceremony: !!text(wedding.event?.ceremonyVenue?.name),
    reception: !!text(wedding.event?.receptionVenue?.name),
  };
}

export function xvSectionVisible(key: XvSectionKey, wedding: Partial<WeddingData>, galleryCount: number): boolean {
  const venues = hasVenue(wedding);
  switch (key) {
    case 'message':
      return !!wedding.xv?.message && (wedding.xv.message.paragraphs ?? []).some((p) => text(p)) ;
    case 'countdown':
      return !!wedding.event?.date && !Number.isNaN(new Date(wedding.event.date).getTime());
    case 'celebration':
    case 'venues':
      return venues.ceremony || venues.reception;
    case 'family': {
      const f = wedding.family;
      return !!f?.enabled && ((f.parents ?? []).some((p) => text(p.names)) || (f.sponsors ?? []).some((s) => text(s.names)));
    }
    case 'itinerary':
      return (wedding.timeline ?? []).some((item) => text(item.title));
    case 'court': {
      const f = wedding.family;
      return !!f?.enabled && (f.court ?? []).some((g) => (g.names ?? []).some((n) => text(n)));
    }
    case 'gallery':
      return galleryCount > 0;
    case 'dress':
      return !!text(wedding.event?.dressCode?.style);
    case 'stay':
      return (wedding.accommodation?.hotels ?? []).some((h) => text(h.name));
    case 'note':
      return !!wedding.adultOnlyEvent?.enabled && !!text(wedding.adultOnlyEvent.message);
    case 'gifts': {
      const g = wedding.giftRegistry;
      return !!g?.enabled && (!!(g.bankAccount?.clabe || g.bankAccount?.accountNumber) || (g.registries ?? []).some((r) => text(r.name)));
    }
    case 'album':
      return isAlbumEnabled(wedding);
    case 'rsvp':
      return wedding.rsvp?.enabled !== false;
    default:
      return false;
  }
}
