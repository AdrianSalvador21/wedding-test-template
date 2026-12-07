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
import { galaFontVars } from '../fonts';
import { GALA_COPY } from '../copy';
import { Divider, GalaSymbols, Use } from '../sections';
import '../gala.css';
import '../gala-extra.css';

// Spec 38 — "Aparta la fecha" de Gala (pantallas aprobadas: scratchpad/xvgs). Cartel sobre la foto y
// el boleto marfil con muescas: día de la semana y mes a los lados, el día en grande al centro.
export default function SaveTheDateGala({ wedding, guestName }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage, t } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = GALA_COPY[lang];
  const images = useEventImages(wedding.id);
  const ready = useEventImagesReady(wedding.id, (imgs, wide) => [wide ? imgs.slots.hero || imgs.slots.heroMobile : imgs.slots.heroMobile || imgs.slots.hero]);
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
  const place = (wedding.saveTheDate?.place || wedding.xv?.place || '').trim();
  const [city, ...region] = place.split(/[,·]/).map((s) => s.trim()).filter(Boolean);
  const time = wedding.event?.ceremony?.time || wedding.event?.time || '';
  const daysLeft = date && now !== null ? Math.max(0, Math.floor((date.getTime() - now) / 864e5)) : null;
  const upcoming = !!date && now !== null && date.getTime() > now;
  const eyebrow = guestName ? fill(c.std.eyebrowGuest, { guest: guestName }) : c.std.eyebrow;
  const desk = images.slots.hero || images.slots.heroMobile;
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
    <div className={`xvg-scr xvg-page ${galaFontVars}`} data-template-id="xv-gala">
      <GalaSymbols />
      <div className="std">
        <div className="bg">
          {desk && <img className="d" src={desk} alt={name} style={{ animation: 'xvg-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />}
          {mob && <img className="m" src={mob} alt={name} style={{ animation: 'xvg-settle 2.8s cubic-bezier(.16,1,.3,1) both' }} />}
          <div className="poster">
            <XvEnter as="p" className="caps gold" delay={0.1}>
              {eyebrow}
            </XvEnter>
            <XvEnter as="p" className="nm" delay={0.2}>
              {name}
            </XvEnter>
          </div>
        </div>
        <div className="body">
          <div className="poster-d">
            <XvEnter as="p" className="xvmark" delay={0.1}>
              <i />
              <span>XV</span>
              <i />
            </XvEnter>
            <XvEnter as="p" className="caps gold" delay={0.15}>
              {eyebrow}
            </XvEnter>
            <XvEnter as="p" className="nm" delay={0.25}>
              {name}
            </XvEnter>
            <XvEnter delay={0.3}>
              <Divider />
            </XvEnter>
          </div>
          {parts && (
            <XvEnter className="ticket" delay={0.35}>
              <div className="in">
                <div className="side">
                  <span className="caps">{parts.weekday}</span>
                  <span className="v">
                    {parts.monthName}
                    <br />
                    {parts.year}
                  </span>
                </div>
                <div className="day">{parts.day}</div>
                <div className="side">
                  {time && <span className="caps">{lang === 'en' ? time : `${time} h`}</span>}
                  {city && (
                    <span className="v">
                      {city}
                      {region.length > 0 && (
                        <>
                          <br />
                          {region.join(' ')}
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </XvEnter>
          )}
          <XvEnter className="acts" delay={0.45}>
            {upcoming && (
              <button className="btn" type="button" onClick={() => setSheet(true)}>
                {c.std.add}
              </button>
            )}
            <span className="caps left" style={{ fontSize: 11 }}>
              {[upcoming ? fill(c.std.daysLeft, { n: daysLeft ?? 0 }) : '', c.std.formal].filter(Boolean).join(' · ')}
            </span>
          </XvEnter>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" style={{ position: 'fixed', zIndex: 80 }} onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="sheet frame" role="dialog" aria-modal="true" aria-labelledby="xvg-sheet-title">
            <div className="in">
              <Use id="fan" className="fan" />
              <h3 id="xvg-sheet-title">{c.std.add}</h3>
              <p className="caps muted" style={{ fontSize: 11 }}>
                {fill(c.std.sheetEyebrow, { name, date: date ? dayMonth(date, lang) : '' })}
              </p>
              <div className="opts">
                <button className="opt" type="button" onClick={addToPhone}>
                  <strong>{c.std.phone}</strong>
                  <span>{c.std.phoneHint}</span>
                </button>
                <button className="opt" type="button" onClick={openGoogle}>
                  <strong>{c.std.google}</strong>
                  <span>{c.std.googleHint}</span>
                </button>
              </div>
              <button className="tlink caps gold" type="button" style={{ fontSize: 11, background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setSheet(false)}>
                {c.std.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
