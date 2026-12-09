import { brandOg, OG_SIZE } from '../../lib/og-brand';
import { M } from '../../lib/brand';

// Spec 41 — imagen para compartir de /bodas.
export const alt = 'Invyta: Invitaciones digitales para boda';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function OpenGraphImage() {
  return brandOg({ eyebrow: 'Invitaciones digitales para boda', headline: 'Tu boda, en una invitación que se siente tuya.', accent: M.sage });
}
