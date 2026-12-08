// Spec 40 — color de marca de un evento de empresa (`corporate.accent`). La plantilla cambia de tema
// con variables CSS: el acento reemplaza al oro (filetes, rombos, etiquetas, botones) y una versión
// profunda del acento reemplaza al verde bosque (secciones oscuras, tarjeta QR, franja de Invyta).
// Sin acento, la plantilla queda exactamente como su diseño.

const HEX = /^#([0-9a-f]{6})$/i;

export function isAccent(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value.trim());
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = (c: [number, number, number]) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

/** Mezcla `hex` con `other` (0 = hex, 1 = other). */
function mix(hex: string, other: [number, number, number], t: number): string {
  const a = rgb(hex);
  return toHex([a[0] + (other[0] - a[0]) * t, a[1] + (other[1] - a[1]) * t, a[2] + (other[2] - a[2]) * t]);
}

/** Versión profunda del acento, para fondos oscuros. */
export function accentDeep(hex: string): string {
  return mix(hex, [18, 4, 8], 0.55);
}

/** Variables CSS del tema con acento, para las plantillas de empresa (nombres de Grabado). */
export function accentVars(hex: string): Record<string, string> {
  const [r, g, b] = rgb(hex);
  const deep = accentDeep(hex);
  return {
    '--gold': hex,
    '--gold-line': `rgba(${r},${g},${b},.42)`,
    '--gold-soft': mix(hex, [255, 255, 255], 0.62),
    '--pine': deep,
    '--pine-2': mix(deep, [255, 255, 255], 0.07),
    '--on-pine-mute': mix(deep, [255, 255, 255], 0.62),
    '--accent': hex,
  };
}

/**
 * Editorial conserva su verde: el acento entra en los detalles (etiquetas, itálicas de
 * títulos, comillas, folios, horarios, botones y el sello del logo). Sobre el verde va un tono claro del
 * acento en lugar del oro; los fondos verdes no cambian.
 */
export function editorialAccentCss(hex: string): string {
  // Sobre el verde, el oro claro pasa a un tono claro del acento (legible en fondo oscuro).
  const light = mix(hex, [255, 255, 255], 0.45);
  return [
    `.ced{--gold:${hex};--gold-soft:${light}}`,
    `.ced .cover-host-logo{filter:none;background:var(--paper);padding:12px;box-sizing:content-box}`,
    `.ced .nav .btn{background:${hex};border-color:${hex};color:#fff}`,
    `.ced .h2 em{color:${hex}}`,
    `.ced .pine .h2 em{color:var(--gold-soft)}`,
    `.ced .folio{border-bottom-color:${hex}}`,
    `.ced .pine .folio{border-bottom-color:var(--on-pine)}`,
    `.ced .btn.solid{background:${hex};border-color:${hex};color:#fff}`,
    `.ced .pine .btn.solid{background:var(--on-pine);color:var(--pine);border-color:var(--on-pine)}`,
    `.ced .pine .form .btn.solid,.ced .pine .state .btn.solid{background:${hex};color:#fff;border-color:${hex}}`,
  ].join('');
}

/**
 * Pase de acceso conserva su verde: el acento va en los detalles del papel (etiquetas, itálicas,
 * sello, perforaciones, folios y botones). Sobre el verde va un tono claro del acento en lugar del oro.
 */
export function paseAccentCss(hex: string): string {
  const light = mix(hex, [255, 255, 255], 0.45);
  const [r, g, b] = rgb(hex);
  const dots = `rgba(${r},${g},${b},.45)`;
  return [
    `.cpa{--gold:${hex};--gold-soft:${light}}`,
    // itálicas sobre papel (antes verde)
    `.cpa :is(.t-title,.letter .lead,.coupon .big,.cat .name,.badge .code,.staff .who,.state-panel .big,.w-main .t,.w-stub .m) em{color:${hex}}`,
    `.cpa .stamp{color:${hex}}`,
    `.cpa .t-mon .m{color:${hex}}`,
    // perforaciones del papel en guinda
    `.cpa :is(.t-perf,.perf-h)::before{border-color:${dots}}`,
    `.cpa .t-hostblock{border-bottom-color:${dots}}`,
    `.cpa .coupon+.coupon{border-color:${dots}}`,
    // botones sobre papel
    `.cpa .btn{background:${hex};border-color:${hex};color:#fff}`,
    `.cpa .btn:hover{background:transparent;color:${hex}}`,
    `.cpa .btn.ghost{background:transparent;color:${hex};border-color:${hex}}`,
    `.cpa .btn.ghost:hover{background:${hex};color:#fff}`,
    `.cpa .pine .btn,.cpa .closing .btn{background:var(--on-pine);color:var(--pine);border-color:var(--on-pine)}`,
    `.cpa .nav .confirm{background:${hex};border-color:${hex};color:#fff}`,
  ].join('');
}

/** Regla CSS lista para inyectar: `.cgr { --gold: …; … }`. */
export function accentCss(scope: string, hex: string): string {
  const vars = Object.entries(accentVars(hex))
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `${scope}{${vars}}`;
}

/**
 * Escritura: el acento es la "tinta" del protocolo (márgenes, etiquetas, itálicas, botones y sello).
 * Sin color de marca usa un vino sobrio. Devuelve las variables para el `style` del contenedor `.ces`.
 */
export const ESCRITURA_DEFAULT_ACCENT = '#7A2533';

export function escrituraAccentVars(hex: string | null | undefined): Record<string, string> {
  const base = isAccent(hex) ? hex : ESCRITURA_DEFAULT_ACCENT;
  const [r, g, b] = rgb(base);
  return {
    '--wine': base,
    '--wine-tint': mix(base, [255, 255, 255], 0.93),
    '--wine-line': `rgba(${r},${g},${b},.32)`,
    '--wine-deep': accentDeep(base),
  };
}
