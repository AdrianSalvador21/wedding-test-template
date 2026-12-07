'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from '../../../lib/translations';
import { albumPhase } from '../../../lib/album';
import { albumHref } from '../../album/AlbumFab';
import { useQrDataUrl } from '../../checkIn/EntryQr';
import EventDayFloorPlan, { hasPlacedTables, type FloorPlanTheme } from '../../eventDay/EventDayFloorPlan';
import type { EventDayPassProps } from '../../eventDay/EventDayPass';
import type { EventDayPerson } from '../../../hooks/useEventDayPass';
import { XvEnter } from '../../xv/Reveal';
import { fill, honoreeName } from '../../xv/format';
import { galaFontVars } from '../fonts';
import { GALA_COPY } from '../copy';
import { Divider, GalaSymbols, Use } from '../sections';
import '../gala.css';
import '../gala-extra.css';

// Spec 38 — pase del día de Gala (pantallas aprobadas: scratchpad/xvgs, "Pase del día"): el boleto
// marfil de la noche con la mesa en grande, quién viene y un talón perforado con el QR de entrada,
// y el plano del salón en línea dorada. Datos y reglas iguales a los del pase de las bodas.

const sans = 'var(--xvg-sans), "Josefin Sans", Arial, sans-serif';
const display = 'var(--xvg-display), Italiana, Georgia, serif';

const PLAN: FloorPlanTheme = {
  frame: 'rgba(199,164,100,.55)',
  fixtureFill: 'transparent', fixtureStroke: 'rgba(199,164,100,.55)', fixtureText: '#B4C3BC', labelFont: sans,
  tableFill: 'transparent', tableStroke: 'rgba(199,164,100,.55)', tableText: '#B4C3BC', numberFont: display,
  highlightFill: '#C7A464', highlightText: '#0B1D19', highlightRing: '#C7A464', youLabel: '#D9BE86',
  segTrack: { border: '1px solid rgba(199,164,100,.38)' },
  segActive: { background: '#C7A464', color: '#0B1D19', fontFamily: sans, fontSize: 10, fontWeight: 400, letterSpacing: '0.2em', textTransform: 'uppercase' },
  segIdle: { background: 'transparent', color: '#B4C3BC', fontFamily: sans, fontSize: 10, fontWeight: 400, letterSpacing: '0.2em', textTransform: 'uppercase' },
  hint: { fontFamily: sans, fontSize: 13, lineHeight: 1.6, color: '#B4C3BC' },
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

const tableLabel = (name: string) => /^mesa\s*(\d+)$/i.exec(name.trim())?.[1] ?? name.trim();

export default function PassGala({ wedding, guest, guestUrlId, entryQrUrl = null, data, config, onClose }: EventDayPassProps) {
  const { t, currentLanguage } = useTranslations('eventDay');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = GALA_COPY[lang].pass;
  const reduce = useReducedMotion();
  useLockBodyScroll();
  const [phase, setPhase] = useState<ReturnType<typeof albumPhase> | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const qr = useQrDataUrl(entryQrUrl || '', '#15201D', '#FFFFFF');

  const name = honoreeName(wedding);
  const people = data.people;
  const table = people[0]?.table?.name || null;
  const showTable = config.showTable && !data.loading && people.length > 0;
  const showPlan = config.showFloorPlan && !data.loading && hasPlacedTables(data.tables, data.highlightedTableIds);
  const showAlbum = config.showAlbum && (phase === 'open' || phase === 'closed');
  const companions = Math.max(0, people.length - 1);
  const personName = (p: EventDayPerson) => p.name || fill(t('companion'), { n: p.seatIndex });

  return (
    <motion.div
      className={`xvg-scr ${galaFontVars}`}
      role="dialog"
      aria-modal="true"
      aria-label={c.table}
      data-template-id="xv-gala"
      style={{ background: '#0B1D19' }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <GalaSymbols />
      <div className="pass">
        <svg className="branch b-tl" aria-hidden="true">
          <use href="#xvg-branch" />
        </svg>
        <svg className="branch b-br" aria-hidden="true">
          <use href="#xvg-branch" />
        </svg>
        <div className="head">
          <XvEnter>
            <Use id="fan" className="fan" />
          </XvEnter>
          <XvEnter as="p" className="caps gold" delay={0.1}>
            {fill(c.eyebrow, { name })}
          </XvEnter>
          <XvEnter as="h1" delay={0.2}>
            {`${c.hello} ${guest.name.split(' ')[0]}`}
          </XvEnter>
        </div>
        <XvEnter className="gp" delay={0.3}>
          <div className="in" style={entryQrUrl ? undefined : { gridTemplateColumns: '1fr' }}>
            <div className="main">
              {showTable && (
                <div className="tbl">
                  <span className="caps">{c.table}</span>
                  <strong>{table ? tableLabel(table) : '—'}</strong>
                </div>
              )}
              <span className="caps">{c.passOf}</span>
              <p className="who">
                {guest.name}
                {companions > 0 && (
                  <>
                    <br />
                    {companions === 1 ? c.andCompanion : fill(c.andCompanions, { n: companions })}
                  </>
                )}
              </p>
              {showTable && people.length > 1 && (
                <ul className="ppl">
                  {people.map((p, i) => (
                    <li key={p.seatIndex}>
                      <span>{personName(p)}</span>
                      <span>{p.table && p.table.name !== table ? p.table.name : i === 0 ? c.you : p.name ? fill(c.companion, { n: p.seatIndex }) : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
              {showTable && !table && <p style={{ gridColumn: '1 / -1', fontSize: 13 }}>{c.noTable}</p>}
            </div>
            {entryQrUrl && (
              <div className="stub">
                <div className="qr" role="img" aria-label={t('entryQrAria').split('{name}').join(guest.name)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {qr ? <img src={qr} alt="" style={{ width: '100%', height: 'auto' }} /> : <div style={{ aspectRatio: '1 / 1' }} />}
                </div>
                <span className="caps" style={{ fontSize: 11, color: 'var(--gold-ink)' }}>
                  {c.reception}
                </span>
                <p>{c.hint}</p>
              </div>
            )}
          </div>
        </XvEnter>
        {showPlan && (
          <XvEnter className="plan" delay={0.4}>
            <Divider />
            <span className="caps gold" style={{ fontSize: 11 }}>
              {c.plan}
            </span>
            <EventDayFloorPlan
              tables={data.tables}
              fixtures={data.fixtures}
              highlightedTableIds={data.highlightedTableIds}
              theme={PLAN}
              labels={{ aria: t('floorPlanAria'), you: c.table, near: t('planNear'), whole: t('planWhole'), nearHint: t('planNearHint'), wholeHint: t('planWholeHint') }}
            />
          </XvEnter>
        )}
        <XvEnter delay={0.5} style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="btn line" onClick={onClose}>
            {c.view} <Use id="arrow" style={{ width: 18, height: 18 }} />
          </button>
          {showAlbum && (
            <a className="btn" href={albumHref(wedding.id, lang, guestUrlId, wedding.eventType)} data-track-action="album_open">
              {c.album}
            </a>
          )}
        </XvEnter>
      </div>
    </motion.div>
  );
}
