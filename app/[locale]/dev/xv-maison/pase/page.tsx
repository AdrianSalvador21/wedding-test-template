import { notFound, redirect } from 'next/navigation';

// Spec 38 — las vistas previas de Maison ahora viven en /dev/xv/maison/pase (todas las de XV en un
// solo lugar). Se conserva la ruta anterior como redirección. Solo en desarrollo.
export default function Page() {
  if (process.env.NODE_ENV !== 'development') notFound();
  redirect('/dev/xv/maison/pase');
}
