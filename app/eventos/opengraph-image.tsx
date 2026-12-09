import { brandOg, OG_SIZE } from '../../lib/og-brand';
import { M } from '../../lib/brand';

// Spec 41 — imagen para compartir de /eventos.
export const alt = 'Invyta: Invitaciones digitales para eventos';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function OpenGraphImage() {
  return brandOg({ eyebrow: 'Invitaciones digitales para eventos', headline: 'Un link para todos y la lista en Excel.', accent: M.graphite });
}
