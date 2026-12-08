import { CORPORATE_FOOTER_BG, isCorporateTemplate, type CorporateTemplateId } from '../corporate/templates';

// Spec 38 — ids de los templates de XV. Archivo sin dependencias para que lo usen tanto el cliente
// como las rutas de servidor (API del álbum). El código de cada template vive en
// components/xv/registry.ts y se carga solo cuando hace falta.
export const XV_TEMPLATE_IDS = ['xv-maison', 'xv-gala', 'xv-romance', 'xv-celestial'] as const;
export type XvTemplateId = (typeof XV_TEMPLATE_IDS)[number];

export function isXvTemplate(templateId: string | null | undefined): templateId is XvTemplateId {
  return !!templateId && (XV_TEMPLATE_IDS as readonly string[]).includes(templateId);
}

// Spec 40 — template con módulo propio (registro de components/xv/registry.ts): los de XV y los de
// evento de empresa. Las pantallas compartidas preguntan esto; la validación por tipo usa
// `isXvTemplate` / `isCorporateTemplate`.
export type ModuleTemplateId = XvTemplateId | CorporateTemplateId;

export function isModuleTemplate(templateId: string | null | undefined): templateId is ModuleTemplateId {
  return isXvTemplate(templateId) || isCorporateTemplate(templateId);
}

// Nombre corto del template en las URLs de las vistas previas (/dev/xv/{nombre}/pase).
export const XV_TEMPLATE_SLUGS: Record<string, XvTemplateId> = {
  maison: 'xv-maison',
  gala: 'xv-gala',
  romance: 'xv-romance',
  celestial: 'xv-celestial',
};

// Fondo de la franja de Invyta al final de la invitación (la misma de las bodas), con el tono oscuro
// de cada diseño.
export const XV_FOOTER_BG: Record<ModuleTemplateId, string> = {
  'xv-maison': '#111111',
  'xv-gala': '#0B1D19',
  'xv-romance': '#4F1F2A',
  'xv-celestial': '#0A1230',
  ...CORPORATE_FOOTER_BG, // Spec 40
};
