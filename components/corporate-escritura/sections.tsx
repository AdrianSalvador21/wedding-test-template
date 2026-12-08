'use client';

import { useId, useMemo, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { XvEnter, XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, eventDate } from '../xv/format';
import { eventUrl } from '../../lib/event-links';
import { SITE } from '../../lib/site';
import { Em, accessTime, companyInitials, companyName, corp, corporateCalendarUrl, dayAndMonth, paragraphs, phoneLinks, plain } from '../corporate/format';
import { ESCRITURA_COPY } from './copy';

// Spec 40 — secciones de la invitación Escritura (diseño aprobado: scratchpad/spec40/v4). La invitación es
// una escritura: hoja con margen de protocolo, membrete, cláusulas con número romano, línea de firma y
// sello. Una sección sin datos o apagada no se pinta y la numeración sigue correlativa.

export const useEscrituraCopy = () => ESCRITURA_COPY[useXv().lang];

export type EscrituraSection = 'message' | 'when' | 'route' | 'program' | 'awards' | 'menu' | 'transport' | 'dress' | 'team' | 'rsvp' | 'contact';
const ORDER: EscrituraSection[] = ['message', 'when', 'route', 'program', 'awards', 'menu', 'transport', 'dress', 'team', 'rsvp', 'contact'];

/** Qué cláusulas se ven y su número (número romano). */
export function useEscrituraClauses() {
  const { wedding, lang, images } = useXv();
  return useMemo(() => {
    const c = corp(wedding);
    const has = (v: unknown) => !!bi(v, lang).trim();
    const dc = wedding.event?.dressCode;
    const venue = wedding.event?.receptionVenue;
    const map: Record<EscrituraSection, boolean> = {
      message: has(c.message?.paragraphs) || has(c.message?.quote),
      when: !!eventDate(wedding) || has(venue?.name) || !!venue?.address,
      route: has(c.arrival?.parking) || has(c.arrival?.notes),
      program: (wedding.timeline ?? []).some((t) => has(t?.title)),
      awards: !!c.awards?.enabled && ((c.awards.categories ?? []).length > 0 || has(c.awards.raffle)),
      menu: !!c.menu?.enabled && (c.menu.courses ?? []).length > 0,
      transport: !!c.transport?.enabled && (c.transport.items ?? []).length > 0,
      dress: has(dc?.style) || has(dc?.description),
      team: images.gallery.length > 0,
      rsvp: true,
      contact: !!c.contact?.enabled && !!(c.contact.name?.trim() || c.contact.phone?.trim()),
    };
    const visible = ORDER.filter((k) => map[k]);
    return { visible: (k: EscrituraSection) => map[k], index: (k: EscrituraSection) => visible.indexOf(k), order: visible };
  }, [wedding, lang, images.gallery.length]);
}

const year = (wedding: Parameters<typeof eventDate>[0]) => {
  const d = eventDate(wedding);
  return d ? d.getFullYear() : new Date().getFullYear();
};

/** Logo de la empresa (o sus iniciales) como imagen dentro de un SVG. */
function LogoMark({ size, className }: { size: number; className?: string }) {
  const { wedding } = useXv();
  const logo = corp(wedding).logoUrl;
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={logo} alt={companyName(wedding)} style={{ height: size, width: 'auto', display: 'block' }} />;
  }
  return (
    <span className={`ces-initials ${className ?? ''}`} style={{ fontSize: size * 0.5 }} aria-hidden="true">
      {companyInitials(companyName(wedding))}
    </span>
  );
}

const RING_CHARS = 56;

/** Sello notarial: dos círculos, texto en anillo y el logo al centro. */
export function Seal({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const { wedding } = useXv();
  const uid = useId().replace(/:/g, '');
  const logo = corp(wedding).logoUrl;
  // "GRUPO ALTAVISTA · 2026 ·" dos veces alrededor del sello (el evento ya se nombra en la invitación).
  // Un nombre largo ("NOTARÍA 29 DEL ESTADO DE MÉXICO · 2026") va una sola vez y completo: repetido no
  // cabe en el anillo y las letras se enciman. Caben unos 56 caracteres a este tamaño.
  const unit = [companyName(wedding), String(year(wedding))].filter(Boolean).join(' · ').toUpperCase() + ' · ';
  const ring = unit.repeat(unit.length * 2 <= RING_CHARS ? 2 : 1).trim();
  return (
    <svg className={`seal ${className ?? ''}`} style={style} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth=".7" />
      <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth=".7" />
      {/* Línea base en r=71.6: con mayúsculas de ~8.8 de alto, el texto queda centrado entre los anillos de 62 y 90. */}
      <path id={`ring-${uid}`} d="M100,100 m-71.6,0 a71.6,71.6 0 1,1 143.2,0 a71.6,71.6 0 1,1 -143.2,0" fill="none" />
      <text fontFamily="var(--sans)" fontSize="12" fontWeight="500" fill="currentColor">
        <textPath href={`#ring-${uid}`} startOffset="0" textLength="446" lengthAdjust="spacing">
          {ring}
        </textPath>
      </text>
      {logo ? (
        <image href={logo} x="65" y="56" width="70" height="88" preserveAspectRatio="xMidYMid meet" />
      ) : (
        <text x="100" y="112" textAnchor="middle" fontFamily="var(--serif)" fontSize="36" fill="currentColor">
          {companyInitials(companyName(wedding))}
        </text>
      )}
    </svg>
  );
}

/** "Comida de fin de año" → "Comida de" / "fin de año" (segunda línea en itálica de tinta). */
function TitleLines({ text }: { text: string }) {
  if (text.includes('*')) {
    return (
      <span>
        <Em text={text} />
      </span>
    );
  }
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return <span>{text}</span>;
  const cut = Math.floor(words.length / 2);
  return (
    <>
      <span>{words.slice(0, cut).join(' ')}</span>
      <span className="soft">{words.slice(cut).join(' ')}</span>
    </>
  );
}

// Las fotos entran con fundido lento y un leve acercamiento que se asienta (1.06 → 1), más pausado
// que el texto. Con "reducir movimiento", solo fundido.
function Photo({ src, alt, className }: { src?: string; alt: string; className: string }) {
  const reduce = useReducedMotion();
  if (!src) return null;
  return (
    <motion.figure
      className={`ces-photo ${className}`}
      style={{ overflow: 'hidden' }}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: reduce ? 0.4 : 1.2, ease: [0.19, 1, 0.22, 1] }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        initial={reduce ? false : { scale: 1.06 }}
        whileInView={reduce ? undefined : { scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -60px 0px' }}
        transition={{ duration: 1.6, ease: [0.19, 1, 0.22, 1] }}
      />
    </motion.figure>
  );
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** Encabezado de cláusula: "I · Palabras del Notario" (número romano según las cláusulas visibles). */
function ClauseHead({ section, tag }: { section: EscrituraSection; tag: string }) {
  const { index } = useEscrituraClauses();
  const i = index(section);
  return (
    <XvReveal className="c-head">
      <p className="label wine">{[ROMAN[i] ?? '', tag].filter(Boolean).join(' · ')}</p>
    </XvReveal>
  );
}

function Clause({ section, tag, id, children }: { section: EscrituraSection; tag: string; id?: string; children: ReactNode }) {
  return (
    <section className="clause" id={id}>
      <ClauseHead section={section} tag={tag} />
      {children}
    </section>
  );
}

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15" rx="1" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

function mapsUrl(wedding: Parameters<typeof corp>[0], lang: 'es' | 'en'): string | null {
  const venue = wedding.event?.receptionVenue;
  if (venue?.mapsUrl) return venue.mapsUrl;
  const q = [bi(venue?.name, lang), corp(wedding).arrival?.address || venue?.address].filter(Boolean).join(', ');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

// ---------- Membrete ----------
export function Letterhead({ show }: { show: boolean }) {
  const { wedding, lang } = useXv();
  const company = companyName(wedding);
  const full = (wedding.honorees?.[0]?.fullName || '').trim();
  const eventName = plain(bi(corp(wedding).eventName, lang));
  const date = eventDate(wedding);
  const month = date ? date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' }) : '';
  return (
    <XvEnter className="letterhead" show={show}>
      <div className="lh-brand">
        <LogoMark size={72} className="lh-logo" />
        <div>
          <p className="lh-name">{company}</p>
          {full && full !== company && <p className="lh-sub">{full}</p>}
        </div>
      </div>
      <div className="lh-right">
        {eventName && <p className="label">{eventName}</p>}
        {month && <p className="label wine">{lang === 'en' ? month : month.replace(/^\w/, (m) => m.toUpperCase())}</p>}
      </div>
    </XvEnter>
  );
}

// ---------- Portada ----------
export function EscrituraCover({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const show = !overlayVisible;
  const k = corp(wedding);
  const host = k.host?.name?.trim() ? k.host : null;
  // Un número no queda solo al inicio de un renglón ("Notaría 29" no se parte).
  const hostRole = bi(host?.role, lang).replace(/ (\d)/g, ' $1');
  const hostLine = bi(host?.line, lang);
  const title = bi(k.headline, lang) || plain(bi(k.eventName, lang)) || companyName(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const city = (venue?.address || '').split(',').slice(-2).join(',').trim();
  const rows = [
    dm && {
      k: c.cover.date,
      v: lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday} ${dm.day} ${dm.month}`,
      small: String(dm.year),
    },
    time && { k: c.cover.access, v: lang === 'en' ? time : `${time} h`, small: c.cover.punctual },
    venueName && { k: c.cover.place, v: venueName, small: city },
  ].filter(Boolean) as { k: string; v: string; small: string }[];
  return (
    <section className="cover" id="e-top" aria-labelledby="ces-title">
      <div className="cover-main">
      {host && (
        <div className="host">
          <XvEnter as="p" className="host-name" show={show} delay={0.12}>
            {host.name}
          </XvEnter>
          {hostRole && (
            <XvEnter as="p" className="host-role" show={show} delay={0.2}>
              {hostRole}
            </XvEnter>
          )}
          {hostLine && (
            <XvEnter as="p" className="host-line" show={show} delay={0.3}>
              {hostLine}
            </XvEnter>
          )}
        </div>
      )}
      <XvEnter as="h1" className="title" id="ces-title" show={show} delay={0.42}>
        <TitleLines text={title} />
      </XvEnter>
      </div>
      {rows.length > 0 && (
        <XvEnter className={`when ces-when-${rows.length}`} show={show} delay={0.56}>
          {rows.map((r) => (
            <div key={r.k}>
              <span className="label">{r.k}</span>
              <span className="v">
                {r.v}
                {r.small && <small>{r.small}</small>}
              </span>
            </div>
          ))}
        </XvEnter>
      )}
      <XvEnter className="actions" show={show} delay={0.68}>
        <a className="btn" href="#e-rsvp">
          {c.cover.confirm}
        </a>
        {venueName && (
          <a className="btn ghost" href="#e-when">
            {c.cover.location}
          </a>
        )}
      </XvEnter>
    </section>
  );
}

// ---------- Palabras ----------
export function EscrituraMessage() {
  const { wedding, lang, images } = useXv();
  const c = useEscrituraCopy();
  const msg = corp(wedding).message;
  const quote = bi(msg?.quote, lang);
  const body = paragraphs(msg?.paragraphs, lang);
  const role = bi(msg?.signatureRole, lang);
  const notary = /notar/i.test(`${role} ${bi(corp(wedding).host?.role, lang)}`);
  const portrait = images.slots.message;
  const band = images.slots.band;
  // Sin retrato pero con la foto a lo ancho: en escritorio esa foto acompaña al texto a la derecha
  // (recortada en vertical); en celular se queda debajo de la firma.
  const side = !portrait && !!band;
  return (
    <Clause section="message" tag={notary ? c.message.tag : c.message.tagCompany} id="e-msg">
      <div className={`words${portrait ? '' : side ? ' ces-side' : ' ces-nophoto'}`}>
        <div>
          {quote && (
            <XvReveal as="h2" className="h2">
              <Em text={quote.includes('*') ? quote : lastWordsEm(quote)} />
            </XvReveal>
          )}
          {body.length > 0 && (
            <XvReveal className="prose" delay={0.1}>
              {body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </XvReveal>
          )}
          {(msg?.signature || role) && (
            <XvReveal className="sign" delay={0.2}>
              <span className="line" />
              {msg?.signature && <span className="who">{msg.signature}</span>}
              {role && <span className="label">{role}</span>}
            </XvReveal>
          )}
          {/* La foto a lo ancho (slot `band`) va debajo de la firma, dentro de las palabras. */}
          <Photo src={images.slots.band} alt={msg?.signature || companyName(wedding)} className="band ces-words-band" />
        </div>
        {portrait && <Photo src={portrait} alt={msg?.signature || companyName(wedding)} className="portrait" />}
        {side && <Photo src={band} alt={msg?.signature || companyName(wedding)} className="ces-words-side" />}
      </div>
    </Clause>
  );
}

/** "Gracias por un año de confianza." → "Gracias por un año *de confianza.*" (las dos últimas palabras). */
function lastWordsEm(text: string): string {
  const words = text.trim().split(/\s+/);
  if (words.length < 4) return text;
  return `${words.slice(0, -2).join(' ')} *${words.slice(-2).join(' ')}*`;
}

/** "Salón de Fiestas San Ángel Inn" → "Salón de Fiestas *San Ángel Inn*". */
function venueEm(name: string): string {
  if (name.includes('*')) return name;
  const words = name.trim().split(/\s+/);
  if (words.length < 3) return `*${name}*`;
  const cut = Math.ceil(words.length / 2);
  return `${words.slice(0, cut).join(' ')} *${words.slice(cut).join(' ')}*`;
}

// ---------- Fecha y lugar ----------
export function EscrituraWhen() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const address = corp(wedding).arrival?.address || venue?.address || '';
  const [street, ...rest] = address.split(',');
  const maps = mapsUrl(wedding, lang);
  const calendar = useMemo(
    () => corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  return (
    <Clause section="when" tag={c.when.tag} id="e-when">
      <div className="place">
        {dm && (
          <XvReveal>
            <p className="label">{dm.weekday}</p>
            <div className="datebig">
              <span className="d">{dm.day}</span>
              <span className="m">
                <span>{lang === 'en' ? dm.month : dm.month.replace(/^de /, '')}</span>
                <span className="label">{dm.year}</span>
              </span>
            </div>
          </XvReveal>
        )}
        <XvReveal delay={0.12}>
          {venueName && (
            <h2 className="h2">
              <Em text={venueEm(venueName)} />
            </h2>
          )}
          <ul className="facts">
            {time && (
              <li>
                <span className="label">{c.when.access}</span>
                <span className="v">{lang === 'en' ? time : `${time} h`}</span>
              </li>
            )}
            {address && (
              <li>
                <span className="label">{c.when.address}</span>
                <span className="v">
                  {street.trim()}
                  {rest.length > 0 && <small>{rest.join(',').trim()}</small>}
                </span>
              </li>
            )}
          </ul>
          <div className="actions">
            {maps && (
              <a className="btn ghost" href={maps} target="_blank" rel="noopener noreferrer">
                <PinIcon />
                {c.when.maps}
              </a>
            )}
            {calendar && (
              <a className="btn ghost" href={calendar} target="_blank" rel="noopener noreferrer">
                <CalendarIcon />
                {c.when.calendar}
              </a>
            )}
          </div>
        </XvReveal>
      </div>
    </Clause>
  );
}

// ---------- Cómo llegar ----------
export function EscrituraRoute() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const a = corp(wedding).arrival;
  const rows = [
    { k: c.route.parking, v: bi(a?.parking, lang) },
    { k: c.route.notes, v: bi(a?.notes, lang) },
  ].filter((r) => r.v.trim());
  return (
    <Clause section="route" tag={c.route.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.route.title} />
      </XvReveal>
      <XvReveal as="ul" className="facts ces-list" delay={0.1}>
        {rows.map((r) => (
          <li key={r.k}>
            <span className="label">{r.k}</span>
            <span className="v ces-text">{r.v}</span>
          </li>
        ))}
      </XvReveal>
    </Clause>
  );
}

// ---------- Programa ----------
export function EscrituraProgram() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const items = (wedding.timeline ?? []).filter((t) => bi(t?.title, lang).trim());
  return (
    <Clause section="program" tag={c.program.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.program.title} />
      </XvReveal>
      <XvReveal as="ul" className="facts ces-list ces-program" delay={0.1}>
        {items.map((t, i) => {
          const desc = bi(t.description, lang);
          return (
            <li key={t.id || i}>
              <span className="ces-time">{t.time}</span>
              <span className="v">
                {bi(t.title, lang)}
                {desc && <small>{desc}</small>}
              </span>
            </li>
          );
        })}
      </XvReveal>
    </Clause>
  );
}

// ---------- Reconocimientos y rifa ----------
export function EscrituraAwards() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const a = corp(wedding).awards;
  const cats = (a?.categories ?? []).filter((x) => bi(x.name, lang).trim());
  const intro = bi(a?.intro, lang);
  const raffle = bi(a?.raffle, lang);
  return (
    <Clause section="awards" tag={c.awards.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.awards.title} />
      </XvReveal>
      {intro && (
        <XvReveal className="prose">
          <p>{intro}</p>
        </XvReveal>
      )}
      {cats.length > 0 && (
        <XvReveal as="ul" className="facts ces-list ces-gap" delay={0.1}>
          {cats.map((cat, i) => (
            <li key={i}>
              <span className="label">{String(i + 1).padStart(2, '0')}</span>
              <span className="v">
                {bi(cat.name, lang)}
                {bi(cat.description, lang) && <small>{bi(cat.description, lang)}</small>}
              </span>
            </li>
          ))}
        </XvReveal>
      )}
      {raffle && (
        <XvReveal className="ces-note" delay={0.15}>
          <span className="label wine">{c.awards.raffle}</span>
          <p>
            <Em text={raffle} />
          </p>
        </XvReveal>
      )}
    </Clause>
  );
}

// ---------- Menú ----------
export function EscrituraMenu() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const courses = (corp(wedding).menu?.courses ?? []).filter((x) => bi(x.name, lang).trim() || bi(x.description, lang).trim());
  return (
    <Clause section="menu" tag={c.menu.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.menu.title} />
      </XvReveal>
      <XvReveal as="ul" className="facts ces-list" delay={0.1}>
        {courses.map((course, i) => (
          <li key={i}>
            <span className="label">{bi(course.name, lang)}</span>
            <span className="v">{bi(course.description, lang)}</span>
          </li>
        ))}
      </XvReveal>
    </Clause>
  );
}

// ---------- Transporte ----------
export function EscrituraTransport() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const items = corp(wedding).transport?.items ?? [];
  return (
    <Clause section="transport" tag={c.transport.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.transport.title} />
      </XvReveal>
      <XvReveal as="ul" className="facts ces-list ces-program" delay={0.1}>
        {items.map((it, i) => (
          <li key={i}>
            <span className="ces-time">{it.time || '—'}</span>
            <span className="v">
              {bi(it.label, lang) || c.transport.departure}
              {bi(it.place, lang) && <small>{bi(it.place, lang)}</small>}
            </span>
          </li>
        ))}
      </XvReveal>
    </Clause>
  );
}

// ---------- Vestimenta ----------
export function EscrituraDress() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const dc = wedding.event?.dressCode;
  const style = bi(dc?.style, lang);
  const desc = paragraphs(dc?.description, lang);
  // Cada color es "#hex" o "#hex Nombre" ("#1E2A44 Azul marino"): círculo con su nombre debajo.
  const colors = (dc?.colors?.recommended ?? [])
    .map((v) => /^(#[0-9a-f]{3,8})(?:\s+(.+))?$/i.exec(String(v).trim()))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ hex: m[1], name: m[2]?.trim() || '' }))
    .slice(0, 6);
  return (
    <Clause section="dress" tag={c.dress.tag}>
      <div className="dress">
        {style && (
          <XvReveal as="h2" className="h2">
            {style}
          </XvReveal>
        )}
        {desc.length > 0 && (
          <XvReveal className="prose" delay={0.08}>
            {desc.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </XvReveal>
        )}
        {colors.length > 0 && (
          <XvReveal className="dress-tags" delay={0.14} aria-label={c.dress.colors}>
            {colors.map(({ hex, name }) => (
              <span className="ces-dot" key={hex} title={name || undefined}>
                <i style={{ background: hex }} aria-hidden="true" />
                {/* Solo el círculo a la vista; el nombre queda para lectores de pantalla. */}
                <span className="ces-hex">{name || hex.toUpperCase()}</span>
              </span>
            ))}
          </XvReveal>
        )}
      </div>
    </Clause>
  );
}

// ---------- Galería del equipo (carpeta gallery) ----------
export function EscrituraTeam() {
  const { wedding, images } = useXv();
  const c = useEscrituraCopy();
  const list = images.gallery.slice(0, 6);
  return (
    <Clause section="team" tag={c.team.tag}>
      <XvReveal as="h2" className="h2">
        <Em text={c.team.title} />
      </XvReveal>
      <div className="ces-gallery">
        {list.map((src, i) => (
          <XvReveal as="figure" className="ces-photo" key={src} delay={(i % 3) * 0.08}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={companyName(wedding)} loading="lazy" />
          </XvReveal>
        ))}
      </div>
    </Clause>
  );
}

// ---------- Informes ----------
export function EscrituraContact() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const ct = corp(wedding).contact;
  const { shown, wa } = phoneLinks(ct?.phone);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Sin portapapeles: el número queda visible para copiarlo a mano.
    }
  };
  return (
    <Clause section="contact" tag={c.contact.tag}>
      <XvReveal className="card">
        {bi(ct?.role, lang) && <span className="label">{bi(ct?.role, lang)}</span>}
        {ct?.name && <h2 className="who">{ct.name}</h2>}
        {shown && (
          <div className="tel-row">
            <span>{shown}</span>
            <button type="button" className="copy" onClick={copy}>
              {copied ? c.contact.copied : c.contact.copy}
            </button>
          </div>
        )}
        {wa && (
          <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">
            {c.contact.whatsapp}
          </a>
        )}
      </XvReveal>
    </Clause>
  );
}

// ---------- Cierre ----------
export function EscrituraClosing() {
  const { wedding, images } = useXv();
  const c = useEscrituraCopy();
  return (
    <footer className="close">
      <Photo src={images.slots.closing} alt={companyName(wedding)} className="team" />
      <XvReveal style={{ color: 'var(--wine)' }}>
        <Seal />
      </XvReveal>
      <XvReveal as="p" className="h" delay={0.1}>
        <Em text={c.closing.title} />
      </XvReveal>
      <XvReveal as="p" className="label" delay={0.2}>
        {[(wedding.honorees?.[0]?.fullName || companyName(wedding)).trim(), year(wedding)].filter(Boolean).join(' · ')}
      </XvReveal>
    </footer>
  );
}
