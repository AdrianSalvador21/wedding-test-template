'use client';

import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { fill } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { Em } from '../../corporate/format';
import { paseFontVars } from '../fonts';
import { PASE_COPY } from '../copy';
import '../pase.css';
import '../pase-extra.css';

// Spec 40 — álbum público de Pase de acceso (diseño aprobado, "Álbum"): cabecera verde con folios y
// conteos, una perforación, la tarjeta para subir fotos y la galería con pie "N.º 0147 · nombre". La
// subida, los límites, las fases y el visor son los de GuestAlbum (spec 29).
export default function AlbumPase({ locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = PASE_COPY[lang].album;
  const company = (data.honoree || '').trim();
  const isOpen = data.phase === 'open';
  const people = new Set(data.photos.map((p) => p.uploaderName).filter(Boolean)).size;
  const remainingText = limitReached
    ? data.albumFull
      ? c.full
      : fill(c.limit, { max: ALBUM_PHOTO_LIMIT })
    : fill(c.left, { n: data.remaining, max: ALBUM_PHOTO_LIMIT });

  return (
    <div className={`cpa cpa-inv cpa-scr ${paseFontVars}`} data-template-id="corporate-pase">
      <header className="alb-head">
        <div className="wrap">
          <div style={{ display: 'grid', gap: 16 }}>
            <XvEnter as="span" className="tag">
              {fill(c.tag, { company })}
            </XvEnter>
            <XvEnter as="h1" className="alb-title" delay={0.1}>
              <Em text={data.phase === 'before' ? c.before : c.title} />
            </XvEnter>
          </div>
          {data.phase === 'before' ? (
            <XvEnter as="p" className="gray" delay={0.2} style={{ maxWidth: '38ch' }}>
              {c.beforeHint}
            </XvEnter>
          ) : (
            <XvEnter className="alb-stats" delay={0.2}>
              <div>
                <span className="v">{data.total}</span>
                <span className="caps gray">{c.photos}</span>
              </div>
              {people > 0 && (
                <div>
                  <span className="v">{people}</span>
                  <span className="caps gray">{c.people}</span>
                </div>
              )}
            </XvEnter>
          )}
        </div>
      </header>
      <div className="upload">
        <div className="perf-h" aria-hidden="true" style={{ ['--notch' as string]: 'var(--pine)', marginTop: -14 }}>
          <i />
          <i />
        </div>
        <div className="wrap">
          {isOpen && (
            <XvEnter className="up-card" delay={0.3}>
              <span className="caps gray">{c.share}</span>
              <p className="lead">{c.shareLead}</p>
              {!isGuestLink && (
                <div className="field">
                  <label htmlFor="cpa-album-name">{c.nameLabel}</label>
                  <input id="cpa-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={c.namePh} />
                </div>
              )}
              <div className="actions">
                <button type="button" className="btn" onClick={onUpload} disabled={limitReached}>
                  {c.upload}
                </button>
                <span className="sample num" style={{ alignSelf: 'center' }}>
                  {remainingText}
                </span>
              </div>
              {notice && (
                <p role="status" className="sample">
                  {notice}
                </p>
              )}
            </XvEnter>
          )}
          {data.phase === 'closed' && (
            <XvReveal as="p" className="caps gray" style={{ textAlign: 'center', marginTop: 28 }}>
              {c.closed}
            </XvReveal>
          )}
          {data.phase !== 'before' &&
            (data.photos.length > 0 ? (
              <div className="gallery">
                {data.photos.map((ph, i) => (
                  <XvReveal as="figure" className="shot" key={ph.id} delay={(i % 4) * 0.06}>
                    <button type="button" onClick={() => onOpenPhoto(i)} className="cpa-shot-btn" aria-label={ph.uploaderName || company}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.thumbUrl} alt="" loading="lazy" />
                    </button>
                    <span className="cap">
                      <span className="num">N.º {String(data.total - i).padStart(4, '0')}</span>
                      {revealed && ph.uploaderName && <span>{ph.uploaderName}</span>}
                    </span>
                  </XvReveal>
                ))}
              </div>
            ) : (
              <p className="sample cpa-empty">{revealed ? c.empty : c.emptyMine}</p>
            ))}
        </div>
      </div>
      {children}
    </div>
  );
}
