import { notFound } from 'next/navigation';
import { XV_TEMPLATE_SLUGS } from '../../../../../../lib/xv/templates';
import PassPreview from './PassPreview';

// Spec 37/38 — vista previa del pase del día de un template de XV (/dev/xv/{maison|gala|…}/pase) con
// la demo de ese template. Solo existe en desarrollo (`next dev`): las demos no tienen invitados en
// Firestore ni es el día del evento.
export default function Page({ params }: { params: { template: string } }) {
  const templateId = XV_TEMPLATE_SLUGS[params.template];
  if (process.env.NODE_ENV !== 'development' || !templateId) notFound();
  return <PassPreview templateId={templateId} />;
}
