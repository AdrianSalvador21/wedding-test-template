// Spec 38 — ids de los templates de XV. Archivo sin dependencias para que lo usen tanto el cliente
// como las rutas de servidor (API del álbum). El código de cada template vive en
// components/xv/registry.ts y se carga solo cuando hace falta.
export const XV_TEMPLATE_IDS = ['xv-maison', 'xv-gala', 'xv-romance', 'xv-celestial'] as const;
export type XvTemplateId = (typeof XV_TEMPLATE_IDS)[number];

export function isXvTemplate(templateId: string | null | undefined): templateId is XvTemplateId {
  return !!templateId && (XV_TEMPLATE_IDS as readonly string[]).includes(templateId);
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
export const XV_FOOTER_BG: Record<XvTemplateId, string> = {
  'xv-maison': '#111111',
  'xv-gala': '#0B1D19',
  'xv-romance': '#4F1F2A',
  'xv-celestial': '#0A1230',
};
