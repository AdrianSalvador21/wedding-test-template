// Mismo número de WhatsApp que usa la landing (components/landing/*).
export const WHATSAPP_NUMBER = '529602460590';

// Saludo por defecto: lo usan los botones sin mensaje al agregarles la etiqueta de origen (spec 11).
export const DEFAULT_WHATSAPP_MESSAGE = 'Hola! Me interesa conocer más sobre las invitaciones digitales de Invyta.';

// Mensaje del botón principal "Cotiza por WhatsApp" (hero, Nav, cierre y barra móvil), spec 26.
export const QUOTE_WHATSAPP_MESSAGE = 'Hola! Quiero cotizar mi invitación de boda con Invyta.';

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

// Spec 41 — mensaje de cotización por evento (botones de cada página y selector de la home).
// El de bodas es el mismo QUOTE_WHATSAPP_MESSAGE para no cambiar la analítica de siempre.
export const QUOTE_MESSAGES = {
  bodas: QUOTE_WHATSAPP_MESSAGE,
  xv: 'Hola! Quiero cotizar la invitación de mis XV años con Invyta.',
  eventos: 'Hola! Quiero cotizar una invitación para un evento con Invyta.',
} as const;

// Mensaje del banner de planners (home, /bodas, /wedding-planners).
export const PLANNER_MESSAGE = 'Hola, soy wedding planner y quiero saber cómo trabajan con Invyta.';
