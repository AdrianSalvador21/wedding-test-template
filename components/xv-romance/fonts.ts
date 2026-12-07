import { Cormorant_Garamond, EB_Garamond, Pinyon_Script } from 'next/font/google';

// Spec 38 — tipografía de Romance. `preload: false`: solo se descarga cuando una página de Romance la usa.
export const pinyon = Pinyon_Script({ subsets: ['latin'], weight: '400', display: 'swap', preload: false, variable: '--xvr-script' });
export const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], display: 'swap', preload: false, variable: '--xvr-serif' });
export const ebGaramond = EB_Garamond({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], display: 'swap', preload: false, variable: '--xvr-text' });

export const romanceFontVars = `${pinyon.variable} ${cormorant.variable} ${ebGaramond.variable}`;
