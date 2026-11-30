'use client';

import { useRef, useState } from 'react';
import type { WeddingData } from '../../../src/types/wedding';
import { useEventImages } from '../../../hooks/useEventImages';
import { XvEnter } from '../../xv/Reveal';
import { bodoni } from '../fonts';
import { fill, MAISON_COPY, type MaisonLang } from '../copy';
import { Arrow } from '../sections';
import { eventDate, eventPlace, honoreeName, longDate } from '../useMaison';
import '../maison.css';
import '../maison-extra.css';

// Spec 37 — bienvenida de Maison (pantallas aprobadas: scratchpad/xvms, "Bienvenida"). Al abrir, la
// tarjeta se desvanece (pedido del usuario, en lugar del telón que sube) y deja ver la portada de la
// invitación, que hace su entrada al terminar. Sin foto `welcome`, el panel ocupa toda la pantalla.
const LIFT_MS = 900; // duración del desvanecido (maison-extra.css)

export default function WelcomeMaison({
  wedding,
  guestName,
  seats,
  message,
  isDemo,
  lang,
  albumCta,
  onOpen,
}: {
  wedding: WeddingData;
  guestName: string | null;
  seats: number | null;
  message: string | null;
  isDemo: boolean;
  lang: MaisonLang;
  albumCta: { href: string; label: string } | null;
  onOpen: () => void;
}) {
  const c = MAISON_COPY[lang];
  const images = useEventImages(wedding.id);
  const [lifting, setLifting] = useState(false);
  const photo = images.slots.welcome;
  // Mientras llegan las fotos se reserva su lugar: el panel no salta de pantalla completa a la mitad.
  const photoSpace = !images.loaded || !!photo;
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const place = eventPlace(wedding).split('·')[0].trim();

  // Demo: el mismo invitado de ejemplo del diseño aprobado.
  const who = guestName || (isDemo ? c.welcome.demoGuest : '');
  const count = seats ?? (isDemo ? 4 : null);
  const note = message || (isDemo ? (lang === 'en' ? '“Aunt Mariana, this night would not be the same without you.”' : '“Tía Mariana, esta noche no sería igual sin ustedes.”') : null);

  // La tarjeta se desvanece completa y solo entonces se retira; la portada empieza su entrada en ese
  // momento.
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onOpen();
  };
  const open = () => {
    if (lifting) return;
    setLifting(true);
    window.setTimeout(finish, LIFT_MS + 150); // respaldo si no llega transitionend (p. ej. sin animaciones)
  };

  return (
    <div className={`xvm-scr ${bodoni.variable}`} style={{ background: 'transparent', overflow: 'hidden' }} role="dialog" aria-modal="true" aria-label={c.welcome.eyebrow}>
      <div className="welcome" style={{ background: 'transparent' }}>
        <div className={`cover${lifting ? ' lift' : ''}${photoSpace ? '' : ' xvm-nophoto'}`} onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'opacity' && lifting && finish()}>
          {photoSpace ? (
            <div className="photo">
              {photo && <img src={photo} alt={name} style={{ animation: 'xvm-settle 2.4s cubic-bezier(.16,1,.3,1), xvm-fxFade 1s ease both' }} />}
              <span className="brand">
                {name} <em>XV</em>
              </span>
            </div>
          ) : (
            <div className="photo" style={{ display: 'none' }} />
          )}
          <div className="panel">
            <XvEnter as="p" className="caps gray" delay={0.15}>
              {c.welcome.eyebrow}
            </XvEnter>
            {who && (
              <XvEnter as="h1" delay={0.25}>
                {who}
              </XvEnter>
            )}
            {count !== null && (
              <XvEnter as="p" className="caps seats" delay={0.35}>
                {count === 1 ? c.welcome.seat : fill(c.welcome.seats, { n: count })}
              </XvEnter>
            )}
            {note && (
              <XvEnter as="p" className="note" delay={0.45}>
                {note}
                <span>{name}</span>
              </XvEnter>
            )}
            <XvEnter delay={0.55} className="xvm-actions">
              <button type="button" className="btn" onClick={open}>
                {c.welcome.open} <Arrow />
              </button>
              {albumCta && (
                <a className="btn ghost-dark" href={albumCta.href} data-track-action="album_open">
                  {albumCta.label}
                </a>
              )}
            </XvEnter>
            {(date || place) && (
              <XvEnter as="p" className="caps foot" delay={0.65}>
                {[date ? longDate(date, lang) : '', place].filter(Boolean).join(' · ')}
              </XvEnter>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
