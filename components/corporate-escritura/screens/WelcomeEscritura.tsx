'use client';

import { useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { XvEnter } from '../../xv/Reveal';
import { XvContext } from '../../xv/context';
import { bi, fill } from '../../xv/format';
import type { XvWelcomeProps } from '../../xv/screen-types';
import { Em, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { escrituraAccentVars } from '../../../lib/corporate/accent';
import { escrituraFontVars } from '../fonts';
import { useEventImages } from '../../../hooks/useEventImages';
import { ESCRITURA_COPY } from '../copy';
import { Seal } from '../sections';
import '../escritura.css';
import '../escritura-extra.css';

// Spec 40 — bienvenida de Escritura (diseño aprobado): el sello notarial al centro, "Invitación", el
// nombre del evento con el año en tinta y quién invita. Al abrir, el sello se asienta y la hoja sube.
// Salida, al revés de las entradas de la invitación: el contenido se desvanece en cascada subiendo unos
// píxeles (0–0.7 s) y luego el fondo y la foto se disuelven (0.45–1.1 s). La pantalla no se desplaza.
const OPEN_MS = 1100;
const EMPTY_IMAGES = { loaded: true, slots: {}, gallery: [] };

export default function WelcomeEscritura({ wedding, guestName, lang, albumCta, onOpen }: XvWelcomeProps) {
  const c = ESCRITURA_COPY[lang];
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'opening' | 'gone'>('idle');
  const done = useRef(false);
  const k = corp(wedding);
  const company = companyName(wedding);
  const dm = dayAndMonth(wedding, lang);
  const eventName = plain(bi(k.eventName, lang)) || company;
  const host = k.host?.name?.trim() || '';
  const visible = useMemo(() => () => true, []);
  const ctx = useMemo(() => ({ wedding, lang, images: EMPTY_IMAGES, visible }), [wedding, lang, visible]);
  // Con foto de bienvenida (slot `welcome`), en escritorio la pantalla se divide: foto a la izquierda y
  // el contenido con el botón a la derecha. En celular se queda como siempre.
  const photo = useEventImages(wedding.id, ['welcome']).slots.welcome;

  const start = () => {
    if (phase !== 'idle') return;
    setPhase('opening');
    window.setTimeout(() => setPhase('gone'), reduce ? 0 : 450);
    window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      onOpen();
    }, reduce ? 0 : OPEN_MS);
  };

  return (
    <XvContext.Provider value={ctx}>
      <div
        className={`ces ces-scr ${escrituraFontVars}`}
        role="dialog"
        aria-modal="true"
        aria-label={company}
        style={{ ...(escrituraAccentVars(k.accent) as React.CSSProperties), position: 'fixed', inset: 0, zIndex: 60 }}
      >
        <div className={`welcome${photo ? ' w-split' : ''}${phase === 'idle' ? '' : ` ${phase}`}`}>
          {photo && (
            <div className="w-photo" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" />
            </div>
          )}
          <div className="w-in">
            <XvEnter delay={0.15} duration={1.3} style={{ color: 'var(--wine)' }}>
              <Seal />
            </XvEnter>
            <XvEnter as="p" className="kicker" delay={0.45} duration={1.3}>
              {c.welcome.kicker}
            </XvEnter>
            <XvEnter as="h1" delay={0.65} duration={1.3}>
              {dm ? <Em text={`${eventName} *${dm.year}*`} /> : eventName}
            </XvEnter>
            {(guestName || host || company) && (
              <XvEnter as="p" delay={0.85} duration={1.3}>
                {guestName ? fill(c.welcome.hintGuest, { guest: guestName }) : host || company}
              </XvEnter>
            )}
            <XvEnter delay={1.05} duration={1.3} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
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
    </XvContext.Provider>
  );
}
