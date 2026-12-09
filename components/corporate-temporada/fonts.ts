import { DM_Sans, Fraunces } from 'next/font/google';

// Tipografía de Temporada: Fraunces (títulos, cifras e itálicas; serif cálida) y DM Sans (lectura,
// etiquetas y botones), con `preload: false`: solo se descargan cuando una página de Temporada las usa.
// Peso máximo 600. Las variables conservan el nombre de Escritura (--cet-serif / --cet-sans) para que
// temporada.css funcione igual.
export const temporadaSerif = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--cet-serif',
});

export const temporadaSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: false,
  variable: '--cet-sans',
});

export const temporadaFontVars = `${temporadaSerif.variable} ${temporadaSans.variable}`;
