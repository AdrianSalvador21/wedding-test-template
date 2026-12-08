import type { EventType } from '../src/types/wedding';
import { getAiContext } from './event-types/panel';

// Spec 39 — adapta los prompts de la IA del editor al tipo de evento. Con una boda devuelve el texto
// tal cual (los prompts de boda no cambian ni una letra). Con un XV cambia "boda" por "XV años" en
// las frases fijas de los prompts; los prompts propios de XV (mensaje de la quinceañera, cronograma,
// aparta la fecha) se arman en cada ruta con `getAiContext`.

export interface AiRunContext {
  eventType: EventType;
  /** Nombre de la persona festejada (XV), leído del documento */
  honoree: string;
}

const XV_REPLACEMENTS: [RegExp, string][] = [
  [/invitaciones de boda/g, 'invitaciones de XV años'],
  [/invitación de boda/g, 'invitación de XV años'],
  [/planeador de bodas/g, 'planeador de fiestas de XV años'],
  [/invitados de una boda/g, 'invitados de una fiesta de XV años'],
  [/el viaje a una boda/g, 'el viaje a una fiesta de XV años'],
];

// Spec 40 — evento de empresa.
const CORPORATE_REPLACEMENTS: [RegExp, string][] = [
  [/invitaciones de boda/g, 'invitaciones de eventos de empresa'],
  [/invitación de boda/g, 'invitación de evento de empresa'],
  [/planeador de bodas/g, 'planeador de eventos corporativos'],
  [/invitados de una boda/g, 'invitados de un evento de empresa'],
  [/el viaje a una boda/g, 'el traslado a un evento de empresa'],
];

export function adaptPrompt(text: string, eventType: EventType): string {
  if (eventType === 'wedding') return text;
  const replacements = eventType === 'corporate' ? CORPORATE_REPLACEMENTS : XV_REPLACEMENTS;
  return replacements.reduce((acc, [re, to]) => acc.replace(re, to), text);
}

export { getAiContext };
