import { Gilda_Display, Jost } from 'next/font/google';

// Spec 38 — tipografía de Celestial. `preload: false`: solo se descarga cuando una página de Celestial la usa.
export const gilda = Gilda_Display({ subsets: ['latin'], weight: '400', display: 'swap', preload: false, variable: '--xvc-display' });
export const jost = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap', preload: false, variable: '--xvc-sans' });

export const celestialFontVars = `${gilda.variable} ${jost.variable}`;
