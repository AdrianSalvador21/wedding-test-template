'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { SITE } from '../../../lib/site';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { fill, romanDate } from '../../xv/format';
import { galaFontVars } from '../fonts';
import { GALA_COPY } from '../copy';
import { Divider, GalaSymbols, Use } from '../sections';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import '../gala.css';
import '../gala-extra.css';

// Spec 38 — álbum público de Gala (pantallas aprobadas: scratchpad/xvgs, "Álbum"): tríptico de arcos
// con el nombre y, debajo, lo de cada momento (antes, la noche, después). La subida, los límites, las
// fases y el visor son los de GuestAlbum (spec 29).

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

export default function AlbumGala({ weddingId, locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps & { children?: ReactNode }) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = GALA_COPY[lang];
  const p = c.albumPage;
  const images = useEventImages(weddingId);
  const honoree = (data.honoree || '').trim();
  const opens = data.opensAt ? new Date(data.opensAt) : null;
  const day = opens ? new Date(opens.getTime() + 12 * 36e5) : null;
  const left = useCountdown(opens);
  const main = images.slots.album;
  const side = images.slots.itinerary || images.slots.album;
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
        <XvReveal as="figure" key={ph.id} delay={(i % 4) * 0.1}>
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
    <div className={`xvg-scr xvg-page ${galaFontVars}`} data-template-id="xv-gala">
      <GalaSymbols />
      <div className="alb-head">
        <svg className="branch b-tl sm" aria-hidden="true">
          <use href="#xvg-branch" />
        </svg>
        {main && (
          <XvEnter className="arch side">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main} alt={honoree} style={{ objectPosition: '40% 60%', height: '100%' }} />
          </XvEnter>
        )}
        {main && (
          <XvEnter className="arch mid">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main} alt={honoree} style={{ objectPosition: '40% 60%', height: '100%' }} />
          </XvEnter>
        )}
        <div className="ttl" style={main ? undefined : { gridColumn: '1 / -1' }}>
          <XvEnter>
            <Use id="fan" className="fan" />
          </XvEnter>
          <XvEnter as="p" className="caps gold" delay={0.1}>
            {p.eyebrow}
          </XvEnter>
          <XvEnter as="p" className="nm" delay={0.2}>
            {honoree}
          </XvEnter>
          <XvEnter delay={0.3}>
            <Divider />
          </XvEnter>
          {day && (
            <XvEnter as="p" className="caps muted" delay={0.3} style={{ fontSize: 11 }}>
              {romanDate(day)}
            </XvEnter>
          )}
        </div>
        {side && main && (
          <XvEnter className="arch side">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={side} alt={honoree} style={{ objectPosition: '50% 60%', height: '100%' }} />
          </XvEnter>
        )}
      </div>

      <div className="alb-body">
        <svg className="branch b-br" aria-hidden="true">
          <use href="#xvg-branch" />
        </svg>

        {data.phase === 'before' && (
          <div className="before">
            <XvReveal as="p" className="caps gold">
              {p.soon}
            </XvReveal>
            <XvReveal as="h2">
              {p.beforeTitle} {p.beforeTitleEm}
            </XvReveal>
            <XvReveal as="p">{p.beforeHint}</XvReveal>
            {left && (
              <XvReveal className="tiles">
                <div className="tile">
                  <strong>{left.d}</strong>
                  <span>{p.days}</span>
                </div>
                <div className="tile">
                  <strong>{left.h}</strong>
                  <span>{p.hours}</span>
                </div>
                <div className="tile">
                  <strong>{left.m}</strong>
                  <span>{p.minutes}</span>
                </div>
              </XvReveal>
            )}
          </div>
        )}

        {isOpen && (
          <>
            <XvReveal className="up frame">
              <div className="in">
                <p className="caps gold">{p.tonight}</p>
                <p className="hello">{isGuestLink && data.guestName ? fill(p.hello, { guest: data.guestName }) : p.helloAnon}</p>
                {!isGuestLink && (
                  <div className="xvg-name-field">
                    <label className="caps muted" htmlFor="xvg-album-name" style={{ fontSize: 11 }}>
                      {lang === 'en' ? 'Your name (optional)' : 'Tu nombre (opcional)'}
                    </label>
                    <input id="xvg-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={lang === 'en' ? 'e.g. Aunt Lupita' : 'Ej. Tía Lupita'} />
                  </div>
                )}
                <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
                  <Use id="plus" style={{ width: 18, height: 18 }} /> {c.album.open}
                </button>
                <p className="caps" style={{ fontSize: 11 }}>
                  {remainingText}
                </p>
                {notice && <small role="status">{notice}</small>}
                <small>{fill(p.privacy, { name: honoree })}</small>
              </div>
            </XvReveal>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
              <div className="tabs-alb caps" role="heading" aria-level={2} style={{ fontSize: 11 }}>
                <span style={{ padding: '4px 0 10px', color: 'var(--gold-text)', borderBottom: '1px solid var(--gold)' }}>
                  {`${revealed ? p.all : p.mine} · ${data.photos.length}`}
                </span>
              </div>
              {data.photos.length > 0 ? grid : <p className="empty">{revealed ? p.emptyAll : p.emptyMine}</p>}
            </div>
          </>
        )}

        {data.phase === 'closed' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 64, width: '100%' }}>
            <div className="closed">
              <XvReveal>
                <Use id="fan" className="fan" />
              </XvReveal>
              <XvReveal as="blockquote">
                {p.closedQuote} {p.closedQuoteEm}
              </XvReveal>
              <XvReveal as="p" className="sign">
                {honoree}
              </XvReveal>
            </div>
            {data.photos.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <h2 className="display" style={{ fontSize: 'clamp(34px,8cqi,54px)', fontWeight: 400, fontFamily: 'var(--display)' }}>
                    {p.memories}
                  </h2>
                  <span className="caps muted" style={{ fontSize: 11 }}>
                    {fill(p.photos, { n: data.total })}
                  </span>
                </div>
                {grid}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="alb-foot caps">
        <span>{honoree} XV</span>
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
            {c.album.open}
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
