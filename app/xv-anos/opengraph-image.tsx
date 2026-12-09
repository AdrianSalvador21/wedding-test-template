import { brandOg, OG_SIZE } from '../../lib/og-brand';
import { M } from '../../lib/brand';

// Spec 41 — imagen para compartir de /xv-anos.
export const alt = 'Invyta: Invitaciones digitales para xv años';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function OpenGraphImage() {
  return brandOg({ eyebrow: 'Invitaciones digitales para XV años', headline: 'Tus XV, a la altura de tu noche.', accent: M.wine });
}
