import { notFound } from 'next/navigation';
import { XV_TEMPLATE_SLUGS } from '../../../../../../lib/xv/templates';
import QrPreview from './QrPreview';

// Spec 37/38 — vista previa de la tarjeta QR del álbum de un template de XV (/dev/xv/{maison|gala|…}/qr),
// el PNG de 1200 × 1600 que se descarga desde el panel. Solo existe en desarrollo.
export default function Page({ params }: { params: { template: string } }) {
  const templateId = XV_TEMPLATE_SLUGS[params.template];
  if (process.env.NODE_ENV !== 'development' || !templateId) notFound();
  return <QrPreview templateId={templateId} />;
}
