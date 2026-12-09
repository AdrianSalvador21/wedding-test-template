// Spec 40 — ids de las plantillas de evento de empresa. Archivo sin dependencias (lo usan cliente y
// rutas de servidor). Su código vive en components/corporate-*/ y se registra en components/xv/registry.ts,
// el mismo registro de templates con módulo propio que usan los XV.
export const CORPORATE_TEMPLATE_IDS = ['corporate-pase', 'corporate-grabado', 'corporate-editorial', 'corporate-escritura', 'corporate-temporada'] as const;
export type CorporateTemplateId = (typeof CORPORATE_TEMPLATE_IDS)[number];

export function isCorporateTemplate(templateId: string | null | undefined): templateId is CorporateTemplateId {
  return !!templateId && (CORPORATE_TEMPLATE_IDS as readonly string[]).includes(templateId);
}

// Fondo de la franja de Invyta al final de la invitación, con el tono oscuro de cada diseño.
export const CORPORATE_FOOTER_BG: Record<CorporateTemplateId, string> = {
  'corporate-pase': '#16302A',
  'corporate-grabado': '#16302A',
  'corporate-editorial': '#16302A',
  'corporate-escritura': '#3A0F18', // vino profundo; con color de marca se usa la versión profunda del acento
  'corporate-temporada': '#3A0F18', // igual que Escritura, de la que es variante de fin de año
};
