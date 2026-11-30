import { notFound } from 'next/navigation';
import QrPreview from './QrPreview';

// Spec 37 — vista previa de la tarjeta QR del álbum de Maison (el PNG de 1200 × 1600 que se descarga
// desde el panel). Solo existe en desarrollo: la demo no es un evento de Firestore.
export default function Page() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <QrPreview />;
}
