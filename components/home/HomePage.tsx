'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import StructuredData from '../StructuredData';
import SiteNav from '../site/SiteNav';
import SiteFooter from '../site/SiteFooter';
import { Btn, EVENT_THEME, Enter, Eyebrow, FaqDetails, H2, Phone, Reveal, TextLink, WRAP, M, serif, sans } from '../site/ui';
import { CloseCta, PlannerBanner, StickyQuoteBar } from '../site/sections';
import QrMark from '../site/QrMark';
import { QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import {
  EVENT_PATH,
  depositLabel,
  designsFor,
  formatPrice,
  fromPrice,
  getEventPackage,
  getFaq,
  RESPONSE_TIME,
} from '../../lib/marketing-content';

// Spec 41 — home paraguas. Una sola promesa de marca y el evento como filtro: el selector
// Boda / XV años cambia la foto del hero, la captura del celular, el texto, el precio y el
// mensaje de WhatsApp, y lo que sigue en la página respeta el evento elegido.
// Diseño aprobado: canvas "Landing multievento v2", artboards Home y Home · celular.

type HomeEvent = 'bodas' | 'xv';

const EV: Record<
  HomeEvent,
  {
    label: string;
    hero: string;
    heroAlt: string;
    heroPos: string;
    shot: string;
    shotAlt: string;
    sub: string;
    cta: string;
    secondary: string;
    names: string;
    dayWord: string;
    close: string;
    closeAlt: string;
  }
> = {
  bodas: {
    label: 'Boda',
    hero: '/assets/landing/boda-hero-ancha.jpg',
    heroAlt: 'Pareja de novios al atardecer',
    heroPos: '70% 40%',
    shot: '/assets/landing/boda-jardin-editorial.jpg',
    shotAlt: 'Invitación de boda, diseño Jardín Editorial',
    sub: 'Cuatro diseños de boda, un enlace con el nombre de cada invitado y sus confirmaciones en tu panel al momento.',
    cta: 'Cotiza tu boda por WhatsApp',
    secondary: 'Ver invitaciones de boda',
    names: 'Renata y Joaquín',
    dayWord: 'de la boda',
    close: '/assets/landing/boda-retrato.jpg',
    closeAlt: 'Pareja de novios',
  },
  xv: {
    label: 'XV años',
    hero: '/assets/wedding-images/xv-maison-demo/hero.jpg',
    heroAlt: 'Quinceañera de espaldas en un jardín',
    heroPos: '62% 50%',
    shot: '/assets/landing/xv-maison.jpg',
    shotAlt: 'Invitación de XV años, diseño Maison',
    sub: 'Cuatro diseños para XV años con misa, padrinos, vals e itinerario de la noche, y un pase con QR para cada invitado.',
    cta: 'Cotiza tus XV por WhatsApp',
    secondary: 'Ver invitaciones de XV',
    names: 'Mis XV · Sofía',
    dayWord: 'de la fiesta',
    close: '/assets/wedding-images/xv-gala-demo/hero.jpg',
    closeAlt: 'Quinceañera en la iglesia',
  },
};

const HOME_FAQ = [
  '¿Mis invitados mayores sabrán usarla?',
  '¿Cómo se paga?',
  '¿Cuánto tarda la entrega?',
  '¿Hacen invitaciones para bautizos o graduaciones?',
].map(getFaq);

export default function HomePage() {
  const [event, setEvent] = useState<HomeEvent>('bodas');
  const ev = EV[event];
  const theme = EVENT_THEME[event];
  const quote = whatsappUrl(QUOTE_MESSAGES[event]);

  return (
    <div className="min-h-screen bg-[#F6F2EB] text-[#1B1916]" style={sans}>
      <StructuredData />
      <SiteNav overlay event={event} />
      <main>
        {/* Hero */}
        <section id="inicio" className="relative min-h-[100svh] md:min-h-[max(100svh,760px)] flex flex-col text-[#F6F2EB] bg-[#1B1916] overflow-hidden">
          <Image key={ev.hero} src={ev.hero} alt={ev.heroAlt} fill priority sizes="100vw" className="object-cover" style={{ objectPosition: ev.heroPos }} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,18,15,0.45)_0%,rgba(20,18,15,0.2)_30%,rgba(20,18,15,0.9)_72%)] md:bg-[linear-gradient(90deg,rgba(20,18,15,0.86)_0%,rgba(20,18,15,0.62)_42%,rgba(20,18,15,0.12)_100%)]" />
          <div className={`${WRAP} relative w-full flex-grow pt-[96px] md:pt-[130px] pb-10 md:pb-24 grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-14 items-end md:items-center`}>
            <div className="flex flex-col gap-5 md:gap-[30px] max-w-[640px]">
              <Enter delay={0.05}>
                <div role="tablist" aria-label="¿Qué celebras?" className="flex flex-wrap items-center gap-2.5">
                  <span className="hidden md:inline text-[13px] font-semibold tracking-[0.14em] uppercase text-[rgba(246,242,235,0.75)] mr-1.5">¿Qué celebras?</span>
                  {(['bodas', 'xv'] as HomeEvent[]).map((id) => {
                    const selected = id === event;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setEvent(id)}
                        className={`min-h-[44px] px-5 md:px-[22px] rounded-full cursor-pointer text-[15px] font-semibold border transition-colors ${
                          selected ? 'bg-[#F6F2EB] text-[#1B1916] border-[#F6F2EB]' : 'bg-transparent text-[#F6F2EB] border-[rgba(246,242,235,0.45)]'
                        }`}
                      >
                        {EV[id].label}
                      </button>
                    );
                  })}
                  <TextLink href="/eventos" className="ml-2 text-[15px]" color="rgba(246,242,235,0.85)">
                    Otro evento
                  </TextLink>
                </div>
              </Enter>
              <Enter delay={0.15}>
                <h1 className="m-0 font-medium text-[46px] md:text-[84px] leading-[0.98] tracking-[-0.015em]" style={serif}>
                  Invitaciones digitales que se sienten tuyas. <span className="italic text-[rgba(246,242,235,0.72)]">Y tú sabes quién viene.</span>
                </h1>
              </Enter>
              <Enter delay={0.25}>
                <p className="m-0 text-[16px] md:text-[20px] leading-[1.55] text-[rgba(246,242,235,0.88)] max-w-[33em]">{ev.sub}</p>
              </Enter>
              <Enter delay={0.35} className="flex flex-wrap items-center gap-5">
                <Btn href={quote} external variant="light" className="w-full sm:w-auto">
                  {ev.cta}
                </Btn>
                <TextLink href={EVENT_PATH[event]} color="#F6F2EB">
                  {ev.secondary}
                </TextLink>
              </Enter>
              <Enter delay={0.45}>
                <p className="m-0 pt-5 border-t border-[rgba(246,242,235,0.22)] text-[14px] md:text-[15px] text-[rgba(246,242,235,0.8)]">
                  <span className="font-semibold text-[#F6F2EB]">Desde {formatPrice(fromPrice(event))} MXN</span> · Lista en 7 días hábiles · {depositLabel} MXN de anticipo y el resto al recibirla
                </p>
              </Enter>
            </div>
            <Enter delay={0.3} className="hidden md:flex justify-end">
              <Phone key={ev.shot} src={ev.shot} alt={ev.shotAlt} width={300} priority />
            </Enter>
          </div>
        </section>

        {/* Así la vive tu invitado */}
        <section id="experiencia-invitado" className="bg-[#FFFDF9] py-20 md:py-32">
          <div className={`${WRAP} flex flex-col gap-12 md:gap-16`}>
            <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
              <Reveal>
                <H2>Así la vive tu invitado: un link, un toque y su pase.</H2>
              </Reveal>
              <p className="m-0 text-[17px] md:text-[18px] text-[#6A6259] max-w-[30em]">
                Sin descargar nada. La abre desde WhatsApp, confirma en un minuto y el día {ev.dayWord} entra con su código.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {[
                { n: '01', title: 'Le llega por WhatsApp', text: 'Se abre con su nombre y toda la información del día.', screen: 'shot' as const },
                { n: '02', title: 'Confirma en un toque', text: 'Y su respuesta aparece en tu panel en ese momento.', screen: 'rsvp' as const },
                { n: '03', title: 'Llega con su pase', text: `Un código para registrar su entrada el día ${ev.dayWord}.`, screen: 'pass' as const },
              ].map((step, i) => (
                <Reveal key={step.n} delay={i * 0.1} className="flex flex-col gap-6">
                  <div className="rounded-md h-[540px] flex justify-center items-center" style={{ background: theme.ground }}>
                    {step.screen === 'shot' ? (
                      <Phone src={ev.shot} alt={ev.shotAlt} width={222} />
                    ) : (
                      <Phone width={222}>
                        {step.screen === 'rsvp' ? (
                          <div className="h-full bg-[#FBF8F3] px-5 flex flex-col justify-center gap-2.5 text-center">
                            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: theme.accent }}>
                              Confirma tu asistencia
                            </span>
                            <span className="text-[30px] leading-[1.05]" style={serif}>
                              {ev.names}
                            </span>
                            <span className="text-[13px] text-[#6A6259]">Hola, Familia Ruiz. Tenemos 4 lugares para ustedes.</span>
                            <span className="flex justify-between items-center border border-[rgba(27,25,22,0.14)] rounded-[10px] px-3.5 py-2.5 text-[13px]">
                              <span>Asistirán</span>
                              <span className="font-semibold">4 personas</span>
                            </span>
                            <span className="block py-3 rounded-full text-[13px] font-semibold text-[#FBF8F3]" style={{ background: theme.accent }}>
                              Sí, ahí estaré
                            </span>
                            <span className="block py-[11px] rounded-full border border-[rgba(27,25,22,0.25)] text-[13px] font-medium">No podré ir</span>
                          </div>
                        ) : (
                          <div className="h-full bg-[#1B1916] text-[#F6F2EB] px-5 flex flex-col justify-center items-center gap-3 text-center">
                            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[rgba(246,242,235,0.7)]">Pase de entrada</span>
                            <span className="text-[28px] leading-[1.05]" style={serif}>
                              {ev.names}
                            </span>
                            <span className="bg-[#F6F2EB] p-3 rounded-[10px]">
                              <QrMark size={118} />
                            </span>
                            <span className="text-[14px] font-semibold">Familia Ruiz · 4 personas</span>
                            <span className="text-[12px] text-[rgba(246,242,235,0.7)]">Muestra este código en la entrada</span>
                          </div>
                        )}
                      </Phone>
                    )}
                  </div>
                  <div className="grid grid-cols-[40px_1fr] gap-2">
                    <span className="text-[24px]" style={{ ...serif, color: theme.accent }}>
                      {step.n}
                    </span>
                    <div>
                      <h3 className="m-0 mb-1 text-[19px] font-semibold">{step.title}</h3>
                      <p className="m-0 text-[16px] text-[#6A6259]">{step.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Colecciones */}
        {(['bodas', 'xv'] as HomeEvent[]).map((id) => {
          const t = EVENT_THEME[id];
          const designs = designsFor(id);
          const isBodas = id === 'bodas';
          const photo = isBodas ? '/assets/landing/boda-retrato.jpg' : '/assets/wedding-images/xv-gala-demo/gallery/01-pasillo.jpg';
          return (
            <section key={id} id={id} className="py-20 md:py-[120px] scroll-mt-[84px]" style={{ background: t.ground }}>
              <div className={`${WRAP} grid md:grid-cols-2 gap-10 md:gap-[72px] items-center`}>
                <a href={EVENT_PATH[id]} className={`relative block rounded overflow-hidden aspect-[4/5] group ${isBodas ? '' : 'md:order-2'}`}>
                  <Image
                    src={photo}
                    alt={isBodas ? 'Pareja de novios al atardecer' : 'Quinceañera camino al altar'}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                    style={{ objectPosition: isBodas ? '50% 30%' : '50% 50%' }}
                  />
                </a>
                <Reveal className="flex flex-col gap-6 md:gap-7">
                  <Eyebrow color={t.accent}>{isBodas ? 'Bodas' : 'XV años'}</Eyebrow>
                  <H2>{isBodas ? 'Cuatro diseños para tu boda, cada uno con su carácter.' : 'Para tus XV: de la misa al vals, en un solo link.'}</H2>
                  <p className="m-0 text-[17px] md:text-[18px]" style={{ color: isBodas ? '#4F5546' : '#6B4A50' }}>
                    {isBodas
                      ? `${designs.map((d) => d.name).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Enlace con el nombre de cada invitado, mesas, álbum de fotos y versión en inglés.`
                      : `${designs.map((d) => d.name).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Padrinos, corte de honor, itinerario de la noche y lluvia de sobres, con pase QR para la entrada.`}
                  </p>
                  <div className="grid grid-cols-4 gap-2.5 md:gap-3.5">
                    {designs.map((d) => (
                      <a key={d.slug} href={`/disenos/${d.slug}`} className="block transition-transform hover:-translate-y-0.5">
                        <Phone src={d.image} alt={d.imageAlt} width={118} className="!w-full" />
                      </a>
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-between items-baseline gap-4 pt-5 border-t border-[rgba(27,25,22,0.15)]">
                    <span style={{ color: isBodas ? '#4F5546' : '#6B4A50' }}>
                      Desde <span className="font-semibold text-[#1B1916]">{formatPrice(fromPrice(id))} MXN</span>
                    </span>
                    <TextLink href={EVENT_PATH[id]} className="font-semibold">
                      {isBodas ? 'Ver invitaciones de boda' : 'Ver invitaciones de XV'}
                    </TextLink>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}

        {/* Panel */}
        <section id="panel" className="bg-[#1B1916] text-[#F6F2EB] py-20 md:py-32">
          <div className={`${WRAP} grid md:grid-cols-2 gap-12 md:gap-[72px] items-center`}>
            <Reveal className="flex flex-col gap-7">
              <H2>Tú ves quién viene, al momento.</H2>
              <p className="m-0 text-[17px] md:text-[18px] text-[#CFC6BA] max-w-[30em]">
                Cada confirmación llega a tu panel con el número de personas, restricciones y mensajes. Ya no persigues respuestas por chat.
              </p>
              <ul className="list-none m-0 p-0 grid grid-cols-2 gap-x-7 gap-y-[18px] text-[16px]">
                {['Lista en Excel', 'Acomodo de mesas', 'Check-in con QR', 'Álbum de fotos de la noche'].map((item) => (
                  <li key={item} className="pt-3.5 border-t border-[rgba(246,242,235,0.18)]">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="bg-[#FFFDF9] text-[#1B1916] rounded-lg p-6 md:p-8 flex flex-col gap-5 shadow-[0_50px_90px_-50px_rgba(0,0,0,0.9)]">
              <div className="flex justify-between items-center gap-3">
                <span className="text-[12px] font-semibold tracking-[0.14em] uppercase" style={{ color: theme.accent }}>
                  Confirmaciones · {ev.names}
                </span>
                <span className="text-[12px] text-[#6A6259] border border-[rgba(27,25,22,0.15)] px-2.5 py-1 rounded-full">Ejemplo</span>
              </div>
              <div className="flex items-baseline gap-3.5">
                <span className="text-[64px] leading-none" style={serif}>
                  86
                </span>
                <span className="text-[15px] text-[#6A6259]">de 120 invitados confirmaron</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EEE8DF] overflow-hidden">
                <div className="h-full w-[72%]" style={{ background: theme.accent }} />
              </div>
              <ul className="list-none m-0 p-0 flex flex-col text-[15px]">
                {[
                  ['Mariana Torres', '2 personas', 'Confirmó', '#3F6B3A'],
                  ['Luis Hernández', 'Sin mariscos', 'Confirmó', '#3F6B3A'],
                  ['Familia Ruiz', '4 personas', 'Pendiente', '#6A6259'],
                ].map(([name, detail, status, color]) => (
                  <li key={name} className="flex justify-between gap-3 py-3.5 border-t border-[rgba(27,25,22,0.08)]">
                    <span>
                      <span className="font-semibold">{name}</span>
                      <span className="text-[#6A6259]"> · {detail}</span>
                    </span>
                    <span className="font-semibold" style={{ color }}>
                      {status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Proceso */}
        <section id="proceso" className={`${WRAP} py-20 md:py-32 flex flex-col gap-12 md:gap-14`}>
          <Reveal>
            <H2 className="max-w-[13em]">De tu primer mensaje a tu link, en 7 días hábiles.</H2>
          </Reveal>
          <ol className="list-none m-0 p-0 grid sm:grid-cols-2 lg:grid-cols-4 gap-9">
            {[
              ['Eliges tu diseño', 'Nos mandas por WhatsApp nombres, fecha, lugar y fotos.'],
              ['Revisas la vista previa', 'Con tus datos reales y los cambios que quieras antes de la entrega.'],
              ['Pagas al recibirla', `${depositLabel} MXN de anticipo por transferencia y el resto con la invitación terminada.`],
              ['Compartes tu link', `Por WhatsApp. Te respondemos en ${RESPONSE_TIME} durante todo el proceso.`],
            ].map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2.5 pt-[22px] border-t border-[#1B1916]">
                <span className="text-[24px]" style={{ ...serif, color: theme.accent }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="m-0 text-[19px] font-semibold">{title}</h3>
                <p className="m-0 text-[16px] text-[#6A6259]">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Puerta de Eventos */}
        <section id="eventos" className="py-20 md:py-28" style={{ background: M.graphiteGround }}>
          <div className={`${WRAP} grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 md:gap-[72px] items-center`}>
            <Reveal className="flex flex-col gap-6">
              <Eyebrow color={M.graphite}>Eventos</Eyebrow>
              <H2 className="!text-[34px] md:!text-[54px]">¿Organizas una cena, un aniversario o el fin de año del equipo?</H2>
              <p className="m-0 text-[17px] md:text-[18px] text-[#4A4F55]">Un link para todos tus invitados, con tu logo o tu nombre, y la lista de confirmados en Excel.</p>
              <TextLink href="/eventos" className="font-semibold">
                Ver invitaciones para eventos
              </TextLink>
            </Reveal>
            <a href="/eventos" className="block bg-white rounded-[10px] overflow-hidden shadow-[0_30px_60px_-40px_rgba(27,25,22,0.6)] transition-transform hover:-translate-y-0.5">
              <div className="h-[34px] bg-[#F1F0EC] flex items-center gap-[7px] px-3.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D5D2CB]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D5D2CB]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D5D2CB]" />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/landing/eventos-escritura-escritorio.jpg" alt="Invitación de comida de fin de año en escritorio" loading="lazy" className="block w-full aspect-[16/10] object-cover object-top" />
            </a>
          </div>
        </section>

        {/* Precios */}
        <section id="precios" className={`${WRAP} pt-20 md:pt-32 pb-16 md:pb-24 flex flex-col gap-10 md:gap-12`}>
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-end">
            <H2>Un pago por evento, sin costo por invitado.</H2>
            <TextLink href="/paquetes" className="md:justify-self-end font-semibold">
              Comparar paquetes
            </TextLink>
          </div>
          <div className="grid md:grid-cols-3 border-t border-[#1B1916]">
            {[
              { id: 'bodas' as const, label: 'Bodas', note: `Básico ${formatPrice(getEventPackage('basico').price)} o Personalizado ${formatPrice(getEventPackage('personalizado').price)}` },
              { id: 'xv' as const, label: 'XV años', note: `Esencial ${formatPrice(getEventPackage('xv-esencial').price)} o Con álbum ${formatPrice(getEventPackage('xv-album').price)}` },
              { id: 'eventos' as const, label: 'Eventos', note: 'Un solo paquete, con lista en Excel' },
            ].map((row, i) => (
              <a
                key={row.id}
                href={EVENT_PATH[row.id]}
                className={`flex flex-col gap-2.5 py-8 no-underline text-[#1B1916] border-b md:border-b-0 border-[rgba(27,25,22,0.14)] ${
                  i < 2 ? 'md:border-r md:pr-8' : ''
                } ${i > 0 ? 'md:pl-8' : ''}`}
              >
                <Eyebrow color={EVENT_THEME[row.id].accent}>{row.label}</Eyebrow>
                <span className="text-[52px] leading-none" style={serif}>
                  {formatPrice(fromPrice(row.id))} <span className="text-[20px] text-[#6A6259]">MXN</span>
                </span>
                <span className="text-[15px] text-[#6A6259]">{row.note}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Cuenta gratis */}
        <section id="cuenta-gratis" className={`${WRAP} pb-20 md:pb-[104px]`}>
          <div className="bg-[#FFFDF9] border border-[rgba(27,25,22,0.12)] rounded-lg px-6 md:px-11 py-8 md:py-10 flex flex-wrap justify-between items-center gap-7">
            <div className="flex flex-col gap-2 max-w-[640px]">
              <Eyebrow color={theme.accent}>Gratis, con cualquier cuenta</Eyebrow>
              <h2 className="m-0 text-[28px] md:text-[40px] font-medium leading-[1.06]" style={serif}>
                ¿Todavía no decides tu invitación? Organiza tus invitados y mesas hoy.
              </h2>
            </div>
            <Btn href="/login?mode=signup" variant="outline" className="w-full sm:w-auto">
              Crear cuenta gratis
            </Btn>
          </div>
        </section>

        {/* Preguntas */}
        <section id="faq" className="max-w-[880px] mx-auto px-4 sm:px-8 pt-4 md:pt-16 pb-20 md:pb-32 flex flex-col gap-8">
          <H2 className="!text-[34px] md:!text-[52px]">Preguntas antes de cotizar</H2>
          <FaqDetails items={HOME_FAQ} />
          <TextLink href="/preguntas-frecuentes" className="font-semibold">
            Ver todas las preguntas
          </TextLink>
        </section>

        <PlannerBanner />

        <CloseCta
          image={ev.close}
          alt={ev.closeAlt}
          title="Cuéntanos tu fecha y te mandamos una vista previa."
          text={`Te respondemos por WhatsApp en ${RESPONSE_TIME}.`}
          event={event}
        />
      </main>
      <SiteFooter />
      <StickyQuoteBar event={event} />
    </div>
  );
}

