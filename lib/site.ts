// Fuente única del host canónico y de los datos de marca (spec 10).
// Ninguna otra parte del código debe escribir `https://invyta.me` a mano.

export const SITE = {
  url: 'https://www.invyta.me', // host canónico, sin barra final
  name: 'Invyta',
  locale: 'es_MX',
  email: 'hola@invyta.me',
  phone: '+52 960 246 0590', // el enlace wa.me está en lib/contact.ts
  themeColor: '#C6663C',
  social: { instagram: 'https://www.instagram.com/invyta.me' }, // TikTok: pendiente (la cuenta aún no existe)
} as const;

export const absoluteUrl = (path: string) => `${SITE.url}${path === '/' ? '' : path}`;

// Rutas que NO pasan por el middleware de idioma: páginas de marketing y
// archivos generados (íconos, imagen para compartir). Coincide la ruta exacta
// o cualquier subruta (`/disenos/clasico`, `/icons/192`).
export const NON_LOCALIZED_PATHS = [
  '/',
  '/bodas', // spec 41: páginas por evento
  '/xv-anos',
  '/eventos', // marketing; la invitación de empresa es /evento/{id} (otro segmento)
  '/guias', // spec 41: guías de XV
  '/paquetes',
  '/wedding-planners',
  '/preguntas-frecuentes',
  '/album-de-fotos', // spec 29: página pública del álbum de fotos de los invitados
  '/check-in', // spec 33: modo hostess (solo en español, noindex)
  '/aviso-de-privacidad', // spec 11: aviso de la medición; noindex y fuera de MARKETING_PAGES
  '/disenos',
  '/icon',
  '/apple-icon',
  '/opengraph-image',
  '/twitter-image',
  '/icons',
] as const;

export function isNonLocalizedPath(pathname: string): boolean {
  return NON_LOCALIZED_PATHS.some((p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`)));
}

// Páginas indexables: de aquí salen el sitemap y los enlaces internos.
// `lastModified` es la fecha del último cambio real de contenido (YYYY-MM-DD),
// nunca `new Date()`.
export interface MarketingPage {
  path: string;
  title: string;
  lastModified: string;
}

export const MARKETING_PAGES: MarketingPage[] = [
  { path: '/', title: 'Invitaciones digitales para bodas, XV años y eventos', lastModified: '2026-12-08' },
  { path: '/bodas', title: 'Invitaciones digitales para boda', lastModified: '2026-12-08' },
  { path: '/xv-anos', title: 'Invitaciones digitales para XV años', lastModified: '2026-12-08' },
  { path: '/eventos', title: 'Invitaciones digitales para eventos y empresas', lastModified: '2026-12-08' },
  { path: '/paquetes', title: 'Precios de invitaciones digitales', lastModified: '2026-12-08' },
  { path: '/disenos/moderno', title: 'Invitación digital de boda moderna', lastModified: '2026-12-08' },
  { path: '/disenos/botanica-editorial', title: 'Invitación digital de boda botánica editorial', lastModified: '2026-12-08' },
  { path: '/disenos/jardin-editorial', title: 'Invitación digital de boda jardín editorial', lastModified: '2026-12-08' },
  { path: '/disenos/clasico', title: 'Invitación digital de boda clásica', lastModified: '2026-12-08' },
  { path: '/disenos/maison', title: 'Invitación digital de XV años Maison', lastModified: '2026-12-08' },
  { path: '/disenos/gala', title: 'Invitación digital de XV años Gala', lastModified: '2026-12-08' },
  { path: '/disenos/romance', title: 'Invitación digital de XV años Romance', lastModified: '2026-12-08' },
  { path: '/disenos/celestial', title: 'Invitación digital de XV años Celestial', lastModified: '2026-12-08' },
  { path: '/disenos/pase-de-acceso', title: 'Invitación digital para eventos Pase de acceso', lastModified: '2026-12-08' },
  { path: '/disenos/grabado', title: 'Invitación digital para eventos Grabado', lastModified: '2026-12-08' },
  { path: '/disenos/editorial', title: 'Invitación digital para eventos Editorial', lastModified: '2026-12-08' },
  { path: '/disenos/escritura', title: 'Invitación digital para eventos Escritura', lastModified: '2026-12-08' },
  { path: '/guias/que-lleva-una-invitacion-de-xv-anos', title: 'Qué lleva una invitación de XV años', lastModified: '2026-12-08' },
  { path: '/guias/cuando-mandar-las-invitaciones-de-xv', title: 'Cuándo mandar las invitaciones de XV años', lastModified: '2026-12-08' },
  { path: '/guias/invitacion-digital-o-impresa-para-xv', title: 'Invitación digital o impresa para XV años', lastModified: '2026-12-08' },
  { path: '/wedding-planners', title: 'Invitaciones digitales para planners de eventos', lastModified: '2026-12-08' },
  { path: '/preguntas-frecuentes', title: 'Preguntas frecuentes de invitaciones digitales', lastModified: '2026-12-08' },
  { path: '/album-de-fotos', title: 'Álbum de fotos de los invitados para tu evento', lastModified: '2026-12-08' },
];
