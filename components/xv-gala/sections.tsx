'use client';

import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { XvEnter, XvReveal, XvStagger, XvStaggerItem } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { albumPhase, type AlbumPhase } from '../../lib/album';
import { buildGoogleCalendarUrl } from '../../lib/calendar';
import { eventUrl } from '../../lib/event-links';
import { albumHref } from '../album/AlbumFab';
import { SITE } from '../../lib/site';
import { bi, dayMonth, dotDate, eventDate, eventPlace, fill, honoreeName, longDateDe, mapsLinks, romanDate } from '../xv/format';
import { GALA_COPY } from './copy';

// Spec 38 — secciones de la invitación Gala. Marcado y clases del prototipo aprobado
// (scratchpad/xvg/index.html); el estilo vive en gala.css bajo .xvg-inv.

export const useGalaCopy = () => GALA_COPY[useXv().lang];

// Ornamentos déco del prototipo (un solo lenguaje de líneas finas). Ids con prefijo para no chocar.
export function GalaSymbols() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="xvg-fan" viewBox="0 0 88 44">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M4 44a40 40 0 0 1 80 0" />
          <path d="M16 44a28 28 0 0 1 56 0" />
          <path d="M28 44a16 16 0 0 1 32 0" />
          <path d="M44 44V4M44 44 15.7 15.7M44 44 72.3 15.7M44 44 7 28.7M44 44 81 28.7M44 44 28.7 7M44 44 59.3 7" />
        </g>
      </symbol>
      <symbol id="xvg-gem" viewBox="0 0 26 12">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M13 1 18 6 13 11 8 6Z" />
          <path d="M1 6h5M20 6h5" />
        </g>
      </symbol>
      <symbol id="xvg-rays" viewBox="0 0 1400 520">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M700 520 0 0M700 520 140 0M700 520 280 0M700 520 420 0M700 520 560 0M700 520 700 0M700 520 840 0M700 520 980 0M700 520 1120 0M700 520 1260 0M700 520 1400 0M700 520 0 170M700 520 1400 170M700 520 0 340M700 520 1400 340" />
          <path d="M380 520a320 320 0 0 1 640 0M500 520a200 200 0 0 1 400 0" />
        </g>
      </symbol>
      <path id="xvg-leafp" d="M0 0C7-8 7-20 0-30C-7-20-7-8 0 0ZM0-2V-26" />
      <symbol id="xvg-branch" viewBox="0 0 200 320">
        <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinecap="round">
          <path d="M100 320C96 260 118 220 104 170C92 128 96 80 120 20" />
          <path d="M103 200C128 186 146 168 158 140" />
          <path d="M100 120C78 108 64 90 56 64" />
          {[
            [100, 292, -35, 0.9], [101, 266, 32, 0.85], [107, 234, -40, 1], [112, 206, 36, 0.9], [100, 152, -34, 0.95],
            [97, 126, 30, 0.85], [103, 96, -28, 0.8], [111, 66, 26, 0.72], [118, 38, -18, 0.62], [131, 184, 62, 0.72],
            [146, 166, 14, 0.66], [157, 141, 42, 0.62], [79, 106, -62, 0.68], [65, 88, -14, 0.62], [57, 64, -42, 0.56],
          ].map(([x, y, r, s], i) => (
            <use key={i} href="#xvg-leafp" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
          ))}
        </g>
      </symbol>
      <symbol id="xvg-arrow" viewBox="0 0 24 24">
        <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </symbol>
      <symbol id="xvg-plus" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </symbol>
    </svg>
  );
}

export const Use = ({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} aria-hidden="true">
    <use href={`#xvg-${id}`} />
  </svg>
);

export const Divider = ({ style }: { style?: React.CSSProperties }) => (
  <div className="divider" aria-hidden="true" style={style}>
    <svg>
      <use href="#xvg-gem" />
    </svg>
  </div>
);

export const Branch = ({ pos, small }: { pos: 'b-tr' | 'b-tl' | 'b-bl' | 'b-br'; small?: boolean }) => (
  <svg className={`branch ${pos}${small ? ' sm' : ''}`} aria-hidden="true">
    <use href="#xvg-branch" />
  </svg>
);

// ---------- Nav ----------
export function GalaNav({ solid }: { solid: boolean }) {
  const { wedding, visible } = useXv();
  const c = useGalaCopy();
  const links = [
    { key: 'message', href: '#mensaje', label: c.nav.message },
    { key: 'celebration', href: '#celebracion', label: c.nav.celebration },
    { key: 'family', href: '#familia', label: c.nav.family },
    { key: 'itinerary', href: '#itinerario', label: c.nav.itinerary },
    { key: 'gallery', href: '#galeria', label: c.nav.gallery },
    { key: 'gifts', href: '#regalos', label: c.nav.gifts },
  ].filter((l) => visible(l.key));
  const initial = honoreeName(wedding).charAt(0).toUpperCase();
  return (
    <nav className={`nav${solid ? ' solid' : ''}`} id="nav" aria-label="Secciones">
      <div className="wrap">
        <a className="monogram" href="#inicio" aria-label="Inicio">
          <span>{initial}</span>
        </a>
        <div className="nav-links caps">
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        {visible('rsvp') ? (
          <a className="caps confirm" href="#confirmar">
            {c.nav.confirm}
          </a>
        ) : (
          <span />
        )}
      </div>
    </nav>
  );
}

// ---------- Portada: cartel de gala ----------
export function GalaHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang, images } = useXv();
  const c = useGalaCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding);
  const desk = images.slots.hero || images.slots.heroMobile;
  const mob = images.slots.heroMobile || images.slots.hero;
  const show = !overlayVisible;
  const name = honoreeName(wedding);
  return (
    <header className={`hero${desk || mob ? '' : ' xvg-nophoto'}`} id="inicio">
      {desk && <img className="img-desk" src={desk} alt={wedding.heroImage?.alt || name} fetchPriority="high" />}
      {mob && <img className="img-mob" src={mob} alt={wedding.heroImage?.alt || name} fetchPriority="high" />}
      {!mob && <div className="img-mob" style={{ background: 'var(--emerald)' }} aria-hidden="true" />}
      <Use id="rays" className="sunburst" />
      <div className="hero-card">
        <div className="poster frame">
          <div className="in">
            <XvEnter as="p" className="xv" show={show}>
              <i />
              <span>XV</span>
              <i />
            </XvEnter>
            <XvEnter as="p" className="caps gold" show={show} delay={0.1}>
              {c.hero.eyebrow}
            </XvEnter>
            <XvEnter as="h1" className="hero-name" show={show} delay={0.2}>
              {name}
            </XvEnter>
            <XvEnter show={show} delay={0.3}>
              <Divider />
            </XvEnter>
            {date && (
              <XvEnter as="p" className="hero-date" show={show} delay={0.35}>
                {longDateDe(date, lang)}
              </XvEnter>
            )}
            {place && (
              <XvEnter as="p" className="caps muted" show={show} delay={0.45}>
                {place}
              </XvEnter>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

// ---------- Mensaje ----------
export function GalaMessage() {
  const { wedding, lang, images } = useXv();
  const c = useGalaCopy();
  const msg = wedding.xv?.message;
  if (!msg) return null;
  const photo = images.slots.message;
  const name = honoreeName(wedding);
  return (
    <section id="mensaje" className="has-branch">
      <Branch pos="b-tr" />
      <div className="wrap">
        <XvReveal className="head">
          <Use id="fan" className="fan" />
          <p className="caps gold">{fill(c.message.eyebrow, { name })}</p>
        </XvReveal>
        <div className={`msg-grid${photo ? '' : ' xvg-nophoto'}`}>
          {photo && (
            <XvReveal as="figure" className="arch">
              <img src={photo} alt={fill(c.message.eyebrow, { name })} loading="lazy" />
            </XvReveal>
          )}
          <XvReveal className="letter" delay={0.1}>
            {bi(msg.quote, lang) && <p className="q">{bi(msg.quote, lang)}</p>}
            {msg.paragraphs.map((p, i) => bi(p, lang) && <p key={i}>{bi(p, lang)}</p>)}
            <p className="sign">{name}</p>
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Cuenta regresiva ----------
function useCountdown(target: Date | null) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target || now === null) return null;
  const diff = Math.max(0, target.getTime() - now);
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
  return {
    passed: diff === 0,
    d: String(Math.floor(diff / 864e5)),
    h: pad(Math.floor(diff / 36e5) % 24),
    m: pad(Math.floor(diff / 6e4) % 60),
    s: pad(Math.floor(diff / 1e3) % 60),
  };
}

export function GalaCountdown() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const date = eventDate(wedding);
  const left = useCountdown(date);
  const calendarUrl = useMemo(
    () => buildGoogleCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  if (!date) return null;
  if (left?.passed) {
    return (
      <section className="tone-emerald" style={{ paddingBlock: 96 }}>
        <div className="wrap center">
          <XvReveal as="p" className="display" style={{ fontSize: 30 }}>
            {c.countdown.passed}
          </XvReveal>
        </div>
      </section>
    );
  }
  const units: ['d' | 'h' | 'm' | 's', string][] = [
    ['d', c.countdown.days],
    ['h', c.countdown.hours],
    ['m', c.countdown.minutes],
    ['s', c.countdown.seconds],
  ];
  return (
    <section className="tone-emerald" aria-labelledby="faltan" style={{ paddingBlock: 96 }}>
      <div className="wrap center">
        <XvReveal as="p" className="caps gold" id="faltan">
          {c.countdown.eyebrow}
        </XvReveal>
        <XvStagger className="tiles">
          {units.map(([u, label]) => (
            <XvStaggerItem className="tile" key={u}>
              <strong>{left ? left[u] : '—'}</strong>
              <span>{label}</span>
            </XvStaggerItem>
          ))}
        </XvStagger>
        <XvReveal as="a" className="tlink caps gold" style={{ marginTop: 40 }} href={calendarUrl} target="_blank" rel="noopener">
          {c.countdown.addToCalendar}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- La celebración: boletos (misa y recepción, con sus mapas) ----------
export function GalaCelebration() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const ev = wedding.event;
  const dress = bi(ev?.dressCode?.style, lang);
  const tickets = [
    bi(ev?.ceremonyVenue?.name, lang) && { key: 'mass', label: c.celebration.mass, time: ev.ceremony?.time, v: ev.ceremonyVenue },
    bi(ev?.receptionVenue?.name, lang) && { key: 'reception', label: c.celebration.reception, time: ev.reception?.time, v: ev.receptionVenue },
  ].filter(Boolean) as { key: string; label: string; time?: string; v: NonNullable<typeof ev.receptionVenue> }[];
  return (
    <section className="tone-ivory" id="celebracion" aria-labelledby="cel-title">
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.celebration.eyebrow}</p>
          <h2 className="h2" id="cel-title">
            {c.celebration.title}
          </h2>
          <p className="muted" style={{ maxWidth: '44ch' }}>
            {dress ? fill(c.celebration.lead, { dress }) : c.celebration.leadNoDress}
          </p>
        </XvReveal>
        <XvStagger className="tickets" style={tickets.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 520 } : undefined}>
          {tickets.map(({ key, label, time, v }) => {
            const links = mapsLinks(v, lang);
            return (
              <XvStaggerItem as="article" className="ticket" key={key}>
                <div className="in">
                  <p className="caps gold">{label}</p>
                  {time && <p className="hour">{time}</p>}
                  <h3>{bi(v.name, lang)}</h3>
                  {v.address && <p>{v.address}</p>}
                  <div className="acts">
                    <a className="btn line" href={links.maps} target="_blank" rel="noopener">
                      {c.venues.maps}
                    </a>
                    <a className="tlink caps" href={links.waze} target="_blank" rel="noopener">
                      {c.venues.waze}
                    </a>
                  </div>
                </div>
              </XvStaggerItem>
            );
          })}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Familia y padrinos ----------
export function GalaFamily() {
  const { wedding } = useXv();
  const c = useGalaCopy();
  const f = wedding.family;
  if (!f) return null;
  const parents = (f.parents ?? []).filter((p) => p.names?.trim());
  const sponsors = (f.sponsors ?? []).filter((s) => s.names?.trim());
  return (
    <section id="familia" aria-labelledby="fam-title">
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.family.eyebrow}</p>
          <h2 className="h2" id="fam-title">
            {c.family.title} {c.family.titleEm}
          </h2>
        </XvReveal>
        <XvReveal className="programme frame" delay={0.1}>
          <Branch pos="b-tl" small />
          <Branch pos="b-br" small />
          <div className="in">
            {parents.length > 0 && (
              <div className="parents-names">
                {parents.map((p, i) => (
                  <span key={p.id} style={{ display: 'contents' }}>
                    {i > 0 && <span className="amp display">&amp;</span>}
                    <p>{p.names}</p>
                  </span>
                ))}
              </div>
            )}
            {parents.length > 0 && sponsors.length > 0 && <Divider />}
            {sponsors.length > 0 && (
              <dl className="godparents">
                {sponsors.map((s) => (
                  <div key={s.id}>
                    <dt>{s.role}</dt>
                    <dd>{s.names}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Itinerario (eje central) ----------
export function GalaItinerary() {
  const { wedding, lang, images } = useXv();
  const c = useGalaCopy();
  const items = (wedding.timeline ?? []).filter((i) => bi(i.title, lang));
  const photo = images.slots.itinerary;
  return (
    <section className="tone-emerald has-branch" id="itinerario" aria-labelledby="it-title">
      <Branch pos="b-bl" />
      <div className="wrap">
        <XvReveal className="head">
          <p className="caps gold">{c.itinerary.eyebrow}</p>
          <h2 className="h2" id="it-title">
            {c.itinerary.title}
          </h2>
        </XvReveal>
        <div className={`itin-grid${photo ? '' : ' xvg-nophoto'}`}>
          {photo && (
            <XvReveal as="figure" className="arch">
              <img src={photo} alt={c.itinerary.eyebrow} loading="lazy" />
            </XvReveal>
          )}
          <XvStagger as="ol" className="axis">
            {items.map((i) => (
              <XvStaggerItem as="li" key={i.id} className={i.isHighlight ? 'key' : undefined}>
                <span className="dot" />
                <span className="t">{i.time}</span>
                <span>
                  <strong>{bi(i.title, lang)}</strong>
                  {bi(i.description, lang) && <span className="d">{bi(i.description, lang)}</span>}
                </span>
              </XvStaggerItem>
            ))}
          </XvStagger>
        </div>
      </div>
    </section>
  );
}

// ---------- Corte de honor ----------
export function GalaCourt() {
  const { wedding } = useXv();
  const c = useGalaCopy();
  const groups = (wedding.family?.court ?? []).filter((g) => (g.names ?? []).some((n) => n.trim()));
  return (
    <section id="corte" className="has-branch" aria-labelledby="corte-title">
      <Branch pos="b-br" />
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.court.eyebrow}</p>
          <h2 className="h2" id="corte-title">
            {c.court.title} {c.court.titleEm}
          </h2>
        </XvReveal>
        <XvReveal className="court" delay={0.1} style={groups.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 420 } : undefined}>
          {groups.map((g, i) => (
            <span key={g.id} style={{ display: 'contents' }}>
              {i > 0 && <span className="rule" aria-hidden="true" />}
              <div>
                <h3 className="caps gold">{g.group}</h3>
                <ul>
                  {g.names
                    .filter((n) => n.trim())
                    .map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                </ul>
              </div>
            </span>
          ))}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Galería en arcos (1 a 20 fotos: arco, arco, panorámica…) ----------
export function GalaGallery() {
  const { images, wedding } = useXv();
  const c = useGalaCopy();
  const photos = images.gallery.slice(0, 20);
  const name = honoreeName(wedding);
  const kind = (i: number) => {
    // Bloques de tres: dos arcos y una panorámica; una foto sola o la última impar van panorámicas.
    if (photos.length === 1) return 'wide';
    const pos = i % 3;
    if (pos === 2) return 'wide';
    if (pos === 0 && i === photos.length - 1) return 'wide';
    return 'arch';
  };
  return (
    <section className="tone-emerald" id="galeria" aria-labelledby="gal-title">
      <div className="wrap">
        <XvReveal className="head">
          <p className="caps gold">{c.gallery.eyebrow}</p>
          <h2 className="h2" id="gal-title">
            {c.gallery.title}
          </h2>
        </XvReveal>
        <XvStagger className="gallery">
          {photos.map((src, i) => (
            <XvStaggerItem as="figure" className={kind(i)} key={src}>
              <img src={src} alt={`${name} · ${i + 1}`} loading="lazy" />
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Vestimenta ----------
export function GalaDress() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const dc = wedding.event?.dressCode;
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  const reserved = wedding.xv?.reservedColor;
  const name = honoreeName(wedding);
  return (
    <section className="tone-ivory" id="vestimenta" aria-labelledby="ves-title">
      <div className="wrap center">
        <XvReveal as="p" className="caps gold" id="ves-title">
          {c.dress.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="dress">
          {bi(dc?.style, lang)}
        </XvReveal>
        {desc && (
          <XvReveal as="p" className="muted" style={{ marginTop: 22, maxWidth: '44ch' }}>
            {desc}
          </XvReveal>
        )}
        {colors.length > 0 && (
          <XvStagger className="gems" aria-label={c.dress.colors} style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 76px))` }}>
            {colors.map((hex) => (
              <XvStaggerItem as="span" className="gem" key={hex}>
                <i style={{ background: hex }} />
              </XvStaggerItem>
            ))}
          </XvStagger>
        )}
        {reserved && (
          <XvReveal className="reserve">
            <i aria-hidden="true" style={{ background: reserved.hex }} />
            <p>
              {fill(c.dress.reserved, { color: '\u0000', name })
                .split('\u0000')
                .reduce<React.ReactNode[]>((acc, part, i) => (i === 0 ? [part] : [...acc, <strong key={i} style={{ fontWeight: 600 }}>{bi(reserved.name, lang)}</strong>, part]), [])}
            </p>
          </XvReveal>
        )}
      </div>
    </section>
  );
}

// ---------- Hospedaje ----------
export function GalaStay() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const hotels = (wedding.accommodation?.hotels ?? []).filter((h) => h.name?.trim());
  return (
    <section id="hospedaje" aria-labelledby="hos-title">
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.stay.eyebrow}</p>
          <h2 className="h2" id="hos-title">
            {c.stay.title} {c.stay.titleEm}
          </h2>
        </XvReveal>
        <XvStagger as="ul" className="stay">
          {hotels.map((h) => (
            <XvStaggerItem as="li" key={h.name}>
              <div>
                <h3>{h.name}</h3>
                {bi(h.description, lang) && <p>{bi(h.description, lang)}</p>}
              </div>
              {(h.mapsUrl || h.website) && (
                <a className="tlink caps" href={h.mapsUrl || h.website} target="_blank" rel="noopener">
                  {c.stay.map}
                </a>
              )}
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Nota (niños) ----------
export function GalaNote() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  return (
    <section className="tone-ivory note has-branch" aria-labelledby="nota-title" style={{ paddingBlock: 88 }}>
      <Branch pos="b-br" small />
      <div className="wrap center">
        <XvReveal>
          <Divider style={{ color: '#A98B52' }} />
        </XvReveal>
        <XvReveal as="p" className="caps gold" id="nota-title" style={{ marginTop: 22 }}>
          {c.note.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="display">
          {bi(wedding.adultOnlyEvent?.message, lang)}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Regalos ----------
export function GalaGifts() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const g = wedding.giftRegistry;
  const [hint, setHint] = useState('');
  const bank = g?.bankAccount;
  const clabe = (bank?.clabe || bank?.accountNumber || '').replace(/\s/g, '');
  const grouped = clabe.replace(/(.{4})/g, '$1 ').trim();
  const registries = (g?.registries ?? []).filter((r) => r.name?.trim());
  const copy = () => {
    const fallback = () => {
      const el = document.getElementById('xvg-clabe');
      if (!el) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      setHint(c.gifts.selectHint);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(clabe).then(() => setHint(c.gifts.copied), fallback);
    else fallback();
  };
  return (
    <section id="regalos" className="has-branch" aria-labelledby="reg-title">
      <Branch pos="b-tl" />
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.gifts.eyebrow}</p>
          <h2 className="h2" id="reg-title">
            {c.gifts.title} {c.gifts.titleEm}
          </h2>
          {bi(g?.message, lang) && (
            <p className="muted" style={{ maxWidth: '46ch' }}>
              {bi(g?.message, lang)}
            </p>
          )}
        </XvReveal>
        <XvStagger className="gifts" style={!clabe || registries.length === 0 ? { gridTemplateColumns: '1fr', maxWidth: 560 } : undefined}>
          {clabe && (
            <XvStaggerItem className="gift frame">
              <div className="in">
                <p className="caps gold">{c.gifts.envelopes}</p>
                <h3>{bi(bank?.description, lang) || bank?.bankName}</h3>
                <p className="clabe" id="xvg-clabe">
                  {grouped}
                </p>
                <button className="copy" type="button" onClick={copy}>
                  {c.gifts.copy}
                </button>
                <p className="hint" aria-live="polite">
                  {hint || [bank?.bankName, bank?.accountName].filter(Boolean).join(' · ')}
                </p>
              </div>
            </XvStaggerItem>
          )}
          {registries.map((r) => (
            <XvStaggerItem className="gift frame" key={r.id || r.name}>
              <div className="in">
                <p className="caps gold">{c.gifts.registry}</p>
                <h3>{r.name}</h3>
                {bi(r.description, lang) && <p>{bi(r.description, lang)}</p>}
                {r.url && (
                  <a className="btn line" href={r.url} target="_blank" rel="noopener" style={{ marginTop: 8 }}>
                    {c.gifts.viewRegistry}
                  </a>
                )}
              </div>
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Álbum de la noche ----------
export function GalaAlbum({ guestId }: { guestId?: string | null }) {
  const { wedding, lang, images } = useXv();
  const c = useGalaCopy();
  const [phase, setPhase] = useState<AlbumPhase | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const date = eventDate(wedding);
  const photo = images.slots.album;
  const href = albumHref(wedding.id, lang, guestId, wedding.eventType);
  const hashtag = wedding.couple?.hashtag?.trim();
  return (
    <section className={`album tone-emerald${photo ? '' : ' xvg-nophoto'}`} id="album" aria-labelledby="alb-title">
      <div className="album-grid">
        {photo && (
          <XvReveal as="figure" className="album-photo">
            <img src={photo} alt={c.album.eyebrow} loading="lazy" />
          </XvReveal>
        )}
        <div className="album-body">
          <XvReveal as="p" className="caps gold">
            {c.album.eyebrow}
          </XvReveal>
          <XvReveal as="h2" className="h2" id="alb-title">
            {c.album.title} {c.album.titleEm}
          </XvReveal>
          <XvReveal as="p" className="muted" style={{ maxWidth: '40ch' }}>
            {fill(c.album.text, { name: honoreeName(wedding) })}
          </XvReveal>
          {hashtag && (
            <XvReveal as="p" className="hashtag">
              {hashtag}
            </XvReveal>
          )}
          <XvReveal>
            {phase === 'open' || phase === 'closed' ? (
              <a className="btn line" href={href} data-track-action="album_open">
                {phase === 'open' ? c.album.open : c.album.view}
              </a>
            ) : (
              <span className="btn line" aria-disabled="true" style={{ cursor: 'default' }}>
                {date ? fill(c.album.opensOn, { date: dayMonth(date, lang) }) : c.album.eyebrow}
              </span>
            )}
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Cierre ----------
export function GalaClosing() {
  const { wedding, images } = useXv();
  const c = useGalaCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding).split('·')[0].trim();
  const desk = images.slots.closing;
  const mob = images.slots.closingMobile || images.slots.closing;
  const name = honoreeName(wedding);
  return (
    <footer>
      <div className={`closing${desk || mob ? '' : ' xvg-nophoto'}`}>
        {desk && <img className="c-desk" src={desk} alt={name} loading="lazy" />}
        {mob && <img className="c-mob" src={mob} alt={name} loading="lazy" />}
        <div className="over">
          <XvReveal>
            <Use id="fan" className="fan" />
          </XvReveal>
          <XvReveal as="p" className="caps gold">
            {c.closing.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="big">
            {name}
          </XvReveal>
          <XvReveal>
            <Divider />
          </XvReveal>
          {date && (
            <XvReveal as="p" className="caps muted">
              {`XV · ${romanDate(date)}`}
            </XvReveal>
          )}
        </div>
      </div>
      <div className="foot caps" style={{ fontSize: 11 }}>
        <div className="wrap">
          <span>{[date ? dotDate(date) : '', place].filter(Boolean).join(' · ')}</span>
        </div>
      </div>
    </footer>
  );
}

// ---------- Barra móvil ----------
export function GalaMobileBar({ off }: { off: boolean }) {
  const { wedding, lang, visible } = useXv();
  const c = useGalaCopy();
  const date = eventDate(wedding);
  if (!visible('rsvp')) return null;
  const time = wedding.event?.ceremony?.time || wedding.event?.time;
  return (
    <div className={`mbar${off ? ' off' : ''}`} id="mbar">
      <div>
        <span className="caps muted" style={{ fontSize: 10 }}>
          {[date ? dayMonth(date, lang) : '', time].filter(Boolean).join(' · ')}
        </span>
        <strong>{honoreeName(wedding)} XV</strong>
      </div>
      <a className="btn" href="#confirmar">
        {c.mbar.confirm}
      </a>
    </div>
  );
}
