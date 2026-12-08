import { Bodoni_Moda } from 'next/font/google';

// Spec 40 — tipografía de Grabado. Bodoni Moda con `preload: false`: solo se descarga cuando una página
// de Grabado la usa. Manrope ya viene del layout raíz (--font-manrope).
export const grabadoSerif = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--cgr-serif',
});

export const grabadoFontVars = grabadoSerif.variable;
