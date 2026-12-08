// Spec 40 — mientras el servidor arma la invitación de un evento de empresa no se muestra la carga
// genérica ("Cargando nuestra invitación…"): solo el papel, y enseguida la carga de su plantilla
// (en Escritura, el sello). Bodas y XV conservan la carga de [locale]/loading.tsx.
export default function Loading() {
  return <div style={{ minHeight: '100vh', background: '#FAF8F4' }} aria-busy="true" />;
}
