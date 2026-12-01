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
import { celestialFontVars } from '../fonts';
import { CELESTIAL_COPY } from '../copy';
import { Arrow, Spark } from '../sections';
import '../celestial.css';
import '../celestial-extra.css';

// Spec 38 — pase del día de Celestial (pantallas aprobadas: scratchpad/xvcs v3, "Pase del día"): un
// boleto celeste con el medallón de la quinceañera, la perforación, la mesa y el QR de entrada; a un
// lado, el plano. Datos y reglas iguales a los del pase de las bodas.

const sans = 'var(--xvc-sans), "Jost", Arial, sans-serif';
const display = 'var(--xvc-display), "Gilda Display", Georgia, serif';

const PLAN: FloorPlanTheme = {
  frame: 'rgba(215,220,231,.2)',
  fixtureFill: 'transparent', fixtureStroke: 'rgba(215,220,231,.28)', fixtureText: '#A6B0CC', labelFont: sans,
  tableFill: 'transparent', tableStroke: 'rgba(215,220,231,.28)', tableText: '#A6B0CC', numberFont: display, numberItalic: false,
  highlightFill: '#E9DDBA', highlightText: '#0A1230', highlightRing: '#E9DDBA', youLabel: '#E9DDBA',
  segTrack: { border: '1px solid rgba(215,220,231,.2)' },
  segActive: { background: '#EEF1F6', color: '#0A1230', fontFamily: sans, fontSize: 10, fontWeight: 400, letterSpacing: '0.2em', textTransform: 'uppercase' },
  segIdle: { background: 'transparent', color: '#A6B0CC', fontFamily: sans, fontSize: 10, fontWeight: 400, letterSpacing: '0.2em', textTransform: 'uppercase' },
  hint: { fontFamily: sans, fontSize: 13, color: '#A6B0CC' },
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

export default function PassCelestial({ wedding, guest, guestUrlId, entryQrUrl = null, data, config, onClose }: EventDayPassProps) {
  const { t, currentLanguage } = useTranslations('eventDay');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = CELESTIAL_COPY[lang].pass;
  const reduce = useReducedMotion();
  useLockBodyScroll();
  const images = useEventImages(wedding.id);
  const [phase, setPhase] = useState<ReturnType<typeof albumPhase> | null>(null);
  useEffect(() => setPhase(albumPhase(wedding)), [wedding]);
  const qr = useQrDataUrl(entryQrUrl || '', '#0A1230', '#EEF1F6');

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
      className={`xvc-scr ${celestialFontVars}`}
      role="dialog"
      aria-modal="true"
      aria-label={c.table}
      data-template-id="xv-celestial"
      style={{ background: '#0A1230' }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="pass2">
        <div className="ticket">
          {photo && (
            <XvEnter className="medal" delay={0}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={name} />
            </XvEnter>
          )}
          <XvEnter as="p" className="kicker caps" delay={0.1} style={{ fontSize: 11 }}>
            <Spark />
            {fill(c.eyebrow, { name })}
          </XvEnter>
          <XvEnter as="h1" delay={0.2}>
            {`${c.hello} ${guest.name.split(' ')[0]}`}
          </XvEnter>
          {(showTable || entryQrUrl) && (
            <XvEnter className="tix" delay={0.3} style={showTable && entryQrUrl ? undefined : { gridTemplateColumns: '1fr' }}>
              {showTable && (
                <div className="num">
                  <span className="caps">{c.table}</span>
                  {table ? (
                    <strong>
                      {tableLabel(table)}
                      <Spark />
                    </strong>
                  ) : (
                    <p className="muted hint">{c.noTable}</p>
                  )}
                </div>
              )}
              {showTable && entryQrUrl && <span className="sep" aria-hidden="true" />}
              {entryQrUrl && (
                <div className="qrw">
                  <div className="qr" role="img" aria-label={t('entryQrAria').split('{name}').join(guest.name)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {qr ? <img src={qr} alt="" style={{ width: '100%', height: 'auto' }} /> : <div style={{ aspectRatio: '1 / 1' }} />}
                  </div>
                  <p className="caps qr-cap">{c.reception}</p>
                </div>
              )}
            </XvEnter>
          )}
          {showTable && people.length > 0 && (
            <XvEnter as="ul" className="ppl" delay={0.4}>
              {people.map((p, i) => (
                <li key={p.seatIndex}>
                  <span>{personName(p)}</span>
                  <span>{p.table && p.table.name !== table ? p.table.name : i === 0 ? c.you : p.name ? fill(c.companion, { n: p.seatIndex }) : ''}</span>
                </li>
              ))}
            </XvEnter>
          )}
          {entryQrUrl && (
            <XvEnter as="p" className="muted hint" delay={0.5}>
              {c.hint}
            </XvEnter>
          )}
        </div>
        <div className="pass-side">
          {showPlan && (
            <XvEnter className="plan" delay={0.6}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingBottom: 10, borderBottom: '1px solid var(--line)' }}>
                <span className="caps">{c.plan}</span>
                {table && (
                  <span className="caps" style={{ color: 'var(--star)' }}>
                    {table}
                  </span>
                )}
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
            <button type="button" className="btn line" onClick={onClose}>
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
    </motion.div>
  );
}
