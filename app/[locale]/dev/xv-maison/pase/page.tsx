import { notFound } from 'next/navigation';
import PassPreview from './PassPreview';

// Spec 37 — vista previa del pase del día de Maison con datos de ejemplo. Solo existe en desarrollo
// (`next dev`): la demo no tiene invitados en Firestore ni es el día del evento.
export default function Page() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <PassPreview />;
}
