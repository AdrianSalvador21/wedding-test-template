'use client';

import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { fill } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { grabadoFontVars } from '../fonts';
import { GRABADO_COPY } from '../copy';
import { Em } from '../../corporate/format';
import '../grabado.css';
import '../grabado-extra.css';

// Spec 40 — álbum público de Grabado (diseño aprobado, "Álbum"): portada enmarcada como tarjeta grabada,
// la invitación a subir fotos y la galería con marco blanco. La subida, los límites, las fases y el
// visor son los de GuestAlbum (spec 29).

const Rule = () => (
  <div className="rule" aria-hidden="true">
    <i />
    <b />
    <i />
  </div>
);

export default function AlbumGrabado({ locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = GRABADO_COPY[lang].album;
  const company = (data.honoree || '').trim();
  const isOpen = data.phase === 'open';
  const remainingText = limitReached
    ? data.albumFull
      ? c.full
      : fill(c.limit, { max: ALBUM_PHOTO_LIMIT })
    : fill(c.left, { n: data.remaining, max: ALBUM_PHOTO_LIMIT });

  const gallery = (
    <div className="gallery">
      {data.photos.map((ph, i) => (
        <XvReveal as="figure" className="ph" key={ph.id} delay={(i % 3) * 0.08}>
          <button type="button" onClick={() => onOpenPhoto(i)} style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in' }} aria-label={ph.uploaderName || company}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.thumbUrl} alt="" loading="lazy" style={{ display: 'block', width: '100%', height: 'auto' }} />
          </button>
          {revealed && ph.uploaderName && (
            <figcaption>
              <span>{ph.uploaderName}</span>
            </figcaption>
          )}
        </XvReveal>
      ))}
    </div>
  );

  return (
    <div className={`cgr cgr-scr ${grabadoFontVars}`} data-template-id="corporate-grabado">
      <div className="screen album">
        <div className="alb-head">
          <div className="plate" style={{ maxWidth: 1080, marginInline: 'auto' }}>
            <div className="pi">
              <XvEnter as="p" className="caps gold" delay={0.05}>
                {fill(c.eyebrow, { company })}
              </XvEnter>
              <XvEnter as="h1" delay={0.15}>
                <Em text={isOpen || data.phase === 'closed' ? (lang === 'en' ? 'Our *photos*' : 'Nuestras *fotos*') : c.before} />
              </XvEnter>
              <XvEnter delay={0.25}>
                <Rule />
              </XvEnter>
              {data.phase === 'before' ? (
                <XvEnter as="p" className="count" delay={0.3}>
                  {c.beforeHint}
                </XvEnter>
              ) : (
                <XvEnter as="p" className="count num" delay={0.3}>
                  {fill(c.photos, { n: data.total })}
                </XvEnter>
              )}
            </div>
          </div>
        </div>
        <div className="alb-body">
          {isOpen && (
            <XvReveal className="upload">
              <p className="caps gold">{c.share}</p>
              <p>{c.shareHint}</p>
              {!isGuestLink && (
                <div className="field" style={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left' }}>
                  <label htmlFor="cgr-album-name" className="caps gray" style={{ fontSize: 10 }}>
                    {c.nameLabel}
                  </label>
                  <input
                    id="cgr-album-name"
                    type="text"
                    maxLength={60}
                    value={name}
                    onChange={(e) => onName(e.target.value)}
                    placeholder={c.namePh}
                    className="line"
                    style={{ border: 0, borderBottom: '1px solid #BDB6AA', background: 'transparent', padding: '6px 0', fontFamily: 'var(--serif)', fontSize: 18, outline: 'none' }}
                  />
                </div>
              )}
              <button type="button" className="btn" onClick={onUpload} disabled={limitReached}>
                {c.upload}
              </button>
              <p className="num">{remainingText}</p>
              {notice && <p role="status">{notice}</p>}
            </XvReveal>
          )}
          {data.phase === 'closed' && (
            <XvReveal as="p" className="caps gold" style={{ textAlign: 'center', marginBottom: 24 }}>
              {c.closed}
            </XvReveal>
          )}
          {data.phase !== 'before' && (data.photos.length > 0 ? gallery : <p className="sample-note">{revealed ? c.empty : c.emptyMine}</p>)}
        </div>
      </div>
      {children}
    </div>
  );
}
