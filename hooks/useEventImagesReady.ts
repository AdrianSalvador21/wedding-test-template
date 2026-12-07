'use client';

import { useEffect, useState } from 'react';
import { fetchEventImages, type EventImageSlot, type EventImages } from './useEventImages';

// Spec 37 — la pantalla de carga se mantiene hasta que las fotos que se ven al abrir (portada,
// bienvenida) están descargadas y decodificadas: así nunca aparece una foto a medio cargar. Con
// `eventId` vacío no espera nada. Si una foto falla o tarda más de `timeoutMs`, se sigue sin ella.
const decoded = new Set<string>();

export function preloadImage(src: string): Promise<void> {
  if (decoded.has(src)) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => {
      decoded.add(src);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().then(done, done);
      else done();
    };
    img.onerror = done;
    img.src = src;
  });
}

export function useEventImagesReady(
  eventId: string | undefined,
  pick: (images: EventImages, wide: boolean) => (string | undefined)[],
  timeoutMs = 8000
): boolean {
  // Se guarda el id que ya está listo: al llegar un evento nuevo, el mismo render ya cuenta como
  // "cargando" (no se pinta ni un cuadro sin sus fotos).
  const [readyId, setReadyId] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
    let alive = true;
    const markReady = () => alive && setReadyId(eventId);
    const timer = window.setTimeout(markReady, timeoutMs);
    fetchEventImages(eventId)
      .then((images) => {
        const wide = window.matchMedia('(min-width: 900px)').matches;
        const urls = pick(images, wide).filter((u): u is string => !!u);
        return Promise.all(urls.map(preloadImage));
      })
      .then(markReady);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
    // `pick` es una función fija por pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, timeoutMs]);

  return !eventId || readyId === eventId;
}

// Fotos de Maison que se ven al abrir la invitación: la portada del ancho actual y la bienvenida.
export const maisonOpeningImages = (images: EventImages, wide: boolean) => {
  const slot = (s: EventImageSlot) => images.slots[s];
  return [wide ? slot('hero') || slot('heroMobile') : slot('heroMobile') || slot('hero'), slot('welcome')];
};

// Aparta la fecha de Maison: la foto vertical (también en la columna de escritorio).
export const maisonSaveTheDateImages = (images: EventImages) => [images.slots.heroMobile || images.slots.hero];
