'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { XvEnter, XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, dateParts, eventDate, fill, toRoman, type XvLang } from '../xv/format';
import { eventUrl } from '../../lib/event-links';
import { SITE } from '../../lib/site';
import { isCorporateRsvpClosed } from '../../lib/corporateRsvp';
import type { WeddingData } from '../../src/types/wedding';
import { Em, accessTime, companyName, corp, corporateCalendarUrl, dayAndMonth, deadlineLabel, paragraphs, phoneLinks, plain } from '../corporate/format';
import { EDITORIAL_COPY } from './copy';

// Spec 40 — secciones de la invitación Editorial (diseño aprobado: scratchpad/spec40/editorial). La
// invitación es un informe anual: portada de revista y cada sección es una página con su folio. Una
// sección sin datos o apagada en `corporate` no se pinta; la numeración de página sigue correlativa.

export const useEditorialCopy = () => EDITORIAL_COPY[useXv().lang];

// ---------- Utilidades del diseño ----------

/** "Grupo Altavista" → Grupo <em>Altavista</em> (la última palabra en itálica). */
export function LastItalic({ text }: { text: string }) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return <em>{text}</em>;
  return (
    <>
      {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
    </>
  );
}

/** Texto con *acentos* en líneas: cada tramo (normal o en itálica) es una línea de la portada. */
export function headlineLines(text: string): { text: string; em: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/g)
    .map((part) => ({ text: part.replace(/\*/g, '').trim(), em: /^\*[^*]+\*$/.test(part) }))
    .filter((l) => l.text);
}

const monthShort = (date: Date, lang: XvLang) => {
  const name = dateParts(date, lang).monthName;
  return lang === 'en' ? name.slice(0, 3) : `${name.slice(0, 3).toLowerCase()}.`;
};

/** "16 · XII · 2026" */
export function romanDot(wedding: Partial<WeddingData>, withYear = true): string {
  const date = eventDate(wedding);
  if (!date) return '';
  const p = dateParts(date, 'es');
  return [p.day, toRoman(p.month), withYear ? p.year : null].filter(Boolean).join(' · ');
}

/** Fecha límite "2026-12-11" → "11 · XII". */
export function deadlineRoman(deadline: string | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline || '');
  return m ? `${Number(m[3])} · ${toRoman(Number(m[2]))}` : '';
}

/** Línea de en medio del folio: "Grupo Altavista · Comida de fin de año". */
function useFolioMid() {
  const { wedding, lang } = useXv();
  return [companyName(wedding), plain(bi(corp(wedding).eventName, lang))].filter(Boolean).join(' · ');
}

function Folio({ label, page }: { label: string; page: number }) {
  const c = useEditorialCopy();
  const mid = useFolioMid();
  return (
    <XvReveal className="folio caps">
      <span>{label}</span>
      <span className="mid">{mid}</span>
      <span className="pg">{fill(c.page, { n: page })}</span>
    </XvReveal>
  );
}

/** Cabecera de la portada (también en la bienvenida, el álbum y la tarjeta). */
export function Masthead({ issue }: { issue: ReactNode }) {
  const { wedding } = useXv();
  return (
    <div className="mast">
      <p className="name">
        <LastItalic text={companyName(wedding)} />
      </p>
      <p className="issue caps">{issue}</p>
    </div>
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

function mapsUrlFor(wedding: Partial<WeddingData>, lang: XvLang): string | null {
  const venue = wedding.event?.receptionVenue;
  if (venue?.mapsUrl) return venue.mapsUrl;
  const q = [bi(venue?.name, lang), corp(wedding).arrival?.address || venue?.address].filter(Boolean).join(', ');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

// ---------- Qué secciones tienen datos y su número de página ----------
export type EditorialSection = 'message' | 'photos' | 'when' | 'route' | 'program' | 'dress' | 'awards' | 'menu' | 'transport' | 'contact';
const ORDER: EditorialSection[] = ['message', 'photos', 'when', 'route', 'program', 'dress', 'awards', 'menu', 'transport', 'contact'];

export function useEditorialPages() {
  const { wedding, lang, images } = useXv();
  return useMemo(() => {
    const c = corp(wedding);
    const has = (v: unknown) => !!bi(v, lang).trim();
    const dc = wedding.event?.dressCode;
    const map: Record<EditorialSection, boolean> = {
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
    // La portada es la página 1; las demás se numeran en orden, sin saltos.
    const visible = ORDER.filter((k) => map[k]);
    const page = (k: EditorialSection) => visible.indexOf(k) + 2;
    return { visible: (k: EditorialSection) => map[k], page, rsvpPage: visible.length + 2 };
  }, [wedding, lang, images.gallery.length]);
}

// ---------- Nav ----------
export function EditorialNav({ mode }: { mode: 'clear' | 'tint' | 'solid' }) {
  const { wedding } = useXv();
  const c = useEditorialCopy();
  const { visible } = useEditorialPages();
  const links = [
    { key: 'message' as const, href: '#e-msg', label: c.nav.message },
    { key: 'when' as const, href: '#e-when', label: c.nav.when },
    { key: 'program' as const, href: '#e-prog', label: c.nav.program },
    { key: 'menu' as const, href: '#e-menu', label: c.nav.menu },
    { key: 'transport' as const, href: '#e-trans', label: c.nav.transport },
  ].filter((l) => visible(l.key));
  return (
    <nav className={`nav${mode === 'clear' ? '' : ` ${mode}`}`} aria-label={c.nav.when}>
      <div className="wrap">
        <a className="brand" href="#e-top">
          <LastItalic text={companyName(wedding)} />
        </a>
        <div className="nav-links caps">
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <a className="btn" href="#e-rsvp">
          {c.nav.confirm}
        </a>
      </div>
    </nav>
  );
}

// ---------- 1. Portada: tapa de informe anual ----------
export function EditorialCover({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const show = !overlayVisible;
  const k = corp(wedding);
  const date = eventDate(wedding);
  const dm = dayAndMonth(wedding, lang);
  const year = dm?.year;
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const deadline = deadlineLabel(k.rsvp?.deadline, lang);
  const eventName = plain(bi(k.eventName, lang));
  const lines = headlineLines(bi(k.headline, lang) || eventName || companyName(wedding));
  // Quién invita (corporate.host): logo en blanco, nombre, cargo y frase, arriba del título.
  const host = k.host?.name?.trim() ? k.host : null;
  const hostRole = bi(host?.role, lang);
  const hostLine = bi(host?.line, lang);
  const issue = date ? (
    <>
      {c.mast.issue}
      <br />
      {`${dateParts(date, lang).monthName.toLowerCase()} ${year}`}
    </>
  ) : (
    c.mast.issue
  );
  const rows = [
    dm && {
      k: c.cover.date,
      v: lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday} ${dm.day} ${dm.month}`,
      small: time ? fill(c.cover.access, { time }) : '',
    },
    venueName && { k: c.cover.place, v: venueName, small: k.arrival?.address || venue?.address || '' },
    // Con las confirmaciones ya cerradas, la portada no invita a confirmar.
    deadline && !isCorporateRsvpClosed(wedding.corporate) && { k: c.cover.confirm, v: fill(c.cover.before, { date: deadline }), small: c.cover.oneLink },
  ].filter(Boolean) as { k: string; v: string; small: string }[];

  return (
    <header className="cover" id="e-top">
      <div className="wrap">
        {year && <span className="spine caps">{[fill(c.mast.spine, { year }), eventName].filter(Boolean).join(' · ')}</span>}
        <XvEnter show={show}>
          <Masthead issue={issue} />
        </XvEnter>
        <div className="cover-body">
          {host && (
            <XvEnter className="cover-host" show={show} delay={0.06}>
              {k.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="cover-host-logo" src={k.logoUrl} alt={companyName(wedding)} />
              )}
              <p className="cover-host-name">{host.name}</p>
              {hostRole && <p className="caps mute">{hostRole}</p>}
              {hostLine && <p className="cover-host-line">{hostLine}</p>}
            </XvEnter>
          )}
          <h1 className="cover-title">
            {lines.map((l, i) => (
              <XvEnter as="span" className="ln" key={i} show={show} delay={0.12 + i * 0.1}>
                {l.em ? <em>{l.text}</em> : l.text}
              </XvEnter>
            ))}
          </h1>
          {rows.length > 0 && (
            <XvEnter as="ul" className="coverlines" show={show} delay={0.5}>
              {rows.map((r) => (
                <li key={r.k}>
                  <span className="k">{r.k}</span>
                  <span className="v">
                    {r.v}
                    {r.small && <small>{r.small}</small>}
                  </span>
                </li>
              ))}
            </XvEnter>
          )}
        </div>
        <XvEnter className="cover-foot caps" show={show} delay={0.7}>
          <span>{eventName}</span>
          <span>{[companyName(wedding), year].filter(Boolean).join(' · ')}</span>
        </XvEnter>
      </div>
    </header>
  );
}

// ---------- 2. Carta de la dirección ----------
export function EditorialMessage({ page }: { page: number }) {
  const { wedding, lang, images } = useXv();
  const c = useEditorialCopy();
  const msg = corp(wedding).message;
  const quote = bi(msg?.quote, lang);
  const body = paragraphs(msg?.paragraphs, lang);
  const role = bi(msg?.signatureRole, lang);
  const photo = images.slots.message;
  return (
    <section id="e-msg">
      <div className="wrap">
        <Folio label={c.message.folio} page={page} />
        <div className={`letter${photo ? '' : ' ced-nophoto'}`}>
          {quote && (
            <XvReveal as="blockquote" className="pull" delay={0.05}>
              <Em text={quote} />
            </XvReveal>
          )}
          {photo && (
            <XvReveal as="figure" className="fig" delay={0.15}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ced-photo" src={photo} alt={fill(c.message.photo, { company: companyName(wedding) })} loading="lazy" />
            </XvReveal>
          )}
          {body.length > 0 && (
            <XvReveal className="body-cols" delay={0.2}>
              {body.map((p, i) => (
                <p key={i} className={i === 0 ? 'drop' : undefined}>
                  {p}
                </p>
              ))}
            </XvReveal>
          )}
          {(msg?.signature || role) && (
            <XvReveal className="sign" delay={0.3}>
              <div>
                {msg?.signature && <p className="who">{msg.signature}</p>}
                {role && <p className="caps mute">{role}</p>}
              </div>
            </XvReveal>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Fotos del equipo (opcional: carpeta gallery) ----------
export function EditorialPhotos({ page }: { page: number }) {
  const { wedding, images } = useXv();
  const c = useEditorialCopy();
  const list = images.gallery.slice(0, 9);
  return (
    <section className="stone" id="e-photos">
      <div className="wrap">
        <Folio label={c.photos.folio} page={page} />
        <XvReveal as="p" className="caps kicker">
          {c.photos.kicker}
        </XvReveal>
        <XvReveal as="h2" className="h2" delay={0.05} style={{ marginTop: 14, marginBottom: 36 }}>
          <Em text={c.photos.title} />
        </XvReveal>
        <div className="gal">
          {list.map((src, i) => (
            <XvReveal as="figure" className={`tile${i % 5 === 0 ? ' w' : ''}`} key={src} delay={(i % 4) * 0.08}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ph" src={src} alt={companyName(wedding)} loading="lazy" />
            </XvReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- 3. Cuándo y dónde: la cifra ----------
export function EditorialWhen({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const date = eventDate(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = wedding.event?.receptionVenue;
  const venueName = bi(venue?.name, lang);
  const address = corp(wedding).arrival?.address || venue?.address || '';
  const calendar = useMemo(
    () => corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  const maps = mapsUrlFor(wedding, lang);
  const facts = [
    time && { k: c.when.time, v: lang === 'en' ? time : `${time} h`, small: fill(c.when.access, { time }) },
    venueName && { k: c.when.place, v: venueName, small: '' },
    address && { k: c.when.address, v: address, small: '' },
  ].filter(Boolean) as { k: string; v: string; small: string }[];
  return (
    <section className="pine" id="e-when">
      <div className="wrap">
        <Folio label={c.when.folio} page={page} />
        <div className="when">
          {dm && date && (
            <XvReveal className="num-col" delay={0.05}>
              <p className="caps kicker">{dm.weekday}</p>
              <p className="big-num tab">
                {dm.day}
                <sup>{monthShort(date, lang)}</sup>
              </p>
            </XvReveal>
          )}
          <XvReveal className="fact-col" delay={0.15}>
            {facts.length > 0 && (
              <dl className="facts">
                {facts.map((f) => (
                  <div key={f.k}>
                    <dt className="caps">{f.k}</dt>
                    <dd className="tab">
                      {f.v}
                      {f.small && <small>{f.small}</small>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="btns">
              {maps && (
                <a className="btn" href={maps} target="_blank" rel="noopener noreferrer">
                  <PinIcon />
                  {c.when.maps}
                </a>
              )}
              {calendar && (
                <a className="btn" href={calendar} target="_blank" rel="noopener noreferrer">
                  <CalendarIcon />
                  {c.when.calendar}
                </a>
              )}
            </div>
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- 4. Cómo llegar: recuadro de servicio ----------
export function EditorialRoute({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const a = corp(wedding).arrival;
  const address = a?.address || wedding.event?.receptionVenue?.address || '';
  const maps = mapsUrlFor(wedding, lang);
  const facts = [
    { label: c.route.parking, text: bi(a?.parking, lang) },
    { label: c.route.notes, text: bi(a?.notes, lang) },
  ].filter((f) => f.text.trim());
  return (
    <section id="e-route">
      <div className="wrap">
        <Folio label={c.route.folio} page={page} />
        <div className="route">
          <XvReveal className="lead" delay={0.05}>
            <p className="caps kicker">{c.route.kicker}</p>
            {address && (
              <p className="addr" style={{ marginTop: 14 }}>
                {address}
              </p>
            )}
            {maps && (
              <a className="btn" style={{ marginTop: 24 }} href={maps} target="_blank" rel="noopener noreferrer">
                {c.route.maps}
              </a>
            )}
          </XvReveal>
          <XvReveal as="article" className="sidebar" delay={0.15} aria-label={c.route.box}>
            <h3>{c.route.box}</h3>
            <ul>
              {facts.map((f) => (
                <li key={f.label}>
                  <b>{f.label}</b>
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- 5. Programa: índice de contenidos ----------
export function EditorialProgram({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const items = (wedding.timeline ?? []).filter((t) => bi(t?.title, lang).trim());
  return (
    <section className="stone" id="e-prog">
      <div className="wrap">
        <Folio label={c.program.folio} page={page} />
        <div className="toc-wrap">
          <XvReveal className="h-col" delay={0.05}>
            <p className="caps kicker">{c.program.kicker}</p>
            <h2 className="h2" style={{ marginTop: 14 }}>
              <Em text={c.program.title} />
            </h2>
          </XvReveal>
          <XvReveal as="ol" className="toc" delay={0.15}>
            {items.map((t) => {
              const desc = bi(t.description, lang);
              return (
                <li key={t.id}>
                  <span className="t tab">{t.time}</span>
                  <span className="what">
                    {bi(t.title, lang)}
                    {desc && <small>{desc}</small>}
                  </span>
                </li>
              );
            })}
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- 6. Vestimenta: hoja de estilo ----------
export function EditorialDress({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const dc = wedding.event?.dressCode;
  const style = bi(dc?.style, lang);
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  return (
    <section id="e-dress">
      <div className="wrap">
        <Folio label={c.dress.folio} page={page} />
        <div className={`dress${colors.length ? '' : ' ced-nospec'}`}>
          <XvReveal className="d-lead" delay={0.05}>
            <p className="caps kicker">{c.dress.kicker}</p>
            {style && (
              <p className="dress-name" style={{ marginTop: 14 }}>
                {style.includes('*') ? <Em text={style} /> : <LastItalic text={style} />}
              </p>
            )}
            {desc && (
              <p className="dek" style={{ marginTop: 22 }}>
                {desc}
              </p>
            )}
          </XvReveal>
          {colors.length > 0 && (
            <XvReveal className="d-spec" delay={0.15}>
              <p className="caps mute" style={{ marginBottom: 12 }}>
                {c.dress.colors}
              </p>
              <div className="swatches" style={{ ['--ced-sw' as string]: colors.length === 4 ? 4 : Math.min(colors.length, 3) }}>
                {colors.map((hex) => (
                  <div className="sw" key={hex}>
                    <div className="chip" style={{ background: hex }} />
                    <p>
                      <span className="code">{hex.toUpperCase()}</span>
                    </p>
                  </div>
                ))}
              </div>
            </XvReveal>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- 7. Reconocimientos y rifa ----------
export function EditorialAwards({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const a = corp(wedding).awards;
  const cats = (a?.categories ?? []).filter((x) => bi(x.name, lang).trim());
  const intro = bi(a?.intro, lang);
  const raffle = bi(a?.raffle, lang);
  return (
    <section className="pine" id="e-awards">
      <div className="wrap">
        <Folio label={c.awards.folio} page={page} />
        <div className="aw-wrap">
          <XvReveal className="h-col" delay={0.05}>
            <p className="caps kicker">{c.awards.kicker}</p>
            <h2 className="h2" style={{ marginTop: 14 }}>
              <Em text={c.awards.title} />
            </h2>
            {intro && (
              <p className="mute" style={{ marginTop: 18, maxWidth: '38ch' }}>
                {intro}
              </p>
            )}
          </XvReveal>
          <div className="list-col">
            {cats.length > 0 && (
              <XvReveal as="ul" className="awards" delay={0.15}>
                {cats.map((cat, i) => {
                  const d = bi(cat.description, lang);
                  return (
                    <li key={i}>
                      <span className="cat">{bi(cat.name, lang)}</span>
                      {d && <span className="desc">{d}</span>}
                    </li>
                  );
                })}
              </XvReveal>
            )}
            {raffle && (
              <XvReveal className="raffle" delay={0.25}>
                <p className="caps kicker">{c.awards.raffle}</p>
                <p className="serif">{raffle}</p>
              </XvReveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- 8. Menú: la carta ----------
export function EditorialMenu({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const courses = (corp(wedding).menu?.courses ?? []).filter((x) => bi(x.name, lang).trim() || bi(x.description, lang).trim());
  return (
    <section id="e-menu">
      <div className="wrap">
        <Folio label={c.menu.folio} page={page} />
        <XvReveal as="p" className="caps kicker">
          {c.menu.kicker}
        </XvReveal>
        <XvReveal as="h2" className="h2" delay={0.05} style={{ marginTop: 14, marginBottom: 40 }}>
          <Em text={c.menu.title} />
        </XvReveal>
        <XvReveal className="menu-grid" delay={0.15} style={{ ['--ced-cols' as string]: Math.min(Math.max(courses.length, 1), 4) }}>
          {courses.map((course, i) => (
            <div className="course" key={i}>
              {bi(course.name, lang) && <p className="caps label">{bi(course.name, lang)}</p>}
              {bi(course.description, lang) && (
                <p className="dish">
                  <Em text={bi(course.description, lang)} />
                </p>
              )}
            </div>
          ))}
        </XvReveal>
        <XvReveal as="p" className="menu-note" delay={0.2}>
          {c.menu.fine}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- 9. Transporte: tabla de horarios ----------
export function EditorialTransport({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const items = corp(wedding).transport?.items ?? [];
  return (
    <section className="stone" id="e-trans">
      <div className="wrap">
        <Folio label={c.transport.folio} page={page} />
        <XvReveal as="p" className="caps kicker">
          {c.transport.kicker}
        </XvReveal>
        <XvReveal as="h2" className="h2" delay={0.05} style={{ marginTop: 14, marginBottom: 36 }}>
          <Em text={c.transport.title} />
        </XvReveal>
        <XvReveal className="tbl" delay={0.15}>
          <table className="sched">
            <thead>
              <tr>
                <th>{c.transport.leg}</th>
                <th>{c.transport.time}</th>
                <th>{c.transport.place}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td className="dir">{bi(it.label, lang)}</td>
                  <td className="hr tab">{it.time || '—'}</td>
                  <td className="pl">{bi(it.place, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- 10. Contacto: créditos de redacción ----------
export function EditorialContact({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const ct = corp(wedding).contact;
  const { shown, wa } = phoneLinks(ct?.phone);
  const first = (ct?.name || '').trim().split(/\s+/)[0];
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
    <section id="e-contact">
      <div className="wrap">
        <Folio label={c.contact.folio} page={page} />
        <div className="contact">
          <XvReveal className="h-col" delay={0.05}>
            <p className="caps kicker">{c.contact.kicker}</p>
            <h2 className="h2" style={{ marginTop: 14 }}>
              <Em text={first ? fill(c.contact.title, { name: first }) : c.contact.titleNoName} />
            </h2>
          </XvReveal>
          <XvReveal className="credit" delay={0.15}>
            <p className="caps mute">{c.contact.org}</p>
            {ct?.name && <p className="who">{ct.name}</p>}
            {bi(ct?.role, lang) && <p className="mute">{bi(ct?.role, lang)}</p>}
            {shown && (
              <div className="phone-row">
                <span className="phone-num tab">{shown}</span>
                <button className="btn copy" type="button" onClick={copy}>
                  {copied ? c.contact.copied : c.contact.copy}
                </button>
                {wa && (
                  <a className="btn copy" href={wa} target="_blank" rel="noopener noreferrer">
                    {c.contact.whatsapp}
                  </a>
                )}
              </div>
            )}
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- 12. Cierre ----------
export function EditorialClosing() {
  const { wedding } = useXv();
  const c = useEditorialCopy();
  return (
    <section className="closing">
      <div className="wrap">
        <XvReveal as="p" className="end">
          <Em text={c.closing.line} />
        </XvReveal>
        <XvReveal className="colophon caps mute" delay={0.1}>
          <span>{companyName(wedding)}</span>
          <span className="tab">{romanDot(wedding)}</span>
          <span>{c.closing.end}</span>
        </XvReveal>
      </div>
    </section>
  );
}

