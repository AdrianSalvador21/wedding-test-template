'use client';

import { ALBUM_PHOTO_LIMIT } from '../../../lib/album';
import { XvEnter, XvReveal } from '../../xv/Reveal';
import { fill } from '../../xv/format';
import type { XvAlbumScreenProps } from '../../xv/screen-types';
import { Em } from '../../corporate/format';
import { escrituraAccentVars } from '../../../lib/corporate/accent';
import { escrituraFontVars } from '../fonts';
import { ESCRITURA_COPY } from '../copy';
import '../escritura.css';
import '../escritura-extra.css';

// Spec 40 — álbum público de Escritura: la misma hoja con margen de protocolo, el título, los conteos, la
// tarjeta para subir fotos y la galería. La subida, los límites, las fases y el visor son los de
// GuestAlbum (spec 29). El álbum no recibe el evento: usa la tinta por defecto de la plantilla.
export default function AlbumEscritura({ locale, data, isGuestLink, name, onName, onUpload, limitReached, notice, revealed, onOpenPhoto, children }: XvAlbumScreenProps) {
  const lang = locale === 'en' ? 'en' : 'es';
  const c = ESCRITURA_COPY[lang].album;
  const company = (data.honoree || '').trim();
  const isOpen = data.phase === 'open';
  const people = new Set(data.photos.map((p) => p.uploaderName).filter(Boolean)).size;
  const remainingText = limitReached
    ? data.albumFull
      ? c.full
      : fill(c.limit, { max: ALBUM_PHOTO_LIMIT })
    : fill(c.left, { n: data.remaining, max: ALBUM_PHOTO_LIMIT });

  return (
    <div className={`ces ces-scr ${escrituraFontVars}`} data-template-id="corporate-escritura" style={escrituraAccentVars(null) as React.CSSProperties}>
      <div className="inv">
        <div className="desk">
          <article className="sheet">
            <div className="pad">
              <section className="cover ces-album-head">
                <XvEnter as="p" className="label wine">
                  {fill(c.tag, { company })}
                </XvEnter>
                <XvEnter as="h1" className="title" delay={0.1}>
                  <span>
                    <Em text={data.phase === 'before' ? c.before : c.title} />
                  </span>
                </XvEnter>
                {data.phase === 'before' ? (
                  <XvEnter className="prose" delay={0.2}>
                    <p>{c.beforeHint}</p>
                  </XvEnter>
                ) : (
                  <XvEnter className="when ces-when-2" delay={0.2}>
                    <div>
                      <span className="label">{c.photos}</span>
                      <span className="v">{data.total}</span>
                    </div>
                    {people > 0 && (
                      <div>
                        <span className="label">{c.people}</span>
                        <span className="v">{people}</span>
                      </div>
                    )}
                  </XvEnter>
                )}
              </section>
              {isOpen && (
                <XvEnter className="form ces-upload" delay={0.3}>
                  <p className="label wine">{c.share}</p>
                  <p className="ces-lead">{c.shareLead}</p>
                  {!isGuestLink && (
                    <div className="field">
                      <label className="label" htmlFor="ces-album-name">
                        {c.nameLabel}
                      </label>
                      <input id="ces-album-name" type="text" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} placeholder={c.namePh} />
                    </div>
                  )}
                  <div className="actions">
                    <button type="button" className="btn" onClick={onUpload} disabled={limitReached}>
                      {c.upload}
                    </button>
                    <span className="ces-sample" style={{ alignSelf: 'center' }}>
                      {remainingText}
                    </span>
                  </div>
                  {notice && (
                    <p role="status" className="ces-sample">
                      {notice}
                    </p>
                  )}
                </XvEnter>
              )}
              {data.phase === 'closed' && (
                <XvReveal as="p" className="label" style={{ textAlign: 'center', marginTop: 32 }}>
                  {c.closed}
                </XvReveal>
              )}
              {data.phase !== 'before' &&
                (data.photos.length > 0 ? (
                  <div className="ces-gallery ces-album-grid">
                    {data.photos.map((ph, i) => (
                      <XvReveal as="figure" className="ces-photo" key={ph.id} delay={(i % 3) * 0.06}>
                        <button type="button" onClick={() => onOpenPhoto(i)} className="ces-shot-btn" aria-label={ph.uploaderName || company}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={ph.thumbUrl} alt="" loading="lazy" />
                        </button>
                        {revealed && ph.uploaderName && <figcaption className="label">{ph.uploaderName}</figcaption>}
                      </XvReveal>
                    ))}
                  </div>
                ) : (
                  <p className="ces-sample ces-empty">{revealed ? c.empty : c.emptyMine}</p>
                ))}
            </div>
          </article>
        </div>
      </div>
      {children}
    </div>
  );
}
