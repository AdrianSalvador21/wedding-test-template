import { Cormorant_Garamond, Jost } from 'next/font/google';

// Spec 40 — tipografía de Escritura: Cormorant Garamond (títulos y lectura) y Jost (etiquetas y botones),
// con `preload: false`: solo se descargan cuando una página de Escritura las usa. Peso máximo 600.
export const escrituraSerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--ces-serif',
});

export const escrituraSans = Jost({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  preload: false,
  variable: '--ces-sans',
});

export const escrituraFontVars = `${escrituraSerif.variable} ${escrituraSans.variable}`;
