import type { Metadata } from 'next';
import PageShell from '../../components/marketing/PageShell';
import FaqList from '../../components/marketing/FaqList';
import JsonLd from '../../components/seo/JsonLd';
import PaquetesTabs from '../../components/pages/PaquetesTabs';
import { Btn } from '../../components/site/ui';
import { serif } from '../../lib/brand';
import { QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import { RESPONSE_TIME, depositLabel, formatPrice, fromPrice, getFaq, type MarketingEvent } from '../../lib/marketing-content';
import { pageMetadata } from '../../lib/page-metadata';
import { breadcrumbSchema, packagesSchema } from '../../lib/seo-schema';

// Spec 41 — precios por evento con pestañas Bodas · XV años · Eventos (?evento=bodas|xv|eventos).
export const metadata: Metadata = pageMetadata({
  title: 'Precios de invitaciones digitales | Invyta',
  description: `Precios de invitaciones digitales: bodas desde ${formatPrice(fromPrice('bodas'))}, XV años desde ${formatPrice(fromPrice('xv'))} y eventos ${formatPrice(fromPrice('eventos'))} MXN. Sin costo por invitado.`,
  path: '/paquetes',
});

const PRICE_FAQ = ['¿Cómo se paga?', '¿Cuánto tarda la entrega?', '¿Cuántas invitaciones puedo enviar?', '¿Cuánto tiempo estará activa mi invitación?'].map(getFaq);

const EVENTS: MarketingEvent[] = ['bodas', 'xv', 'eventos'];

export default function PaquetesPage({ searchParams }: { searchParams?: { evento?: string } }) {
  const requested = searchParams?.evento as MarketingEvent | undefined;
  const initial: MarketingEvent = requested && EVENTS.includes(requested) ? requested : 'bodas';

  return (
    <PageShell active="/paquetes" crumbs={[{ name: 'Precios' }]} event={initial}>
      <JsonLd data={[breadcrumbSchema([{ name: 'Precios', path: '/paquetes' }]), ...packagesSchema()]} />

      <section data-track-location="hero" className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-10 md:pt-14 pb-20 md:pb-28 flex flex-col gap-11">
        <div className="flex flex-col gap-3.5 max-w-[720px]">
          <h1 className="m-0 text-[48px] md:text-[76px] leading-none tracking-[-0.015em] font-medium" style={serif}>
            Precios por evento
          </h1>
          <p className="m-0 text-[18px] md:text-[20px] text-[#6A6259]">Un pago por evento, sin costo por invitado. Elige qué vas a celebrar.</p>
        </div>
        <PaquetesTabs initial={initial} />

        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8 bg-[#FFFDF9] border border-[rgba(27,25,22,0.12)] rounded-lg px-6 md:px-8 py-6">
          <div className="flex-grow flex flex-col gap-1.5">
            <span className="text-lg font-semibold">¿Solo quieres organizar invitados y mesas?</span>
            <span className="text-[15px] text-[#6A6259]">Es gratis, sin comprar ningún paquete: crea tu cuenta y úsalo de inmediato.</span>
          </div>
          <Btn href="/login?mode=signup" variant="outline" className="flex-shrink-0">
            Crear cuenta gratis
          </Btn>
        </div>
      </section>

      <section className="bg-[#1B1916] text-[#F6F2EB] px-4 sm:px-8 py-20 md:py-24">
        <div className="max-w-[1176px] mx-auto grid md:grid-cols-3 gap-10">
          {[
            [`${depositLabel} MXN de anticipo`, 'Y el resto cuando recibes la invitación terminada. Por transferencia, en cualquier evento.'],
            ['Revisiones ilimitadas', 'Todas las que necesites antes de la entrega.'],
            ['Respuesta en menos de 1 h', 'Por WhatsApp, durante todo el proceso.'],
          ].map(([title, text]) => (
            <div key={title} className="flex flex-col gap-2">
              <span className="text-[32px] md:text-[36px] leading-[1.1]" style={serif}>
                {title}
              </span>
              <span className="text-[16px] text-[#CFC6BA]">{text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-[880px] mx-auto px-4 sm:px-8 py-20 md:py-28 flex flex-col gap-8">
        <h2 className="m-0 text-[34px] md:text-[52px] font-medium leading-[1.04]" style={serif}>
          Antes de elegir
        </h2>
        <FaqList items={PRICE_FAQ} openFirst />
        <a href="/preguntas-frecuentes" className="text-[15px] font-semibold text-[#1B1916] border-b border-[#1B1916] pb-0.5 self-start no-underline">
          Ver todas las preguntas frecuentes
        </a>
      </section>

      <section data-track-location="cta" className="bg-[#56624A] text-[#F6F2EB] px-4 sm:px-8 py-16 md:py-20">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4 text-center">
          <h2 className="m-0 text-[34px] md:text-[44px] font-medium leading-[1.1]" style={serif}>
            ¿Para qué fecha es tu evento?
          </h2>
          <p className="m-0 text-base max-w-[560px]">Te respondemos en {RESPONSE_TIME} con la disponibilidad para tu fecha.</p>
          <Btn href={whatsappUrl(QUOTE_MESSAGES[initial])} external variant="light">
            Cotiza por WhatsApp
          </Btn>
        </div>
      </section>
    </PageShell>
  );
}
