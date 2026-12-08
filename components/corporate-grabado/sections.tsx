'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { XvEnter, XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, eventDate, fill } from '../xv/format';
import { eventUrl } from '../../lib/event-links';
import { SITE } from '../../lib/site';
import {
  Em,
  accessTime,
  companyInitials,
  companyName,
  corp,
  corporateCalendarUrl,
  dayAndMonth,
  paragraphs,
  phoneLinks,
  plain,
} from '../corporate/format';
import { GRABADO_COPY } from './copy';

// Spec 40 — secciones de la invitación Grabado (diseño aprobado: scratchpad/spec40/grabado). Cada bloque
// es una tarjeta grabada (filete oro doble y rombos); el estilo vive en grabado.css bajo .cgr. Una
// sección sin datos o apagada en `corporate` no se pinta y la nav no la enlaza.

export const useGrabadoCopy = () => GRABADO_COPY[useXv().lang];

export const Rule = ({ style }: { style?: React.CSSProperties }) => (
  <div className="rule" style={style} aria-hidden="true">
    <i />
    <b />
    <i />
  </div>
);

/** Tarjeta grabada: filete doble y rombos arriba y abajo. */
export function Plate({ children, className = '', style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`plate ${className}`} style={style}>
      <div className="pi">{children}</div>
    </div>
  );
}

function SectionHead({ eyebrow, title, onPine = false }: { eyebrow: string; title: string; onPine?: boolean }) {
  return (
    <XvReveal className="sh">
      <p className="caps gold" style={onPine ? { color: 'var(--gold-soft)' } : undefined}>
        {eyebrow}
      </p>
      <h2>
        <Em text={title} />
      </h2>
      <Rule style={onPine ? { color: 'var(--gold-soft)' } : undefined} />
    </XvReveal>
  );
}

/** Sello con las iniciales de la empresa, o su logo si existe. */
export function Seal({ big = false }: { big?: boolean }) {
  const { wedding } = useXv();
  const logo = corp(wedding).logoUrl;
  const initials = companyInitials(companyName(wedding));
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={companyName(wedding)} style={{ height: big ? 46 : 30, width: 'auto', display: 'block' }} />;
  }
  return <span className="seal">{initials}</span>;
}

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15" rx="1" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
    <circle cx="12" cy="9" r="2.4" />
  </svg>
);

// ---------- Qué secciones tienen datos ----------
export type GrabadoSection = 'message' | 'photos' | 'when' | 'route' | 'program' | 'dress' | 'awards' | 'menu' | 'transport' | 'contact';

export function useGrabadoVisible() {
  const { wedding, lang, images } = useXv();
  return useMemo(() => {
    const c = corp(wedding);
    const has = (v: unknown) => !!bi(v, lang).trim();
    const dc = wedding.event?.dressCode;
    const map: Record<GrabadoSection, boolean> = {
      message: has(c.message?.paragraphs) || has(c.message?.quote),
      photos: images.gallery.length > 0,
      when: !!eventDate(wedding),
      route: has(c.arrival?.parking) || has(c.arrival?.notes),
      program: (wedding.timeline ?? []).some((t) => has(t?.title)),
      dress: has(dc?.style) || has(dc?.description),
      awards: !!c.awards?.enabled && ((c.awards.categories ?? []).length > 0 || has(c.awards.raffle)),
      menu: !!c.menu?.enabled && (c.menu.courses ?? []).length > 0,
      transport: !!c.transport?.enabled && (c.transport.items ?? []).length > 0,
      contact: !!c.contact?.enabled && !!(c.contact.name?.trim() || c.contact.phone?.trim()),
    };
    return (key: GrabadoSection) => map[key];
  }, [wedding, lang, images.gallery.length]);
}

// ---------- Nav ----------
export function GrabadoNav({ solid }: { solid: boolean }) {
  const { wedding } = useXv();
  const c = useGrabadoCopy();
  const visible = useGrabadoVisible();
  const name = companyName(wedding);
  const words = name.split(/\s+/);
  const links = [
    { key: 'message' as const, href: '#g-msg', label: c.nav.message },
    { key: 'when' as const, href: '#g-when', label: c.nav.when },
    { key: 'program' as const, href: '#g-prog', label: c.nav.program },
    { key: 'menu' as const, href: '#g-menu', label: c.nav.menu },
    { key: 'transport' as const, href: '#g-trans', label: c.nav.transport },
  ].filter((l) => visible(l.key));
  return (
    <nav className={`nav${solid ? ' solid' : ''}`} aria-label={c.nav.when}>
      <div className="wrap">
        <a className="mono" href="#g-top">
          <Seal />
          <span>
            {words.length > 1 ? (
              <>
                {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
              </>
            ) : (
              name
            )}
          </span>
        </a>
        <div className="nav-links">
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <a className="confirm" href="#g-rsvp">
          {c.nav.confirm}
        </a>
      </div>
    </nav>
  );
}

// ---------- Portada ----------
export function GrabadoHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const show = !overlayVisible;
  const k = corp(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const eyebrow = [companyName(wedding), plain(bi(k.eventName, lang))].filter(Boolean).join(' · ');
  const headline = bi(k.headline, lang);
  // Quién invita: logo grande, nombre, cargo y frase ("se complace en invitarlos a su"), luego el evento.
  const host = k.host?.name?.trim() ? k.host : null;
  const hostRole = bi(host?.role, lang);
  const hostLine = bi(host?.line, lang);
  const eventName = plain(bi(k.eventName, lang));
  return (
    <header className="hero" id="g-top">
      <div className="plate">
        <span className="corner c1" />
        <span className="corner c2" />
        <span className="corner c3" />
        <span className="corner c4" />
        <div className="pi">
          {host ? (
            <XvEnter className="host" show={show}>
              {k.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="host-logo" src={k.logoUrl} alt={companyName(wedding)} />
              )}
              <p className="host-name">{host.name}</p>
              {hostRole && <p className="caps gray">{hostRole}</p>}
              {hostLine && <p className="host-line">{hostLine}</p>}
              {eventName && <p className="host-event">{eventName}</p>}
            </XvEnter>
          ) : (
            eyebrow && (
              <XvEnter as="p" className="caps gold" show={show}>
                {eyebrow}
              </XvEnter>
            )
          )}
          {dm && (
            <XvEnter className="datebox" show={show} delay={0.12}>
              <span className="day">{dm.day}</span>
              <span className="month">{dm.month}</span>
            </XvEnter>
          )}
          {(dm || time) && (
            <XvEnter as="p" className="caps gray num" show={show} delay={0.24}>
              {[dm?.weekday, time ? (lang === 'en' ? time : `${time} h`) : ''].filter(Boolean).join(' · ')}
            </XvEnter>
          )}
          <XvEnter show={show} delay={0.32}>
            <Rule />
          </XvEnter>
          {headline && (
            <XvEnter as="h1" className="hero-title" show={show} delay={0.4}>
              <Em text={headline} />
            </XvEnter>
          )}
          {venue && (
            <XvEnter as="p" className="caps gray" show={show} delay={0.5}>
              {venue}
            </XvEnter>
          )}
          <XvEnter as="a" className="btn" href="#g-rsvp" show={show} delay={0.6}>
            {c.hero.confirm}
          </XvEnter>
        </div>
      </div>
    </header>
  );
}

// ---------- Mensaje de la dirección ----------
export function GrabadoMessage() {
  const { wedding, lang, images } = useXv();
  const c = useGrabadoCopy();
  const msg = corp(wedding).message;
  const quote = bi(msg?.quote, lang);
  const body = paragraphs(msg?.paragraphs, lang);
  const role = bi(msg?.signatureRole, lang);
  const photo = images.slots.message;
  return (
    <section className="laid" id="g-msg">
      <div className="wrap">
        <XvReveal>
          <Plate className="letter">
            <div className="letterhead">
              <Seal big />
              <p className="caps gold">{c.message.from}</p>
            </div>
            {quote && (
              <p className="lead">
                <Em text={quote} />
              </p>
            )}
            {body.map((p, i) => (
              <p className="body" key={i}>
                {p}
              </p>
            ))}
            {(msg?.signature || role) && (
              <div className="sign">
                {msg?.signature && <span className="who">{msg.signature}</span>}
                {role && <span className="caps gray">{role}</span>}
              </div>
            )}
            {photo && (
              <figure className="cgr-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt={companyName(wedding)} loading="lazy" />
              </figure>
            )}
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Fotos del equipo (opcional: carpeta gallery) ----------
export function GrabadoPhotos() {
  const { wedding, images } = useXv();
  const list = images.gallery.slice(0, 9);
  return (
    <section id="g-photos">
      <div className="wrap">
        <div className="cgr-photos">
          {list.map((src, i) => (
            <XvReveal as="figure" className="ph" key={src} delay={(i % 3) * 0.1}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={companyName(wedding)} loading="lazy" />
            </XvReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Cuándo y dónde ----------
export function GrabadoWhen() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const words = venueName.split(/\s+/);
  const calendar = useMemo(
    () => corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  const maps = venue?.mapsUrl || (venueName || venue?.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venueName, venue?.address].filter(Boolean).join(', '))}` : null);
  const hasWhere = !!(venueName || venue?.address);
  return (
    <section id="g-when">
      <div className="wrap">
        <SectionHead eyebrow={c.when.eyebrow} title={c.when.title} />
        <div className="pair" style={hasWhere ? undefined : { gridTemplateColumns: 'minmax(0, 560px)', justifyContent: 'center' }}>
          <XvReveal delay={0.05}>
            <Plate>
              <p className="caps gold">{c.when.when}</p>
              {dm && (
                <p className="big">
                  {dm.weekday}
                  <br />
                  <em>{lang === 'en' ? `${dm.month} ${dm.day}` : `${dm.day} ${dm.month}`}</em>
                </p>
              )}
              {time && <p className="meta num">{fill(c.when.access, { time })}</p>}
              {calendar && (
                <div className="btns">
                  <a className="btn ghost" href={calendar} target="_blank" rel="noopener noreferrer">
                    <CalendarIcon />
                    {c.when.calendar}
                  </a>
                </div>
              )}
            </Plate>
          </XvReveal>
          {hasWhere && (
            <XvReveal delay={0.15}>
              <Plate>
                <p className="caps gold">{c.when.where}</p>
                {venueName && (
                  <p className="big">
                    {words.length > 1 ? (
                      <>
                        {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
                      </>
                    ) : (
                      <em>{venueName}</em>
                    )}
                  </p>
                )}
                {venue?.address && <p className="meta">{venue.address}</p>}
                {maps && (
                  <div className="btns">
                    <a className="btn ghost" href={maps} target="_blank" rel="noopener noreferrer">
                      <PinIcon />
                      {c.when.maps}
                    </a>
                  </div>
                )}
              </Plate>
            </XvReveal>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Cómo llegar ----------
export function GrabadoRoute() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const a = corp(wedding).arrival;
  const address = a?.address || wedding.event?.receptionVenue?.address || '';
  const facts = [
    { label: c.route.parking, text: bi(a?.parking, lang) },
    { label: c.route.notes, text: bi(a?.notes, lang) },
  ].filter((f) => f.text.trim());
  return (
    <section className="laid" id="g-route">
      <div className="wrap">
        <SectionHead eyebrow={c.route.eyebrow} title={c.route.title} />
        <XvReveal>
          <Plate className="route">
            {address && <p className="addr">{address}</p>}
            <dl className="facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="caps">{f.label}</dt>
                  <dd>{f.text}</dd>
                </div>
              ))}
            </dl>
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Programa ----------
export function GrabadoProgram() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const items = (wedding.timeline ?? []).filter((t) => bi(t?.title, lang).trim());
  return (
    <section id="g-prog">
      <div className="wrap">
        <SectionHead eyebrow={c.program.eyebrow} title={c.program.title} />
        <XvReveal>
          <Plate className="prog">
            <ol>
              {items.map((t) => {
                const desc = bi(t.description, lang);
                return (
                  <li key={t.id}>
                    <span className="what">
                      {bi(t.title, lang)}
                      {desc && <small>{desc}</small>}
                    </span>
                    <span className="lead" />
                    <span className="t">{t.time}</span>
                  </li>
                );
              })}
            </ol>
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Vestimenta ----------
export function GrabadoDress() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const dc = wedding.event?.dressCode;
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  return (
    <section className="laid" id="g-dress">
      <div className="wrap">
        <SectionHead eyebrow={c.dress.eyebrow} title={c.dress.title} />
        <XvReveal>
          <Plate className="dress">
            {bi(dc?.style, lang) && <p className="code">{bi(dc?.style, lang)}</p>}
            {bi(dc?.description, lang) && <p className="note">{bi(dc?.description, lang)}</p>}
            {colors.length > 0 && (
              <div className="swatches" aria-label={c.dress.colors}>
                {colors.map((hex) => (
                  <div className="sw" key={hex}>
                    <i style={{ background: hex }} />
                  </div>
                ))}
              </div>
            )}
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Reconocimientos y rifa ----------
export function GrabadoAwards() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const a = corp(wedding).awards;
  const cats = (a?.categories ?? []).filter((x) => bi(x.name, lang).trim());
  const intro = bi(a?.intro, lang);
  const raffle = bi(a?.raffle, lang);
  return (
    <section className="pine" id="g-awards">
      <div className="wrap">
        <SectionHead eyebrow={c.awards.eyebrow} title={c.awards.title} onPine />
        {intro && (
          <XvReveal as="p" className="gray" style={{ textAlign: 'center', maxWidth: '52ch', margin: '-12px auto 40px' }}>
            {intro}
          </XvReveal>
        )}
        {cats.length > 0 && (
          <div className="awards" style={cats.length < 3 ? { maxWidth: cats.length === 1 ? 380 : 700 } : undefined}>
            {cats.map((cat, i) => {
              const name = bi(cat.name, lang);
              const desc = bi(cat.description, lang);
              return (
                <XvReveal key={i} delay={0.05 + i * 0.1} style={cats.length < 3 ? { gridColumn: 'auto' } : undefined}>
                  <Plate>
                    <span className="medal">
                      <span>{name.charAt(0).toUpperCase()}</span>
                    </span>
                    <h3>{name}</h3>
                    {desc && <p>{desc}</p>}
                  </Plate>
                </XvReveal>
              );
            })}
          </div>
        )}
        {raffle && (
          <XvReveal className="raffle">
            <Rule style={{ color: 'var(--gold-soft)' }} />
            <p className="l">{raffle}</p>
          </XvReveal>
        )}
      </div>
    </section>
  );
}

// ---------- Menú ----------
export function GrabadoMenu() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const courses = (corp(wedding).menu?.courses ?? []).filter((x) => bi(x.name, lang).trim() || bi(x.description, lang).trim());
  const house = bi(wedding.event?.receptionVenue?.name, lang);
  return (
    <section id="g-menu">
      <div className="wrap">
        <SectionHead eyebrow={c.menu.eyebrow} title={c.menu.title} />
        <XvReveal>
          <Plate className="menu">
            {house && <p className="house">{house}</p>}
            {courses.map((course, i) => (
              <div key={i} style={{ display: 'contents' }}>
                {i > 0 && <span className="dot" aria-hidden="true" />}
                <div className="course">
                  {bi(course.name, lang) && <p className="caps">{bi(course.name, lang)}</p>}
                  {bi(course.description, lang) && <p className="dish">{bi(course.description, lang)}</p>}
                </div>
              </div>
            ))}
            <p className="fine">{c.menu.fine}</p>
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Transporte ----------
export function GrabadoTransport() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const items = corp(wedding).transport?.items ?? [];
  return (
    <section className="laid" id="g-trans">
      <div className="wrap">
        <SectionHead eyebrow={c.transport.eyebrow} title={c.transport.title} />
        <div className="trans" style={items.length === 1 ? { gridTemplateColumns: 'minmax(0, 480px)', justifyContent: 'center' } : undefined}>
          {items.map((it, i) => (
            <XvReveal key={i} delay={0.05 + i * 0.1}>
              <Plate>
                {bi(it.label, lang) && <p className="leg">{bi(it.label, lang)}</p>}
                {it.time && (
                  <p className="t num">
                    {it.time}
                    {lang === 'es' && <small>h</small>}
                  </p>
                )}
                {bi(it.place, lang) && <p className="where">{bi(it.place, lang)}</p>}
              </Plate>
            </XvReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Contacto ----------
export function GrabadoContact() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const ct = corp(wedding).contact;
  const { shown, wa } = phoneLinks(ct?.phone);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Sin portapapeles: el número queda visible para copiarlo a mano.
    }
  };
  return (
    <section id="g-contact">
      <div className="wrap">
        <SectionHead eyebrow={c.contact.eyebrow} title={c.contact.title} />
        <XvReveal className="biz">
          <Plate>
            {bi(ct?.role, lang) && <p className="caps gold">{bi(ct?.role, lang)}</p>}
            {ct?.name && <p className="name">{ct.name}</p>}
            {shown && <p className="phone num">{shown}</p>}
            {shown && (
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button type="button" className="copy" onClick={copy}>
                  {copied ? c.contact.copied : c.contact.copy}
                </button>
                {wa && (
                  <a className="copy" href={wa} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    {c.contact.whatsapp}
                  </a>
                )}
              </div>
            )}
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Cierre ----------
export function GrabadoClosing() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const date = eventDate(wedding);
  const year = date ? dayAndMonth(wedding, lang)?.year : null;
  return (
    <section className="closing">
      <div className="wrap">
        <XvReveal>
          <Plate style={{ maxWidth: 760, marginInline: 'auto' }}>
            <span className="mono" style={{ fontSize: 22 }}>
              <Seal big />
            </span>
            <p className="l">
              <Em text={c.closing.line} />
            </p>
            <p className="f caps">{[companyName(wedding), year].filter(Boolean).join(' · ')}</p>
          </Plate>
        </XvReveal>
      </div>
    </section>
  );
}
