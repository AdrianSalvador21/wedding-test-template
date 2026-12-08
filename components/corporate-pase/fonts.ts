import { Bodoni_Moda } from 'next/font/google';

// Spec 40 — tipografía de Pase de acceso. Bodoni Moda con `preload: false`: solo se descarga cuando una
// página de Pase de acceso la usa. Manrope ya viene del layout raíz (--font-manrope).
export const paseSerif = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--cpa-serif',
});

export const paseFontVars = paseSerif.variable;
