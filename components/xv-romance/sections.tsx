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
import { bi, dayMonth, eventDate, eventPlace, fill, fullDate, honoreeName, longDateDe, mapsLinks } from '../xv/format';
import { ROMANCE_COPY } from './copy';
import { SEAL_PATH } from './seal';

// Spec 38 — secciones de la invitación Romance. Marcado y clases del prototipo aprobado (v3,
// scratchpad/xvr/v3.html); el estilo vive en romance.css bajo .xvr-inv.

export const useRomanceCopy = () => ROMANCE_COPY[useXv().lang];

// Sello de lacre con la inicial de la quinceañera (firma de Romance).
export function Seal({ initial, className }: { initial: string; className?: string }) {
  return (
    <svg className={className ?? 'seal'} viewBox="0 0 120 120" aria-hidden="true">
      <path d={SEAL_PATH} fill="#8A3D47" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="#6E2C36" strokeWidth="1.4" />
      <circle cx="60" cy="60" r="34" fill="none" stroke="#A65762" strokeWidth=".8" opacity=".7" />
      <text x="60" y="76" textAnchor="middle" fontFamily="var(--xvr-script), 'Pinyon Script', cursive" fontSize="48" fill="#F2D9D6">
        {initial}
      </text>
    </svg>
  );
}

export const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
    <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const Plus = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
    <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

// "Etiqueta rigurosa" → "Etiqueta <em>rigurosa</em>"
function lastItalic(text: string) {
  const words = text.trim().split(' ');
  if (words.length < 2) return <>{text}</>;
  return (
    <>
      {words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em>
    </>
  );
}

// ---------- Nav ----------
export function RomanceNav() {
  const { wedding, visible } = useXv();
  const c = useRomanceCopy();
  const links = [
    { key: 'message', href: '#mensaje', label: c.nav.message },
    { key: 'celebration', href: '#celebracion', label: c.nav.celebration },
    { key: 'family', href: '#familia', label: c.nav.family },
    { key: 'itinerary', href: '#itinerario', label: c.nav.itinerary },
    { key: 'gallery', href: '#galeria', label: c.nav.gallery },
    { key: 'gifts', href: '#regalos', label: c.nav.gifts },
  ].filter((l) => visible(l.key));
  return (
    <nav className="nav" aria-label="Secciones">
      <div className="wrap">
        <a className="brand" href="#inicio">
          {honoreeName(wedding)}
        </a>
        <div className="nav-links">
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        {visible('rsvp') ? (
          <a className="confirm" href="#confirmar">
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
export function RomanceHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang, images } = useXv();
  const c = useRomanceCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding).replace(/\s*·\s*/g, ', ');
  const desk = images.slots.hero || images.slots.heroMobile;
  const mob = images.slots.heroMobile || images.slots.hero;
  const name = honoreeName(wedding);
  const show = !overlayVisible;
  const ev = wedding.event;
  return (
    <header className={`hero${desk || mob ? '' : ' xvr-nophoto'}`} id="inicio">
      <div className="hero-photo">
        <picture>
          {mob && desk && mob !== desk && <source media="(max-width: 899px)" srcSet={mob} />}
          {(desk || mob) && <img src={desk || mob} alt={wedding.heroImage?.alt || name} fetchPriority="high" />}
        </picture>
      </div>
      <div className="hero-text">
        <XvEnter show={show}>
          <Seal initial={name.charAt(0).toUpperCase()} className="seal hero-seal" />
        </XvEnter>
        <XvEnter as="p" className="sc" show={show} delay={0.1}>
          {c.hero.eyebrow}
        </XvEnter>
        <XvEnter as="h1" className="hero-name" show={show} delay={0.2}>
          {name}
        </XvEnter>
        {date && (
          <XvEnter as="p" className="hero-date" show={show} delay={0.3}>
            {longDateDe(date, lang)}
          </XvEnter>
        )}
        {place && (
          <XvEnter as="p" className="hero-place" show={show} delay={0.4}>
            {place}
          </XvEnter>
        )}
        {(ev?.ceremony?.time || ev?.reception?.time) && (
          <XvEnter as="p" className="hero-times sc" show={show} delay={0.5}>
            {bi(ev.ceremonyVenue?.name, lang) && ev.ceremony?.time && <span>{`${c.celebration.mass.split(' ')[0]} · ${ev.ceremony.time}`}</span>}
            {bi(ev.receptionVenue?.name, lang) && ev.reception?.time && <span>{`${c.celebration.reception} · ${ev.reception.time}`}</span>}
          </XvEnter>
        )}
      </div>
    </header>
  );
}

// ---------- Mensaje ----------
export function RomanceMessage() {
  const { wedding, lang, images } = useXv();
  const c = useRomanceCopy();
  const msg = wedding.xv?.message;
  if (!msg) return null;
  const photo = images.slots.message;
  const name = honoreeName(wedding);
  const quote = bi(msg.quote, lang);
  // La segunda mitad de la cita va en cursiva rosa, como en el prototipo.
  const cut = quote.lastIndexOf(' con ');
  return (
    <section id="mensaje" aria-labelledby="msg-title">
      <div className={`wrap msg-grid${photo ? '' : ' xvr-nophoto'}`}>
        {photo && (
          <XvReveal as="figure" className="msg-photo">
            <img src={photo} alt={fill(c.message.eyebrow, { name })} loading="lazy" />
          </XvReveal>
        )}
        <div className="msg-text">
          <XvReveal as="p" className="sc" id="msg-title">
            {fill(c.message.eyebrow, { name })}
          </XvReveal>
          {quote && (
            <XvReveal as="p" className="quote">
              {cut > 0 ? (
                <>
                  {quote.slice(0, cut + 5)}
                  <em>{quote.slice(cut + 5)}</em>
                </>
              ) : (
                quote
              )}
            </XvReveal>
          )}
          <XvReveal as="p" className="body">
            {msg.paragraphs.map((p) => bi(p, lang)).filter(Boolean).join(' ')}
          </XvReveal>
          <XvReveal as="p" className="sign">
            {name}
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

export function RomanceCountdown() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const date = eventDate(wedding);
  const left = useCountdown(date);
  const calendarUrl = useMemo(
    () => buildGoogleCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' })),
    [wedding, lang]
  );
  if (!date) return null;
  const units: ['d' | 'h' | 'm' | 's', string][] = [
    ['d', c.countdown.days],
    ['h', c.countdown.hours],
    ['m', c.countdown.minutes],
    ['s', c.countdown.seconds],
  ];
  return (
    <section className="tone-wine" aria-labelledby="faltan">
      <div className="wrap count-wrap">
        {left?.passed ? (
          <XvReveal as="p" className="faltan">
            {c.countdown.passed}
          </XvReveal>
        ) : (
          <>
            <XvReveal as="p" className="faltan" id="faltan">
              {c.countdown.eyebrow}
            </XvReveal>
            <XvStagger className="count">
              {units.map(([u, label]) => (
                <XvStaggerItem key={u}>
                  <strong>{left ? left[u] : '—'}</strong>
                  <span>{label}</span>
                </XvStaggerItem>
              ))}
            </XvStagger>
            <XvReveal
              as="a"
              className="sc"
              style={{ color: 'var(--on-wine)', borderBottom: '1px solid var(--line-wine)', paddingBottom: 3, textDecoration: 'none' }}
              href={calendarUrl}
              target="_blank"
              rel="noopener"
            >
              {c.countdown.addToCalendar}
            </XvReveal>
          </>
        )}
      </div>
    </section>
  );
}

// ---------- La celebración ----------
export function RomanceCelebration() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const ev = wedding.event;
  const date = eventDate(wedding);
  const dress = bi(ev?.dressCode?.style, lang);
  const venues = [
    bi(ev?.ceremonyVenue?.name, lang) && { key: 'mass', label: c.celebration.mass, time: ev.ceremony?.time, v: ev.ceremonyVenue },
    bi(ev?.receptionVenue?.name, lang) && { key: 'reception', label: c.celebration.reception, time: ev.reception?.time, v: ev.receptionVenue },
  ].filter(Boolean) as { key: string; label: string; time?: string; v: NonNullable<typeof ev.receptionVenue> }[];
  const [day, ...rest] = date ? dayMonth(date, lang).split(' ') : [''];
  return (
    <section id="celebracion" aria-labelledby="cel-title">
      <div className="wrap split">
        <XvReveal className="head">
          <p className="sc">{c.celebration.eyebrow}</p>
          {date && (
            <h2 className="h2" id="cel-title">
              {lang === 'es' ? (
                <>
                  {day} <em>{rest.join(' ')}</em>
                </>
              ) : (
                <>
                  <em>{day}</em> {rest.join(' ')}
                </>
              )}
            </h2>
          )}
          <p className="muted" style={{ maxWidth: '36ch' }}>
            {dress ? fill(c.celebration.lead, { dress }) : c.celebration.leadNoDress}
          </p>
        </XvReveal>
        <div className="body">
          {venues.map(({ key, label, time, v }) => {
            const links = mapsLinks(v, lang);
            return (
              <XvReveal as="article" className="venue" key={key}>
                <p className="sc">{label}</p>
                {time && <p className="time">{time}</p>}
                <h3>{bi(v.name, lang)}</h3>
                {v.address && <p>{v.address}</p>}
                <div className="acts">
                  <a className="btn line" href={links.maps} target="_blank" rel="noopener">
                    {c.celebration.directions}
                  </a>
                  <a className="tlink" href={links.waze} target="_blank" rel="noopener">
                    {c.venues.waze}
                  </a>
                </div>
              </XvReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------- Banda a sangre (entre la celebración y la familia) ----------
export function RomanceBand() {
  const { images, wedding } = useXv();
  const src = images.slots.band;
  if (!src) return null;
  return (
    <XvReveal as="figure" className="band">
      <img src={src} alt={honoreeName(wedding)} loading="lazy" style={{ objectPosition: '40% 50%' }} />
    </XvReveal>
  );
}

// ---------- Familia y padrinos ----------
export function RomanceFamily() {
  const { wedding } = useXv();
  const c = useRomanceCopy();
  const f = wedding.family;
  if (!f) return null;
  const parents = (f.parents ?? []).filter((p) => p.names?.trim());
  const sponsors = (f.sponsors ?? []).filter((s) => s.names?.trim());
  return (
    <section className="tone-blush" id="familia" aria-labelledby="fam-title">
      <div className="wrap fam">
        <XvReveal as="p" className="sc">
          {c.family.eyebrow}
        </XvReveal>
        {parents.length > 0 && (
          <XvReveal as="h2" className="parents" id="fam-title">
            {parents.map((p, i) => (
              <span key={p.id}>
                {i > 0 && <em> &amp; </em>}
                {p.names}
              </span>
            ))}
          </XvReveal>
        )}
        {sponsors.length > 0 && (
          <XvStagger as="dl" className="godparents">
            {sponsors.map((s) => (
              <XvStaggerItem key={s.id}>
                <dt>{s.role}</dt>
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
export function RomanceItinerary() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const items = (wedding.timeline ?? []).filter((i) => bi(i.title, lang));
  return (
    <section className="tone-wine" id="itinerario" aria-labelledby="it-title">
      <div className="wrap split">
        <XvReveal className="head">
          <p className="sc">{c.itinerary.eyebrow}</p>
          <h2 className="h2" id="it-title">
            {c.itinerary.title} <em>{c.itinerary.titleEm}</em>
          </h2>
        </XvReveal>
        <XvStagger as="ol" className="body steps">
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
    </section>
  );
}

// ---------- Corte de honor ----------
export function RomanceCourt() {
  const { wedding } = useXv();
  const c = useRomanceCopy();
  const groups = (wedding.family?.court ?? []).filter((g) => (g.names ?? []).some((n) => n.trim()));
  return (
    <section id="corte" aria-labelledby="corte-title">
      <div className="wrap centered">
        <XvReveal className="head center">
          <p className="sc">{c.court.eyebrow}</p>
          <h2 className="h2" id="corte-title">
            {c.court.title} <em>{c.court.titleEm}</em>
          </h2>
        </XvReveal>
        <XvStagger className="court court-c" style={groups.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 420 } : undefined}>
          {groups.map((g) => (
            <XvStaggerItem key={g.id}>
              <h3>{g.group}</h3>
              <ul>
                {g.names
                  .filter((n) => n.trim())
                  .map((n) => (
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

// ---------- Galería (bloques de 4 con el arreglo del prototipo) ----------
export function RomanceGallery() {
  const { images, wedding } = useXv();
  const c = useRomanceCopy();
  const photos = images.gallery.slice(0, 20);
  const chunks: string[][] = [];
  for (let i = 0; i < photos.length; i += 4) chunks.push(photos.slice(i, i + 4));
  const name = honoreeName(wedding);
  return (
    <section className="tone-blush" id="galeria" aria-labelledby="gal-title">
      <div className="wrap">
        <XvReveal className="head">
          <p className="sc">{c.gallery.eyebrow}</p>
          <h2 className="h2" id="gal-title">
            {c.gallery.title} <em>{c.gallery.titleEm}</em>
          </h2>
        </XvReveal>
        {chunks.map((chunk, ci) => (
          <XvStagger key={ci} className={`gallery${chunk.length === 4 ? '' : ` xvr-g${chunk.length}`}`}>
            {chunk.map((src, i) => (
              <XvStaggerItem as="figure" className={chunk.length === 4 ? ['a', 'b', 'c', 'd'][i] : i === 0 && chunk.length === 1 ? 'a' : 'b'} key={src}>
                <img src={src} alt={`${name} · ${ci * 4 + i + 1}`} loading="lazy" />
              </XvStaggerItem>
            ))}
          </XvStagger>
        ))}
      </div>
    </section>
  );
}

// ---------- Vestimenta ----------
export function RomanceDress() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const dc = wedding.event?.dressCode;
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  const reserved = wedding.xv?.reservedColor;
  const name = honoreeName(wedding);
  return (
    <section id="vestimenta" aria-labelledby="ves-title">
      <div className="wrap centered">
        <XvReveal className="head center">
          <p className="sc" id="ves-title">
            {c.dress.eyebrow}
          </p>
          <p className="dress">{lastItalic(bi(dc?.style, lang))}</p>
          {desc && (
            <p className="muted" style={{ fontSize: 20, maxWidth: '40ch' }}>
              {desc}
            </p>
          )}
        </XvReveal>
        <div className="dress-body">
          {colors.length > 0 && (
            <XvStagger className="swatches swatches-c" aria-label={c.dress.colors}>
              {colors.map((hex) => (
                <XvStaggerItem as="span" className="swatch" key={hex}>
                  <i style={{ background: hex }} />
                </XvStaggerItem>
              ))}
            </XvStagger>
          )}
          {reserved && (
            <XvReveal as="p" className="reserved reserved-c">
              <i aria-hidden="true" style={{ background: reserved.hex }} />
              <span>
                {fill(c.dress.reserved, { color: '\u0000', name })
                  .split('\u0000')
                  .reduce<React.ReactNode[]>((acc, part, i) => (i === 0 ? [part] : [...acc, <strong key={i}>{bi(reserved.name, lang)}</strong>, part]), [])}
              </span>
            </XvReveal>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Hospedaje ----------
export function RomanceStay() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const hotels = (wedding.accommodation?.hotels ?? []).filter((h) => h.name?.trim());
  return (
    <section className="tone-blush" id="hospedaje" aria-labelledby="hos-title">
      <div className="wrap split">
        <XvReveal className="head">
          <p className="sc">{c.stay.eyebrow}</p>
          <h2 className="h2" id="hos-title">
            {c.stay.title} <em>{c.stay.titleEm}</em>
          </h2>
        </XvReveal>
        <XvStagger as="ul" className="body stay">
          {hotels.map((h) => (
            <XvStaggerItem as="li" key={h.name}>
              <div>
                <h3>{h.name}</h3>
                {bi(h.description, lang) && <p>{bi(h.description, lang)}</p>}
              </div>
              {(h.mapsUrl || h.website) && (
                <a className="tlink" href={h.mapsUrl || h.website} target="_blank" rel="noopener">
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

// ---------- Nota (niños): banda con foto y la frase encima ----------
export function RomanceNote() {
  const { wedding, lang, images } = useXv();
  const c = useRomanceCopy();
  const message = bi(wedding.adultOnlyEvent?.message, lang);
  const cut = message.search(/\.\s+\S/);
  const first = cut > 0 ? message.slice(0, cut + 1) : message;
  const second = cut > 0 ? message.slice(cut + 1).trim() : '';
  const photo = images.slots.note;
  if (!photo) {
    return (
      <section className="tone-wine" aria-labelledby="nota-title">
        <div className="wrap">
          <XvReveal as="p" className="sc" id="nota-title" style={{ marginBottom: 18 }}>
            {c.note.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="quote" style={{ color: 'var(--on-wine)', maxWidth: '24ch' }}>
            {first} {second && <em style={{ color: 'var(--rose-soft)' }}>{second}</em>}
          </XvReveal>
        </div>
      </section>
    );
  }
  return (
    <section className="note-band" aria-labelledby="nota-title" style={{ padding: 0 }}>
      <img src={photo} alt={honoreeName(wedding)} loading="lazy" />
      <div className="over">
        <div className="wrap">
          <XvReveal as="p" className="sc" id="nota-title">
            {c.note.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="n">
            {first} {second && <em>{second}</em>}
          </XvReveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Regalos ----------
export function RomanceGifts() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const g = wedding.giftRegistry;
  const [hint, setHint] = useState('');
  const bank = g?.bankAccount;
  const clabe = (bank?.clabe || bank?.accountNumber || '').replace(/\s/g, '');
  const grouped = clabe.replace(/(.{4})/g, '$1 ').trim();
  const registries = (g?.registries ?? []).filter((r) => r.name?.trim());
  const copy = () => {
    const fallback = () => {
      const el = document.getElementById('xvr-clabe');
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
    <section className="tone-blush" id="regalos" aria-labelledby="reg-title">
      <div className="wrap centered">
        <XvReveal className="head center">
          <p className="sc">{c.gifts.eyebrow}</p>
          <h2 className="h2" id="reg-title">
            {c.gifts.title} <em>{c.gifts.titleEm}</em>
          </h2>
          {bi(g?.message, lang) && (
            <p className="muted" style={{ maxWidth: '46ch' }}>
              {bi(g?.message, lang)}
            </p>
          )}
        </XvReveal>
        <XvStagger className="gifts gifts-c" style={!clabe || registries.length === 0 ? { gridTemplateColumns: '1fr', maxWidth: 520 } : undefined}>
          {clabe && (
            <XvStaggerItem className="gift">
              <p className="sc">{c.gifts.envelopes}</p>
              <h3>{bi(bank?.description, lang) || bank?.bankName}</h3>
              <p className="clabe" id="xvr-clabe">
                {grouped}
              </p>
              <button className="copy" type="button" onClick={copy}>
                {c.gifts.copy}
              </button>
              <p className="hint muted" aria-live="polite">
                {hint || [bank?.bankName, bank?.accountName].filter(Boolean).join(' · ')}
              </p>
            </XvStaggerItem>
          )}
          {registries.map((r) => (
            <XvStaggerItem className="gift" key={r.id || r.name}>
              <p className="sc">{c.gifts.registry}</p>
              <h3>{r.name}</h3>
              {bi(r.description, lang) && <p>{bi(r.description, lang)}</p>}
              {r.url && (
                <a className="btn line" href={r.url} target="_blank" rel="noopener" style={{ marginTop: 6 }}>
                  {c.gifts.viewRegistry}
                </a>
              )}
            </XvStaggerItem>
          ))}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Álbum (banda con texto) ----------
export function RomanceAlbum({ guestId }: { guestId?: string | null }) {
  const { wedding, lang, images } = useXv();
  const c = useRomanceCopy();
  const [phase, setPhase] = useState<AlbumPhase | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const date = eventDate(wedding);
  const photo = images.slots.album;
  const href = albumHref(wedding.id, lang, guestId, wedding.eventType);
  const hashtag = wedding.couple?.hashtag?.trim();
  return (
    <section className={`album${photo ? '' : ' xvr-nophoto'}`} id="album" aria-labelledby="alb-title" style={{ padding: 0 }}>
      {photo && <img src={photo} alt={c.album.eyebrow} loading="lazy" />}
      <div className="over">
        <div className="wrap">
          <XvReveal as="p" className="sc">
            {c.album.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="hashtag" id="alb-title">
            {hashtag || `${c.album.title} ${c.album.titleEm}`}
          </XvReveal>
          <XvReveal as="p" style={{ maxWidth: '44ch', color: '#F6E6E1' }}>
            {fill(c.album.text, { name: honoreeName(wedding) })}
          </XvReveal>
          <XvReveal>
            {phase === 'open' || phase === 'closed' ? (
              <a className="btn" href={href} data-track-action="album_open" style={{ cursor: 'pointer' }}>
                {phase === 'open' ? c.album.open : c.album.view}
              </a>
            ) : (
              <span className="btn" aria-disabled="true">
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
export function RomanceClosing() {
  const { wedding, lang } = useXv();
  const c = useRomanceCopy();
  const date = eventDate(wedding);
  const name = honoreeName(wedding);
  const place = eventPlace(wedding);
  return (
    <footer>
      <div className="closing">
        <XvReveal>
          <Seal initial={name.charAt(0).toUpperCase()} />
        </XvReveal>
        <XvReveal as="p" className="sc">
          {c.closing.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="script">
          {name}
        </XvReveal>
        {date && (
          <XvReveal as="p" className="muted" style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 24 }}>
            {fullDate(date, lang)}
          </XvReveal>
        )}
      </div>
      <div className="foot">
        <div className="wrap">
          <span>{place}</span>
        </div>
      </div>
    </footer>
  );
}

// ---------- Barra móvil ----------
export function RomanceMobileBar({ off }: { off: boolean }) {
  const { wedding, lang, visible } = useXv();
  const c = useRomanceCopy();
  const date = eventDate(wedding);
  if (!visible('rsvp')) return null;
  const time = wedding.event?.ceremony?.time || wedding.event?.time;
  return (
    <div className={`mbar${off ? ' off' : ''}`} id="mbar">
      <div>
        <span>{[date ? dayMonth(date, lang) : '', time].filter(Boolean).join(' · ')}</span>
        <strong>{honoreeName(wedding)}</strong>
      </div>
      <a className="btn" href="#confirmar">
        {c.mbar.confirm}
      </a>
    </div>
  );
}
