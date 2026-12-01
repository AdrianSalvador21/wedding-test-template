'use client';

import { useRef, useState } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { XvEnter } from '../../xv/Reveal';
import { dayMonth, eventDate, eventPlace, fill, honoreeName } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { romanceFontVars } from '../fonts';
import { ROMANCE_COPY } from '../copy';
import '../romance.css';
import '../romance-extra.css';

// Spec 38 — bienvenida de Romance (pantallas aprobadas: scratchpad/xvrs, "Bienvenida"). La hoja de
// papel con la foto y el nombre del invitado gira sobre su borde izquierdo y deja ver la portada.
const OPEN_MS = 1200; // duración del giro (romance.css: .leaf)

export default function WelcomeRomance({ wedding, guestName, seats, message, isDemo, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = ROMANCE_COPY[lang];
  const images = useEventImages(wedding.id);
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const place = eventPlace(wedding).split('·')[0].trim();
  const photo = images.slots.welcome;
  const photoSpace = !images.loaded || !!photo;
  const who = guestName || (isDemo ? c.welcome.demoGuest : '');
  const count = seats ?? (isDemo ? 4 : null);
  const note = message || (isDemo ? (lang === 'en' ? '“Aunt Mariana, this night would not be the same without you.”' : '“Tía Mariana, esta noche no sería igual sin ustedes.”') : null);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onOpen();
  };
  const start = () => {
    if (open) return;
    setOpen(true);
    window.setTimeout(finish, OPEN_MS + 150);
  };

  return (
    <div className={`xvr-scr ${romanceFontVars}`} style={{ background: 'transparent', overflow: 'hidden' }} role="dialog" aria-modal="true" aria-label={c.welcome.eyebrow}>
      <div className="welcome" style={{ background: 'transparent' }}>
        <div
          className={`leaf${open ? ' open' : ''}`}
          style={photoSpace ? undefined : { gridTemplateRows: 'none' }}
          onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'transform' && open && finish()}
        >
          {photoSpace && (
            <div className="ph">
              {photo && <img src={photo} alt={name} style={{ animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />}
            </div>
          )}
          <div className="tx">
            <XvEnter as="p" className="sc" delay={0.1}>
              {c.welcome.eyebrow}
            </XvEnter>
            {who && (
              <XvEnter as="h1" delay={0.2}>
                {who}
              </XvEnter>
            )}
            {count !== null && (
              <XvEnter as="p" className="seats" delay={0.3}>
                {count === 1 ? c.welcome.seat : fill(c.welcome.seats, { n: count })}
              </XvEnter>
            )}
            {note && (
              <XvEnter as="p" className="note" delay={0.4}>
                {note}
              </XvEnter>
            )}
            <XvEnter className="sig" delay={0.5}>
              <span className="script">{name}</span>
              <span className="muted" style={{ fontSize: 15 }}>
                {[date ? dayMonth(date, lang) : '', place].filter(Boolean).join(' · ')}
              </span>
            </XvEnter>
            <XvEnter delay={0.6} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="button" className="btn" onClick={start}>
                {c.welcome.open}
              </button>
              {albumCta && (
                <a className="btn line" href={albumCta.href} data-track-action="album_open">
                  {albumCta.label}
                </a>
              )}
            </XvEnter>
          </div>
        </div>
      </div>
    </div>
  );
}
