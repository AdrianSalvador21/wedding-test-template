'use client';

import { useEffect, useState } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { SITE } from '../../../lib/site';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { dateParts, dotDate, fill } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { celestialFontVars } from '../fonts';
import { CELESTIAL_COPY } from '../copy';
import { Crescent, Plus, Spark } from '../sections';
import '../celestial.css';
import '../celestial-extra.css';

// Spec 38 — álbum público de Celestial (pantallas aprobadas: scratchpad/xvcs v3, "Álbum"): portada a
// sangre con el nombre y, debajo, lo de cada momento. La subida, los límites, las fases y el visor son
// los de GuestAlbum (spec 29).

function useCountdown(target: Date | null) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  if (!target || now === null) return null;
  const diff = Math.max(0, target.getTime() - now);
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
  return { d: String(Math.floor(diff / 864e5)), h: pad(Math.floor(diff / 36e5) % 24), m: pad(Math.floor(diff / 6e4) % 60) };
}

export default function AlbumCelestial({ weddingId, locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = CELESTIAL_COPY[lang];
  const p = c.albumPage;
  const images = useEventImages(weddingId);
  const honoree = (data.honoree || '').trim();
  const opens = data.opensAt ? new Date(data.opensAt) : null;
  const day = opens ? new Date(opens.getTime() + 12 * 36e5) : null;
  const parts = day ? dateParts(day, lang) : null;
  const left = useCountdown(opens);
  const photo = images.slots.album;
  const isOpen = data.phase === 'open';
  const remainingText = limitReached
    ? data.albumFull
      ? lang === 'en' ? 'The album is full. Thank you for sharing your photos!' : 'El álbum ya está lleno. ¡Gracias por compartir tus fotos!'
      : lang === 'en' ? 'You uploaded your 30 photos. Thank you!' : 'Ya subiste tus 30 fotos. ¡Gracias!'
    : lang === 'en'
      ? `${data.remaining} of ${ALBUM_PHOTO_LIMIT} photos left`
      : `Te quedan ${data.remaining} de ${ALBUM_PHOTO_LIMIT} fotos`;
  const hello = isGuestLink && data.guestName ? fill(p.hello, { guest: data.guestName }) : p.helloAnon;

  const grid = (
    <div className="grid">
      {data.photos.map((ph, i) => (
        <XvReveal as="figure" key={ph.id} delay={(i % 3) * 0.1}>
          <button type="button" onClick={() => onOpenPhoto(i)} style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in' }} aria-label={ph.uploaderName || honoree}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.thumbUrl} alt="" loading="lazy" />
          </button>
          {revealed && ph.uploaderName && (
            <figcaption>
              <Spark />
              {ph.uploaderName}
            </figcaption>
          )}
        </XvReveal>
      ))}
    </div>
  );

  return (
    <div className={`xvc-scr xvc-page ${celestialFontVars}`} data-template-id="xv-celestial">
      <div className="alb-hero" style={photo ? undefined : { height: 'auto', minHeight: 360 }}>
        {photo && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="d" src={photo} alt={honoree} style={{ animation: 'xvc-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="m" src={photo} alt={honoree} style={{ animation: 'xvc-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />
          </>
        )}
        <div className="tx">
          <XvEnter as="p" className="kicker caps" delay={0.1}>
            <Spark />
            {p.eyebrow}
          </XvEnter>
          <XvEnter as="p" className="nm" delay={0.2}>
            {honoree}
          </XvEnter>
          {day && (
            <XvEnter as="p" className="caps muted" delay={0.3}>
              {dotDate(day)}
            </XvEnter>
          )}
        </div>
      </div>

      <div className="alb-body">
        {data.phase === 'before' && (
          <div className="before">
            {parts && (
              <XvReveal as="p" className="big">
                {parts.day}
                <Crescent />
              </XvReveal>
            )}
            <div className="txt" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {parts && (
                <XvReveal as="p" className="caps">
                  {lang === 'en' ? `${parts.monthName} ${parts.year}` : `${parts.monthName} de ${parts.year}`}
                </XvReveal>
              )}
              <XvReveal as="h2">{`${p.beforeTitle} ${p.beforeTitleEm}`}</XvReveal>
              <XvReveal as="p">{p.beforeHint}</XvReveal>
              {left && (
                <XvReveal className="count">
                  <div>
                    <strong>{left.d}</strong>
                    <span>{p.days}</span>
                  </div>
                  <div>
                    <strong>{left.h}</strong>
                    <span>{p.hours}</span>
                  </div>
                  <div>
                    <strong>{left.m}</strong>
                    <span>{p.minutes}</span>
                  </div>
                </XvReveal>
              )}
            </div>
          </div>
        )}

        {isOpen && (
          <>
            <XvReveal className="upband pearl">
              <div className="lead">
                <p className="caps">{lang === 'en' ? 'The night of the XV' : 'La noche del XV'}</p>
                <p className="hello">{hello}</p>
              </div>
              <div className="side">
                {!isGuestLink && (
                  <div className="xvc-name-field">
                    <label className="caps" htmlFor="xvc-album-name" style={{ fontSize: 11 }}>
                      {lang === 'en' ? 'Your name (optional)' : 'Tu nombre (opcional)'}
                    </label>
                    <input id="xvc-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={lang === 'en' ? 'e.g. Aunt Lupita' : 'Ej. Tía Lupita'} />
                  </div>
                )}
                <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
                  <Plus /> {c.album.open}
                </button>
                <span className="caps" style={{ fontSize: 11 }}>
                  {remainingText}
                </span>
                {notice && <small role="status">{notice}</small>}
                <small className="muted">{fill(p.privacy, { name: honoree })}</small>
              </div>
            </XvReveal>
            <div className="gal">
              <div className="tabs-alb caps" role="heading" aria-level={2} style={{ fontSize: 11 }}>
                <span style={{ paddingBottom: 12, marginBottom: -1, borderBottom: '1px solid var(--star)', color: 'var(--pearl)' }}>{`${revealed ? p.all : p.mine} · ${data.photos.length}`}</span>
              </div>
              {data.photos.length > 0 ? grid : <p className="empty">{revealed ? p.emptyAll : p.emptyMine}</p>}
            </div>
          </>
        )}

        {data.phase === 'closed' && (
          <>
            <div className="closed pearl">
              <XvReveal as="p" className="caps lbl">
                {p.thanks}
              </XvReveal>
              <XvReveal as="blockquote">{`${p.closedQuote} ${p.closedQuoteEm}`}</XvReveal>
              <XvReveal as="p" className="sig">
                {honoree}
              </XvReveal>
            </div>
            {data.photos.length > 0 && (
              <div className="gal">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
                  <h2 className="display" style={{ fontSize: 'clamp(36px, 9cqi, 60px)', lineHeight: 1 }}>
                    {p.memories}
                  </h2>
                  <span className="caps muted" style={{ fontSize: 11 }}>
                    {fill(p.photos, { n: data.total })}
                  </span>
                </div>
                {grid}
              </div>
            )}
          </>
        )}
      </div>

      <div className="alb-foot caps">
        <span>{`${honoree} XV`}</span>
        <a href={`${SITE.url}/?src=invitacion`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
          {c.closing.poweredBy}
        </a>
        <a href={`${SITE.url}/aviso-de-privacidad`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
          {lang === 'en' ? 'Privacy' : 'Privacidad'}
        </a>
      </div>
      {isOpen && (
        <div className="ubar">
          <span className="caps muted" style={{ fontSize: 11 }}>{`${data.remaining} / ${ALBUM_PHOTO_LIMIT}`}</span>
          <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
            <Plus /> {c.album.open}
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
