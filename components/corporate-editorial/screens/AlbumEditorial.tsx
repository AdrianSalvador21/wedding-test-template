'use client';

import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { fill } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { Em } from '../../corporate/format';
import { editorialFontVars } from '../fonts';
import { EDITORIAL_COPY } from '../copy';
import { LastItalic } from '../sections';
import '../editorial.css';
import '../editorial-extra.css';

// Spec 40 — álbum público de Editorial (diseño aprobado, "Álbum"): portada verde de revista con la
// invitación a subir fotos y la galería en mosaico. La subida, los límites, las fases y el visor son
// los de GuestAlbum (spec 29).
export default function AlbumEditorial({ locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = EDITORIAL_COPY[lang].album;
  const company = (data.honoree || '').trim();
  const isOpen = data.phase === 'open';
  const remainingText = limitReached
    ? data.albumFull
      ? c.full
      : fill(c.limit, { max: ALBUM_PHOTO_LIMIT })
    : fill(c.left, { n: data.remaining, max: ALBUM_PHOTO_LIMIT });

  return (
    <div className={`ced ced-inv ced-scr ${editorialFontVars}`} data-template-id="corporate-editorial">
      <header className="album-cover">
        <div className="wrap">
          <XvEnter className="mast">
            <p className="name">
              <LastItalic text={company} />
            </p>
            <p className="issue caps">{c.issue}</p>
          </XvEnter>
          <XvEnter as="h1" className="h2" delay={0.12} style={{ marginTop: 34 }}>
            <Em text={data.phase === 'before' ? c.before : c.title} />
          </XvEnter>
          <XvEnter as="p" className="dek" delay={0.2} style={{ marginTop: 20, color: 'var(--on-pine-mute)' }}>
            {data.phase === 'before' ? c.beforeHint : c.dek}
          </XvEnter>
          {isOpen && (
            <XvEnter className="upload" delay={0.3}>
              <p className="serif">{c.share}</p>
              {!isGuestLink && (
                <div className="ced-name">
                  <label htmlFor="ced-album-name" className="caps" style={{ color: 'var(--on-pine-mute)' }}>
                    {c.nameLabel}
                  </label>
                  <input id="ced-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={c.namePh} />
                </div>
              )}
              <button type="button" className="btn solid" onClick={onUpload} disabled={limitReached}>
                {c.upload}
              </button>
              <p className="tab" style={{ color: 'var(--on-pine-mute)', fontSize: 13 }}>
                {remainingText}
              </p>
              {notice && (
                <p role="status" style={{ fontSize: 13 }}>
                  {notice}
                </p>
              )}
            </XvEnter>
          )}
          {data.phase !== 'before' && (
            <XvEnter className="album-meta caps" delay={0.35}>
              <span>{data.phase === 'closed' ? c.closed : company}</span>
              <span className="tab">{fill(c.photos, { n: data.total })}</span>
            </XvEnter>
          )}
        </div>
      </header>
      {data.phase !== 'before' && (
        <section className="gallery">
          <div className="wrap">
            <div className="gal-head">
              <p className="caps">{c.gallery}</p>
              <p className="caps mute">{c.recent}</p>
            </div>
            {data.photos.length > 0 ? (
              <div className="gal">
                {data.photos.map((ph, i) => (
                  <XvReveal as="figure" className={`tile${i % 5 === 0 ? ' w' : ''}`} key={ph.id} delay={(i % 4) * 0.06}>
                    <button type="button" onClick={() => onOpenPhoto(i)} aria-label={ph.uploaderName || company}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.thumbUrl} alt="" loading="lazy" />
                    </button>
                    {revealed && ph.uploaderName && <figcaption>{ph.uploaderName}</figcaption>}
                  </XvReveal>
                ))}
              </div>
            ) : (
              <p className="sample-note">{revealed ? c.empty : c.emptyMine}</p>
            )}
          </div>
        </section>
      )}
      {children}
    </div>
  );
}
