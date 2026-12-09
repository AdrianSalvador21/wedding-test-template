import type { Metadata } from 'next';
import XvPage from '../../components/pages/XvPage';
import JsonLd from '../../components/seo/JsonLd';
import { formatPrice, fromPrice, faqFor } from '../../lib/marketing-content';
import { pageMetadata } from '../../lib/page-metadata';
import { breadcrumbSchema, faqSchema, packagesSchema } from '../../lib/seo-schema';

export const metadata: Metadata = pageMetadata({
  title: 'Invitaciones digitales para XV años | Invyta',
  description: `Invitaciones digitales para XV años: cuatro diseños, padrinos, itinerario, confirmación y pase con QR. Lista en 7 días hábiles. Desde ${formatPrice(fromPrice('xv'))} MXN.`,
  path: '/xv-anos',
});

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: 'XV años', path: '/xv-anos' }]), packagesSchema('xv'), faqSchema(faqFor('xv'))]} />
      <XvPage />
    </>
  );
}
