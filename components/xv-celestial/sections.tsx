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
import { bi, dayMonth, dotDate, eventDate, eventPlace, fill, honoreeName, longDateDe, mapsLinks } from '../xv/format';
import { CELESTIAL_COPY } from './copy';

// Spec 38 — secciones de la invitación Celestial. Marcado y clases del prototipo aprobado (v3,
// scratchpad/xvc/v3.html); el estilo vive en celestial.css bajo .xvc-inv.

export const useCelestialCopy = () => CELESTIAL_COPY[useXv().lang];

// Estrella de cuatro puntas, luna creciente y luna llena (firmas de Celestial).
export const Spark = ({ className = 'spark', style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z" />
  </svg>
);

export const Crescent = ({ className = 'moon' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.1" d="M20 4a12 12 0 1 0 8 19.5A10 10 0 0 1 20 4Z" />
  </svg>
);

export const FullMoon = ({ className = 'moon' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <circle cx="13" cy="13" r="1.6" fill="currentColor" opacity=".35" />
    <circle cx="19" cy="19" r="2.2" fill="currentColor" opacity=".25" />
  </svg>
);

export const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: 16, height: 16, flex: 'none' }}>
    <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const Plus = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: 16, height: 16, flex: 'none' }}>
    <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

// ---------- Nav ----------
export function CelestialNav({ solid }: { solid: boolean }) {
  const { wedding, visible } = useXv();
  const c = useCelestialCopy();
  const links = [
    { key: 'message', href: '#mensaje', label: c.nav.message },
    { key: 'celebration', href: '#celebracion', label: c.nav.celebration },
    { key: 'family', href: '#familia', label: c.nav.family },
    { key: 'itinerary', href: '#itinerario', label: c.nav.itinerary },
    { key: 'gallery', href: '#galeria', label: c.nav.gallery },
    { key: 'gifts', href: '#regalos', label: c.nav.gifts },
  ].filter((l) => visible(l.key));
  return (
    <nav className={`nav${solid ? ' solid' : ''}`} aria-label="Secciones">
      <div className="wrap">
        <a className="brand" href="#inicio">
          {honoreeName(wedding)}
        </a>
        <div className="nav-links caps" style={{ fontSize: 11 }}>
          {links.map((l) => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        {visible('rsvp') ? (
          <a className="caps confirm" href="#confirmar" style={{ fontSize: 11 }}>
            {c.nav.confirm}
          </a>
        ) : (
          <span />
        )}
      </div>
    </nav>
  );
}

// ---------- Portada a sangre ----------
export function CelestialHero({ overlayVisible }: { overlayVisible: boolean }) {
  const { wedding, lang, images } = useXv();
  const c = useCelestialCopy();
  const date = eventDate(wedding);
  const place = eventPlace(wedding);
  const desk = images.slots.hero || images.slots.heroMobile;
  const mob = images.slots.heroMobile || images.slots.hero;
  const name = honoreeName(wedding);
  const alt = wedding.heroImage?.alt || name;
  const show = !overlayVisible;
  const ev = wedding.event;
  return (
    <header className={`hero${desk || mob ? '' : ' xvc-nophoto'}`} id="inicio">
      {desk && <img className="img-desk" src={desk} alt={alt} fetchPriority="high" />}
      {mob && <img className="img-mob" src={mob} alt={alt} fetchPriority="high" />}
      <div className="hero-copy">
        <div className="wrap">
          <XvEnter as="p" className="kicker caps" show={show}>
            <Spark />
            {c.hero.eyebrow}
          </XvEnter>
          <XvEnter as="h1" className="hero-name" show={show} delay={0.1}>
            {name}
          </XvEnter>
          {date && (
            <XvEnter as="p" className="hero-date" show={show} delay={0.2}>
              {longDateDe(date, lang).replace(',', '')}
            </XvEnter>
          )}
          {place && (
            <XvEnter as="p" className="caps muted" show={show} delay={0.3}>
              {place}
            </XvEnter>
          )}
          {(ev?.ceremony?.time || ev?.reception?.time) && (
            <XvEnter as="p" className="hero-times caps" show={show} delay={0.4} style={{ fontSize: 11 }}>
              {bi(ev.ceremonyVenue?.name, lang) && ev.ceremony?.time && <span>{`${c.celebration.mass.split(' ')[0]} · ${ev.ceremony.time}`}</span>}
              {bi(ev.receptionVenue?.name, lang) && ev.reception?.time && <span>{`${c.celebration.reception} · ${ev.reception.time}`}</span>}
            </XvEnter>
          )}
        </div>
      </div>
    </header>
  );
}

// ---------- Mensaje ----------
export function CelestialMessage() {
  const { wedding, lang, images } = useXv();
  const c = useCelestialCopy();
  const msg = wedding.xv?.message;
  if (!msg) return null;
  const photo = images.slots.message;
  const name = honoreeName(wedding);
  const quote = bi(msg.quote, lang);
  return (
    <section className="tone-pearl" id="mensaje" aria-labelledby="msg-title">
      <div className={`wrap msg-grid${photo ? '' : ' xvc-nophoto'}`}>
        {photo && (
          <XvReveal as="figure" className="msg-photo">
            <img src={photo} alt={fill(c.message.eyebrow, { name })} loading="lazy" />
          </XvReveal>
        )}
        <div className="msg-text">
          <XvReveal as="p" className="caps" id="msg-title">
            {fill(c.message.eyebrow, { name })}
          </XvReveal>
          {quote && (
            <XvReveal as="p" className="quote">
              {quote}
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

// ---------- Cuenta regresiva (cuatro anillos) ----------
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

export function CelestialCountdown() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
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
    <section aria-labelledby="faltan" style={{ paddingBlock: 96 }}>
      <div className="wrap count-wrap">
        {left?.passed ? (
          <XvReveal as="p" className="quote" style={{ maxWidth: '24ch' }}>
            {c.countdown.passed}
          </XvReveal>
        ) : (
          <>
            <XvReveal as="p" className="caps" id="faltan">
              {c.countdown.eyebrow}
            </XvReveal>
            <XvReveal>
              <Crescent className="count-moon" />
            </XvReveal>
            <XvStagger className="count">
              {units.map(([u, label]) => (
                <XvStaggerItem key={u}>
                  <strong>{left ? left[u] : '—'}</strong>
                  <span>{label}</span>
                </XvStaggerItem>
              ))}
            </XvStagger>
            <XvReveal as="a" className="tlink caps" style={{ fontSize: 11 }} href={calendarUrl} target="_blank" rel="noopener">
              {c.countdown.addToCalendar}
            </XvReveal>
          </>
        )}
      </div>
    </section>
  );
}

// ---------- La celebración: de la tarde (luna creciente) a la noche (luna llena) ----------
export function CelestialCelebration() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const ev = wedding.event;
  const dress = bi(ev?.dressCode?.style, lang);
  const venues = [
    bi(ev?.ceremonyVenue?.name, lang) && { key: 'mass', label: c.celebration.mass, time: ev.ceremony?.time, v: ev.ceremonyVenue, Icon: Crescent },
    bi(ev?.receptionVenue?.name, lang) && { key: 'reception', label: c.celebration.reception, time: ev.reception?.time, v: ev.receptionVenue, Icon: FullMoon },
  ].filter(Boolean) as { key: string; label: string; time?: string; v: NonNullable<typeof ev.receptionVenue>; Icon: typeof Crescent }[];
  return (
    <section className="tone-pearl" id="celebracion" aria-labelledby="cel-title">
      <div className="wrap center-sec">
        <XvReveal className="head">
          <p className="caps">{c.celebration.eyebrow}</p>
          <h2 className="h2" id="cel-title">
            {c.celebration.title}
          </h2>
          <p className="muted" style={{ maxWidth: '40ch' }}>
            {dress ? fill(c.celebration.lead, { dress }) : c.celebration.leadNoDress}
          </p>
        </XvReveal>
        <XvStagger className={`sky${venues.length === 1 ? ' xvc-one' : ''}`}>
          {venues.map(({ key, label, time, v, Icon }) => {
            const links = mapsLinks(v, lang);
            return (
              <XvStaggerItem as="article" className="venue" key={key}>
                <div className="row">
                  <Icon />
                  <p className="caps">{label}</p>
                </div>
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
              </XvStaggerItem>
            );
          })}
        </XvStagger>
      </div>
    </section>
  );
}

// ---------- Banda a sangre ----------
export function CelestialBand() {
  const { images, wedding } = useXv();
  const src = images.slots.band;
  if (!src) return null;
  return (
    <XvReveal as="figure" className="band">
      <img src={src} alt={honoreeName(wedding)} loading="lazy" style={{ objectPosition: '30% 40%' }} />
    </XvReveal>
  );
}

// ---------- Familia y padrinos ----------
export function CelestialFamily() {
  const { wedding } = useXv();
  const c = useCelestialCopy();
  const f = wedding.family;
  if (!f) return null;
  const parents = (f.parents ?? []).filter((p) => p.names?.trim());
  const sponsors = (f.sponsors ?? []).filter((s) => s.names?.trim());
  return (
    <section className="tone-2" id="familia" aria-labelledby="fam-title">
      <div className="wrap fam">
        <XvReveal as="p" className="caps">
          {c.family.eyebrow}
        </XvReveal>
        {parents.length > 0 && (
          <XvReveal as="h2" className="parents" id="fam-title">
            {parents.map((p, i) => (
              <span key={p.id} style={{ display: 'contents' }}>
                {i > 0 && (
                  <span className="st" aria-hidden="true">
                    ✦
                  </span>
                )}
                <span>{p.names}</span>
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

// ---------- Itinerario: constelación ----------
export function CelestialItinerary() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const items = (wedding.timeline ?? []).filter((i) => bi(i.title, lang));
  return (
    <section id="itinerario" aria-labelledby="it-title">
      <div className="wrap center-sec">
        <XvReveal className="head">
          <p className="caps">{c.itinerary.eyebrow}</p>
          <h2 className="h2" id="it-title">
            {c.itinerary.title} {c.itinerary.titleEm}
          </h2>
        </XvReveal>
        <XvStagger as="ol" className="const">
          {items.map((i) => (
            <XvStaggerItem as="li" key={i.id} className={i.isHighlight ? 'key' : undefined}>
              {i.isHighlight ? <Spark className="node spark" /> : <span className="node" />}
              <span className="t">{i.time}</span>
              <span className="w">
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
export function CelestialCourt() {
  const { wedding } = useXv();
  const c = useCelestialCopy();
  const groups = (wedding.family?.court ?? []).filter((g) => (g.names ?? []).some((n) => n.trim()));
  return (
    <section className="tone-pearl" id="corte" aria-labelledby="corte-title">
      <div className="wrap center-sec">
        <XvReveal className="head">
          <p className="caps">{c.court.eyebrow}</p>
          <h2 className="h2" id="corte-title">
            {c.court.title} {c.court.titleEm}
          </h2>
        </XvReveal>
        <XvStagger className={`court${groups.length === 1 ? ' xvc-one' : ''}`}>
          {groups.map((g) => (
            <XvStaggerItem key={g.id}>
              <h3>
                <Spark />
                {g.group}
              </h3>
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

// ---------- Galería (bloques de 3 con el arreglo del prototipo) ----------
export function CelestialGallery() {
  const { images, wedding } = useXv();
  const c = useCelestialCopy();
  const photos = images.gallery.slice(0, 20);
  const chunks: string[][] = [];
  for (let i = 0; i < photos.length; i += 3) chunks.push(photos.slice(i, i + 3));
  const name = honoreeName(wedding);
  return (
    <section className="tone-2" id="galeria" aria-labelledby="gal-title">
      <div className="wrap">
        <XvReveal className="head">
          <p className="caps">{c.gallery.eyebrow}</p>
          <h2 className="h2" id="gal-title">
            {c.gallery.title} {c.gallery.titleEm}
          </h2>
        </XvReveal>
        {chunks.map((chunk, ci) => (
          <XvStagger key={ci} className={`gallery${chunk.length === 3 ? '' : ` xvc-g${chunk.length}`}`}>
            {chunk.map((src, i) => (
              <XvStaggerItem as="figure" className={chunk.length === 2 ? 'b' : ['a', 'b', 'c'][i]} key={src}>
                <img src={src} alt={`${name} · ${ci * 3 + i + 1}`} loading="lazy" />
              </XvStaggerItem>
            ))}
          </XvStagger>
        ))}
      </div>
    </section>
  );
}

// ---------- Vestimenta ----------
export function CelestialDress() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const dc = wedding.event?.dressCode;
  const desc = bi(dc?.description, lang);
  const colors = (dc?.colors?.recommended ?? []).filter((h) => /^#[0-9a-f]{3,8}$/i.test(h)).slice(0, 6);
  const reserved = wedding.xv?.reservedColor;
  const name = honoreeName(wedding);
  return (
    <section className="tone-pearl" id="vestimenta" aria-labelledby="ves-title">
      <div className="wrap center-sec">
        <XvReveal className="head">
          <p className="caps" id="ves-title">
            {c.dress.eyebrow}
          </p>
          <p className="dress">{bi(dc?.style, lang)}</p>
        </XvReveal>
        <div className="dress-body">
          {desc && (
            <XvReveal as="p" className="muted" style={{ fontSize: 19 }}>
              {desc}
            </XvReveal>
          )}
          {colors.length > 0 && (
            <XvStagger className="swatches" aria-label={c.dress.colors}>
              {colors.map((hex) => (
                <XvStaggerItem as="span" className="swatch" key={hex}>
                  <i style={{ background: hex }} />
                </XvStaggerItem>
              ))}
            </XvStagger>
          )}
          {reserved && (
            <XvReveal as="p" className="reserved">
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
export function CelestialStay() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const hotels = (wedding.accommodation?.hotels ?? []).filter((h) => h.name?.trim());
  return (
    <section id="hospedaje" aria-labelledby="hos-title">
      <div className="wrap split">
        <XvReveal className="head">
          <p className="caps">{c.stay.eyebrow}</p>
          <h2 className="h2" id="hos-title">
            {c.stay.title} {c.stay.titleEm}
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

// ---------- Nota (niños) ----------
export function CelestialNote() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const message = bi(wedding.adultOnlyEvent?.message, lang);
  return (
    <section className="tone-2 note" aria-labelledby="nota-title" style={{ paddingBlock: 104 }}>
      <div className="wrap">
        <XvReveal as="p" className="caps" id="nota-title" style={{ marginBottom: 18 }}>
          {c.note.eyebrow}
        </XvReveal>
        <XvReveal as="p" className="n">
          {message}
        </XvReveal>
      </div>
    </section>
  );
}

// ---------- Regalos ----------
export function CelestialGifts() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const g = wedding.giftRegistry;
  const [hint, setHint] = useState('');
  const bank = g?.bankAccount;
  const clabe = (bank?.clabe || bank?.accountNumber || '').replace(/\s/g, '');
  const grouped = clabe.replace(/(.{4})/g, '$1 ').trim();
  const registries = (g?.registries ?? []).filter((r) => r.name?.trim());
  const copy = () => {
    const fallback = () => {
      const el = document.getElementById('xvc-clabe');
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
    <section className="tone-pearl" id="regalos" aria-labelledby="reg-title">
      <div className="wrap center-sec">
        <XvReveal className="head">
          <p className="caps">{c.gifts.eyebrow}</p>
          <h2 className="h2" id="reg-title">
            {c.gifts.title} {c.gifts.titleEm}
          </h2>
          {bi(g?.message, lang) && (
            <p className="muted" style={{ maxWidth: '46ch' }}>
              {bi(g?.message, lang)}
            </p>
          )}
        </XvReveal>
        <XvStagger className={`gifts${!clabe || registries.length === 0 ? ' xvc-one' : ''}`}>
          {clabe && (
            <XvStaggerItem className="gift">
              <p className="caps">{c.gifts.envelopes}</p>
              <h3>{bi(bank?.description, lang) || bank?.bankName}</h3>
              <p className="clabe" id="xvc-clabe">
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
              <p className="caps">{c.gifts.registry}</p>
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

// ---------- Álbum (foto a sangre con el texto encima) ----------
export function CelestialAlbum({ guestId }: { guestId?: string | null }) {
  const { wedding, lang, images } = useXv();
  const c = useCelestialCopy();
  const [phase, setPhase] = useState<AlbumPhase | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const date = eventDate(wedding);
  const photo = images.slots.album;
  const href = albumHref(wedding.id, lang, guestId, wedding.eventType);
  const hashtag = wedding.couple?.hashtag?.trim();
  return (
    <section className={`album${photo ? '' : ' xvc-nophoto'}`} id="album" aria-labelledby="alb-title">
      {photo && <img src={photo} alt={c.album.eyebrow} loading="lazy" />}
      <div className="over">
        <div className="wrap">
          <XvReveal as="p" className="caps">
            {c.album.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="hashtag" id="alb-title">
            {hashtag || `${c.album.title} ${c.album.titleEm}`}
          </XvReveal>
          <XvReveal as="p" className="muted" style={{ maxWidth: '42ch' }}>
            {fill(c.album.text, { name: honoreeName(wedding) })}
          </XvReveal>
          <XvReveal>
            {phase === 'open' || phase === 'closed' ? (
              <a className="btn" href={href} data-track-action="album_open">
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
export function CelestialClosing() {
  const { wedding, images } = useXv();
  const c = useCelestialCopy();
  const date = eventDate(wedding);
  const name = honoreeName(wedding);
  const place = eventPlace(wedding);
  const photo = images.slots.closing;
  return (
    <footer>
      <div className={`closing${photo ? '' : ' xvc-nophoto'}`}>
        {photo && <img src={photo} alt={name} loading="lazy" />}
        <div className="over">
          <XvReveal>
            <Crescent />
          </XvReveal>
          <XvReveal as="p" className="caps">
            {c.closing.eyebrow}
          </XvReveal>
          <XvReveal as="p" className="big">
            {name}
          </XvReveal>
          {date && (
            <XvReveal as="p" className="caps muted">
              {`XV · ${dotDate(date)}`}
            </XvReveal>
          )}
        </div>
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
export function CelestialMobileBar({ off }: { off: boolean }) {
  const { wedding, lang, visible } = useXv();
  const c = useCelestialCopy();
  const date = eventDate(wedding);
  if (!visible('rsvp')) return null;
  const time = wedding.event?.ceremony?.time || wedding.event?.time;
  return (
    <div className={`mbar${off ? ' off' : ''}`} id="mbar">
      <div>
        <span>{[date ? dayMonth(date, lang) : '', time].filter(Boolean).join(' · ')}</span>
        <strong>{`${honoreeName(wedding)} XV`}</strong>
      </div>
      <a className="btn" href="#confirmar">
        {c.mbar.confirm}
      </a>
    </div>
  );
}
