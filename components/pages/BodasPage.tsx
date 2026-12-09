'use client';

import React from 'react';
import Image from 'next/image';
import SiteNav from '../site/SiteNav';
import SiteFooter from '../site/SiteFooter';
import EventHero from '../site/EventHero';
import { CloseCta, DesignSelector, FaqSection, MesasSection, PlannerBanner, StickyQuoteBar } from '../site/sections';
import { Eyebrow, H2, Phone, Reveal, WRAP, M, serif, sans } from '../site/ui';
import PackagesComparison from '../landing/PackagesComparison';
import { ALBUM_PRICE, RESPONSE_TIME, depositLabel, formatPrice, getFaq } from '../../lib/marketing-content';

// Spec 41 — /bodas: el contenido de bodas que antes vivía en la home, con el esqueleto de
// /xv-anos. Diseño aprobado: canvas "Landing multievento v2", artboards /bodas.

const INCLUDES: [string, string][] = [
  ['Historia y galería', 'Cómo se conocieron y sus mejores fotos.'],
  ['Cuenta regresiva', 'Los días que faltan, en vivo.'],
  ['Cronograma y mapa', 'Ceremonia y recepción, con botón para abrir en Maps.'],
  ['Regalos y hospedaje', 'Mesa de regalos, sobres y hoteles cercanos.'],
  ['Vestimenta', 'Código y sección de solo adultos.'],
  ['Confirmación', 'Y tu lista de confirmados al momento.'],
];

const FAQ = [
  '¿Cómo se paga?',
  '¿Mis invitados mayores sabrán usarla?',
  '¿Puedo cambiar la información después de publicar?',
  '¿Cuánto tiempo estará activa mi invitación?',
].map(getFaq);

export default function BodasPage() {
  return (
    <div className="min-h-screen bg-[#F6F2EB] text-[#1B1916]" style={sans}>
      <SiteNav overlay active="/bodas" event="bodas" />
      <main>
        <EventHero
          event="bodas"
          image="/assets/landing/boda-hero-ancha.jpg"
          mobileImage="/assets/landing/boda-retrato.jpg"
          imageAlt="Pareja de novios al atardecer"
          position="70% 40%"
          overlay="22,25,18"
          eyebrow="Invyta · Bodas"
          eyebrowColor="#D6DDC8"
          title="Invitaciones digitales para boda,"
          titleEm="y tú sabes quién viene."
          sub="Cuatro diseños, un enlace con el nombre de cada invitado y sus confirmaciones en tu panel al momento. Tus invitados la abren desde WhatsApp."
          cta="Cotiza tu boda por WhatsApp"
          secondary={{ href: '#disenos', label: 'Ver los cuatro diseños' }}
          facts="Revisiones ilimitadas antes de la entrega"
        />

        <DesignSelector event="bodas" title="Cuatro diseños, cada uno con su carácter." />

        {/* Lo que lleva */}
        <section id="incluye" className="py-20 md:py-[120px]" style={{ background: M.sageGround }}>
          <div className={`${WRAP} grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 md:gap-[72px] items-center`}>
            <div className="relative rounded overflow-hidden aspect-[4/5] md:aspect-[3/4]">
              <Image
                src="/assets/landing/boda-sillas.jpg"
                alt="Sillas de los novios decoradas con flores junto a un lago"
                fill
                sizes="(min-width: 768px) 42vw, 100vw"
                className="object-cover"
                style={{ objectPosition: '50% 55%' }}
              />
            </div>
            <Reveal className="flex flex-col gap-9">
              <H2 className="!text-[34px] md:!text-[56px]">Todo lo de tu boda, en un solo link.</H2>
              <ul className="list-none m-0 p-0 grid sm:grid-cols-2 gap-x-9 gap-y-[26px]">
                {INCLUDES.map(([title, text]) => (
                  <li key={title} className="flex flex-col gap-1 pt-4 border-t border-[rgba(27,25,22,0.2)]">
                    <span className="font-semibold">{title}</span>
                    <span className="text-[15px] text-[#4F5546]">{text}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Personalizado */}
        <section id="personalizado" className="text-[#F6F2EB] py-20 md:py-32" style={{ background: M.sageDark }}>
          <div className={`${WRAP} grid md:grid-cols-2 gap-12 md:gap-[72px] items-center`}>
            <Reveal className="flex flex-col gap-7">
              <Eyebrow color="#C9D2B8">Paquete Personalizado</Eyebrow>
              <H2>Una invitación para cada invitado.</H2>
              <p className="m-0 text-[17px] md:text-[18px] text-[#D3D6CB] max-w-[30em]">
                Cada familia recibe su enlace con su nombre y sus lugares. Tú editas los datos desde tu panel cuando quieras.
              </p>
              <ul className="list-none m-0 p-0 grid grid-cols-2 gap-x-7 gap-y-[18px] text-[16px]">
                {['Bienvenida con su nombre', 'Lugares por invitado', 'Español e inglés, con tu canción', 'Asistente con IA para textos'].map((item) => (
                  <li key={item} className="pt-3.5 border-t border-[rgba(246,242,235,0.18)]">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="flex justify-center">
              <Phone width={280}>
                <div className="h-full bg-[#FBF8F3] text-[#1B1916] px-6 flex flex-col justify-center items-center gap-4 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.18em] uppercase" style={{ color: M.sage }}>
                    Nos casamos
                  </span>
                  <span className="text-[40px] leading-[1.05]" style={serif}>
                    Renata y Joaquín
                  </span>
                  <span className="w-10 h-px bg-[rgba(27,25,22,0.3)]" />
                  <span className="text-[15px] text-[#6A6259]">Querida</span>
                  <span className="text-[30px] italic" style={{ ...serif, color: M.sage }}>
                    Familia Ruiz
                  </span>
                  <span className="text-[14px] text-[#6A6259]">Reservamos 4 lugares para ustedes.</span>
                  <span className="mt-2 block w-full py-[13px] rounded-full text-[14px] font-semibold text-[#FBF8F3]" style={{ background: M.sage }}>
                    Abrir invitación
                  </span>
                </div>
              </Phone>
            </div>
          </div>
        </section>

        <MesasSection
          event="bodas"
          title="¿Todavía no decides tu invitación? Organiza tus invitados y mesas hoy."
          text="Arma tu lista, acomoda las mesas en un plano y llévalo a tu invitación cuando quieras."
        />

        {/* Paquetes */}
        <section id="paquetes" className={`${WRAP} pt-20 md:pt-[120px] pb-16 md:pb-[104px] flex flex-col gap-10 scroll-mt-[84px]`}>
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
            <H2>Dos paquetes. Tú eliges quién hace los cambios.</H2>
            <p className="m-0 text-[#6A6259] md:justify-self-end max-w-[26em]">
              Un pago por boda, sin costo por invitado. {depositLabel} MXN de anticipo y el resto al recibirla.
            </p>
          </div>
          <PackagesComparison />
          <p className="m-0 text-[15px] text-[#6A6259]">
            Álbum de fotos de la boda: {formatPrice(ALBUM_PRICE.withInvitation)} MXN más, con cualquier paquete. Te respondemos en {RESPONSE_TIME}.
          </p>
        </section>

        <FaqSection title="Preguntas sobre tu boda" items={FAQ} />

        <PlannerBanner color={M.sage} title="¿Eres wedding planner?" button="Cuéntanos cuántas bodas manejas" />

        <CloseCta
          image="/assets/landing/boda-retrato.jpg"
          alt="Pareja de novios"
          position="50% 30%"
          title="Cuéntanos la fecha de tu boda."
          text={`Te mandamos una vista previa con tu diseño. Respondemos en ${RESPONSE_TIME}.`}
          event="bodas"
        />
      </main>
      <SiteFooter />
      <StickyQuoteBar event="bodas" />
    </div>
  );
}

