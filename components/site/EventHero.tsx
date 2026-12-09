'use client';

import React from 'react';
import Image from 'next/image';
import { QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import type { MarketingEvent } from '../../lib/marketing-content';
import { Btn, Enter, TextLink, WRAP, serif } from './ui';
import { HeroFacts } from './sections';

// Spec 41 — hero de las páginas por evento: foto de la sesión a todo lo ancho, eyebrow
// "Invyta · Evento", H1 con la keyword de la página y una segunda línea en itálica.
export default function EventHero({
  event,
  image,
  imageAlt,
  position = '50% 45%',
  mobileImage,
  overlay,
  eyebrow,
  eyebrowColor,
  title,
  titleEm,
  sub,
  cta,
  secondary,
  facts,
}: {
  event: MarketingEvent;
  image: string;
  imageAlt: string;
  position?: string;
  mobileImage?: string;
  overlay: string; // color oscuro del degradado, "r,g,b"
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  titleEm: string;
  sub: string;
  cta: string;
  secondary: { href: string; label: string };
  facts?: string;
}) {
  return (
    <section id="inicio" className="relative min-h-[100svh] md:min-h-[max(100svh,760px)] flex flex-col text-[#F6F2EB] overflow-hidden" style={{ background: `rgb(${overlay})` }}>
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className={`object-cover ${mobileImage ? 'hidden md:block' : ''}`} style={{ objectPosition: position }} />
      {mobileImage && <Image src={mobileImage} alt={imageAlt} fill priority sizes="100vw" className="object-cover md:hidden" style={{ objectPosition: '50% 30%' }} />}
      <div
        className="absolute inset-0 hidden md:block"
        style={{ background: `linear-gradient(90deg, rgba(${overlay},0.88) 0%, rgba(${overlay},0.6) 45%, rgba(${overlay},0.15) 100%)` }}
      />
      <div
        className="absolute inset-0 md:hidden"
        style={{ background: `linear-gradient(180deg, rgba(${overlay},0.5) 0%, rgba(${overlay},0.15) 30%, rgba(${overlay},0.92) 70%)` }}
      />
      <div className={`${WRAP} relative w-full flex-grow pt-[96px] md:pt-[130px] pb-10 md:pb-24 flex items-end md:items-center`}>
        <div className="flex flex-col gap-5 md:gap-[30px] max-w-[680px]">
          <Enter>
            <span className="text-[12px] md:text-[13px] font-semibold tracking-[0.16em] uppercase" style={{ color: eyebrowColor }}>
              {eyebrow}
            </span>
          </Enter>
          <Enter delay={0.12}>
            <h1 className="m-0 font-medium text-[46px] md:text-[84px] leading-[0.98] tracking-[-0.015em]" style={serif}>
              {title} <span className="italic text-[rgba(246,242,235,0.75)]">{titleEm}</span>
            </h1>
          </Enter>
          <Enter delay={0.22}>
            <p className="m-0 text-[16px] md:text-[20px] leading-[1.55] text-[rgba(246,242,235,0.88)] max-w-[32em]">{sub}</p>
          </Enter>
          <Enter delay={0.32} className="flex flex-wrap items-center gap-5">
            <Btn href={whatsappUrl(QUOTE_MESSAGES[event])} external variant="light" className="w-full sm:w-auto">
              {cta}
            </Btn>
            <TextLink href={secondary.href} color="#F6F2EB">
              {secondary.label}
            </TextLink>
          </Enter>
          <Enter delay={0.42}>
            <HeroFacts event={event} extra={facts} />
          </Enter>
        </div>
      </div>
    </section>
  );
}
