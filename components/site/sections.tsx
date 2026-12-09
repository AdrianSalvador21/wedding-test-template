'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { M, serif, sans } from '../../lib/brand';
import { PLANNER_MESSAGE, QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import {
  depositLabel,
  designsFor,
  formatPrice,
  fromPrice,
  packagesFor,
  type MarketingEvent,
} from '../../lib/marketing-content';
import { Btn, EVENT_THEME, Eyebrow, FaqDetails, H2, Phone, Reveal, TextLink, WRAP } from './ui';

// Spec 41 — secciones que comparten la home y las páginas por evento.

// ---------- Selector de diseños (bodas y XV) ----------

export function DesignSelector({ event, title }: { event: MarketingEvent; title: string }) {
  const designs = designsFor(event);
  const [slug, setSlug] = useState(designs[0].slug);
  const d = designs.find((x) => x.slug === slug)!;
  const theme = EVENT_THEME[event];

  return (
    <section id="disenos" className="bg-[#FFFDF9] py-20 md:py-[120px] scroll-mt-[84px]" style={sans}>
      <div className={`${WRAP} flex flex-col gap-10 md:gap-12`}>
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 md:gap-12 items-end">
          <Reveal>
            <H2>{title}</H2>
          </Reveal>
          <div role="tablist" aria-label="Diseños" className="flex flex-wrap gap-x-6 gap-y-1 md:justify-end">
            {designs.map((x) => {
              const selected = x.slug === slug;
              return (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSlug(x.slug)}
                  className="min-h-[44px] px-0.5 bg-transparent border-0 border-b-2 cursor-pointer text-[22px] md:text-[24px] font-medium transition-colors"
                  style={{ ...serif, color: selected ? M.ink : '#9A918A', borderColor: selected ? theme.accent : 'transparent' }}
                >
                  {x.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-10 md:gap-16 items-center">
          <div className="flex justify-center py-2">
            <Phone key={d.slug} src={d.image} alt={d.imageAlt} width={264} />
          </div>
          <div className="flex flex-col gap-5">
            <Eyebrow color={theme.accent}>{d.audience}</Eyebrow>
            <span className="text-[54px] md:text-[68px] leading-none italic font-medium" style={serif}>
              {d.name}
            </span>
            <p className="m-0 text-[18px] md:text-[19px] text-[#4A4440]">{d.tagline}</p>
            <div className="py-4 border-y border-[rgba(27,25,22,0.12)] flex flex-col gap-1">
              <span className="font-semibold">{d.signature.title}</span>
              <span className="text-[16px] text-[#6A6259]">{d.signature.text}</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Btn href={d.demoHref} external variant="accent" accent={theme.accent}>
                {`Abrir la demo de ${d.name}`}
              </Btn>
              <TextLink href={`/disenos/${d.slug}`}>Ver detalles</TextLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Carrusel horizontal de diseños para celular y para la home.
export function DesignStrip({ event }: { event: MarketingEvent }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
      {designsFor(event).map((d) => (
        <a key={d.slug} href={`/disenos/${d.slug}`} className="snap-start flex-none w-[168px] flex flex-col gap-2 no-underline text-[#1B1916]">
          <Phone src={d.image} alt={d.imageAlt} width={168} />
          <span className="text-[24px] italic leading-[1.1]" style={serif}>
            {d.name}
          </span>
          <span className="text-[13px] text-[#6A6259]" style={sans}>
            {d.audience}
          </span>
        </a>
      ))}
    </div>
  );
}

// ---------- Mesas gratis ----------

const TABLES: Record<'bodas' | 'xv', { n: string; seats: string; full: boolean }[]> = {
  bodas: [
    { n: '1', seats: '10 de 10', full: true },
    { n: '2', seats: '8 de 10', full: true },
    { n: '3', seats: '10 de 10', full: true },
    { n: '4', seats: '6 de 10', full: false },
    { n: '5', seats: '9 de 10', full: true },
    { n: '6', seats: '4 de 10', full: false },
  ],
  xv: [
    { n: 'Honor', seats: '8 de 8', full: true },
    { n: '1', seats: '10 de 10', full: true },
    { n: '2', seats: '9 de 10', full: true },
    { n: '3', seats: '6 de 10', full: false },
    { n: '4', seats: '10 de 10', full: true },
    { n: '5', seats: '4 de 10', full: false },
  ],
};

export function MesasSection({ event, title, text }: { event: 'bodas' | 'xv'; title: string; text: string }) {
  const theme = EVENT_THEME[event];
  return (
    <section id="mesas" className="bg-[#FFFDF9] py-20 md:py-[104px]" style={sans}>
      <div className={`${WRAP} grid md:grid-cols-2 gap-10 md:gap-[72px] items-center`}>
        <Reveal className="flex flex-col gap-5">
          <Eyebrow color={theme.accent}>Gratis, con cualquier cuenta</Eyebrow>
          <H2 className="!text-[34px] md:!text-[52px]">{title}</H2>
          <p className="m-0 text-[17px] md:text-[18px] text-[#6A6259]">{text}</p>
          <div>
            <Btn href="/login?mode=signup" variant="outline">
              Crear cuenta gratis
            </Btn>
          </div>
        </Reveal>
        <div className="rounded-lg p-6 md:p-9 grid grid-cols-3 gap-4 md:gap-7 justify-items-center" style={{ background: event === 'xv' ? '#F4ECEA' : '#F1EEE6' }}>
          {TABLES[event].map((t) => (
            <div
              key={t.n}
              className="w-[86px] h-[86px] md:w-[116px] md:h-[116px] rounded-full bg-[#FFFDF9] flex flex-col items-center justify-center"
              style={{ border: `1.5px solid ${t.full ? theme.accent : event === 'xv' ? '#D9B8BF' : '#C9B48A'}` }}
            >
              <span className="text-[22px] md:text-[26px] leading-none" style={serif}>
                {t.n}
              </span>
              <span className="text-[11px] md:text-[12px] text-[#6A6259]">{t.seats}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Paquetes en tarjetas (XV y eventos) ----------

export function PackageCards({ event }: { event: MarketingEvent }) {
  const theme = EVENT_THEME[event];
  const packages = packagesFor(event);
  return (
    <div className={`grid gap-6 ${packages.length > 1 ? 'md:grid-cols-2' : 'max-w-[560px]'}`}>
      {packages.map((p) => (
        <div
          key={p.id}
          data-track-package={p.id}
          className="flex flex-col gap-5 p-8 md:p-10 rounded-lg bg-[#FFFDF9]"
          style={{
            border: p.recommended ? `2px solid ${theme.accent}` : '1px solid rgba(27,25,22,0.12)',
            boxShadow: p.recommended ? '0 30px 60px -44px rgba(27,25,22,0.6)' : undefined,
          }}
        >
          <div className="flex justify-between items-start gap-3">
            <div>
              <span className="block font-semibold text-[21px]">{p.name}</span>
              <span className="text-[15px] text-[#6A6259]">{p.tagline}</span>
            </div>
            {p.recommended && packages.length > 1 && (
              <span className="text-[12px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap" style={{ color: theme.accent }}>
                Recomendado
              </span>
            )}
          </div>
          <span className="text-[56px] md:text-[60px] leading-none" style={serif}>
            {formatPrice(p.price)} <span className="text-[18px] text-[#6A6259]">{p.currency}</span>
          </span>
          <ul className="list-none m-0 pt-5 border-t border-[rgba(27,25,22,0.12)] flex flex-col gap-3 text-[15px]">
            {p.includes.map((item) => (
              <li key={item} className="grid grid-cols-[20px_1fr] gap-2.5 items-start">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={theme.accent} strokeWidth="2" aria-hidden="true" className="mt-1">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2.5">
            <Btn
              href={whatsappUrl(`Hola, me interesa el paquete ${p.name} de Invyta.`)}
              external
              variant={p.recommended ? 'accent' : 'outline'}
              accent={theme.accent}
              className="w-full"
            >
              {event === 'eventos' ? 'Pide tu cotización' : `Elegir ${p.name}`}
            </Btn>
            <span className="text-[13px] text-[#6A6259] text-center">
              {depositLabel} MXN de anticipo y el resto al recibirla
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Banner de planners ----------

export function PlannerBanner({ color = M.wine, title = '¿Eres planner de bodas o de XV?', button = 'Cuéntanos cuántos eventos manejas' }: { color?: string; title?: string; button?: string }) {
  return (
    <section id="planners" className="text-[#F6F2EB] py-12 md:py-[72px]" style={{ ...sans, background: color }}>
      <div className={`${WRAP} flex flex-wrap justify-between items-center gap-7`}>
        <div className="flex flex-col gap-2 max-w-[680px]">
          <h2 className="m-0 text-[30px] md:text-[44px] font-medium leading-[1.05]" style={serif}>
            {title}
          </h2>
          <p className="m-0 text-[15px] md:text-[17px] opacity-85">
            Una invitación para cada cliente, con el mismo cuidado y sin rehacer trabajo. Panel de invitados y atención directa por WhatsApp.
          </p>
        </div>
        <Btn href={whatsappUrl(PLANNER_MESSAGE)} external variant="light" className="w-full sm:w-auto">
          {button}
        </Btn>
      </div>
    </section>
  );
}

// ---------- Preguntas ----------

export function FaqSection({ title, items, id = 'faq' }: { title: string; items: { question: string; answer: string }[]; id?: string }) {
  return (
    <section id={id} className="max-w-[880px] mx-auto px-4 sm:px-8 py-16 md:pt-8 md:pb-[120px] flex flex-col gap-8 scroll-mt-[84px]" style={sans}>
      <H2 className="!text-[34px] md:!text-[52px]">{title}</H2>
      <FaqDetails items={items} />
    </section>
  );
}

// ---------- Cierre con foto ----------

export function CloseCta({ image, alt, title, text, event, position = '50% 40%' }: { image: string; alt: string; title: string; text: string; event: MarketingEvent; position?: string }) {
  const theme = EVENT_THEME[event];
  return (
    <section id="contacto" className="relative overflow-hidden text-[#F6F2EB]" style={{ ...sans, background: theme.dark }}>
      <Image src={image} alt={alt} fill sizes="100vw" className="object-cover opacity-50" style={{ objectPosition: position }} />
      <div className="relative max-w-[880px] mx-auto px-4 sm:px-8 py-28 md:py-40 flex flex-col items-center text-center gap-6">
        <h2 className="m-0 text-[42px] md:text-[68px] font-medium leading-none tracking-[-0.01em] [text-wrap:balance]" style={serif}>
          {title}
        </h2>
        <p className="m-0 text-[17px] md:text-[19px] text-[rgba(246,242,235,0.85)]">{text}</p>
        <Btn href={whatsappUrl(QUOTE_MESSAGES[event])} external variant="light">
          {event === 'eventos' ? 'Pide tu cotización por WhatsApp' : event === 'xv' ? 'Cotiza tus XV por WhatsApp' : 'Cotiza tu boda por WhatsApp'}
        </Btn>
      </div>
    </section>
  );
}

// ---------- Barra fija en celular ----------

export function StickyQuoteBar({ event, label }: { event: MarketingEvent; label?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById('inicio');
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  const theme = EVENT_THEME[event];
  const text = label ?? (event === 'eventos' ? 'Pide tu cotización' : event === 'xv' ? 'Cotiza tus XV por WhatsApp' : 'Cotiza tu boda por WhatsApp');
  return (
    <>
      <div
        data-track-location="barra-movil"
        aria-hidden={!visible}
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] bg-[rgba(246,242,235,0.96)] border-t border-[rgba(27,25,22,0.12)] transition-[transform,visibility] duration-300 ${
          visible ? 'translate-y-0 visible' : 'translate-y-full invisible'
        }`}
      >
        <a
          href={whatsappUrl(QUOTE_MESSAGES[event])}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center min-h-[52px] rounded-full font-semibold no-underline text-[#FBF8F3]"
          style={{ ...sans, background: event === 'bodas' ? M.ink : theme.accent }}
        >
          {text}
        </a>
      </div>
      <div aria-hidden="true" className="md:hidden h-[calc(76px+env(safe-area-inset-bottom,0px))] bg-[#1B1916]" />
    </>
  );
}

// Línea de precio y pago bajo los botones del hero.
export function HeroFacts({ event, extra }: { event: MarketingEvent; extra?: string }) {
  return (
    <p className="m-0 pt-5 border-t border-[rgba(246,242,235,0.22)] text-[14px] md:text-[15px] text-[rgba(246,242,235,0.8)]">
      <span className="font-semibold text-[#F6F2EB]">Desde {formatPrice(fromPrice(event))} MXN</span>
      {' · Lista en 7 días hábiles · '}
      {extra ?? `${depositLabel} MXN de anticipo y el resto al recibirla`}
    </p>
  );
}

