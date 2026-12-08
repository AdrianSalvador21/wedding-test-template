'use client';

import type { BrandLoader } from '../../lib/event-meta';

// Spec 40 — carga de la plantilla Escritura: en lugar de "Cargando invitación…", el papel de la
// invitación y las líneas circulares del sello girando, en la tinta del evento. Llega con el HTML del
// servidor (resumen del evento), así que nunca se ve la carga genérica. Lleva sus estilos aquí porque
// se pinta antes de descargar el módulo de la plantilla. `leaving` = se desvanece sobre la bienvenida.

export const ESCRITURA_LOADER_MIN_MS = 900;
const DEFAULT_INK = '#7A2533';

// La capa que se desvanece se monta de nuevo: arranca el giro donde iba para que no salte.
const t0 = typeof performance !== 'undefined' ? performance.now() : 0;

export default function LoaderEscritura({ loader, leaving = false }: { loader: BrandLoader; leaving?: boolean }) {
  const phase = leaving && typeof performance !== 'undefined' ? `${-((performance.now() - t0) / 1000).toFixed(2)}s` : undefined;
  return (
    <div
      className={`ces-loader${leaving ? ' is-leaving' : ''}`}
      style={{ color: loader.accent || DEFAULT_INK, ...(phase ? ({ '--ces-phase': phase } as React.CSSProperties) : {}) }}
      role="status"
      aria-label="Cargando invitación"
    >
      <style>{CSS}</style>
      <svg className="ces-loader-rings" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".18" />
        <circle className="a1" cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" pathLength="100" strokeDasharray="28 72" />
        <circle className="a2" cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" pathLength="100" strokeDasharray="18 82" />
      </svg>
    </div>
  );
}

const CSS = `
.ces-loader{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:#FAF8F4;animation:ces-loader-in .4s ease both}
.ces-loader.is-leaving{pointer-events:none;animation:ces-loader-out .8s cubic-bezier(.33,0,.2,1) forwards}
.ces-loader-rings{width:88px;height:88px;overflow:visible}
.ces-loader .a1,.ces-loader .a2{transform-origin:100px 100px}
.ces-loader .a1{animation:ces-loader-spin 1.6s linear var(--ces-phase,0s) infinite}
.ces-loader .a2{animation:ces-loader-spin 2.4s linear var(--ces-phase,0s) infinite reverse}
@keyframes ces-loader-spin{to{transform:rotate(360deg)}}
@keyframes ces-loader-in{from{opacity:0}to{opacity:1}}
@keyframes ces-loader-out{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){.ces-loader .a1,.ces-loader .a2{animation-duration:4s}}
`;
