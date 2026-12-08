import type { EventType } from '../../src/types/wedding';

// Spec 34 — perfil de un tipo de evento. En este spec solo lleva lo que usan la creación y la
// identidad; los specs siguientes lo extienden (ruta en el 35, textos en el 36, secciones en el 37,
// pestañas del editor en el 38, contexto de IA en el 39, paletas en el 40).
export interface EventTypeProfile {
  type: EventType;
  enabled: boolean; // false = solo el operador puede crearlo (pruebas internas)
  label: string; // "Boda", "XV años", "Bautizo", "Baby shower", "Graduación"
  honorees: { min: number; max: number; label: string; labelPlural: string };
  defaults: {
    ceremony: { time: string; duration: number }; // minutos
    reception: { time: string; duration: number };
  };
  idStrategy: 'couple' | 'name-year';
  sponsorRoles: string[]; // sugerencias para el editor (spec 38)
  // Spec 35 — segmento de la ruta pública (`/xv/{id}`) y plantilla del título al compartir.
  // `{names}` se reemplaza por el título de `getEventIdentity` ("Karen & Juan", "Sofía").
  routeSegment: EventRouteSegment;
  metaTitle: { es: string; en: string };
  // Spec 36 — artículos para las pantallas del personal (modo hostess, lista impresa), solo español.
  staffLabels: { the: string; this: string; other: string };
}

export type EventRouteSegment = 'wedding' | 'xv' | 'baptism' | 'baby-shower' | 'graduation' | 'evento';
