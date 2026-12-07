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
import { fill, honoreeName } from '../../xv/format';
import { romanceFontVars } from '../fonts';
import { ROMANCE_COPY } from '../copy';
import { Arrow } from '../sections';
import '../romance.css';
import '../romance-extra.css';

// Spec 38 — pase del día de Romance (pantallas aprobadas: scratchpad/xvrs, "Pase del día"): fondo vino,
// la mesa en cursiva rosa, el QR de entrada, quién viene y el plano. Datos y reglas iguales a los del
// pase de las bodas.

const text = 'var(--xvr-text), "EB Garamond", Georgia, serif';
const serif = 'var(--xvr-serif), "Cormorant Garamond", Georgia, serif';

const PLAN: FloorPlanTheme = {
  frame: 'rgba(247,236,230,.22)',
  fixtureFill: 'transparent', fixtureStroke: 'rgba(247,236,230,.3)', fixtureText: '#CFAFB0', labelFont: text,
  tableFill: 'transparent', tableStroke: 'rgba(247,236,230,.3)', tableText: '#CFAFB0', numberFont: serif, numberItalic: true,
  highlightFill: '#F7ECE6', highlightText: '#4F1F2A', highlightRing: '#D9B6B3', youLabel: '#D9B6B3',
  segTrack: { border: '1px solid rgba(247,236,230,.22)' },
  segActive: { background: '#F7ECE6', color: '#4F1F2A', fontFamily: text, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' },
  segIdle: { background: 'transparent', color: '#CFAFB0', fontFamily: text, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' },
  hint: { fontFamily: serif, fontStyle: 'italic', fontSize: 15, color: '#CFAFB0' },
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

export default function PassRomance({ wedding, guest, guestUrlId, entryQrUrl = null, data, config, onClose }: EventDayPassProps) {
  const { t, currentLanguage } = useTranslations('eventDay');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = ROMANCE_COPY[lang].pass;
  const reduce = useReducedMotion();
  useLockBodyScroll();
  const images = useEventImages(wedding.id);
  const [phase, setPhase] = useState<ReturnType<typeof albumPhase> | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const qr = useQrDataUrl(entryQrUrl || '', '#4F1F2A', '#FBF6F0');

  const name = honoreeName(wedding);
  const people = data.people;
  const table = people[0]?.table?.name || null;
  const showTable = config.showTable && !data.loading && people.length > 0;
  const showPlan = config.showFloorPlan && !data.loading && hasPlacedTables(data.tables, data.highlightedTableIds);
  const showAlbum = config.showAlbum && (phase === 'open' || phase === 'closed');
  const photo = images.slots.pass;
  const personName = (p: EventDayPerson) => p.name || fill(t('companion'), { n: p.seatIndex });

  return (
    <motion.div
      className={`xvr-scr ${romanceFontVars}`}
      role="dialog"
      aria-modal="true"
      aria-label={c.table}
      data-template-id="xv-romance"
      style={{ background: '#4F1F2A' }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="pass" style={photo ? undefined : { gridTemplateRows: 'none', gridTemplateColumns: 'none' }}>
        {photo && (
          <div className="ph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={name} style={{ objectPosition: '50% 20%', animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />
          </div>
        )}
        <div className="body">
          <div className="hd">
            <XvEnter as="p" className="sc" delay={0.1}>
              {c.today}
            </XvEnter>
            <XvEnter as="p" className="script" delay={0.2}>
              {name}
            </XvEnter>
            <XvEnter as="h1" delay={0.3}>
              {lang === 'en' ? 'Hi, ' : 'Hola, '}
              <em>{guest.name.split(' ')[0]}</em>
            </XvEnter>
          </div>
          <div className="lc">
            {(showTable || entryQrUrl) && (
              <XvEnter className="tbl" delay={0.4}>
                {showTable ? (
                  <div>
                    <span className="sc">{c.table}</span>
                    {table ? <strong>{tableLabel(table)}</strong> : <p className="muted hint" style={{ marginTop: 10 }}>{c.noTable}</p>}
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
                    <p className="sc qr-cap">{c.reception}</p>
                  </div>
                )}
              </XvEnter>
            )}
            {showTable && people.length > 0 && (
              <XvEnter as="ul" className="ppl" delay={0.5}>
                {people.map((p, i) => (
                  <li key={p.seatIndex}>
                    <span>{personName(p)}</span>
                    <span>{p.table && p.table.name !== table ? p.table.name : i === 0 ? c.youShort : p.name ? c.companionShort : ''}</span>
                  </li>
                ))}
              </XvEnter>
            )}
            {entryQrUrl && (
              <XvEnter as="p" className="muted hint" delay={0.55}>
                {c.hint}
              </XvEnter>
            )}
          </div>
          <div className="rc">
            {showPlan && (
              <XvEnter className="plan" delay={0.6}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingBottom: 10, borderBottom: '1px solid var(--line-wine)' }}>
                  <span className="sc">{c.plan}</span>
                  {table && <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--rose-soft)' }}>{table.toLowerCase()}</span>}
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
            <XvEnter delay={0.7} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn line-w" onClick={onClose}>
                {c.view} <Arrow />
              </button>
              {showAlbum && (
                <a className="btn" href={albumHref(wedding.id, lang, guestUrlId, wedding.eventType)} data-track-action="album_open">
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
