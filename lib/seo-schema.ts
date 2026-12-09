// Constructores de datos estructurados (schema.org) — spec 10.
// Solo hechos verificados: nada de foundingDate, "líder", reseñas ni perfiles que
// no existan. Los precios salen de PACKAGES (misma constante que la landing).

import { SITE, absoluteUrl } from './site';
import { EVENT_PATH, packagesFor, type FaqItem, type MarketingEvent } from './marketing-content';

const ORG_ID = `${SITE.url}/#organization`;

export const organizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  url: SITE.url,
  logo: absoluteUrl('/icons/512'),
  description:
    'Invitaciones digitales para bodas, XV años y eventos, con confirmación de asistencia en tiempo real.',
  email: SITE.email,
  telephone: SITE.phone,
  areaServed: 'MX',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: SITE.phone,
    email: SITE.email,
    availableLanguage: ['es'],
    areaServed: 'MX',
  },
  sameAs: [SITE.social.instagram],
});

export const websiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  name: SITE.name,
  url: SITE.url,
  inLanguage: 'es-MX',
  publisher: { '@id': ORG_ID },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Inicio', path: '/' }, ...items].map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

// Spec 41 — un Service por evento, con sus ofertas de EVENT_PACKAGES. Sin evento: los tres
// (lo usa /paquetes, que muestra las pestañas Bodas · XV años · Eventos).
const SERVICE: Record<MarketingEvent, { name: string; serviceType: string }> = {
  bodas: { name: 'Invitaciones digitales para boda', serviceType: 'Invitación digital de boda' },
  xv: { name: 'Invitaciones digitales para XV años', serviceType: 'Invitación digital de XV años' },
  eventos: { name: 'Invitaciones digitales para eventos', serviceType: 'Invitación digital para eventos' },
};

const serviceSchema = (event: MarketingEvent, url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: SERVICE[event].name,
  serviceType: SERVICE[event].serviceType,
  url: absoluteUrl(url),
  areaServed: 'MX',
  provider: { '@id': ORG_ID },
  offers: packagesFor(event).map((pkg) => ({
    '@type': 'Offer',
    name: pkg.name,
    description: pkg.forWho,
    price: pkg.price,
    priceCurrency: pkg.currency,
    url: absoluteUrl(url),
  })),
});

export function packagesSchema(event: MarketingEvent): ReturnType<typeof serviceSchema>;
export function packagesSchema(): ReturnType<typeof serviceSchema>[];
export function packagesSchema(event?: MarketingEvent) {
  if (event) return serviceSchema(event, EVENT_PATH[event]);
  return (['bodas', 'xv', 'eventos'] as MarketingEvent[]).map((e) => serviceSchema(e, '/paquetes'));
}

export const faqSchema = (items: FaqItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
});
