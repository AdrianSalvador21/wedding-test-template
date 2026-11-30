import { Bodoni_Moda } from 'next/font/google';

// Spec 37 — tipografía de Maison. `preload: false`: el archivo de la fuente solo se descarga cuando
// una página de Maison la usa, así las bodas no cargan nada nuevo. Manrope ya viene del layout raíz
// (--font-manrope).
export const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--xvm-serif',
});
