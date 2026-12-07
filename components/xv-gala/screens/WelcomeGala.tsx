'use client';

import { useRef, useState } from 'react';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { useEventImages } from '../../../hooks/useEventImages';
import { XvEnter } from '../../xv/Reveal';
import { eventDate, fill, honoreeName, romanDate } from '../../xv/format';
import { galaFontVars } from '../fonts';
import { GALA_COPY } from '../copy';
import { GalaSymbols, Use, Divider } from '../sections';
import '../gala.css';
import '../gala-extra.css';

// Spec 38 — bienvenida de Gala (pantallas aprobadas: scratchpad/xvgs, "Bienvenida"). Arco con la
// quinceañera, la tarjeta del invitado y, en escritorio, un segundo arco. Al abrir, el contenido se
// desvanece y las dos puertas esmeralda se abren hacia los lados; la portada entra al terminar.
const OPEN_MS = 1250; // duración de las puertas (gala.css)

export default function WelcomeGala({ wedding, guestName, seats, message, isDemo, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = GALA_COPY[lang];
  const images = useEventImages(wedding.id);
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const photo = images.slots.welcome;
  const side = images.slots.message;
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
    <div className={`xvg-scr ${galaFontVars}`} style={{ background: 'transparent', overflow: 'hidden' }} role="dialog" aria-modal="true" aria-label={c.welcome.eyebrow}>
      <GalaSymbols />
      <div className="welcome" style={{ background: 'transparent' }}>
        <div className={`doors${open ? ' open' : ''}`} aria-hidden="true">
          <div className="door l" onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'transform' && open && finish()}>
            <svg className="rays" viewBox="0 0 1400 520">
              <use href="#xvg-rays" />
            </svg>
            <svg className="branch b-tl" style={{ opacity: 0.22 }}>
              <use href="#xvg-branch" />
            </svg>
          </div>
          <div className="door r">
            <svg className="rays" viewBox="0 0 1400 520">
              <use href="#xvg-rays" />
            </svg>
            <svg className="branch b-br" style={{ opacity: 0.22 }}>
              <use href="#xvg-branch" />
            </svg>
          </div>
        </div>
        <div className="wcontent">
          {(photo || !images.loaded) && (
            <XvEnter className="arch warch">
              {photo && <img src={photo} alt={name} style={{ objectPosition: '50% 70%', height: '100%' }} />}
            </XvEnter>
          )}
          <XvEnter className="wcard frame" delay={0.1}>
            <div className="in">
              <Use id="fan" className="fan" />
              <XvEnter as="p" className="caps gold" delay={0.2}>
                {c.welcome.eyebrow}
              </XvEnter>
              {who && (
                <XvEnter as="h1" delay={0.3}>
                  {who}
                </XvEnter>
              )}
              <XvEnter delay={0.3}>
                <Divider />
              </XvEnter>
              {count !== null && (
                <XvEnter as="p" className="caps seats" delay={0.4}>
                  {count === 1 ? c.welcome.seat : fill(c.welcome.seats, { n: count })}
                </XvEnter>
              )}
              {note && (
                <XvEnter as="p" className="note" delay={0.5}>
                  {note}
                  <b>{name}</b>
                </XvEnter>
              )}
              <XvEnter delay={0.6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <button type="button" className="btn" onClick={start}>
                  {c.welcome.open}
                </button>
                {albumCta && (
                  <a className="btn line" href={albumCta.href} data-track-action="album_open">
                    {albumCta.label}
                  </a>
                )}
              </XvEnter>
              {date && (
                <p className="caps muted foot" style={{ fontSize: 11 }}>
                  {`XV · ${romanDate(date)}`}
                </p>
              )}
            </div>
          </XvEnter>
          {side && (
            <XvEnter className="arch wside">
              <img src={side} alt={name} style={{ objectPosition: '50% 60%', height: '100%' }} />
            </XvEnter>
          )}
        </div>
      </div>
    </div>
  );
}
