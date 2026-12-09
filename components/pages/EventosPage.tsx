'use client';

import React from 'react';
import SiteNav from '../site/SiteNav';
import SiteFooter from '../site/SiteFooter';
import { FaqSection, StickyQuoteBar } from '../site/sections';
import { Btn, Enter, H2, Phone, Reveal, TextLink, WRAP, M, serif, sans } from '../site/ui';
import { QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import { ALBUM_PRICE, RESPONSE_TIME, depositLabel, designsFor, formatPrice, getEventPackage, getFaq } from '../../lib/marketing-content';

// Spec 41 — /eventos: eventos generales y corporativos, página sobria con acento grafito.
// Diseño aprobado: canvas "Landing multievento v2", artboard /eventos.

const pkg = getEventPackage('eventos');

const TYPES = ['Comida de fin de año', 'Aniversario de empresa', 'Cena de gala', 'Lanzamiento', 'Cumpleaños', 'Reunión o convención'];

const FEATURES: [string, string][] = [
  ['Un link para todos', 'Lo mandas por correo, WhatsApp o en tu intranet.'],
  ['Confirmación con datos', 'Nombre, área, acompañantes y restricciones.'],
  ['Panel con Excel', 'Ves las respuestas al momento y descargas la lista.'],
  ['Pase con QR', 'Para registrar la llegada en la puerta.'],
];

const FAQ = [
  '¿Cuánto cuesta una invitación para un evento?',
  '¿Cada invitado necesita su propio link?',
  '¿Puedo descargar la lista de asistentes?',
  '¿Puedo poner el logo y los colores de mi empresa?',
  '¿Cómo se paga?',
].map(getFaq);

export default function EventosPage() {
  const quote = whatsappUrl(QUOTE_MESSAGES.eventos);
  return (
    <div className="min-h-screen bg-[#F3F3F1] text-[#1B1916]" style={sans}>
      <SiteNav active="/eventos" event="eventos" />
      <main className="pt-[68px] lg:pt-[84px]">
        {/* Hero */}
        <section id="inicio" className={`${WRAP} pt-12 md:pt-[88px] pb-20 md:pb-[120px]`}>
          <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 md:gap-16 items-center">
            <div className="flex flex-col gap-6 md:gap-7">
              <Enter>
                <span className="text-[12px] md:text-[13px] font-semibold tracking-[0.16em] uppercase" style={{ color: M.graphite }}>
                  Invyta · Eventos
                </span>
              </Enter>
              <Enter delay={0.1}>
                <h1 className="m-0 font-medium text-[44px] md:text-[74px] leading-none tracking-[-0.015em]" style={serif}>
                  Invitaciones digitales para eventos y cenas de empresa.
                </h1>
              </Enter>
              <Enter delay={0.2}>
                <p className="m-0 text-[17px] md:text-[20px] text-[#4A4F55]">
                  Un link para todos tus invitados, con tu logo o tu nombre. Cada quien confirma con sus datos y tú descargas la lista en Excel.
                </p>
              </Enter>
              <Enter delay={0.3} className="flex flex-wrap items-center gap-5">
                <Btn href={quote} external variant="accent" accent={M.graphite} className="w-full sm:w-auto">
                  Pide tu cotización por WhatsApp
                </Btn>
                <TextLink href="#disenos">Ver los diseños</TextLink>
              </Enter>
              <Enter delay={0.4}>
                <p className="m-0 pt-5 border-t border-[rgba(27,25,22,0.15)] text-[14px] md:text-[15px] text-[#4A4F55]">
                  <span className="font-semibold text-[#1B1916]">{formatPrice(pkg.price)} MXN</span> · Lista en 7 días hábiles · Sin costo por invitado
                </p>
              </Enter>
            </div>
            <Enter delay={0.2} className="relative pb-12">
              <div className="bg-white rounded-[10px] overflow-hidden shadow-[0_40px_80px_-50px_rgba(27,25,22,0.7)] mr-16 md:mr-[90px]">
                <div className="h-[34px] bg-[#ECEBE7] flex items-center gap-[7px] px-3.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D3D1CA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D3D1CA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D3D1CA]" />
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/landing/eventos-escritura-escritorio.jpg" alt="Invitación de comida de fin de año en escritorio" className="block w-full aspect-[16/10] object-cover object-top" />
              </div>
              <div className="absolute right-0 bottom-0">
                <Phone src="/assets/landing/eventos-grabado.jpg" alt="Invitación de evento en celular, diseño Grabado" width={150} className="md:!w-[190px]" />
              </div>
            </Enter>
          </div>
        </section>

        {/* Tipos de evento */}
        <section className="text-[#F3F3F1] py-20 md:py-[104px]" style={{ background: M.graphite }}>
          <div className={`${WRAP} flex flex-col gap-10`}>
            <Reveal>
              <H2 className="max-w-[16em]">Para cualquier evento en el que necesites saber quién va.</H2>
            </Reveal>
            <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-[rgba(243,243,241,0.25)] text-[26px] md:text-[30px] leading-[1.2]" style={serif}>
              {TYPES.map((t) => (
                <li key={t} className="py-[22px] pr-5 border-b border-[rgba(243,243,241,0.15)]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Diseños */}
        <section id="disenos" className={`${WRAP} py-20 md:py-[120px] flex flex-col gap-12 scroll-mt-[84px]`}>
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
            <Reveal>
              <H2>Cuatro diseños sobrios que toman tu color.</H2>
            </Reveal>
            <p className="m-0 text-[#4A4F55] md:justify-self-end max-w-[26em]">
              {designsFor('eventos').map((d) => d.name).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Los adaptamos a tu logo y a los colores de tu marca.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {designsFor('eventos').map((d) => (
              <a key={d.slug} href={`/disenos/${d.slug}`} className="flex flex-col gap-3 no-underline text-[#1B1916] transition-transform hover:-translate-y-0.5">
                <Phone src={d.image} alt={d.imageAlt} width={260} className="!w-full" />
                <span className="text-[24px] italic" style={serif}>
                  {d.name}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Qué incluye */}
        <section id="incluye" className="bg-white py-20 md:py-[120px]">
          <div className={`${WRAP} grid md:grid-cols-2 gap-12 md:gap-[72px] items-center`}>
            <Reveal className="flex flex-col gap-8">
              <H2 className="!text-[34px] md:!text-[56px]">La lista de asistentes, sin hojas de cálculo a mano.</H2>
              <ul className="list-none m-0 p-0 flex flex-col text-[16px]">
                {FEATURES.map(([title, text], i) => (
                  <li
                    key={title}
                    className={`grid sm:grid-cols-[220px_1fr] gap-1 sm:gap-4 py-4 border-t border-[rgba(27,25,22,0.12)] ${i === FEATURES.length - 1 ? 'border-b' : ''}`}
                  >
                    <span className="font-semibold">{title}</span>
                    <span className="text-[#4A4F55]">{text}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="bg-[#F3F3F1] rounded-lg p-6 md:p-8 flex flex-col gap-4">
              <div className="flex justify-between items-center gap-3">
                <span className="text-[12px] font-semibold tracking-[0.14em] uppercase" style={{ color: M.graphite }}>
                  Confirmaciones · Cena de fin de año
                </span>
                <span className="text-[12px] text-[#6A6259] border border-[rgba(27,25,22,0.15)] px-2.5 py-1 rounded-full">Ejemplo</span>
              </div>
              <div className="flex items-baseline gap-3.5">
                <span className="text-[64px] leading-none" style={serif}>
                  78
                </span>
                <span className="text-[15px] text-[#6A6259]">de 100 colaboradores confirmaron</span>
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2.5 text-[13px] font-semibold text-[#6A6259] pt-3 border-t border-[rgba(27,25,22,0.12)]">
                <span>Nombre</span>
                <span>Área</span>
                <span>Restricción</span>
              </div>
              {[
                ['Daniela Ortiz', 'Finanzas', 'Vegetariana'],
                ['Jorge Salinas', 'Ventas', 'Ninguna'],
                ['Paola Ríos', 'Operaciones', 'Sin gluten'],
              ].map((row) => (
                <div key={row[0]} className="grid grid-cols-[1.3fr_1fr_1fr] gap-2.5 text-[15px]">
                  {row.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              ))}
              <span className="self-start inline-flex items-center min-h-[44px] px-[18px] rounded-full border border-[#1B1916] text-[14px] font-semibold">Descargar Excel</span>
            </div>
          </div>
        </section>

        {/* Precio */}
        <section id="paquetes" className={`${WRAP} py-20 md:py-[120px] flex flex-col gap-10 scroll-mt-[84px]`}>
          <H2>Un precio, sin costo por invitado.</H2>
          <div data-track-package={pkg.id} className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-8 md:gap-12 items-start pt-8 border-t border-[#1B1916]">
            <div className="flex flex-col gap-2.5">
              <span className="font-semibold text-[20px]">{pkg.name}</span>
              <span className="text-[64px] md:text-[72px] leading-none" style={serif}>
                {formatPrice(pkg.price)} <span className="text-[20px] text-[#6A6259]">MXN</span>
              </span>
            </div>
            <ul className="list-none m-0 p-0 grid sm:grid-cols-2 gap-x-8 gap-y-3.5 text-[#4A4F55]">
              {pkg.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>Álbum de fotos: {formatPrice(ALBUM_PRICE.withInvitation)} MXN más</li>
            </ul>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-5 p-6 md:p-8 rounded-lg text-[#F3F3F1]" style={{ background: M.graphite }}>
            <span className="text-[17px] md:text-[18px]">
              {depositLabel} MXN de anticipo y el resto al recibirla. Te respondemos en {RESPONSE_TIME}.
            </span>
            <Btn href={quote} external variant="light" className="w-full sm:w-auto">
              Pide tu cotización por WhatsApp
            </Btn>
          </div>
        </section>

        <FaqSection title="Preguntas sobre tu evento" items={FAQ} />
      </main>
      <SiteFooter />
      <StickyQuoteBar event="eventos" />
    </div>
  );
}
