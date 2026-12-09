import type { Metadata } from 'next';
import EventosPage from '../../components/pages/EventosPage';
import JsonLd from '../../components/seo/JsonLd';
import { formatPrice, fromPrice, faqFor } from '../../lib/marketing-content';
import { pageMetadata } from '../../lib/page-metadata';
import { breadcrumbSchema, faqSchema, packagesSchema } from '../../lib/seo-schema';

// Spec 41 — eventos generales y corporativos. No confundir con /evento/{id}, la invitación.
export const metadata: Metadata = pageMetadata({
  title: 'Invitaciones digitales para eventos y empresas | Invyta',
  description: `Invitaciones digitales para eventos y cenas de empresa: un link para todos, confirmación con datos y lista en Excel. ${formatPrice(fromPrice('eventos'))} MXN.`,
  path: '/eventos',
});

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: 'Eventos', path: '/eventos' }]), packagesSchema('eventos'), faqSchema(faqFor('eventos'))]} />
      <EventosPage />
    </>
  );
}
