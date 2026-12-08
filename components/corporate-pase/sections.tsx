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
  deadlineLabel,
  paragraphs,
  phoneLinks,
  plain,
} from '../corporate/format';
import { PASE_COPY } from './copy';

// Spec 40 — secciones de la invitación Pase de acceso (diseño aprobado: scratchpad/spec40/pase). Todo es
// papelería de acceso: boleto con talón perforado, cupones desprendibles, comanda, boletos de ida y
// regreso, credenciales. El estilo vive en pase.css bajo .cpa. Una sección sin datos o apagada en
// `corporate` no se pinta y la nav no la enlaza.

export const usePaseCopy = () => PASE_COPY[useXv().lang];

/** Perforación horizontal con muescas del color de fondo (`--notch`). */
export const Perf = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <div className={`perf-h ${className}`} style={style} aria-hidden="true">
    <i />
    <i />
  </div>
);

/** "Casa Olmo" → Casa <em>Olmo</em>: la última palabra en itálica, como en el diseño. */
export function LastEm({ text }: { text: string }) {
  if (text.includes('*')) return <Em text={text} />;
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <em>{text}</em>;
  return (
    <>
      {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
    </>
  );
}

function Tag({ children, gold = true }: { children: ReactNode; gold?: boolean }) {
  return <span className={`tag${gold ? ' gold' : ''}`}>{children}</span>;
}

function Head({ tag, title, gold = true, children }: { tag: string; title: string; gold?: boolean; children?: ReactNode }) {
  return (
    <XvReveal className="head">
      <Tag gold={gold}>{tag}</Tag>
      <h2 className="h2">
        <Em text={title} />
      </h2>
      {children}
    </XvReveal>
  );
}

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15" rx="1" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

/** Año del evento ("2026"), o el actual si no hay fecha. */
export function eventYear(wedding: Parameters<typeof eventDate>[0]): number {
  const d = eventDate(wedding);
  return d ? Number(new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'America/Mexico_City' }).format(d)) : new Date().getFullYear();
}

/** "16 · XII · 26" */
export function shortDots(wedding: Parameters<typeof eventDate>[0]): string {
  const d = eventDate(wedding);
  if (!d) return '';
  const p = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', year: '2-digit', timeZone: 'America/Mexico_City' }).formatToParts(d);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][get('month') - 1] || '';
  return `${get('day')} · ${roman} · ${String(get('year')).padStart(2, '0')}`;
}

const shortWeekday = (weekday: string) => weekday.slice(0, 3);
const hour = (time: string, lang: 'es' | 'en') => (time ? (lang === 'en' ? time : `${time} h`) : '');

// ---------- Qué secciones tienen datos ----------
export type PaseSection = 'message' | 'photos' | 'when' | 'route' | 'program' | 'awards' | 'menu' | 'transport' | 'dress' | 'contact';

export function usePaseVisible() {
  const { wedding, lang, images } = useXv();
  return useMemo(() => {
    const c = corp(wedding);
    const has = (v: unknown) => !!bi(v, lang).trim();
    const dc = wedding.event?.dressCode;
    const map: Record<PaseSection, boolean> = {
      message: has(c.message?.paragraphs) || has(c.message?.quote),
      photos: images.gallery.length > 0,
      when: !!eventDate(wedding) || !!accessTime(wedding) || has(wedding.event?.receptionVenue?.name),
      route: has(c.arrival?.parking) || has(c.arrival?.notes),
      program: (wedding.timeline ?? []).some((t) => has(t?.title)),
      awards: !!c.awards?.enabled && ((c.awards.categories ?? []).length > 0 || has(c.awards.raffle)),
      menu: !!c.menu?.enabled && (c.menu.courses ?? []).length > 0,
      transport: !!c.transport?.enabled && (c.transport.items ?? []).length > 0,
      dress: has(dc?.style) || has(dc?.description),
      contact: !!c.contact?.enabled && !!(c.contact.name?.trim() || c.contact.phone?.trim()),
    };
    return (key: PaseSection) => map[key];
  }, [wedding, lang, images.gallery.length]);
}

// ---------- Nav ----------
export function PaseNav({ solid }: { solid: boolean }) {
  const { wedding } = useXv();
  const c = usePaseCopy();
  const visible = usePaseVisible();
  const name = companyName(wedding);
  const links = [
    { key: 'message' as const, href: '#p-msg', label: c.nav.message },
    { key: 'when' as const, href: '#p-when', label: c.nav.when },
    { key: 'route' as const, href: '#p-route', label: c.nav.route },
    { key: 'program' as const, href: '#p-prog', label: c.nav.program },
    { key: 'menu' as const, href: '#p-menu', label: c.nav.menu },
    { key: 'transport' as const, href: '#p-trans', label: c.nav.transport },
    { key: 'dress' as const, href: '#p-dress', label: c.nav.dress },
  ].filter((l) => visible(l.key));
  return (
    <nav className={`nav${solid ? ' solid' : ''}`} aria-label={c.nav.when}>
      <div className="wrap">
        <a className="brand" href="#p-top">
          {corp(wedding).logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={corp(wedding).logoUrl} alt={name} className="cpa-logo" />
          ) : (
            <LastEm text={name} />
          )}
        </a>
        <div className="nav-links caps">
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <a className="confirm caps" href="#p-rsvp">
          {c.nav.confirm}
        </a>
      </div>
    </nav>
  );
}

// ---------- Portada: el boleto ----------
export function PaseHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const show = !overlayVisible;
  const k = corp(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const company = companyName(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const dress = bi(wedding.event?.dressCode?.style, lang);
  const deadline = deadlineLabel(k.rsvp?.deadline, lang);
  const kicker = plain(bi(k.eventName, lang));
  const headline = bi(k.headline, lang);
  // Quién invita (corporate.host): logo, nombre, cargo y frase arriba del boleto; sin título, el nombre
  // del evento hace de título.
  const host = k.host?.name?.trim() ? k.host : null;
  const hostRole = bi(host?.role, lang);
  const hostLine = bi(host?.line, lang);
  const title = headline || (host ? kicker : '');
  const year = eventYear(wedding);
  const facts = [
    { label: c.hero.place, value: venue },
    { label: c.hero.dress, value: dress },
    { label: c.hero.deadline, value: deadline },
  ].filter((f) => f.value);
  return (
    <header className="hero" id="p-top">
      <XvEnter className="hero-top caps" show={show}>
        <span>{c.hero.label}</span>
        <span className="num">{fill(c.hero.year, { year })}</span>
      </XvEnter>
      <XvEnter className="ticket" show={show} delay={0.12}>
        <div className="t-main">
          {host && (
            <XvEnter className="t-hostblock" show={show} delay={0.24}>
              {k.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="t-hostlogo" src={k.logoUrl} alt={company} />
              )}
              <div className="t-hosttext">
                <p className="t-hostname">{host.name}</p>
                {hostRole && <p className="caps gray">{hostRole}</p>}
                {hostLine && <p className="t-hostline">{hostLine}</p>}
              </div>
            </XvEnter>
          )}
          {kicker && !(host && !headline) && (
            <XvEnter as="p" className="caps t-kicker" show={show} delay={0.3}>
              {kicker}
            </XvEnter>
          )}
          {title && (
            <XvEnter as="h1" className="t-title" show={show} delay={0.42}>
              <Em text={title} />
            </XvEnter>
          )}
          {company && !host && (
            <XvEnter as="p" className="t-host" show={show} delay={0.54}>
              {fill(c.hero.host, { company })}
            </XvEnter>
          )}
          {facts.length > 0 && (
            <XvEnter className={`t-facts cpa-facts-${facts.length}`} show={show} delay={0.66}>
              {facts.map((f) => (
                <div key={f.label}>
                  <span className="caps gray">{f.label}</span>
                  <span className="v">
                    <LastEm text={f.value} />
                  </span>
                </div>
              ))}
            </XvEnter>
          )}
          <XvEnter as="a" className="btn" href="#p-rsvp" show={show} delay={0.78}>
            {c.hero.confirm}
          </XvEnter>
        </div>
        <div className="t-perf" aria-hidden="true">
          <span className="n a" />
          <span className="n b" />
        </div>
        <div className="t-stub">
          {dm && (
            <XvEnter as="p" className="caps dow" show={show} delay={0.5}>
              {dm.weekday}
            </XvEnter>
          )}
          {dm && (
            <XvEnter as="p" className="t-day" show={show} delay={0.6}>
              {dm.day}
            </XvEnter>
          )}
          {(dm || time) && (
            <XvEnter className="t-mon" show={show} delay={0.7}>
              {dm && <span className="m">{lang === 'en' ? dm.month : dm.month.replace(/^de /, '')}</span>}
              {time && <span className="caps gray num">{hour(time, lang)}</span>}
            </XvEnter>
          )}
          <XvEnter className="t-admit caps num" show={show} delay={0.82}>
            {/* Con quién invita, los invitados no son "colaboradores" y el folio lleva el nombre corto. */}
            <span>{host ? c.hero.admitGuest : c.hero.admit}</span>
            <span>{[host && company.length <= 18 ? company : companyInitials(company), year].filter(Boolean).join(' · ')}</span>
          </XvEnter>
        </div>
      </XvEnter>
    </header>
  );
}

/** Sello circular de la carta: el nombre de la empresa y del evento en el anillo. */
function Stamp() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const ring = fill(c.message.ring, { company: companyName(wedding), event: plain(bi(corp(wedding).eventName, lang)) }).toUpperCase();
  return (
    <svg className="stamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="cpa-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontFamily="var(--sans)" fontSize="8.6" fontWeight="600" letterSpacing="2.6" fill="currentColor">
        <textPath href="#cpa-ring" textLength="268" lengthAdjust="spacingAndGlyphs">
          {ring}
        </textPath>
      </text>
      <text x="60" y="58" textAnchor="middle" fontFamily="var(--serif)" fontSize="20" fontStyle="italic" fill="currentColor">
        {c.message.stamp}
      </text>
      <text x="60" y="74" textAnchor="middle" fontFamily="var(--sans)" fontSize="7.5" fontWeight="600" letterSpacing="2" fill="currentColor">
        {c.message.stampSub}
      </text>
    </svg>
  );
}

// ---------- Mensaje de la dirección ----------
export function PaseMessage() {
  const { wedding, lang, images } = useXv();
  const c = usePaseCopy();
  const msg = corp(wedding).message;
  const quote = bi(msg?.quote, lang);
  const body = paragraphs(msg?.paragraphs, lang);
  const role = bi(msg?.signatureRole, lang);
  const photo = images.slots.message;
  return (
    <section id="p-msg" className="stone">
      <div className={`wrap msg${photo ? '' : ' cpa-nophoto'}`}>
        {photo && (
          <XvReveal as="figure" className="cpa-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={companyName(wedding)} loading="lazy" />
          </XvReveal>
        )}
        <XvReveal as="article" className="letter" delay={0.1}>
          <Tag>{corp(wedding).host?.name?.trim() ? c.message.fromHost : c.message.from}</Tag>
          {quote && (
            <p className="lead">
              <Em text={quote} />
            </p>
          )}
          {body.map((p, i) => (
            <p className="gray" key={i}>
              {p}
            </p>
          ))}
          <div className="letter-foot">
            <div className="sign">
              {msg?.signature && <span className="who">{msg.signature}</span>}
              {role && <span className="caps gray">{role}</span>}
            </div>
            <Stamp />
          </div>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Fotos del equipo (opcional: carpeta gallery) ----------
export function PasePhotos() {
  const { wedding, images } = useXv();
  const c = usePaseCopy();
  const list = images.gallery.slice(0, 9);
  return (
    <section id="p-photos">
      <div className="wrap">
        <Head tag={c.photos.tag} title={c.photos.title} />
        <div className="gallery cpa-team">
          {list.map((src, i) => (
            <XvReveal as="figure" className="shot" key={src} delay={(i % 3) * 0.08}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={companyName(wedding)} loading="lazy" />
              <span className="cap">
                <span>{companyName(wedding)}</span>
                <span className="num">N.º {String(i + 1).padStart(3, '0')}</span>
              </span>
            </XvReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Cuándo y dónde: tira de cupones ----------
export function PaseWhen({ afterMessage }: { afterMessage: boolean }) {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const visible = usePaseVisible();
  const date = eventDate(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const calendar = useMemo(
    () => corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  const maps = venue?.mapsUrl || (venueName || venue?.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venueName, venue?.address].filter(Boolean).join(', '))}` : null);
  const coupons = [
    date && dm
      ? {
          key: 'date',
          label: c.when.date,
          side: shortWeekday(dm.weekday),
          big: (
            <>
              {dm.day} <em>{(lang === 'en' ? dm.month : dm.month.replace(/^de /, '')).slice(0, 3).toLowerCase()}</em>
            </>
          ),
          note: lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday} ${dm.day} ${dm.month}`,
        }
      : null,
    time
      ? {
          key: 'time',
          label: c.when.time,
          side: '',
          big: (
            <>
              <span className="num">{time}</span>
              {lang === 'es' && <em> h</em>}
            </>
          ),
          note: fill(c.when.access, { time }),
        }
      : null,
    venueName || venue?.address
      ? {
          key: 'place',
          label: c.when.place,
          side: '',
          big: venueName ? <LastEm text={venueName} /> : <em>{venue?.address}</em>,
          note: venueName ? venue?.address || '' : '',
        }
      : null,
  ].filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <section id="p-when" className="stone" style={afterMessage ? { paddingTop: 0 } : undefined}>
      <div className="wrap">
        <Head tag={c.when.tag} title={c.when.title} />
        <div className={`coupons cpa-coupons-${coupons.length}`}>
          {coupons.map((cp, i) => (
            <XvReveal className="coupon" key={cp.key} delay={i * 0.1}>
              <div className="meta caps">
                <span>{cp.label}</span>
                {cp.side && <span className="num">{cp.side}</span>}
              </div>
              {/* Un nombre de lugar largo baja de tamaño para no partirse en muchos renglones. */}
              <p className={`big${cp.key === 'place' && (venueName || '').length > 18 ? ' cpa-long' : ''}`}>{cp.big}</p>
              {cp.note && <p className="gray">{cp.note}</p>}
            </XvReveal>
          ))}
        </div>
        <XvReveal className="actions" delay={0.3} style={{ marginTop: 32 }}>
          {calendar && (
            <a className="btn" href={calendar} target="_blank" rel="noopener noreferrer">
              <CalendarIcon />
              {c.when.calendar}
            </a>
          )}
          {visible('route') ? (
            <a className="btn ghost" href="#p-route">
              {c.when.route}
            </a>
          ) : (
            maps && (
              <a className="btn ghost" href={maps} target="_blank" rel="noopener noreferrer">
                <PinIcon />
                {c.when.maps}
              </a>
            )
          )}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Cómo llegar ----------
export function PaseRoute() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const a = corp(wedding).arrival;
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const address = a?.address || venue?.address || '';
  const maps = venue?.mapsUrl || (venueName || address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venueName, address].filter(Boolean).join(', '))}` : null);
  const rows = [
    { label: c.route.parking, text: bi(a?.parking, lang) },
    { label: c.route.notes, text: bi(a?.notes, lang) },
  ].filter((r) => r.text.trim());
  return (
    <section id="p-route">
      <div className="wrap gate">
        <Head tag={c.route.tag} title={c.route.title}>
          {venueName && (
            <p className="addr">
              <LastEm text={venueName} />
            </p>
          )}
          {address && <p className="gray">{address}</p>}
          {maps && (
            <div className="actions" style={{ marginTop: 8 }}>
              <a className="btn" href={maps} target="_blank" rel="noopener noreferrer">
                <PinIcon />
                {c.route.maps}
              </a>
            </div>
          )}
        </Head>
        <ul className="rows">
          {rows.map((r, i) => (
            <XvReveal as="li" key={r.label} delay={i * 0.08}>
              <span className="caps k">{r.label}</span>
              <span>{r.text}</span>
            </XvReveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- Programa: tablero de horarios ----------
export function PaseProgram() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const items = (wedding.timeline ?? []).filter((t) => bi(t?.title, lang).trim());
  return (
    <section id="p-prog" className="pine">
      <div className="wrap prog-grid">
        <Head tag={c.program.tag} title={c.program.title} gold={false} />
        <ol className="board">
          {items.map((t, i) => {
            const desc = bi(t.description, lang);
            const where = typeof t.location === 'string' ? t.location : '';
            return (
              <XvReveal as="li" key={t.id || i} delay={i * 0.08}>
                <span className="t">{t.time}</span>
                <p className="what">
                  <LastEm text={bi(t.title, lang)} />
                </p>
                {where && <span className="where caps">{where}</span>}
                {desc && <p className="note">{desc}</p>}
              </XvReveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ---------- Reconocimientos y rifa ----------
export function PaseAwards() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const a = corp(wedding).awards;
  const cats = (a?.categories ?? []).filter((x) => bi(x.name, lang).trim());
  const intro = bi(a?.intro, lang);
  const raffle = bi(a?.raffle, lang);
  return (
    <section id="p-awards">
      <div className="wrap">
        <Head tag={c.awards.tag} title={c.awards.title}>
          {intro && (
            <p className="gray" style={{ maxWidth: '52ch' }}>
              {intro}
            </p>
          )}
        </Head>
        {cats.length > 0 && (
          <ul className="cats">
            {cats.map((cat, i) => {
              const desc = bi(cat.description, lang);
              return (
                <XvReveal as="li" className="cat" key={i} delay={i * 0.08}>
                  <p className="name">
                    <LastEm text={bi(cat.name, lang)} />
                  </p>
                  {desc ? <p className="gray">{desc}</p> : <span />}
                  <p className="caps who num">N.º {String(i + 1).padStart(2, '0')}</p>
                </XvReveal>
              );
            })}
          </ul>
        )}
        {raffle && (
          <XvReveal className="raffle" delay={0.1}>
            <div className="raffle-num">
              <span className="caps" style={{ color: 'var(--on-pine-mute)' }}>
                {c.awards.raffleLabel}
              </span>
              <span className="n num">
                N.º<span className="cpa-blank" aria-hidden="true" />
              </span>
            </div>
            <div className="raffle-perf" aria-hidden="true">
              <i />
              <i />
            </div>
            <div className="raffle-text">
              <p className="lead">
                <Em text={raffle} />
              </p>
              <p style={{ color: 'var(--on-pine-mute)' }}>{c.awards.raffleHint}</p>
            </div>
          </XvReveal>
        )}
      </div>
    </section>
  );
}

// ---------- Menú: comanda ----------
export function PaseMenu() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const courses = (corp(wedding).menu?.courses ?? []).filter((x) => bi(x.name, lang).trim() || bi(x.description, lang).trim());
  const house = bi(wedding.event?.receptionVenue?.name, lang);
  return (
    <section id="p-menu" className="stone">
      <div className="wrap menu-grid">
        <Head tag={c.menu.tag} title={c.menu.title}>
          <p className="gray" style={{ maxWidth: '40ch' }}>
            {c.menu.hint}
          </p>
        </Head>
        <XvReveal className="comanda" delay={0.1}>
          <div className="comanda-head caps num">
            <span>{[house, c.menu.table].filter(Boolean).join(' · ')}</span>
            <span>{shortDots(wedding)}</span>
          </div>
          <Perf />
          {courses.map((course, i) => (
            <div className="course" key={i}>
              {bi(course.name, lang) && <span className="caps k">{bi(course.name, lang)}</span>}
              {bi(course.description, lang) && (
                <p className="dish">
                  <LastEm text={bi(course.description, lang)} />
                </p>
              )}
            </div>
          ))}
          <Perf />
          <div className="comanda-foot">
            <span>{companyName(wedding)}</span>
          </div>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Transporte: boletos de ida y regreso ----------
export function PaseTransport() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const items = corp(wedding).transport?.items ?? [];
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  return (
    <section id="p-trans">
      <div className="wrap">
        <Head tag={c.transport.tag} title={c.transport.title} />
        <div className={`rides${items.length === 1 ? ' cpa-one' : ''}`}>
          {items.map((it, i) => {
            const label = bi(it.label, lang);
            const place = bi(it.place, lang);
            return (
              <XvReveal as="article" className="ride" key={i} delay={i * 0.1}>
                <div className="ride-head">
                  <span className="caps">{label || c.transport.departure}</span>
                  <span className="caps gray num">N.º {String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="route">
                  <div className="pt">
                    <span className="time">{it.time || '—'}</span>
                    <span className="place">{c.transport.departure}</span>
                  </div>
                  <span className="line" aria-hidden="true" />
                  <div className="pt">
                    <span className="caps gray cpa-from">{c.transport.from}</span>
                    <span className="cpa-dest">{place || venue}</span>
                  </div>
                </div>
                <span className="cpa-ride-gap" aria-hidden="true" />
              </XvReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------- Vestimenta: credencial ----------
export function PaseDress() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
  const dc = wedding.event?.dressCode;
  const style = bi(dc?.style, lang);
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  return (
    <section id="p-dress" className="stone">
      <div className="wrap dress">
        <Head tag={c.dress.tag} title={c.dress.title} />
        <XvReveal className="badge" delay={0.1}>
          <div className="badge-slot" aria-hidden="true">
            <span />
          </div>
          <div className="badge-band caps">
            <span>{c.dress.band}</span>
            <span className="num">{eventYear(wedding)}</span>
          </div>
          <div className="badge-body">
            {style && (
              <p className="code">
                <LastEm text={style} />
              </p>
            )}
            {colors.length > 0 && (
              <div className="swatches" aria-label={c.dress.colors}>
                {colors.map((hex) => (
                  <span className="sw" key={hex} style={{ background: hex }} />
                ))}
              </div>
            )}
          </div>
          <div className="badge-foot caps">
            <span>{companyName(wedding)}</span>
            <span>{plain(bi(corp(wedding).eventName, lang)).split(' ')[0]}</span>
          </div>
        </XvReveal>
        {desc ? (
          <ul className="dress-notes">
            {paragraphs(dc?.description, lang).map((p, i) => (
              <XvReveal as="li" key={i} delay={i * 0.1}>
                <span className="caps k">{i === 0 ? c.dress.note : ''}</span>
                <span>{p}</span>
              </XvReveal>
            ))}
          </ul>
        ) : (
          <span />
        )}
      </div>
    </section>
  );
}

// ---------- Contacto: credencial de organización ----------
export function PaseContact() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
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
    <section id="p-contact" className="stone">
      <div className="wrap">
        <Head tag={c.contact.tag} title={c.contact.title} />
        <XvReveal as="article" className="staff" delay={0.1}>
          <div className="staff-side caps">
            <span>{c.contact.side}</span>
            <span className="num">{c.contact.staff}</span>
          </div>
          <div className="staff-body">
            {ct?.name && (
              <p className="who">
                <LastEm text={ct.name} />
              </p>
            )}
            {bi(ct?.role, lang) && <p className="caps gray">{bi(ct?.role, lang)}</p>}
            {shown && (
              <div className="phone-row">
                <span className="tel">{shown}</span>
                <button className="copy" type="button" onClick={copy}>
                  {copied ? c.contact.copied : c.contact.copy}
                </button>
                {wa && (
                  <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">
                    {c.contact.whatsapp}
                  </a>
                )}
              </div>
            )}
          </div>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Cierre ----------
export function PaseClosing() {
  const { wedding } = useXv();
  const c = usePaseCopy();
  const year = eventYear(wedding);
  return (
    <section className="closing">
      <div className="perf-top" aria-hidden="true" />
      <div className="wrap">
        <XvReveal as="p" className="caps gray">
          {fill(c.closing.label, { year })}
        </XvReveal>
        <XvReveal as="p" className="big" delay={0.1}>
          <Em text={c.closing.line} />
        </XvReveal>
        <XvReveal as="p" className="caps gray num" delay={0.2}>
          {[companyName(wedding), shortDots(wedding)].filter(Boolean).join(' · ')}
        </XvReveal>
      </div>
    </section>
  );
}
