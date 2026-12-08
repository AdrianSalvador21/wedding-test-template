import { Bodoni_Moda } from 'next/font/google';

// Spec 40 — tipografía de Editorial. Bodoni Moda con `preload: false`: solo se descarga cuando una página
// de Editorial la usa. Manrope ya viene del layout raíz (--font-manrope).
export const editorialSerif = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--ced-serif',
});

export const editorialFontVars = editorialSerif.variable;
