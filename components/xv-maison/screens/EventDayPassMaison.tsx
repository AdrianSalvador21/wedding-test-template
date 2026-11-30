'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from '../../../lib/translations';
import { albumPhase } from '../../../lib/album';
import { useEventImages } from '../../../hooks/useEventImages';
import { albumHref } from '../../album/AlbumFab';
import { useQrDataUrl } from '../../checkIn/EntryQr';
import EventDayFloorPlan, { hasPlacedTables, type FloorPlanTheme } from '../../eventDay/EventDayFloorPlan';
import type { EventDayPassProps } from '../../eventDay/EventDayPass';
import type { EventDayPerson } from '../../../hooks/useEventDayPass';
import { XvEnter } from '../../xv/Reveal';
import { bodoni } from '../fonts';
import { fill, MAISON_COPY } from '../copy';
import { Arrow } from '../sections';
import { honoreeName } from '../useMaison';
import '../maison.css';
import '../maison-extra.css';

// Spec 37 — pase del día de Maison (pantallas aprobadas: scratchpad/xvms, "Pase del día"). Negro, para
// la noche: saludo, la mesa en grande, el QR de entrada, quién viene y el plano del salón con la mesa
// resaltada. Los datos y las reglas (mostrar mesa, plano, álbum) son los del pase de las bodas.

const manrope = 'var(--font-manrope), Manrope, Arial, sans-serif';
const serif = 'var(--xvm-serif), "Bodoni Moda", Georgia, serif';

const PLAN: FloorPlanTheme = {
  frame: '#5a5650',
  fixtureFill: 'transparent', fixtureStroke: '#5a5650', fixtureText: '#A39E97', labelFont: manrope,
  tableFill: 'transparent', tableStroke: '#5a5650', tableText: '#A39E97', numberFont: serif,
  highlightFill: '#FBFAF8', highlightText: '#111111', highlightRing: '#FBFAF8', youLabel: '#FBFAF8',
  segTrack: { border: '1px solid #2E2C29' },
  segActive: { background: '#FBFAF8', color: '#111111', fontFamily: manrope, fontSize: 10, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase' },
  segIdle: { background: 'transparent', color: '#A39E97', fontFamily: manrope, fontSize: 10, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase' },
  hint: { fontFamily: manrope, fontSize: 13, lineHeight: 1.6, color: '#A39E97' },
};

function useLockBodyScroll() {
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prev = { h: html.style.overflow, o: body.style.overflow, p: body.style.position, t: body.style.top, w: body.style.width };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.o;
      body.style.position = prev.p;
      body.style.top = prev.t;
      body.style.width = prev.w;
      window.scrollTo(0, scrollY);
    };
  }, []);
}

// "Mesa 12" → "12"; otro nombre se muestra completo.
const tableLabel = (name: string) => /^mesa\s*(\d+)$/i.exec(name.trim())?.[1] ?? name.trim();

export default function EventDayPassMaison({ wedding, guest, guestUrlId, entryQrUrl = null, data, config, onClose }: EventDayPassProps) {
  const { t, currentLanguage } = useTranslations('eventDay');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = MAISON_COPY[lang].pass;
  const reduce = useReducedMotion();
  useLockBodyScroll();
  const images = useEventImages(wedding.id);
  const [phase, setPhase] = useState<ReturnType<typeof albumPhase> | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const qr = useQrDataUrl(entryQrUrl || '', '#111111', '#FBFAF8');

  const name = honoreeName(wedding);
  const people = data.people;
  const titular = people[0];
  const table = titular?.table?.name || null;
  const showTable = config.showTable && !data.loading && people.length > 0;
  const showPlan = config.showFloorPlan && !data.loading && hasPlacedTables(data.tables, data.highlightedTableIds);
  const showAlbum = config.showAlbum && (phase === 'open' || phase === 'closed');
  const photo = images.slots.pass;
  const label = (p: EventDayPerson, i: number) => (i === 0 ? c.you : fill(c.companion, { n: p.seatIndex }));
  const personName = (p: EventDayPerson) => p.name || fill(t('companion'), { n: p.seatIndex });

  return (
    <motion.div
      className={`xvm-scr ${bodoni.variable}`}
      role="dialog"
      aria-modal="true"
      aria-label={c.table}
      data-template-id="xv-maison"
      style={{ background: '#111111' }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className={`dpass${photo ? '' : ' xvm-nophoto'}`}>
        {photo ? (
          <div className="photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={name} style={{ animation: 'xvm-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />
            <span className="caps">{name} XV</span>
          </div>
        ) : (
          <div />
        )}
        <div className="body">
          <div className="head">
            <XvEnter as="p" className="caps gray" delay={0.15}>
              {fill(c.eyebrow, { name })}
            </XvEnter>
            <XvEnter as="h1" delay={0.25}>
              {c.hello} <em>{guest.name}</em>
            </XvEnter>
          </div>
          <div className="l-col">
            {(showTable || entryQrUrl) && (
              <XvEnter className="key" delay={0.35}>
                {showTable ? (
                  <div className="table">
                    <span className="caps gray">{c.table}</span>
                    {table ? <strong>{tableLabel(table)}</strong> : <p className="gray hint" style={{ marginTop: 12 }}>{c.noTable}</p>}
                  </div>
                ) : (
                  <div />
                )}
                {entryQrUrl && (
                  <div>
                    <div className="qr" role="img" aria-label={t('entryQrAria').split('{name}').join(guest.name)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {qr ? <img src={qr} alt="" style={{ width: '100%', height: 'auto' }} /> : <div style={{ aspectRatio: '1 / 1' }} />}
                    </div>
                    <p className="caps gray qr-cap">{c.reception}</p>
                  </div>
                )}
              </XvEnter>
            )}
            {showTable && people.length > 0 && (
              <XvEnter as="ul" className="people" delay={0.45}>
                {people.map((p, i) => (
                  <li key={p.seatIndex}>
                    <span>{personName(p)}</span>
                    <span className="caps gray">{p.table && p.table.name !== table ? p.table.name : p.name ? label(p, i) : ''}</span>
                  </li>
                ))}
              </XvEnter>
            )}
            {entryQrUrl && (
              <XvEnter as="p" className="gray hint" delay={0.55}>
                {c.hint}
              </XvEnter>
            )}
          </div>
          <div className="r-col">
            {showPlan && (
              <XvEnter className="plan" delay={0.65}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                  <span className="caps">{c.plan}</span>
                  {table && <span className="caps gray">{table}</span>}
                </div>
                <EventDayFloorPlan
                  tables={data.tables}
                  fixtures={data.fixtures}
                  highlightedTableIds={data.highlightedTableIds}
                  theme={PLAN}
                  labels={{ aria: t('floorPlanAria'), you: c.table, near: t('planNear'), whole: t('planWhole'), nearHint: t('planNearHint'), wholeHint: t('planWholeHint') }}
                />
              </XvEnter>
            )}
            <XvEnter className="xvm-pass-actions" delay={0.75}>
              <button type="button" className="btn ghost-light" onClick={onClose}>
                {c.view} <Arrow />
              </button>
              {showAlbum && (
                <a className="btn light" href={albumHref(wedding.id, lang, guestUrlId, wedding.eventType)} data-track-action="album_open">
                  {c.album}
                </a>
              )}
            </XvEnter>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
