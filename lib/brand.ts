// Tokens de la marca "Romance Editorial" (ver specs/03-rediseno-landing.md).
// Viven aquí, sin 'use client', para que los Server Components de las páginas de
// marketing (spec 10) y los componentes cliente de la landing usen los mismos valores.

export const L = {
  ivory: '#FBF7F1',
  charcoal: '#211D19',
  charcoalSoft: '#2B2622',
  terracota: '#C6663C',
  terracotaDark: '#AE5730',
  sage: '#7C8363',
  muted: '#5A534B',
};

// Las variables --font-fraunces y --font-manrope las define next/font en app/layout.tsx.
export const fraunces = { fontFamily: 'var(--font-fraunces), serif' };
export const manrope = { fontFamily: 'var(--font-manrope), sans-serif' };

// ---------- Sitio de marketing (spec 41) ----------
// Paleta marfil y tinta con un acento por evento. El panel y las invitaciones no usan estos tokens.
export const M = {
  ivory: '#F6F2EB',
  paper: '#FFFDF9',
  ink: '#1B1916',
  inkSoft: '#3A352F',
  muted: '#6A6259',
  line: 'rgba(27,25,22,0.12)',
  sage: '#56624A', // bodas
  sageGround: '#E7E9DF',
  sageDark: '#1E221A',
  wine: '#8C3F52', // XV años
  wineGround: '#F2E5E3',
  wineDark: '#1F1418',
  graphite: '#2F3A46', // eventos
  graphiteGround: '#E4E5E3',
};

// Las variables --font-cormorant y --font-instrument las define next/font en app/layout.tsx.
export const serif = { fontFamily: 'var(--font-cormorant), Georgia, serif' };
export const sans = { fontFamily: 'var(--font-instrument), "Helvetica Neue", Arial, sans-serif' };

// Acento, fondo claro y fondo oscuro de cada evento.
export const EVENT_THEME: Record<'bodas' | 'xv' | 'eventos', { accent: string; ground: string; dark: string; onDark: string }> = {
  bodas: { accent: M.sage, ground: M.sageGround, dark: M.sageDark, onDark: '#C9D2B8' },
  xv: { accent: M.wine, ground: M.wineGround, dark: M.wineDark, onDark: '#E9C9CF' },
  eventos: { accent: M.graphite, ground: M.graphiteGround, dark: M.graphite, onDark: '#C9D0D8' },
};
