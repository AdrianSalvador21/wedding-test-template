'use client';

import { useRef, useState } from 'react';
import { XvEnter } from '../../xv/Reveal';
import { bi, dateParts, eventDate, fill } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { companyName, corp, plain } from '../../corporate/format';
import { editorialFontVars } from '../fonts';
import { EDITORIAL_COPY } from '../copy';
import { LastItalic, headlineLines } from '../sections';
import '../editorial.css';
import '../editorial-extra.css';

// Spec 40 — bienvenida de Editorial (diseño aprobado, "Bienvenida"): la tapa de la revista. Al abrir, la
// tapa se levanta y la invitación entra con su cascada.
const OPEN_MS = 1000;

export default function WelcomeEditorial({ wedding, guestName, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = EDITORIAL_COPY[lang];
  const [lift, setLift] = useState(false);
  const done = useRef(false);
  const company = companyName(wedding);
  const k = corp(wedding);
  const eventName = plain(bi(k.eventName, lang));
  const date = eventDate(wedding);
  const p = date ? dateParts(date, lang) : null;
  const lines = headlineLines(bi(k.headline, lang) || eventName || company);

  const start = () => {
    if (lift) return;
    setLift(true);
    window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      onOpen();
    }, OPEN_MS);
  };

  return (
    <div className={`ced ced-inv ced-scr ${editorialFontVars}`} role="dialog" aria-modal="true" aria-label={company} style={{ position: 'fixed', inset: 0, zIndex: 60, overflowY: 'auto' }}>
      <div className="welcome">
        <div className="w-under">
          <p className="caps">{c.welcome.under}</p>
        </div>
        <div className={`w-cover${lift ? ' lift' : ''}`}>
          <XvEnter>
            <div className="mast">
              <p className="name">
                <LastItalic text={company} />
              </p>
              <p className="issue caps">
                {c.mast.issue}
                {p && (
                  <>
                    <br />
                    {`${p.monthName.toLowerCase()} ${p.year}`}
                  </>
                )}
              </p>
            </div>
            {(eventName || p) && (
              <p className="caps" style={{ marginTop: 14, color: 'var(--on-pine-mute)' }}>
                {[eventName, p ? fill(c.mast.spine, { year: p.year }) : ''].filter(Boolean).join(' · ')}
              </p>
            )}
          </XvEnter>
          <XvEnter as="p" className="w-title" delay={0.15}>
            {lines.map((l, i) => (
              <span key={i}>
                {i > 0 && ' '}
                {l.em ? <em>{l.text}</em> : l.text}
              </span>
            ))}
          </XvEnter>
          <XvEnter className="w-bottom" delay={0.3}>
            <p className="w-to">
              <small>{c.welcome.to}</small>
              {guestName ? fill(c.welcome.toGuest, { guest: guestName }) : fill(c.welcome.toAll, { company })}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn" type="button" onClick={start}>
                {c.welcome.open}
              </button>
              {albumCta && (
                <a className="btn" href={albumCta.href} data-track-action="album_open">
                  {albumCta.label}
                </a>
              )}
            </div>
          </XvEnter>
        </div>
      </div>
    </div>
  );
}
