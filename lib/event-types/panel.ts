import type { EventType, WeddingData } from '../../src/types/wedding';
import { getEventType } from './index';

// Spec 39 — textos del panel y contexto de IA por tipo de evento (las pestañas del editor viven en el editor). La boda guarda
// palabra por palabra los textos que el panel tenía fijos en el código: así una boda se ve igual.
// Solo español (el panel no se traduce). Los tipos sin textos propios usan los de XV como base
// neutral hasta tener su propio spec; hoy solo boda y XV se pueden crear.

export interface PanelText {
  /** "boda" / "XV años" */
  noun: string;
  /** "la boda" / "los XV" */
  the: string;
  /** "tu boda" / "tus XV" */
  your: string;
  /** Etiqueta del tipo en tarjetas y selectores ("Boda" / "XV años") */
  tag: string;
  dateLabel: string; // "Fecha de la boda"
  countdownLong: string; // "DÍAS PARA LA BODA"
  countdownLongOne: string; // "DÍA PARA LA BODA"
  bandOverline: string; // "NOS CASAMOS"
  bandOverlinePast: string; // "NOS CASAMOS · CELEBRADA"
  editorHeader: string; // "Contenido de la boda"
  eventDayLabel: string; // "día de la boda"
  dashboardCountdown: string; // "para el gran día"
  noDietQuestion: string; // "Esta boda no pregunta restricciones alimenticias"
  activateMessage: (id: string) => string; // WhatsApp para activar la invitación
}

export interface AiContext {
  /** Sustantivo para los prompts: "boda" / "fiesta de XV años" */
  eventNoun: string;
  /** Quién habla en los textos de la invitación */
  voice: string;
  /** Cómo se llama a la persona o personas festejadas */
  protagonist: string;
  /** Momentos típicos para el cronograma sugerido */
  timelineHints: string[];
}

const WEDDING: PanelText = {
  noun: 'boda',
  the: 'la boda',
  your: 'tu boda',
  tag: 'Boda',
  dateLabel: 'Fecha de la boda',
  countdownLong: 'DÍAS PARA LA BODA',
  countdownLongOne: 'DÍA PARA LA BODA',
  bandOverline: 'NOS CASAMOS',
  bandOverlinePast: 'NOS CASAMOS · CELEBRADA',
  editorHeader: 'Contenido de la boda',
  eventDayLabel: 'día de la boda',
  dashboardCountdown: 'para el gran día',
  noDietQuestion: 'Esta boda no pregunta restricciones alimenticias',
  activateMessage: (id) => `Hola! Quiero activar mi boda "${id}" con una invitación digital.`,
};

const XV: PanelText = {
  noun: 'XV años',
  the: 'los XV',
  your: 'tus XV',
  tag: 'XV años',
  dateLabel: 'Fecha de los XV',
  countdownLong: 'DÍAS PARA TUS XV',
  countdownLongOne: 'DÍA PARA TUS XV',
  bandOverline: 'MIS XV AÑOS',
  bandOverlinePast: 'MIS XV AÑOS · CELEBRADOS',
  editorHeader: 'Contenido de tus XV',
  eventDayLabel: 'día de los XV',
  dashboardCountdown: 'para tus XV',
  noDietQuestion: 'Esta celebración no pregunta restricciones alimenticias',
  activateMessage: (id) => `Hola! Quiero activar mis XV "${id}" con una invitación digital.`,
};

// Spec 40 — evento de empresa: habla la empresa a su equipo.
const CORPORATE: PanelText = {
  noun: 'evento',
  the: 'el evento',
  your: 'tu evento',
  tag: 'Evento de empresa',
  dateLabel: 'Fecha del evento',
  countdownLong: 'DÍAS PARA EL EVENTO',
  countdownLongOne: 'DÍA PARA EL EVENTO',
  bandOverline: 'EVENTO DE EMPRESA',
  bandOverlinePast: 'EVENTO DE EMPRESA · CELEBRADO',
  editorHeader: 'Contenido del evento',
  eventDayLabel: 'día del evento',
  dashboardCountdown: 'para el evento',
  noDietQuestion: 'Este evento no pregunta restricciones alimenticias',
  activateMessage: (id) => `Hola! Quiero activar el evento de mi empresa "${id}" con una invitación digital.`,
};

const PANEL: Record<EventType, PanelText> = {
  wedding: WEDDING,
  xv: XV,
  baptism: XV,
  baby_shower: XV,
  graduation: XV,
  corporate: CORPORATE,
};

export function getPanelText(type: EventType): PanelText {
  return PANEL[type];
}

const AI: Record<EventType, AiContext> = {
  wedding: { eventNoun: 'boda', voice: 'la pareja', protagonist: 'la pareja', timelineHints: [] },
  xv: {
    eventNoun: 'fiesta de XV años',
    voice: 'la quinceañera, en primera persona',
    protagonist: 'la quinceañera',
    timelineHints: ['misa de acción de gracias', 'recepción', 'entrada de la quinceañera', 'vals con su papá y la corte', 'cambio de zapatilla', 'brindis con los padrinos', 'última muñeca', 'cena', 'baile sorpresa', 'pastel'],
  },
  baptism: { eventNoun: 'bautizo', voice: 'los papás', protagonist: 'el bebé', timelineHints: [] },
  baby_shower: { eventNoun: 'baby shower', voice: 'los papás', protagonist: 'el bebé', timelineHints: [] },
  graduation: { eventNoun: 'graduación', voice: 'quien se gradúa, en primera persona', protagonist: 'quien se gradúa', timelineHints: [] },
  corporate: {
    eventNoun: 'evento de empresa',
    voice: 'la dirección de la empresa, en primera persona del plural, dirigiéndose a su equipo',
    protagonist: 'el equipo de la empresa',
    timelineHints: ['bienvenida y cóctel', 'comida', 'palabras de la dirección', 'reconocimientos', 'rifa', 'brindis', 'música y convivencia'],
  },
};

export function getAiContext(type: EventType): AiContext {
  return AI[type];
}

/** Tipos que se pueden elegir al crear un evento (selector "¿Qué celebras?"). */
export const CREATABLE_EVENT_TYPES: { type: EventType; label: string; hint: string }[] = [
  { type: 'wedding', label: 'Boda', hint: 'Invitados, mesas y tu invitación.' },
  { type: 'xv', label: 'XV años', hint: 'Tu fiesta de quince, con corte y padrinos.' },
];

/**
 * Título del evento en el panel. Boda: "Novia & Novio" (la expresión de siempre). Otros tipos: el
 * nombre de la quinceañera (o festejados). Sin nombres, el id del evento.
 */
export function panelTitle(data: Partial<WeddingData> | null | undefined): string {
  if (getEventType(data) === 'wedding') {
    return [data?.couple?.bride?.name, data?.couple?.groom?.name].filter(Boolean).join(' & ') || data?.id || '';
  }
  return (data?.honorees ?? []).map((h) => h?.name?.trim()).filter(Boolean).join(' & ') || data?.id || '';
}
