import { Italiana, Josefin_Sans } from 'next/font/google';

// Spec 38 — tipografía de Gala. `preload: false`: solo se descarga cuando una página de Gala la usa.
export const italiana = Italiana({ subsets: ['latin'], weight: '400', display: 'swap', preload: false, variable: '--xvg-display' });
export const josefin = Josefin_Sans({ subsets: ['latin'], weight: ['300', '400', '600'], display: 'swap', preload: false, variable: '--xvg-sans' });

export const galaFontVars = `${italiana.variable} ${josefin.variable}`;
