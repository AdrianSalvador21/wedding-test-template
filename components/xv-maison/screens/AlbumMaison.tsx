'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { ALBUM_PHOTO_LIMIT, type AlbumPhase } from '../../../lib/album';
import { SITE } from '../../../lib/site';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { bodoni } from '../fonts';
import { fill, MAISON_COPY } from '../copy';
import { dotDate } from '../useMaison';
import '../maison.css';
import '../maison-extra.css';

// Spec 37 — álbum público de Maison (pantallas aprobadas: scratchpad/xvms, "Álbum"). Solo cambia la
// presentación: la subida, los límites, las fases y el visor son los de GuestAlbum (spec 29).

interface AlbumMaisonData {
  phase: AlbumPhase;
  honoree?: string;
  opensAt: string | null;
  guestName: string | null;
  remaining: number;
  albumFull?: boolean;
  photos: { id: string; thumbUrl: string; uploaderName: string | null }[];
  total: number;
}

const PlusIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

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

export default function AlbumMaison({
  weddingId,
  locale,
  data,
  isGuestLink,
  name,
  onName,
  onUpload,
  limitReached,
  notice,
  revealed,
  onOpenPhoto,
  children,
}: {
  weddingId: string;
  locale: string;
  data: AlbumMaisonData;
  isGuestLink: boolean;
  name: string;
  onName: (value: string) => void;
  onUpload: () => void;
  limitReached: boolean;
  notice: string | null;
  revealed: boolean;
  onOpenPhoto: (index: number) => void;
  children?: ReactNode;
}) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = MAISON_COPY[lang];
  const p = c.albumPage;
  const images = useEventImages(weddingId);
  const honoree = (data.honoree || '').trim();
  // `opensAt` es la medianoche del día del evento en la Ciudad de México.
  const opens = data.opensAt ? new Date(data.opensAt) : null;
  const left = useCountdown(opens);
  const photo = images.slots.album;
  const isOpen = data.phase === 'open';
  const isBefore = data.phase === 'before';
  const remainingText = limitReached
    ? data.albumFull
      ? (lang === 'en' ? 'The album is full. Thank you for sharing your photos!' : 'El álbum ya está lleno. ¡Gracias por compartir tus fotos!')
      : (lang === 'en' ? 'You uploaded your 30 photos. Thank you!' : 'Ya subiste tus 30 fotos. ¡Gracias!')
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
    <div className={`xvm-scr xvm-page ${bodoni.variable}`} data-template-id="xv-maison">
      <div className={`album-top xvm-album-hero${photo ? '' : ' xvm-nophoto'}`}>
        {photo && (
          <div className="photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={honoree} style={{ animation: 'xvm-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />
          </div>
        )}
        <div className="txt">
          <div className="xvm-album-name">
            <XvEnter as="p" className="caps gray" delay={0.1}>
              {p.eyebrow}
            </XvEnter>
            <XvEnter as="h1" delay={0.2}>
              {honoree} <em>XV</em>
            </XvEnter>
            {opens && (
              <XvEnter as="p" className="caps" delay={0.3}>
                {dotDate(new Date(opens.getTime() + 12 * 36e5))}
              </XvEnter>
            )}
          </div>

          {/* Lo propio de cada momento, junto al nombre: se ve al abrir, sin bajar. */}
          {isBefore && (
            <XvEnter className="xvm-phase" delay={0.4}>
              <h2 className="xvm-phase-title">
                {p.beforeTitle} <em>{p.beforeTitleEm}</em>
              </h2>
              <p className="gray">{p.beforeHint}</p>
              {left && (
                <div className="xvm-count">
                  <div>
                    <strong>{left.d}</strong>
                    <span className="caps gray">{p.days}</span>
                  </div>
                  <div>
                    <strong>{left.h}</strong>
                    <span className="caps gray">{p.hours}</span>
                  </div>
                  <div>
                    <strong>{left.m}</strong>
                    <span className="caps gray">{p.minutes}</span>
                  </div>
                </div>
              )}
            </XvEnter>
          )}

          {isOpen && (
            <XvEnter className="xvm-phase" delay={0.4}>
              <p className="xvm-phase-title">{isGuestLink && data.guestName ? fill(p.hello, { guest: data.guestName }) : p.helloAnon}</p>
              {!isGuestLink && (
                <div className="xvm-name-field">
                  <label className="caps gray" htmlFor="xvm-album-name">
                    {lang === 'en' ? 'Your name (optional)' : 'Tu nombre (opcional)'}
                  </label>
                  <input
                    id="xvm-album-name"
                    className="field"
                    type="text"
                    maxLength={60}
                    value={name}
                    onChange={(e) => onName(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Aunt Lupita' : 'Ej. Tía Lupita'}
                  />
                </div>
              )}
              <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
                <PlusIcon /> {c.album.open}
              </button>
              <div className="meta">
                <span className="caps">{remainingText}</span>
                {notice && (
                  <span role="status" style={{ fontSize: 13 }}>
                    {notice}
                  </span>
                )}
                <span className="gray" style={{ fontSize: 13 }}>
                  {fill(p.privacy, { name: honoree })}
                </span>
              </div>
            </XvEnter>
          )}

          {data.phase === 'closed' && (
            <XvEnter className="xvm-phase" delay={0.4}>
              <p className="caps gray">{p.thanks}</p>
              <blockquote className="xvm-phase-quote">
                {p.closedQuote} <em>{p.closedQuoteEm}</em>
              </blockquote>
              <p className="sign">{fill(p.signature, { name: honoree })}</p>
            </XvEnter>
          )}
        </div>
      </div>

      {(isOpen || (data.phase === 'closed' && data.photos.length > 0)) && (
        <div className="album-body">
          {isOpen ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <div className="tabs-alb caps" role="heading" aria-level={2}>
                <span style={{ paddingBottom: 14, borderBottom: '1px solid var(--black)', marginBottom: -1 }}>
                  {revealed ? p.all : p.mine}
                  <sup>{data.photos.length}</sup>
                </span>
              </div>
              {data.photos.length > 0 ? grid : <p className="empty-yours">{revealed ? p.emptyAll : p.emptyMine}</p>}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <XvReveal className="sec-title">
                <h2>{p.memories}</h2>
                <span className="caps gray">{fill(p.photos, { n: data.total })}</span>
              </XvReveal>
              {grid}
            </div>
          )}
        </div>
      )}

      <div className="album-foot caps">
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
          <span className="caps gray">{`${data.remaining} / ${ALBUM_PHOTO_LIMIT}`}</span>
          <button className="btn" type="button" onClick={onUpload} disabled={limitReached}>
            <PlusIcon /> {c.album.open}
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

