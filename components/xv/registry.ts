'use client';

import { useEffect, useState, type ComponentType } from 'react';
import type { WeddingData } from '../../src/types/wedding';
import { fetchEventImages, type EventImages } from '../../hooks/useEventImages';
import { preloadImage } from '../../hooks/useEventImagesReady';
import type { EventDayPassProps } from '../eventDay/EventDayPass';
import { isModuleTemplate } from '../../lib/xv/templates';
import type { XvAlbumScreenProps, XvSaveTheDateProps, XvWelcomeProps } from './screen-types';

// Spec 38 — registro de templates de XV. Cada template es un módulo con su invitación y sus 5
// pantallas propias; las pantallas compartidas (WeddingTemplate, InvitationOverlay, SaveTheDate,
// EventDayPass, GuestAlbum, tarjeta QR) preguntan aquí en lugar de comparar con cada id. Para una
// boda no hay entrada y todo sigue igual. Los módulos se cargan aparte (import dinámico): una boda o
// un XV no descargan el código de los demás templates.

export interface XvTemplateModule {
  Template: ComponentType<{ overlayVisible: boolean }>;
  Welcome: ComponentType<XvWelcomeProps>;
  SaveTheDate: ComponentType<XvSaveTheDateProps>;
  Album: ComponentType<XvAlbumScreenProps>;
  Pass: ComponentType<EventDayPassProps>;
  renderQrPng: (wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en') => Promise<Blob>;
  // Fotos que se ven al abrir la invitación (la carga espera a que estén listas).
  openingImages: (images: EventImages, wide: boolean) => (string | undefined)[];
  // Clase del botón flotante de música (para que no tape la barra "Confirmar" en móvil).
  musicClassName: string;
}

const loaders: Record<string, () => Promise<XvTemplateModule>> = {
  'xv-maison': () => import('../xv-maison/module').then((m) => m.default),
  'xv-gala': () => import('../xv-gala/module').then((m) => m.default),
  'xv-romance': () => import('../xv-romance/module').then((m) => m.default),
  'xv-celestial': () => import('../xv-celestial/module').then((m) => m.default),
  // Spec 40 — plantillas de evento de empresa (mismo registro)
  'corporate-grabado': () => import('../corporate-grabado/module').then((m) => m.default),
  'corporate-pase': () => import('../corporate-pase/module').then((m) => m.default),
  'corporate-editorial': () => import('../corporate-editorial/module').then((m) => m.default),
  'corporate-escritura': () => import('../corporate-escritura/module').then((m) => m.default),
  'corporate-temporada': () => import('../corporate-temporada/module').then((m) => m.default),
};

const cache = new Map<string, XvTemplateModule>();
const pending = new Map<string, Promise<XvTemplateModule>>();

export function loadXvTemplate(templateId: string): Promise<XvTemplateModule> {
  const hit = cache.get(templateId);
  if (hit) return Promise.resolve(hit);
  const inFlight = pending.get(templateId);
  if (inFlight) return inFlight;
  const loader = loaders[templateId];
  if (!loader) return Promise.reject(new Error(`Template de XV desconocido: ${templateId}`));
  const p = loader().then((mod) => {
    cache.set(templateId, mod);
    pending.delete(templateId);
    return mod;
  });
  pending.set(templateId, p);
  return p;
}

// El módulo del template, o null mientras se descarga (o si el id no es de XV).
export function useXvTemplate(templateId: string | null | undefined): XvTemplateModule | null {
  const id = isModuleTemplate(templateId) ? templateId : null;
  const [mod, setMod] = useState<XvTemplateModule | null>(() => (id ? cache.get(id) ?? null : null));
  useEffect(() => {
    if (!id) {
      setMod(null);
      return;
    }
    let alive = true;
    loadXvTemplate(id).then((m) => alive && setMod(m));
    return () => {
      alive = false;
    };
  }, [id]);
  return id && mod ? mod : id ? cache.get(id) ?? null : null;
}

// La invitación de XV no se pinta hasta tener el módulo de su template y las fotos que se ven al
// abrir (portada y bienvenida). Con otro template (bodas) no espera nada. Si algo tarda más de
// `timeoutMs`, se sigue sin ello.
export function useXvReady(templateId: string | null | undefined, eventId: string | undefined, timeoutMs = 8000): boolean {
  const id = isModuleTemplate(templateId) && eventId ? templateId : null;
  const key = id ? `${id}:${eventId}` : null;
  const [readyKey, setReadyKey] = useState<string | null>(null);
  useEffect(() => {
    if (!id || !key || !eventId) return;
    let alive = true;
    const mark = () => alive && setReadyKey(key);
    const timer = window.setTimeout(mark, timeoutMs);
    Promise.all([loadXvTemplate(id), fetchEventImages(eventId)])
      .then(([mod, images]) => {
        const wide = window.matchMedia('(min-width: 900px)').matches;
        const urls = mod.openingImages(images, wide).filter((u): u is string => !!u);
        return Promise.all(urls.map(preloadImage));
      })
      .then(mark, mark);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [id, key, eventId, timeoutMs]);
  return !key || readyKey === key;
}

export { isModuleTemplate };
