'use client';

import { useRef, useState } from 'react';
import { XvEnter } from '../../xv/Reveal';
import { bi, fill } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { Em, companyInitials, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { grabadoFontVars } from '../fonts';
import { GRABADO_COPY } from '../copy';
import '../grabado.css';
import '../grabado-extra.css';

// Spec 40 — bienvenida de Grabado (diseño aprobado, "Bienvenida"): un sobre con lacre verde. Al abrir, la
// solapa gira, el lacre se desvanece, sube la tarjeta con el día y la invitación entra con su cascada.
const OPEN_MS = 1700;

export default function WelcomeGrabado({ wedding, guestName, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = GRABADO_COPY[lang];
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  const company = companyName(wedding);
  const dm = dayAndMonth(wedding, lang);
  const eventName = plain(bi(corp(wedding).eventName, lang));
  const logo = corp(wedding).logoUrl;

  const start = () => {
    if (open) return;
    setOpen(true);
    window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      onOpen();
    }, OPEN_MS);
  };

  const title = guestName ? fill(c.welcome.titleGuest, { guest: guestName.split(' ')[0], who: company }) : fill(c.welcome.title, { who: company });

  return (
    <div className={`cgr cgr-scr ${grabadoFontVars}`} role="dialog" aria-modal="true" aria-label={company} style={{ position: 'fixed', inset: 0, zIndex: 60, overflowY: 'auto' }}>
      <div className="screen welcome">
        <div className="welcome-in">
          <XvEnter as="p" className="caps gold" delay={0.05}>
            {company}
          </XvEnter>
          <XvEnter delay={0.15} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div className={`envelope${open ? ' open' : ''}`}>
              <div className="env-back" />
              <div className="env-card">
                {eventName && (
                  <span className="caps gold" style={{ fontSize: 9 }}>
                    {eventName}
                  </span>
                )}
                {dm && <span className="d">{dm.day}</span>}
                {dm && <span className="m">{dm.month}</span>}
              </div>
              <div className="env-front">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 100 L50 52 L100 100" fill="none" stroke="#D6CFC2" strokeWidth=".6" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <div className="env-flap" />
              <div className="wax">
                {logo ? null : <span>{companyInitials(company)}</span>}
              </div>
            </div>
          </XvEnter>
          <XvEnter className="to" delay={0.3}>
            <p className="caps gray">{c.welcome.forAll}</p>
            <p className="n">
              <Em text={title} />
            </p>
          </XvEnter>
          <XvEnter delay={0.4} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <button type="button" className="btn" onClick={start}>
              {c.welcome.open}
            </button>
            {albumCta && (
              <a className="btn ghost" href={albumCta.href} data-track-action="album_open">
                {albumCta.label}
              </a>
            )}
          </XvEnter>
        </div>
      </div>
    </div>
  );
}
