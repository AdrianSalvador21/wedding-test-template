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
import { romanceFontVars } from '../fonts';
import { ROMANCE_COPY } from '../copy';
import { Arrow } from '../sections';
import '../romance.css';
import '../romance-extra.css';

// Spec 38 — "Aparta la fecha" de Romance (pantallas aprobadas: scratchpad/xvrs): banda de foto arriba,
// el nombre en caligrafía y la fecha en tres columnas con el día en cursiva rosa al centro.
export default function SaveTheDateRomance({ wedding, guestName }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage, t } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = ROMANCE_COPY[lang];
  const images = useEventImages(wedding.id);
  const ready = useEventImagesReady(wedding.id, (imgs, wide) => [wide ? imgs.slots.band || imgs.slots.hero : imgs.slots.heroMobile || imgs.slots.hero]);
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
  const desk = images.slots.band || images.slots.hero;
  const mob = images.slots.heroMobile || images.slots.hero;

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
    <div className={`xvr-scr xvr-page ${romanceFontVars}`} data-template-id="xv-romance">
      <div className="std">
        <div className="band">
          {desk && <img className="d" src={desk} alt={name} style={{ animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />}
          {mob && <img className="m" src={mob} alt={name} style={{ animation: 'xvr-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />}
        </div>
        <div className="body">
          <XvEnter as="p" className="eyebrow" delay={0.1}>
            {eyebrow}
          </XvEnter>
          <XvEnter as="p" className="script nm" delay={0.2}>
            {name}
          </XvEnter>
          {parts && (
            <XvEnter className="when" delay={0.3}>
              <div>
                <span className="sc">{parts.weekday}</span>
                <span className="v">{lang === 'en' ? `${parts.monthName} ${parts.year}` : `${parts.monthName} de ${parts.year}`}</span>
              </div>
              <div className="big">{parts.day}</div>
              <div>
                {time && <span className="sc">{lang === 'en' ? time : `${time} h`}</span>}
                {place && <span className="v">{place}</span>}
              </div>
            </XvEnter>
          )}
          <XvEnter className="acts" delay={0.4}>
            {upcoming && (
              <button className="btn" type="button" onClick={() => setSheet(true)}>
                {c.std.add}
              </button>
            )}
            <span className="left">
              {upcoming && `${fill(c.std.daysLeft, { n: daysLeft ?? 0 })} · `}
              <em>{c.std.formal}</em>
            </span>
          </XvEnter>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" style={{ position: 'fixed', zIndex: 80 }} onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="xvr-sheet-title">
            <p className="sc" style={{ fontSize: 12 }}>
              {fill(c.std.sheetEyebrow, { name, date: date ? dayMonth(date, lang) : '' })}
            </p>
            <h3 id="xvr-sheet-title">{c.std.add}</h3>
            <div>
              <button className="opt" type="button" onClick={addToPhone}>
                <span>
                  <strong>{c.std.phone}</strong>
                  <small>{c.std.phoneHint}</small>
                </span>
                <Arrow />
              </button>
              <button className="opt" type="button" onClick={openGoogle}>
                <span>
                  <strong>{c.std.google}</strong>
                  <small>{c.std.googleHint}</small>
                </span>
                <Arrow />
              </button>
            </div>
            <button className="tlink sc" type="button" style={{ fontSize: 12, background: 'none', border: 0, borderBottom: '1px solid var(--rose-soft)', cursor: 'pointer' }} onClick={() => setSheet(false)}>
              {c.std.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
