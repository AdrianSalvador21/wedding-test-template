'use client';

import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { XvEnter, XvReveal, XvStagger, XvStaggerItem } from '../xv/Reveal';
import { albumPhase, type AlbumPhase } from '../../lib/album';
import { buildGoogleCalendarUrl } from '../../lib/calendar';
import { eventUrl } from '../../lib/event-links';
import { albumHref } from '../album/AlbumFab';
import { SITE } from '../../lib/site';
import { fill } from './copy';
import {
  bi,
  dayMonth,
  dotDate,
  eventDate,
  eventPlace,
  fullDate,
  honoreeName,
  hourLabel,
  longDate,
  maisonCopy,
  mapsLinks,
  useMaison,
} from './useMaison';

// Spec 37 — secciones de la invitación Maison. Marcado y clases del prototipo aprobado
// (scratchpad/xv8/index.html); el estilo vive en maison.css bajo .xvm-inv.

export function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

const useCopy = () => {
  const { lang } = useMaison();
  return maisonCopy(lang);
};

// ---------- Nav ----------
export function MaisonNav({ solid }: { solid: boolean }) {
  const { wedding, visible } = useMaison();
  const c = useCopy();
  const links = [
    { key: 'message', href: '#mensaje', label: c.nav.message },
    { key: 'family', href: '#familia', label: c.nav.family },
    { key: 'itinerary', href: '#itinerario', label: c.nav.itinerary },
    { key: 'gallery', href: '#galeria', label: c.nav.gallery },
    { key: 'venues', href: '#lugares', label: c.nav.venues },
    { key: 'gifts', href: '#regalos', label: c.nav.gifts },
  ].filter((l) => visible(l.key));
  return (
    <nav className={`nav${solid ? ' solid' : ''}`} id="nav" aria-label="Secciones">
      <div className="wrap">
        <a className="brand" href="#inicio">
          {honoreeName(wedding)} <em>XV</em>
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

// ---------- Portada ----------
export function MaisonHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang, images } = useMaison();
  const c = useCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding);
  const desk = images.slots.hero;
  const mob = images.slots.heroMobile || images.slots.hero;
  const show = !overlayVisible;
  return (
    <header className={`hero${desk || mob ? '' : ' xvm-nophoto'}`} id="inicio">
      {desk && <img className="img-desk" src={desk} alt={wedding.heroImage?.alt || honoreeName(wedding)} fetchPriority="high" />}
      {mob && <img className={images.slots.heroMobile ? 'img-mob' : 'img-mob xvm-centered'} src={mob} alt={wedding.heroImage?.alt || honoreeName(wedding)} fetchPriority="high" />}
      <div className="hero-bottom">
        <div className="wrap">
          <XvEnter className="head" show={show}>
            <p className="caps">{c.hero.eyebrow}</p>
            <h1 className="hero-name">{honoreeName(wedding)}</h1>
          </XvEnter>
          {(date || place) && (
            <XvEnter className="hero-meta" show={show} delay={0.25}>
              {date && <p className="date">{longDate(date, lang)}</p>}
              {place && <p className="caps">{place}</p>}
            </XvEnter>
          )}
        </div>
      </div>
    </header>
  );
}

// ---------- Mensaje ----------
export function MaisonMessage() {
  const { wedding, lang, images } = useMaison();
  const c = useCopy();
  const msg = wedding.xv?.message;
  if (!msg) return null;
  const quote = bi(msg.quote, lang);
  const photo = images.slots.message;
  return (
    <section className="statement" id="mensaje">
      <div className="wrap center">
        <XvReveal as="p" className="caps">
          {fill(c.message.eyebrow, { name: honoreeName(wedding) })}
        </XvReveal>
        {quote && (
          <XvReveal as="blockquote" style={{ marginTop: 24 }}>
            {quote}
          </XvReveal>
        )}
        <div className={`msg-grid${photo ? '' : ' xvm-nophoto'}`}>
          {photo && (
            <XvReveal as="figure">
              <img src={photo} alt={fill(c.message.eyebrow, { name: honoreeName(wedding) })} loading="lazy" />
            </XvReveal>
          )}
          <XvReveal className="msg-text">
            {msg.paragraphs.map((p, i) => bi(p, lang) && <p key={i}>{bi(p, lang)}</p>)}
            <p className="sign">{honoreeName(wedding)}</p>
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

export function MaisonCountdown() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const date = eventDate(wedding);
  const left = useCountdown(date);
  const calendarUrl = useMemo(
    () => buildGoogleCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  if (!date) return null;
  if (left?.passed) {
    return (
      <section className="count" aria-label={c.countdown.eyebrow}>
        <div className="wrap center">
          <XvReveal as="p" className="serif" style={{ fontSize: 28, lineHeight: 1.2 }}>
            {c.countdown.passed}
          </XvReveal>
        </div>
      </section>
    );
  }
  const units: [keyof NonNullable<typeof left>, string][] = [
    ['d', c.countdown.days],
    ['h', c.countdown.hours],
    ['m', c.countdown.minutes],
    ['s', c.countdown.seconds],
  ];
  return (
    <section className="count" aria-labelledby="faltan" style={{ scrollMarginTop: 64 }}>
      <div className="wrap center">
        <XvReveal as="p" className="caps gray" id="faltan">
          {c.countdown.eyebrow}
        </XvReveal>
        <XvStagger className="countdown">
          {units.map(([u, label]) => (
            <XvStaggerItem key={u}>
              <strong>{left ? left[u] : '—'}</strong>
              <span className="caps gray">{label}</span>
            </XvStaggerItem>
          ))}
        </XvStagger>
        <XvReveal as="a" className="tlink caps" href={calendarUrl} target="_blank" rel="noopener">
          {c.countdown.addToCalendar}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- La celebración ----------
export function MaisonCelebration() {
  const { wedding, lang, images, visible } = useMaison();
  const c = useCopy();
  const ev = wedding.event;
  const date = eventDate(wedding);
  const name = honoreeName(wedding);
  const reserved = wedding.xv?.reservedColor;
  const photo = images.slots.celebration;
  const rows = [
    bi(ev?.ceremonyVenue?.name, lang) && { dt: c.celebration.mass, dd: hourLabel(ev.ceremony?.time, lang), small: bi(ev.ceremonyVenue?.name, lang) },
    bi(ev?.receptionVenue?.name, lang) && { dt: c.celebration.reception, dd: hourLabel(ev.reception?.time, lang), small: bi(ev.receptionVenue?.name, lang) },
    bi(ev?.dressCode?.style, lang) && {
      dt: c.celebration.dress,
      dd: bi(ev.dressCode.style, lang),
      small: reserved ? fill(c.celebration.reservedFor, { color: bi(reserved.name, lang), name }) : '',
    },
  ].filter(Boolean) as { dt: string; dd: string; small: string }[];
  const [day, ...rest] = date ? dayMonth(date, lang).split(' ') : [''];
  return (
    <section className={`spread${photo ? '' : ' xvm-nophoto'}`} id="celebracion" aria-labelledby="cel-title">
      <div className="wrap">
        {photo && (
          <XvReveal as="figure">
            <img src={photo} alt={c.celebration.eyebrow} loading="lazy" />
            {eventPlace(wedding) && <figcaption className="caps figcap">{`${c.celebration.caption} · ${eventPlace(wedding).split('·')[0].trim()}`}</figcaption>}
          </XvReveal>
        )}
        <div className="stack">
          <XvReveal as="p" className="caps">
            {c.celebration.eyebrow}
          </XvReveal>
          {date && (
            <XvReveal as="h2" className="h2" id="cel-title">
              {lang === 'es' ? (
                <>
                  {day} {rest.slice(0, -1).join(' ')} <em>{rest[rest.length - 1]}</em>
                </>
              ) : (
                <>
                  <em>{day}</em> {rest.join(' ')}
                </>
              )}
            </XvReveal>
          )}
          <XvStagger as="dl" className="details">
            {rows.map((r) => (
              <XvStaggerItem key={r.dt}>
                <dt className="caps">{r.dt}</dt>
                <dd>
                  {r.dd}
                  {r.small && <small>{r.small}</small>}
                </dd>
              </XvStaggerItem>
            ))}
          </XvStagger>
          <XvReveal className="actions">
            {visible('rsvp') && (
              <a className="btn caps" href="#confirmar">
                {c.celebration.confirm} <Arrow />
              </a>
            )}
            {visible('venues') && (
              <a className="tlink caps" href="#lugares">
                {c.celebration.venues}
              </a>
            )}
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Familia y padrinos ----------
export function MaisonFamily() {
  const { wedding } = useMaison();
  const c = useCopy();
  const f = wedding.family;
  if (!f) return null;
  const parents = (f.parents ?? []).filter((p) => p.names?.trim());
  const sponsors = (f.sponsors ?? []).filter((s) => s.names?.trim());
  return (
    <section className="stone" id="familia" aria-labelledby="fam-title">
      <div className="wrap center">
        <XvReveal as="p" className="caps">
          {c.family.eyebrow}
        </XvReveal>
        {parents.length > 0 && (
          <XvReveal as="h2" className="h2" id="fam-title" style={{ marginTop: 22, maxWidth: '16ch' }}>
            {c.family.title} <em>{c.family.titleEm}</em>
          </XvReveal>
        )}
        {parents.length > 0 && (
          <XvReveal className="parents" style={parents.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}>
            {parents.map((p) => (
              <div key={p.id}>
                <p className="caps gray">{p.label}</p>
                <p className="serif">{p.names}</p>
              </div>
            ))}
          </XvReveal>
        )}
        {sponsors.length > 0 && (
          <XvStagger as="dl" className="godparents">
            {sponsors.map((s) => (
              <XvStaggerItem key={s.id}>
                <dt className="caps gray">{s.role}</dt>
                <dd>{s.names}</dd>
              </XvStaggerItem>
            ))}
          </XvStagger>
        )}
      </div>
    </section>
  );
}

// ---------- Itinerario ----------
export function MaisonItinerary() {
  const { wedding, lang, images } = useMaison();
  const c = useCopy();
  const items = (wedding.timeline ?? []).filter((i) => bi(i.title, lang));
  const date = eventDate(wedding);
  const photo = images.slots.itinerary;
  return (
    <section className={`itin dark${photo ? '' : ' xvm-nophoto'}`} id="itinerario" aria-labelledby="it-title">
      <div className="wrap">
        {photo && (
          <XvReveal as="figure">
            <img src={photo} alt={c.itinerary.eyebrow} loading="lazy" />
            {date && <figcaption className="caps figcap">{fill(c.itinerary.caption, { date: dayMonth(date, lang) })}</figcaption>}
          </XvReveal>
        )}
        <div className="stack">
          <XvReveal as="p" className="caps gray">
            {c.itinerary.eyebrow}
          </XvReveal>
          <XvReveal as="h2" className="h2" id="it-title">
            {c.itinerary.title} <em>{c.itinerary.titleEm}</em>
          </XvReveal>
          <XvStagger as="ol" className="timeline">
            {items.map((i) => (
              <XvStaggerItem as="li" key={i.id} className={i.isHighlight ? 'key' : undefined}>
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
export function MaisonCourt() {
  const { wedding } = useMaison();
  const c = useCopy();
  const groups = (wedding.family?.court ?? []).filter((g) => (g.names ?? []).some((n) => n.trim()));
  return (
    <section id="corte" aria-labelledby="corte-title">
      <div className="wrap center">
        <XvReveal as="p" className="caps">
          {c.court.eyebrow}
        </XvReveal>
        <XvReveal as="h2" className="h2" id="corte-title" style={{ marginTop: 22 }}>
          {c.court.title} <em>{c.court.titleEm}</em>
        </XvReveal>
        <XvStagger className="court" style={groups.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 520 } : undefined}>
          {groups.map((g) => (
            <XvStaggerItem key={g.id}>
              <h3 className="caps">{g.group}</h3>
              <ul>
                {g.names.filter((n) => n.trim()).map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Galería (1 a 20 fotos) ----------
// Con 6 fotos es exactamente el arreglo del prototipo. Con otra cantidad se arma en bloques de 6
// con el mismo arreglo, y el resto en un bloque de 1 a 5 (maison-extra.css).
const SIX = ['a wide', 'b wide', 'c tall', 'd tall', 'e tall', 'f tall'];
const REST: Record<number, string[]> = {
  1: ['wide'],
  2: ['tall', 'tall'],
  3: ['wide', 'tall', 'tall'],
  4: ['tall', 'tall', 'tall', 'tall'],
  5: ['wide', 'tall', 'tall', 'tall', 'tall'],
};

export function MaisonGallery() {
  const { images, wedding } = useMaison();
  const c = useCopy();
  const photos = images.gallery.slice(0, 20);
  const chunks: string[][] = [];
  for (let i = 0; i < photos.length; i += 6) chunks.push(photos.slice(i, i + 6));
  const name = honoreeName(wedding);
  return (
    <section className="stone" id="galeria" aria-labelledby="gal-title">
      <div className="wrap">
        <XvReveal className="head center">
          <p className="caps">{c.gallery.eyebrow}</p>
          <h2 className="h2" id="gal-title">
            {c.gallery.title} <em>{c.gallery.titleEm}</em>
          </h2>
        </XvReveal>
        {chunks.map((chunk, ci) => {
          const classes = chunk.length === 6 ? SIX : REST[chunk.length];
          return (
            <XvStagger key={ci} className={`gallery${chunk.length === 6 ? '' : ` xvm-g${chunk.length}`}`}>
              {chunk.map((src, i) => (
                <XvStaggerItem as="figure" key={src} className={`${classes[i]} xvm-i${i + 1}`}>
                  <img src={src} alt={`${name} · ${ci * 6 + i + 1}`} loading="lazy" />
                </XvStaggerItem>
              ))}
            </XvStagger>
          );
        })}
      </div>
    </section>
  );
}

// ---------- Lugares ----------
export function MaisonVenues() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const ev = wedding.event;
  const venues = [
    bi(ev?.ceremonyVenue?.name, lang) && { key: 'mass', label: c.venues.mass, time: ev.ceremony?.time, v: ev.ceremonyVenue },
    bi(ev?.receptionVenue?.name, lang) && { key: 'reception', label: c.venues.reception, time: ev.reception?.time, v: ev.receptionVenue },
  ].filter(Boolean) as { key: string; label: string; time?: string; v: NonNullable<typeof ev.receptionVenue> }[];
  return (
    <section id="lugares" aria-labelledby="lug-title">
      <div className="wrap">
        <XvReveal className="head center">
          <p className="caps">{c.venues.eyebrow}</p>
          <h2 className="h2" id="lug-title">
            {c.venues.title} <em>{c.venues.titleEm}</em>
          </h2>
        </XvReveal>
        <XvStagger className="venues" style={venues.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}>
          {venues.map(({ key, label, time, v }) => {
            const links = mapsLinks(v, lang);
            return (
              <XvStaggerItem as="article" className="venue" key={key}>
                <p className="caps gray">{label}</p>
                {time && <p className="hour">{time}</p>}
                <h3>{bi(v.name, lang)}</h3>
                {v.address && <p>{v.address}</p>}
                <div className="actions" style={{ marginTop: 8 }}>
                  <a className="btn ghost caps" href={links.maps} target="_blank" rel="noopener">
                    {c.venues.maps} <Arrow />
                  </a>
                  <a className="tlink caps" href={links.waze} target="_blank" rel="noopener">
                    {c.venues.waze}
                  </a>
                </div>
              </XvStaggerItem>
            );
          })}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Vestimenta ----------
export function MaisonDress() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const dc = wedding.event?.dressCode;
  const style = bi(dc?.style, lang);
  const words = style.split(' ');
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  const reserved = wedding.xv?.reservedColor;
  return (
    <section className="stone" id="vestimenta" aria-labelledby="ves-title">
      <div className="wrap center">
        <XvReveal as="p" className="caps" id="ves-title">
          {c.dress.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="dress-type">
          {words.length > 1 ? (
            <>
              {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
            </>
          ) : (
            style
          )}
        </XvReveal>
        {desc && (
          <XvReveal as="p" className="gray" style={{ marginTop: 24, maxWidth: '44ch' }}>
            {desc}
          </XvReveal>
        )}
        {colors.length > 0 && (
          <XvStagger className="swatches" aria-label={c.dress.colors} style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 72px))` }}>
            {colors.map((hex) => (
              <XvStaggerItem as="span" className="swatch" key={hex}>
                <i style={{ background: hex }} />
              </XvStaggerItem>
            ))}
          </XvStagger>
        )}
        {reserved && (
          <XvReveal className="reserved">
            <i aria-hidden="true" style={{ background: reserved.hex }} />
            <p>
              {fill(c.dress.reserved, { color: '\u0000', name: honoreeName(wedding) })
                .split('\u0000')
                .reduce<React.ReactNode[]>((acc, part, i) => (i === 0 ? [part] : [...acc, <strong key={i} style={{ fontWeight: 500 }}>{bi(reserved.name, lang)}</strong>, part]), [])}
            </p>
          </XvReveal>
        )}
      </div>
    </section>
  );
}

// ---------- Hospedaje ----------
export function MaisonStay() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const hotels = (wedding.accommodation?.hotels ?? []).filter((h) => h.name?.trim());
  return (
    <section id="hospedaje" aria-labelledby="hos-title">
      <div className="wrap">
        <XvReveal className="head center">
          <p className="caps">{c.stay.eyebrow}</p>
          <h2 className="h2" id="hos-title">
            {c.stay.title} <em>{c.stay.titleEm}</em>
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
export function MaisonNote() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const message = bi(wedding.adultOnlyEvent?.message, lang);
  // El prototipo pone la segunda oración en cursiva.
  const cut = message.search(/\.\s+\S/);
  const first = cut > 0 ? message.slice(0, cut + 1) : message;
  const second = cut > 0 ? message.slice(cut + 1).trim() : '';
  return (
    <section className="note dark" aria-labelledby="nota-title">
      <div className="wrap center">
        <XvReveal as="p" className="caps gray" id="nota-title">
          {c.note.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="serif">
          {first} {second && <em>{second}</em>}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Regalos ----------
export function MaisonGifts() {
  const { wedding, lang } = useMaison();
  const c = useCopy();
  const g = wedding.giftRegistry;
  const [hint, setHint] = useState('');
  const bank = g?.bankAccount;
  const clabe = (bank?.clabe || bank?.accountNumber || '').replace(/\s/g, '');
  const grouped = clabe.replace(/(.{4})/g, '$1 ').trim();
  const registries = (g?.registries ?? []).filter((r) => r.name?.trim());
  const copy = () => {
    const fallback = () => {
      const el = document.getElementById('xvm-clabe');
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
    <section id="regalos" aria-labelledby="reg-title">
      <div className="wrap">
        <XvReveal className="head center">
          <p className="caps">{c.gifts.eyebrow}</p>
          <h2 className="h2" id="reg-title">
            {c.gifts.title} <em>{c.gifts.titleEm}</em>
          </h2>
          {bi(g?.message, lang) && (
            <p className="gray" style={{ maxWidth: '46ch' }}>
              {bi(g?.message, lang)}
            </p>
          )}
        </XvReveal>
        <XvStagger className="gifts" style={!clabe || registries.length === 0 ? { gridTemplateColumns: '1fr', maxWidth: 620, marginInline: 'auto' } : undefined}>
          {clabe && (
            <XvStaggerItem className="gift">
              <p className="caps gray">{c.gifts.envelopes}</p>
              <h3>{bi(bank?.description, lang) || bank?.bankName}</h3>
              <div className="clabe-row">
                <span className="clabe" id="xvm-clabe">
                  {grouped}
                </span>
                <button className="copy" type="button" onClick={copy}>
                  {c.gifts.copy}
                </button>
              </div>
              <p className="hint" aria-live="polite">
                {hint || [bank?.bankName, bank?.accountName].filter(Boolean).join(' · ')}
              </p>
            </XvStaggerItem>
          )}
          {registries.map((r) => (
            <XvStaggerItem className="gift" key={r.id || r.name}>
              <p className="caps gray">{c.gifts.registry}</p>
              <h3>{r.name}</h3>
              {bi(r.description, lang) && <p>{bi(r.description, lang)}</p>}
              {r.url && (
                <a className="btn ghost caps" href={r.url} target="_blank" rel="noopener" style={{ alignSelf: 'flex-start' }}>
                  {c.gifts.viewRegistry} <Arrow />
                </a>
              )}
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Álbum de la noche ----------
export function MaisonAlbum({ guestId }: { guestId?: string | null }) {
  const { wedding, lang, images } = useMaison();
  const c = useCopy();
  const [phase, setPhase] = useState<AlbumPhase | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const date = eventDate(wedding);
  const name = honoreeName(wedding);
  const photo = images.slots.album;
  const href = albumHref(wedding.id, lang, guestId, wedding.eventType);
  const hashtag = wedding.couple?.hashtag?.trim();
  return (
    <section className={`album dark${photo ? '' : ' xvm-nophoto'}`} id="album" aria-labelledby="alb-title">
      <div className="album-grid">
        {photo && (
          <XvReveal as="figure" style={{ margin: 0 }}>
            <img src={photo} alt={c.album.eyebrow} loading="lazy" />
          </XvReveal>
        )}
        <div className="stack">
          <XvReveal as="p" className="caps gray">
            {c.album.eyebrow}
          </XvReveal>
          <XvReveal as="h2" className="h2" id="alb-title">
            {c.album.title} <em>{c.album.titleEm}</em>
          </XvReveal>
          <XvReveal as="p" className="gray" style={{ maxWidth: '40ch' }}>
            {fill(c.album.text, { name })}
          </XvReveal>
          {hashtag && (
            <XvReveal as="p" className="hashtag">
              {hashtag}
            </XvReveal>
          )}
          <XvReveal style={{ alignSelf: 'flex-start' }}>
            {phase === 'open' || phase === 'closed' ? (
              <a className="btn light caps" href={href} data-track-action="album_open">
                {phase === 'open' ? c.album.open : c.album.view} <Arrow />
              </a>
            ) : (
              <span className="btn light caps" aria-disabled="true" style={{ cursor: 'default' }}>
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
export function MaisonClosing() {
  const { wedding, lang, images } = useMaison();
  const c = useCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding);
  const desk = images.slots.closing;
  const mob = images.slots.closingMobile || images.slots.closing;
  const name = honoreeName(wedding);
  return (
    <footer>
      <div className={`closing${desk || mob ? '' : ' xvm-nophoto'}`}>
        {desk && <img className="c-desk" src={desk} alt={name} loading="lazy" />}
        {mob && <img className="c-mob" src={mob} alt={name} loading="lazy" />}
        <div className="over">
          <div className="wrap">
            <XvReveal as="p" className="caps">
              {c.closing.eyebrow}
            </XvReveal>
            <XvReveal as="p" className="big">
              {name} <em>XV</em>
            </XvReveal>
          </div>
        </div>
      </div>
      <div className="foot caps">
        <div className="wrap">
          <span>{[date ? dotDate(date) : '', place.split('·')[0].trim()].filter(Boolean).join(' · ')}</span>
          <a href={`${SITE.url}/?src=invitacion`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
            {c.closing.poweredBy}
          </a>
          <a href={`${SITE.url}/aviso-de-privacidad`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
            {lang === 'en' ? 'Privacy' : 'Privacidad'}
          </a>
        </div>
      </div>
    </footer>
  );
}

// ---------- Barra móvil ----------
export function MaisonMobileBar({ off }: { off: boolean }) {
  const { wedding, lang, visible } = useMaison();
  const c = useCopy();
  const date = eventDate(wedding);
  if (!visible('rsvp')) return null;
  const time = wedding.event?.ceremony?.time || wedding.event?.time;
  return (
    <div className={`mbar${off ? ' off' : ''}`} id="mbar">
      <div>
        <span className="caps gray">{[date ? dayMonth(date, lang) : '', time].filter(Boolean).join(' · ')}</span>
        <strong>{honoreeName(wedding)} XV</strong>
      </div>
      <a className="btn caps" href="#confirmar">
        {c.mbar.confirm}
      </a>
    </div>
  );
}

export { fullDate };
