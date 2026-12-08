'use client';

import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { XvEnter } from '../../xv/Reveal';
import { bi, fill } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { Em, accessTime, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { paseFontVars } from '../fonts';
import { PASE_COPY } from '../copy';
import '../pase.css';
import '../pase-extra.css';

// Spec 40 — bienvenida de Pase de acceso (diseño aprobado, "Bienvenida"): un boleto cerrado sobre verde
// bosque. Al abrir, el talón se desprende (gira y cae) y la invitación entra con su cascada.
const OPEN_MS = 900;

export default function WelcomePase({ wedding, guestName, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = PASE_COPY[lang];
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const done = useRef(false);
  const company = companyName(wedding);
  const k = corp(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const headline = bi(k.headline, lang);
  const eventName = plain(bi(k.eventName, lang));
  const year = dm?.year;
  // Quién invita: logo y nombre en el boleto; sin título, el nombre del evento hace de título.
  const host = k.host?.name?.trim() ? k.host : null;
  const title = headline || (host ? eventName : '');

  const start = () => {
    if (torn) return;
    setTorn(true);
    window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      onOpen();
    }, reduce ? 0 : OPEN_MS);
  };

  return (
    <div className={`cpa cpa-inv cpa-scr ${paseFontVars}`} role="dialog" aria-modal="true" aria-label={company} style={{ position: 'fixed', inset: 0, zIndex: 60, overflowY: 'auto' }}>
      <div className={`welcome${torn ? ' torn' : ''}`}>
        <XvEnter as="p" className="caps" style={{ color: 'var(--on-pine-mute)' }}>
          {[company, year].filter(Boolean).join(' · ')}
        </XvEnter>
        <XvEnter className="w-ticket" delay={0.15}>
          <div className="w-main">
            {host && k.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="w-logo" src={k.logoUrl} alt={company} />
            )}
            <span className="caps" style={{ color: 'var(--gold)' }}>
              {c.welcome.label}
            </span>
            {title && (
              <p className="t">
                <Em text={title} />
              </p>
            )}
            {host ? <span className="w-host">{host.name}</span> : eventName && <span className="caps gray">{eventName}</span>}
          </div>
          <div className="perf-h w-perf" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="w-stub">
            {dm && <span className="d">{dm.day}</span>}
            <span className="m caps">
              {dm && <em>{lang === 'en' ? dm.month : dm.month.replace(/^de /, '')}</em>}
              <span className="num">{[time ? (lang === 'en' ? time : `${time} h`) : '', venue].filter(Boolean).join(' · ')}</span>
            </span>
          </div>
        </XvEnter>
        <XvEnter delay={0.35} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button className="btn" type="button" onClick={start}>
            {c.welcome.open}
          </button>
          {albumCta && (
            <a className="btn ghost" href={albumCta.href} data-track-action="album_open">
              {albumCta.label}
            </a>
          )}
        </XvEnter>
        <XvEnter as="p" className="hint" delay={0.45} style={{ fontSize: 14 }}>
          {guestName ? fill(c.welcome.hintGuest, { guest: guestName.split(' ')[0] }) : c.welcome.hint}
        </XvEnter>
      </div>
    </div>
  );
}
