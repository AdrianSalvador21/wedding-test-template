'use client';

import { useRef, useState } from 'react';
import { useEventImages } from '../../../hooks/useEventImages';
import { XvEnter } from '../../xv/Reveal';
import { dayMonth, eventDate, eventPlace, fill, honoreeName } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { celestialFontVars } from '../fonts';
import { CELESTIAL_COPY } from '../copy';
import { Spark } from '../sections';
import '../celestial.css';
import '../celestial-extra.css';

// Spec 38 — bienvenida de Celestial (pantallas aprobadas: scratchpad/xvcs v3, "Bienvenida"). Al abrir,
// la foto de la portada aparece desde el centro como una luna que crece; al terminar, la bienvenida se
// retira y el nombre de la portada entra con su cascada.
const OPEN_MS = 1500; // duración del círculo (celestial.css: .under)

export default function WelcomeCelestial({ wedding, guestName, seats, message, isDemo, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = CELESTIAL_COPY[lang];
  const images = useEventImages(wedding.id);
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const place = eventPlace(wedding);
  const city = place.split('·')[0].trim();
  const photo = images.slots.welcome;
  const heroDesk = images.slots.hero || images.slots.heroMobile;
  const heroMob = images.slots.heroMobile || images.slots.hero;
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
    <div className={`xvc-scr ${celestialFontVars}`} style={{ overflow: 'hidden' }} role="dialog" aria-modal="true" aria-label={c.welcome.eyebrow}>
      <div className={`welcome${open ? ' open' : ''}`}>
        {photo && (
          <div className="w-ph">
            <img className="d" src={photo} alt={name} style={{ animation: 'xvc-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />
            <img className="m" src={photo} alt={name} style={{ animation: 'xvc-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />
          </div>
        )}
        <div className="w-tx">
          <XvEnter as="p" className="kicker caps" delay={0.1}>
            <Spark />
            {c.welcome.eyebrow}
          </XvEnter>
          {who && (
            <XvEnter as="h1" delay={0.2}>
              {who}
            </XvEnter>
          )}
          {count !== null && (
            <XvEnter as="p" className="caps seats" delay={0.3}>
              {count === 1 ? c.welcome.seat : fill(c.welcome.seats, { n: count })}
            </XvEnter>
          )}
          {note && (
            <XvEnter as="p" className="note" delay={0.4}>
              {note}
              <span>{name}</span>
            </XvEnter>
          )}
          <XvEnter className="w-acts" delay={0.5}>
            <button type="button" className="btn" onClick={start}>
              {c.welcome.open}
            </button>
            {albumCta && (
              <a className="btn line" href={albumCta.href} data-track-action="album_open">
                {albumCta.label}
              </a>
            )}
          </XvEnter>
          <XvEnter as="p" className="caps foot" delay={0.6}>
            {[`${name} XV`, date ? dayMonth(date, lang) : '', city].filter(Boolean).join(' · ')}
          </XvEnter>
        </div>
        <div
          className="under"
          aria-hidden="true"
          onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'clip-path' && open && finish()}
        >
          {heroDesk && <img className="d" src={heroDesk} alt="" />}
          {heroMob && <img className="m" src={heroMob} alt="" />}
        </div>
      </div>
    </div>
  );
}
