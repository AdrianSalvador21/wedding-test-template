'use client';

import { useEffect, useState } from 'react';
import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { useEventImages } from '../../../hooks/useEventImages';
import { useEventImagesReady } from '../../../hooks/useEventImagesReady';
import { buildGoogleCalendarUrl, buildWeddingIcs, downloadIcs, getWeddingIcsFilename } from '../../../lib/calendar';
import InvitationLoading from '../../InvitationLoading';
import { XvEnter } from '../../xv/Reveal';
import { dateParts, dayMonth, eventDate, fill, honoreeName } from '../../xv/format';
import { celestialFontVars } from '../fonts';
import { CELESTIAL_COPY } from '../copy';
import { Arrow, Spark } from '../sections';
import '../celestial.css';
import '../celestial-extra.css';

// Spec 38 — "Aparta la fecha" de Celestial (pantallas aprobadas: scratchpad/xvcs v3): la foto a sangre
// y, en la banda perla, el nombre, el día monumental y los datos. En móvil la foto va arriba y el
// nombre abajo, para no tapar la cara.
export default function SaveTheDateCelestial({ wedding, guestName }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage, t } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = CELESTIAL_COPY[lang];
  const images = useEventImages(wedding.id);
  const ready = useEventImagesReady(wedding.id, (imgs) => [imgs.slots.hero || imgs.slots.heroMobile]);
  const [sheet, setSheet] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheet]);

  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const parts = date ? dateParts(date, lang) : null;
  const place = (wedding.saveTheDate?.place || wedding.xv?.place || '').replace(/\s*·\s*/g, ', ').trim();
  const time = wedding.event?.ceremony?.time || wedding.event?.time || '';
  const daysLeft = date && now !== null ? Math.max(0, Math.floor((date.getTime() - now) / 864e5)) : null;
  const upcoming = !!date && now !== null && date.getTime() > now;
  const eyebrow = guestName ? fill(c.std.eyebrowGuest, { guest: guestName }) : c.std.eyebrow;
  const photo = images.slots.hero || images.slots.heroMobile;

  const addToPhone = () => {
    downloadIcs(getWeddingIcsFilename(wedding, lang), buildWeddingIcs(wedding, lang));
    setSheet(false);
  };
  const openGoogle = () => {
    const url = new URL(window.location.href);
    ['preview', 'vista', 'invitado'].forEach((k) => url.searchParams.delete(k));
    url.pathname = url.pathname.replace(/\/aparta-la-fecha\/?$/, '');
    window.open(buildGoogleCalendarUrl(wedding, lang, url.toString()), '_blank', 'noopener');
    setSheet(false);
  };

  if (!ready) return <InvitationLoading message={t('loading')} />;

  return (
    <div className={`xvc-scr xvc-page ${celestialFontVars}`} data-template-id="xv-celestial">
      <div className="std" style={photo ? undefined : { gridTemplateColumns: '1fr' }}>
        {photo && (
          <div className="ph">
            <img src={photo} alt={name} style={{ animation: 'xvc-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />
          </div>
        )}
        <div className="body pearl">
          <div className="left-d" style={{ display: 'flex' }}>
            <XvEnter as="p" className="kicker caps" delay={0.1}>
              <Spark style={{ color: '#B49A5E' }} />
              {eyebrow}
            </XvEnter>
            <XvEnter as="p" className="nm" delay={0.2}>
              {name}
            </XvEnter>
            <XvEnter as="p" className="display" delay={0.3} style={{ fontSize: 26 }}>
              {c.std.subtitle}
            </XvEnter>
          </div>
          {parts && (
            <XvEnter className="facts" delay={0.3}>
              <p className="big">{parts.day}</p>
              <div className="rows">
                <span className="caps">{[parts.weekday, time && (lang === 'en' ? time : `${time} h`)].filter(Boolean).join(' · ')}</span>
                <p>{lang === 'en' ? `${parts.monthName} ${parts.year}` : `${parts.monthName} de ${parts.year}`}</p>
                {place && <p>{place}</p>}
              </div>
            </XvEnter>
          )}
          <XvEnter className="acts" delay={0.4}>
            {upcoming && (
              <button className="btn" type="button" onClick={() => setSheet(true)}>
                {c.std.add}
              </button>
            )}
            <span className="muted">{[upcoming ? fill(c.std.daysLeft, { n: daysLeft ?? 0 }) : '', c.std.formal].filter(Boolean).join(' · ')}</span>
          </XvEnter>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" style={{ position: 'fixed' }} onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="xvc-sheet-title">
            <p className="kicker caps" style={{ fontSize: 11 }}>
              <Spark />
              {fill(c.std.sheetEyebrow, { name, date: date ? dayMonth(date, lang) : '' })}
            </p>
            <h3 id="xvc-sheet-title">{c.std.add}</h3>
            <div>
              <button className="opt" type="button" onClick={addToPhone}>
                <span>
                  <strong>{c.std.phone}</strong>
                  <small>{c.std.phoneHint}</small>
                </span>
                <span style={{ width: 16, height: 16, display: 'inline-flex', color: 'var(--star)' }}>
                  <Arrow />
                </span>
              </button>
              <button className="opt" type="button" onClick={openGoogle}>
                <span>
                  <strong>{c.std.google}</strong>
                  <small>{c.std.googleHint}</small>
                </span>
                <span style={{ width: 16, height: 16, display: 'inline-flex', color: 'var(--star)' }}>
                  <Arrow />
                </span>
              </button>
            </div>
            <button className="tlink caps" type="button" onClick={() => setSheet(false)}>
              {c.std.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
