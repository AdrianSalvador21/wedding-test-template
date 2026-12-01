'use client';

import { useEffect, useState } from 'react';

// Spec 37 — fotos de un template de XV: los slots con nombre de cada sección y la galería.
// A diferencia de `useWeddingImages`, nunca rellena con fotos de ejemplo: un evento real jamás
// debe mostrar a una quinceañera ajena. Sin archivo, el slot queda vacío y la sección usa su
// variante sin foto.
export type EventImageSlot =
  | 'hero'
  | 'heroMobile'
  | 'message'
  | 'celebration'
  | 'itinerary'
  | 'album'
  | 'closing'
  | 'closingMobile'
  | 'welcome'
  | 'pass'
  | 'card'
  | 'band' // Spec 38 — banda a sangre entre secciones (Romance)
  | 'note'; // Spec 38 — foto de la nota sobre niños (Romance)

export interface EventImages {
  loaded: boolean;
  slots: Partial<Record<EventImageSlot, string>>;
  gallery: string[];
}

const cache = new Map<string, EventImages>();
const pending = new Map<string, Promise<EventImages>>();

export function fetchEventImages(eventId: string): Promise<EventImages> {
  const hit = cache.get(eventId);
  if (hit) return Promise.resolve(hit);
  const inFlight = pending.get(eventId);
  if (inFlight) return inFlight;
  const request = fetch(`/api/wedding-images/${encodeURIComponent(eventId)}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data): EventImages => {
      const slots: EventImages['slots'] = { ...(data?.slots ?? {}) };
      // hero.jpg ya existía antes del spec 37: sale de `heroImage` si la API no lo listó.
      if (!slots.hero && data?.heroImage) slots.hero = data.heroImage;
      const images = { loaded: true, slots, gallery: Array.isArray(data?.galleryImages) ? data.galleryImages : [] };
      cache.set(eventId, images);
      return images;
    })
    .catch(() => ({ loaded: true, slots: {}, gallery: [] }))
    .finally(() => pending.delete(eventId));
  pending.set(eventId, request);
  return request;
}

const EMPTY: EventImages = { loaded: false, slots: {}, gallery: [] };

export function useEventImages(eventId: string | undefined, required: EventImageSlot[] = []): EventImages {
  const [images, setImages] = useState<EventImages>(() => (eventId && cache.get(eventId)) || EMPTY);

  useEffect(() => {
    if (!eventId) return;
    let alive = true;
    fetchEventImages(eventId).then((result) => {
      if (!alive) return;
      setImages(result);
      if (process.env.NODE_ENV === 'development') {
        const missing = required.filter((slot) => !result.slots[slot]);
        if (missing.length) {
          console.warn(`[xv] ${eventId}: faltan fotos con nombre (${missing.join(', ')}). Esas secciones se arman sin foto.`);
        }
      }
    });
    return () => {
      alive = false;
    };
    // `required` es una lista fija por template.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  return images;
}
