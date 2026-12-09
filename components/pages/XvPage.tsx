'use client';

import React from 'react';
import Image from 'next/image';
import SiteNav from '../site/SiteNav';
import SiteFooter from '../site/SiteFooter';
import EventHero from '../site/EventHero';
import { CloseCta, DesignSelector, FaqSection, MesasSection, PackageCards, StickyQuoteBar } from '../site/sections';
import { H2, Reveal, TextLink, WRAP, M, serif, sans } from '../site/ui';
import QrMark from '../site/QrMark';
import { ALBUM_PRICE, RESPONSE_TIME, formatPrice, getFaq } from '../../lib/marketing-content';
import { GUIDES } from '../../lib/guides';

// Spec 41 — /xv-anos. Diseño aprobado: canvas "Landing multievento v2", artboards /xv-anos.

const INCLUDES: [string, string][] = [
  ['Misa y recepción', 'Horarios, lugares y botón para abrir en Maps.'],
  ['Padres y padrinos', 'Cada padrino con su nombre y lo que apadrina.'],
  ['Corte de honor', 'Chambelanes y damas, en su propia sección.'],
  ['Itinerario', 'Del vals a la cena y el baile, hora por hora.'],
  ['Vestimenta', 'El código y los colores que se reservan para ti.'],
  ['Lluvia de sobres', 'O mesa de regalos, explicada sin incomodar.'],
];

const FAQ = [
  '¿Cuánto cuesta una invitación digital de XV años?',
  '¿Puedo poner a todos mis padrinos?',
  '¿Mis invitados reciben un pase para la entrada?',
  '¿Puedo usar las fotos de mi sesión?',
  '¿Cómo se paga?',
].map(getFaq);

const XV_DIR = '/assets/wedding-images';

export default function XvPage() {
  return (
    <div className="min-h-screen bg-[#F6F2EB] text-[#1B1916]" style={sans}>
      <SiteNav overlay active="/xv-anos" event="xv" />
      <main>
        <EventHero
          event="xv"
          image={`${XV_DIR}/xv-gala-demo/hero.jpg`}
          mobileImage={`${XV_DIR}/xv-gala-demo/gallery/01-pasillo.jpg`}
          imageAlt="Quinceañera frente al altar de la iglesia"
          position="50% 45%"
          overlay="28,16,19"
          eyebrow="Invyta · XV años"
          eyebrowColor="#E9C9CF"
          title="Invitaciones digitales para XV años,"
          titleEm="a la altura de tu noche."
          sub="Misa, recepción, padrinos, vals e itinerario en un link que tus invitados abren desde WhatsApp. Cada uno confirma y recibe su pase con QR."
          cta="Cotiza tus XV por WhatsApp"
          secondary={{ href: '#disenos', label: 'Ver los cuatro diseños' }}
          facts="Revisiones ilimitadas antes de la entrega"
        />

        <DesignSelector event="xv" title="Cuatro diseños, cuatro maneras de vivir tus XV." />

        {/* Lo que lleva */}
        <section id="incluye" className="py-20 md:py-[120px]" style={{ background: M.wineGround }}>
          <div className={`${WRAP} grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 md:gap-[72px] items-center`}>
            <div className="relative rounded overflow-hidden aspect-[4/5] md:aspect-[3/4]">
              <Image src={`${XV_DIR}/xv-maison-demo/celebration.jpg`} alt="Quinceañera con ramo de flores azules" fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
            </div>
            <Reveal className="flex flex-col gap-9">
              <H2 className="!text-[34px] md:!text-[56px]">Todo lo de tus XV, en el orden de la noche.</H2>
              <ul className="list-none m-0 p-0 grid sm:grid-cols-2 gap-x-9 gap-y-[26px]">
                {INCLUDES.map(([title, text]) => (
                  <li key={title} className="flex flex-col gap-1 pt-4 border-t border-[rgba(27,25,22,0.2)]">
                    <span className="font-semibold">{title}</span>
                    <span className="text-[15px] text-[#6B4A50]">{text}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* La noche */}
        <section id="dia-del-evento" className="text-[#F6F2EB] py-20 md:py-32" style={{ background: M.wineDark }}>
          <div className={`${WRAP} flex flex-col gap-12 md:gap-14`}>
            <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
              <Reveal>
                <H2>El mismo link trabaja la noche de tus XV.</H2>
              </Reveal>
              <p className="m-0 text-[17px] md:text-[18px] text-[#D8C9CB]">
                En la entrada se registra cada pase; durante la fiesta tus invitados suben sus fotos a un álbum que queda para ti.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
              <div className="bg-[rgba(246,242,235,0.06)] border border-[rgba(246,242,235,0.12)] rounded-lg p-8 flex flex-col items-center gap-4 text-center">
                <span className="bg-[#F6F2EB] p-3.5 rounded-[10px]">
                  <QrMark size={150} color={M.wineDark} />
                </span>
                <span className="font-semibold text-[19px]">Pase con QR</span>
                <span className="text-[15px] text-[#D8C9CB]">Con el nombre de la familia y sus lugares.</span>
              </div>
              <div className="bg-[rgba(246,242,235,0.06)] border border-[rgba(246,242,235,0.12)] rounded-lg p-8 flex flex-col gap-3.5">
                <span className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#E9C9CF]">Entrada · Ejemplo</span>
                <span className="text-[52px] leading-none" style={serif}>
                  64 <span className="text-[15px] text-[#D8C9CB]" style={sans}>de 96 ya llegaron</span>
                </span>
                {[
                  ['Familia Ruiz · 4', 'Registrada', '#B9D3B4'],
                  ['Andrea Vega · 2', 'Registrada', '#B9D3B4'],
                  ['Tíos Méndez · 3', 'En camino', '#D8C9CB'],
                ].map(([name, status, color]) => (
                  <span key={name} className="flex justify-between pt-3 border-t border-[rgba(246,242,235,0.14)] text-[15px]">
                    <span>{name}</span>
                    <span className="font-semibold" style={{ color }}>
                      {status}
                    </span>
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 grid-rows-2 gap-2 min-h-[340px]">
                <div className="relative row-span-2 rounded-md overflow-hidden">
                  <Image src={`${XV_DIR}/xv-romance-demo/gallery/01-columpio.jpg`} alt="Quinceañera en un columpio" fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover" />
                </div>
                <div className="relative rounded-md overflow-hidden">
                  <Image src={`${XV_DIR}/xv-maison-demo/gallery/02-garden.jpg`} alt="Quinceañera con su ramo en el jardín" fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover" />
                </div>
                <div className="relative rounded-md overflow-hidden">
                  <Image src={`${XV_DIR}/xv-romance-demo/hero.jpg`} alt="Retrato de quinceañera con vestido azul" fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover" style={{ objectPosition: '50% 25%' }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <MesasSection
          event="xv"
          title="Acomoda a tus invitados en las mesas desde hoy."
          text="Arma tu lista, reparte las mesas en un plano y llévalo a tu invitación cuando la tengas."
        />

        {/* Paquetes */}
        <section id="paquetes" className={`${WRAP} pt-20 md:pt-32 pb-16 md:pb-[104px] flex flex-col gap-10 md:gap-12 scroll-mt-[84px]`}>
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
            <H2>Toda tu invitación de XV, con o sin álbum.</H2>
            <p className="m-0 text-[#6A6259] md:justify-self-end max-w-[26em]">
              Los dos paquetes traen todas las secciones, el panel y el pase con QR. La diferencia es el álbum de fotos de la noche.
            </p>
          </div>
          <PackageCards event="xv" />
          <p className="m-0 text-[15px] text-[#6A6259]">
            El álbum también se puede sumar después: {formatPrice(ALBUM_PRICE.withInvitation)} MXN más. Te respondemos en {RESPONSE_TIME}.
          </p>
        </section>

        {/* Guías */}
        <section className={`${WRAP} pb-16 md:pb-24`}>
          <div className="border-t border-[#1B1916] pt-8 grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-8">
            <h2 className="m-0 text-[30px] md:text-[40px] font-medium leading-[1.06]" style={serif}>
              Guías para organizar tus XV
            </h2>
            <ul className="list-none m-0 p-0 flex flex-col">
              {GUIDES.map((g) => (
                <li key={g.slug} className="py-4 border-b border-[rgba(27,25,22,0.12)]">
                  <TextLink href={`/guias/${g.slug}`} className="text-[17px]">
                    {g.title}
                  </TextLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FaqSection title="Preguntas sobre tus XV" items={FAQ} />

        <CloseCta
          image={`${XV_DIR}/xv-maison-demo/hero.jpg`}
          alt="Quinceañera de espaldas en un jardín"
          position="60% 50%"
          title="Cuéntanos la fecha de tus XV."
          text={`Te mandamos una vista previa con tu diseño. Respondemos en ${RESPONSE_TIME}.`}
          event="xv"
        />
      </main>
      <SiteFooter />
      <StickyQuoteBar event="xv" />
    </div>
  );
}
