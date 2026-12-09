import HomePage from '../components/home/HomePage';
import { Metadata } from 'next';
import { SITE } from '../lib/site';

// Spec 41 — la home es paraguas: keyword neutra. "para boda" vive en /bodas y "para XV años" en /xv-anos.
const title = 'Invitaciones digitales para bodas, XV años y eventos | Invyta';
const description =
  'Invitaciones digitales que se sienten tuyas: tus invitados confirman desde WhatsApp y tú ves la lista en tiempo real. Bodas, XV años y eventos.';

// La imagen para compartir sale de app/opengraph-image.tsx y app/twitter-image.tsx,
// y los íconos de app/icon.tsx y app/apple-icon.tsx (convenciones de archivo).
export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  applicationName: SITE.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: SITE.name,
    locale: SITE.locale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/site.webmanifest',
};

export default function Page() {
  return <HomePage />;
}
