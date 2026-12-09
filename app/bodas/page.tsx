import type { Metadata } from 'next';
import BodasPage from '../../components/pages/BodasPage';
import JsonLd from '../../components/seo/JsonLd';
import { formatPrice, fromPrice, faqFor } from '../../lib/marketing-content';
import { pageMetadata } from '../../lib/page-metadata';
import { breadcrumbSchema, faqSchema, packagesSchema } from '../../lib/seo-schema';

// Spec 41 — la keyword "Invitaciones digitales para boda" vive aquí desde que la home es paraguas.
export const metadata: Metadata = pageMetadata({
  title: 'Invitaciones digitales para boda | Invyta',
  description: `Invitaciones digitales para boda: cuatro diseños, enlace por invitado y confirmación en tiempo real. Lista en 7 días hábiles. Desde ${formatPrice(fromPrice('bodas'))} MXN.`,
  path: '/bodas',
});

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: 'Bodas', path: '/bodas' }]), packagesSchema('bodas'), faqSchema(faqFor('bodas'))]} />
      <BodasPage />
    </>
  );
}
