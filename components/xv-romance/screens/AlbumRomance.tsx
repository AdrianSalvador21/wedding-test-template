'use client';

import { useEffect, useState } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { SITE } from '../../../lib/site';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { dateParts, fill, fullDate } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { romanceFontVars } from '../fonts';
import { ROMANCE_COPY } from '../copy';
import { Plus } from '../sections';
import '../romance.css';
import '../romance-extra.css';

// Spec 38 — álbum público de Romance (pantallas aprobadas: scratchpad/xvrs, "Álbum"): banda con el
// nombre en caligrafía y, debajo, lo de cada momento. La subida, los límites, las fases y el visor
// son los de GuestAlbum (spec 29).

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

export default function AlbumRomance({ weddingId, locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = ROMANCE_COPY[lang];
  const p = c.albumPage;
  const images = useEventImages(weddingId);
  const honoree = (data.honoree || '').trim();
  const opens = data.opensAt ? new Date(data.opensAt) : null;
  const day = opens ? new Date(opens.getTime() + 12 * 36e5) : null;
  const parts = day ? dateParts(day, lang) : null;
  const left = useCountdown(opens);
  const band = images.slots.album;
  const isOpen = data.phase === 'open';
  const remainingText = limitReached
    ? data.albumFull
      ? lang === 'en' ? 'The album is full. Thank you for sharing your photos!' : 'El álbum ya está lleno. ¡Gracias por compartir tus fotos!'
      : lang === 'en' ? 'You uploaded your 30 photos. Thank you!' : 'Ya subiste tus 30 fotos. ¡Gracias!'
    : lang === 'en'
      ? `${data.remaining} of ${ALBUM_PHOTO_LIMIT} photos left`
      : `Te quedan ${data.remaining} de ${ALBUM_PHOTO_LIMIT} fotos`;

  const grid = (
    <div className="grid">
      {data.photos.map((ph, i) => (
        <XvReveal as="figure" key={ph.id} delay={(i % 3) * 0.1}>
          <button type="button" onClick={() => onOpenPhoto(i)} style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in' }} aria-label={ph.uploaderName || honoree}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.thumbUrl} alt="" loading="lazy" />
          </button>
          {revealed && ph.uploaderName && <figcaption>{ph.uploaderName}</figcaption>}
        </XvReveal>
      ))}
    </div>
  );

  return (
    <div className={`xvr-scr xvr-page ${romanceFontVars}`} data-template-id="xv-romance">
      <div className="alb-band" style={band ? undefined : { background: 'var(--wine)', minHeight: 360 }}>
        {band && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="d" src={band} alt={honoree} style={{ animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="m" src={band} alt={honoree} style={{ animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />
          </>
        )}
        <div className="over">
          <XvEnter as="p" className="sc" delay={0.1}>
            {p.eyebrow}
          </XvEnter>
          <XvEnter as="p" className="nm" delay={0.2}>
            {honoree}
          </XvEnter>
          {day && (
            <XvEnter as="p" className="dt" delay={0.3}>
              {fullDate(day, lang)}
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
              </XvReveal>
            )}
            <div className="txt" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {parts && (
                <XvReveal as="p" className="sc">
                  {fill(p.ofMonth, { month: lang === 'en' ? parts.monthName : parts.monthName.toLowerCase() })}
                </XvReveal>
              )}
              <XvReveal as="h2">
                {p.beforeTitle} <em>{p.beforeTitleEm}</em>
              </XvReveal>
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
            <XvReveal className="upload">
              <p className="hello">
                {isGuestLink && data.guestName ? `${lang === 'en' ? 'Hi' : 'Hola'}, ${data.guestName}. ` : ''}
                <em>{lang === 'en' ? 'Share the photos' : 'Comparte las fotos'}</em> {lang === 'en' ? 'you took today.' : 'que tomaste hoy.'}
              </p>
              <div className="side">
                {!isGuestLink && (
                  <div className="xvr-name-field">
                    <label className="sc" htmlFor="xvr-album-name" style={{ fontSize: 12 }}>
                      {lang === 'en' ? 'Your name (optional)' : 'Tu nombre (opcional)'}
                    </label>
                    <input id="xvr-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={lang === 'en' ? 'e.g. Aunt Lupita' : 'Ej. Tía Lupita'} />
                  </div>
                )}
                <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
                  <Plus /> {c.album.open}
                </button>
                <span className="sc" style={{ fontSize: 12 }}>
                  {remainingText}
                </span>
                {notice && <small role="status">{notice}</small>}
                <small>{fill(p.privacy, { name: honoree })}</small>
              </div>
            </XvReveal>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <div className="tabs-alb" role="heading" aria-level={2}>
                <span style={{ paddingBottom: 10, borderBottom: '1px solid var(--ink)' }}>
                  {revealed ? p.all : p.mine} <em>{data.photos.length}</em>
                </span>
              </div>
              {data.photos.length > 0 ? grid : <p className="empty">{revealed ? p.emptyAll : p.emptyMine}</p>}
            </div>
          </>
        )}

        {data.phase === 'closed' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
            <div className="closed">
              <XvReveal as="blockquote">
                {p.closedQuote} {p.closedQuoteEm}
              </XvReveal>
              <XvReveal as="p" className="script">
                {honoree}
              </XvReveal>
            </div>
            {data.photos.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div className="sec-title">
                  <h2>
                    {lang === 'en' ? 'My' : 'Mis'} <em>{lang === 'en' ? 'memories' : 'recuerdos'}</em>
                  </h2>
                  <span className="muted" style={{ fontSize: 15 }}>
                    {fill(p.photos, { n: data.total })}
                  </span>
                </div>
                {grid}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="alb-foot">
        <span className="script">{honoree}</span>
        <a href={`${SITE.url}/?src=invitacion`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
          {c.closing.poweredBy}
        </a>
        <a href={`${SITE.url}/aviso-de-privacidad`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
          {lang === 'en' ? 'Privacy' : 'Privacidad'}
        </a>
      </div>
      {isOpen && (
        <div className="ubar">
          <span className="muted" style={{ fontSize: 15 }}>{`${data.remaining} / ${ALBUM_PHOTO_LIMIT}`}</span>
          <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
            <Plus /> {c.album.open}
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
