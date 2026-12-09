import { brandOg, OG_SIZE } from '../lib/og-brand';

export const alt = 'Invyta: invitaciones digitales para bodas, XV años y eventos';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function OpenGraphImage() {
  return brandOg();
}
