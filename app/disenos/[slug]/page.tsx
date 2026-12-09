import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '../../../components/marketing/PageShell';
import FaqList from '../../../components/marketing/FaqList';
import { IconBadge, type IconName } from '../../../components/marketing/icons';
import JsonLd from '../../../components/seo/JsonLd';
import { Btn, Phone, TextLink } from '../../../components/site/ui';
import { EVENT_THEME, serif } from '../../../lib/brand';
import {
  DESIGNS,
  EVENT_LABEL,
  EVENT_PATH,
  designsFor,
  formatPrice,
  getDesign,
  getFaq,
  packagesFor,
  type MarketingEvent,
} from '../../../lib/marketing-content';
import { pageMetadata } from '../../../lib/page-metadata';
import { breadcrumbSchema } from '../../../lib/seo-schema';
import { whatsappUrl } from '../../../lib/contact';

// Spec 41 — una página por diseño de los tres eventos (4 de boda, 4 de XV y 4 de eventos).
export const dynamicParams = false;

export function generateStaticParams() {
  return DESIGNS.map((design) => ({ slug: design.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const design = getDesign(params.slug);
  if (!design) return {};
  return pageMetadata({
    title: `${design.h1} | Invyta`,
    description: design.metaDescription,
    path: `/disenos/${design.slug}`,
  });
}

const FEATURES: Record<MarketingEvent, { icon: IconName; title: string; text: string }[]> = {
  bodas: [
    { icon: 'calendar', title: 'Bienvenida y cuenta regresiva', text: 'Un inicio personalizado y el conteo de días para tu boda.' },
    { icon: 'image', title: 'Historia y galería de fotos', text: 'Cuenta cómo se conocieron y comparte sus mejores fotos.' },
    { icon: 'pin', title: 'Cronograma y mapa', text: 'Horarios del evento y cómo llegar, en un solo lugar.' },
    { icon: 'gift', title: 'Mesa de regalos y hospedaje', text: 'Opciones de regalo y hoteles recomendados para tus invitados.' },
    { icon: 'rsvp', title: 'Confirmación en tiempo real', text: 'Cada invitado confirma desde su enlace y tú ves quién asistirá.' },
  ],
  xv: [
    { icon: 'calendar', title: 'Misa y recepción', text: 'Horarios y lugares, con botón para abrir en Maps.' },
    { icon: 'image', title: 'Tus fotos y tu mensaje', text: 'Las fotos de tu sesión y unas palabras tuyas o de tus papás.' },
    { icon: 'pin', title: 'Padrinos e itinerario', text: 'Cada padrino con lo que apadrina y la noche hora por hora.' },
    { icon: 'gift', title: 'Lluvia de sobres o regalos', text: 'Explicada con naturalidad, en una sección propia.' },
    { icon: 'rsvp', title: 'Confirmación y pase con QR', text: 'Quien confirma recibe su pase para la entrada.' },
  ],
  eventos: [
    { icon: 'calendar', title: 'Programa del evento', text: 'Acceso, comida, reconocimientos y rifa, hora por hora.' },
    { icon: 'pin', title: 'Lugar y cómo llegar', text: 'Dirección, estacionamiento y transporte, con mapa.' },
    { icon: 'image', title: 'Tu logo y tu color', text: 'La plantilla toma la identidad de tu empresa.' },
    { icon: 'gift', title: 'Menú y vestimenta', text: 'Lo que tus invitados necesitan saber antes de llegar.' },
    { icon: 'rsvp', title: 'Un link para todos', text: 'Cada persona confirma con sus datos y tú descargas la lista.' },
  ],
};

const EASY_SHARE: Record<MarketingEvent, string[]> = {
  bodas: ['Se abre desde el navegador del celular, sin descargar apps.', 'Un enlace único para cada invitado.', 'Disponible en español e inglés.', 'Entrega en 7 días hábiles.'],
  xv: ['Se abre desde el navegador del celular, sin descargar apps.', 'Un enlace con el nombre de cada invitado.', 'Pase con QR y registro en la puerta.', 'Entrega en 7 días hábiles.'],
  eventos: ['Se abre desde el navegador del celular, sin descargar apps.', 'Un solo link para todos tus invitados.', 'Lista de confirmados en Excel.', 'Entrega en 7 días hábiles.'],
};

const DESIGN_FAQ: Record<MarketingEvent, string[]> = {
  bodas: ['¿Puedo ver cómo se ve antes de contratar?', '¿Qué información necesito para empezar?', '¿Puedo tener mi invitación en otro idioma?'],
  xv: ['¿Puedo poner a todos mis padrinos?', '¿Puedo usar las fotos de mi sesión?', '¿Mis invitados reciben un pase para la entrada?'],
  eventos: ['¿Cada invitado necesita su propio link?', '¿Puedo descargar la lista de asistentes?', '¿Puedo poner el logo y los colores de mi empresa?'],
};

const FIT_TITLE: Record<MarketingEvent, string> = {
  bodas: '¿Para qué tipo de boda es?',
  xv: '¿Para qué tipo de XV es?',
  eventos: '¿Para qué tipo de evento es?',
};

export default function DesignPage({ params }: { params: { slug: string } }) {
  const design = getDesign(params.slug);
  if (!design) notFound();

  const event = design.event;
  const theme = EVENT_THEME[event];
  const path = `/disenos/${design.slug}`;
  const others = designsFor(event).filter((d) => d.slug !== design.slug);
  const features = [{ icon: 'star' as IconName, ...design.signature }, ...FEATURES[event]];
  const message = `Hola, me interesa el diseño ${design.name} de Invyta.`;
  const pkgs = packagesFor(event);
  const prices = pkgs.map((p) => `${p.name} (${formatPrice(p.price)} MXN)`).join(' y ');

  return (
    <PageShell
      active={EVENT_PATH[event]}
      event={event}
      crumbs={[{ name: EVENT_LABEL[event], path: EVENT_PATH[event] }, { name: design.crumb }]}
    >
      <JsonLd data={breadcrumbSchema([{ name: EVENT_LABEL[event], path: EVENT_PATH[event] }, { name: design.crumb, path }])} />

      <section data-track-location="hero" className="py-12 md:py-20" style={{ background: `linear-gradient(180deg, #F6F2EB, ${theme.ground})` }}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div className="flex flex-col gap-5 items-start">
            <span className="text-[13px] font-semibold tracking-[0.14em] uppercase" style={{ color: theme.accent }}>
              {EVENT_LABEL[event]} · Diseño {design.name}
            </span>
            <h1 className="m-0 text-[40px] md:text-[56px] leading-[1.04] tracking-[-0.01em] font-medium" style={serif}>
              {design.h1}
            </h1>
            <p className="m-0 text-lg text-[#6A6259] leading-relaxed max-w-[560px]">{design.lead}</p>
            <div className="flex flex-wrap items-center gap-6 mt-3">
              <Btn href={design.demoHref} external variant="accent" accent={theme.accent}>
                Ver la demo
              </Btn>
              <TextLink href={whatsappUrl(message)} external>
                Pedir este diseño
              </TextLink>
            </div>
          </div>
          <div className="flex justify-center">
            <Phone src={design.image} alt={design.imageAlt} width={280} priority />
          </div>
        </div>
      </section>

      <section className="bg-[#F6F2EB] py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 flex flex-col gap-10">
          <div className="flex flex-col gap-3 items-center text-center">
            <h2 className="m-0 text-[32px] md:text-[44px] leading-[1.1] font-medium" style={serif}>
              Todo lo que trae el diseño {design.name}
            </h2>
            <p className="m-0 text-[#6A6259] max-w-[620px]">Contenido completo del evento, listo para compartir por WhatsApp.</p>
          </div>
          <ul className="list-none m-0 p-0 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {features.map((feature) => (
              <li key={feature.title} className="bg-[#FFFDF9] border border-[rgba(27,25,22,0.1)] rounded-lg p-7 flex flex-col gap-2.5">
                <IconBadge name={feature.icon} />
                <h3 className="m-0 text-[21px] leading-tight font-medium" style={serif}>
                  {feature.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-[#6A6259]">{feature.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="flex flex-col gap-4 items-start">
            <h2 className="m-0 text-[32px] md:text-[44px] leading-[1.1] font-medium" style={serif}>
              {FIT_TITLE[event]}
            </h2>
            <p className="m-0 text-[17px] text-[#6A6259] leading-relaxed">{design.fit}</p>
            <p className="m-0 text-[15px] text-[#6A6259] leading-relaxed">
              Disponible en {pkgs.length > 1 ? 'los paquetes' : 'el paquete'} {prices}.{' '}
              <a href={`/paquetes?evento=${event}`} className="font-semibold text-[#1B1916] border-b border-[#1B1916] no-underline">
                Ver precios
              </a>
              .
            </p>
          </div>
          <div className="bg-[#F6F2EB] border border-[rgba(27,25,22,0.1)] rounded-lg p-8 flex flex-col gap-4">
            <h3 className="m-0 text-[24px] font-medium" style={serif}>
              Se comparte fácil
            </h3>
            <ul className="list-none m-0 p-0 flex flex-col gap-3.5">
              {EASY_SHARE[event].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={theme.accent} strokeWidth="2.2" aria-hidden="true" className="flex-shrink-0 mt-0.5">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  <span className="text-[15px] leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#F6F2EB] py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 flex flex-col gap-10">
          <h2 className="m-0 text-center text-[32px] md:text-[44px] leading-[1.1] font-medium" style={serif}>
            Conoce los otros diseños de {EVENT_LABEL[event].toLowerCase()}
          </h2>
          <div className="grid sm:grid-cols-3 gap-6 md:gap-8">
            {others.map((other) => (
              <a key={other.slug} href={`/disenos/${other.slug}`} className="flex flex-col items-center gap-3 no-underline text-[#1B1916] transition-transform hover:-translate-y-0.5">
                <Phone src={other.image} alt={other.imageAlt} width={190} />
                <span className="text-[26px] italic" style={serif}>
                  {other.name}
                </span>
                <span className="text-sm text-center text-[#6A6259] max-w-[260px]">{other.tagline}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="max-w-[780px] mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <h2 className="m-0 text-center text-[32px] md:text-[44px] leading-[1.1] font-medium" style={serif}>
            Antes de elegir el diseño {design.name}
          </h2>
          <FaqList items={DESIGN_FAQ[event].map(getFaq)} openFirst />
          <a href="/preguntas-frecuentes" className="self-center text-[15px] font-semibold text-[#1B1916] border-b border-[#1B1916] pb-0.5 no-underline">
            Ver todas las preguntas frecuentes
          </a>
        </div>
      </section>

      <section data-track-location="cta" className="text-[#F6F2EB] px-4 sm:px-8 py-16 md:py-20" style={{ background: theme.dark }}>
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4 text-center">
          <h2 className="m-0 text-[34px] md:text-[44px] font-medium leading-[1.1]" style={serif}>
            Elige tu diseño y cuéntanos tu fecha
          </h2>
          <p className="m-0 text-base max-w-[560px]">Te compartimos disponibilidad y los pasos para empezar. Respondemos por WhatsApp.</p>
          <Btn href={whatsappUrl(message)} external variant="light">
            Pedir este diseño
          </Btn>
        </div>
      </section>
    </PageShell>
  );
}
