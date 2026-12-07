'use client';

import { useEffect, useState } from 'react';
import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { useEventImages } from '../../../hooks/useEventImages';
import { maisonSaveTheDateImages, useEventImagesReady } from '../../../hooks/useEventImagesReady';
import InvitationLoading from '../../InvitationLoading';
import { buildGoogleCalendarUrl, buildWeddingIcs, downloadIcs, getWeddingIcsFilename } from '../../../lib/calendar';
import { XvEnter } from '../../xv/Reveal';
import { bodoni } from '../fonts';
import { fill, MAISON_COPY } from '../copy';
import { Arrow } from '../sections';
import { dateParts, dayMonth, eventDate, honoreeName } from '../useMaison';
import '../maison.css';
import '../maison-extra.css';

// Spec 37 — "Aparta la fecha" de Maison (pantallas aprobadas: scratchpad/xvms). Foto a la izquierda
// (arriba en móvil, con el nombre encima), el día en grande con su mes dibujado, hora y ciudad, y
// "Agregar a mi calendario" con las mismas dos opciones que las bodas (.ics y Google Calendar).

function monthCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = domingo
  const offset = (first + 6) % 7; // la semana empieza en lunes
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { offset, days };
}

export default function SaveTheDateMaison({ wedding, guestName }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = MAISON_COPY[lang];
  const images = useEventImages(wedding.id);
  const photoReady = useEventImagesReady(wedding.id, maisonSaveTheDateImages);
  const { t: tTemplate } = useTranslations('template');
  const [sheet, setSheet] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const parts = date ? dateParts(date, lang) : null;
  const place = (wedding.saveTheDate?.place || wedding.xv?.place || '').trim();
  const time = wedding.event?.ceremony?.time || wedding.event?.time || '';
  const daysLeft = date && now !== null ? Math.max(0, Math.floor((date.getTime() - now) / 864e5)) : null;
  const upcoming = daysLeft !== null && date && date.getTime() > (now ?? 0);
  const eyebrow = guestName ? fill(c.std.eyebrowGuest, { guest: guestName }) : c.std.eyebrow;
  // Como en el diseño aprobado: la foto vertical también en la columna de escritorio.
  const desk = images.slots.heroMobile || images.slots.hero;
  const mob = images.slots.heroMobile || images.slots.hero;
  const hasPhoto = !!(desk || mob);
  const grid = parts ? monthCells(parts.year, parts.month) : null;

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheet]);

  const addToPhone = () => {
    downloadIcs(getWeddingIcsFilename(wedding, lang), buildWeddingIcs(wedding, lang));
    setSheet(false);
  };
  const googleUrl = () => {
    // El evento lleva al link de la invitación, no a la vista previa ni a la demo con nombre.
    const url = new URL(window.location.href);
    url.searchParams.delete('preview');
    url.searchParams.delete('vista');
    url.searchParams.delete('invitado');
    url.pathname = url.pathname.replace(/\/aparta-la-fecha\/?$/, '');
    return buildGoogleCalendarUrl(wedding, lang, url.toString());
  };

  // Misma pantalla de carga que mientras llegan los datos: se abre ya con la foto lista.
  if (!photoReady) return <InvitationLoading message={tTemplate('loading')} />;

  return (
    <div className={`xvm-scr xvm-page ${bodoni.variable}`} data-template-id="xv-maison">
      <div className={`std${hasPhoto ? '' : ' xvm-nophoto'}`}>
        {hasPhoto && (
          <div className="photo">
            {desk && <img className="xvm-d" src={desk} alt={name} style={{ animation: 'xvm-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />}
            {mob && <img className="xvm-m" src={mob} alt={name} style={{ animation: 'xvm-settle 2.4s cubic-bezier(.16,1,.3,1) both' }} />}
            <div className="over">
              <XvEnter as="p" className="caps" delay={0.15}>
                {eyebrow}
              </XvEnter>
              <XvEnter as="p" className="name" delay={0.25}>
                {name}
              </XvEnter>
            </div>
          </div>
        )}
        <div className="body">
          <div className="left">
            <XvEnter as="p" className="caps gray" delay={0.15}>
              {eyebrow}
            </XvEnter>
            <XvEnter as="p" className="name" delay={0.25}>
              {name}
            </XvEnter>
            <XvEnter as="p" className="serif" delay={0.35} style={{ fontSize: 28, fontStyle: 'italic', lineHeight: 1.2 }}>
              {c.std.subtitle}
            </XvEnter>
          </div>
          {parts && grid && (
            <XvEnter className="when" delay={0.35}>
              <div className="numeral">
                <strong>{parts.day}</strong>
                <span>
                  <span className="caps">{parts.monthName}</span>
                  <span className="caps gray">{parts.year}</span>
                </span>
              </div>
              <div className="month" role="img" aria-label={fill(c.std.monthAria, { month: `${parts.monthName} ${parts.year}`, day: parts.day })}>
                {c.std.dow.map((d, i) => (
                  <span key={`dow-${i}`} className="dow">
                    {d}
                  </span>
                ))}
                {Array.from({ length: grid.days }, (_, i) => i + 1).map((d) => (
                  <span key={d} className={`day${d === parts.day ? ' mark' : ''}`} style={d === 1 ? { gridColumn: grid.offset + 1 } : undefined}>
                    {d}
                  </span>
                ))}
              </div>
            </XvEnter>
          )}
          {(parts || place) && (
            <XvEnter className="place" delay={0.45}>
              <span className="caps">{[parts?.weekday, time && (lang === 'en' ? time : `${time} h`)].filter(Boolean).join(' · ')}</span>
              {place && <span className="caps gray">{place}</span>}
            </XvEnter>
          )}
          <XvEnter className="actions" delay={0.55}>
            {upcoming && (
              <button className="btn" type="button" onClick={() => setSheet(true)}>
                {c.std.add}
              </button>
            )}
            <span className="caps gray">{[upcoming ? fill(c.std.daysLeft, { n: daysLeft ?? 0 }) : '', c.std.formal].filter(Boolean).join(' · ')}</span>
          </XvEnter>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="xvm-sheet-title">
            <p className="caps gray">{fill(c.std.sheetEyebrow, { name, date: date ? dayMonth(date, lang) : '' })}</p>
            <h3 id="xvm-sheet-title">{c.std.add}</h3>
            <div>
              <button className="opt" type="button" onClick={addToPhone}>
                <span>
                  <strong>{c.std.phone}</strong>
                  <span className="caps gray">{c.std.phoneHint}</span>
                </span>
                <Arrow />
              </button>
              <a className="opt" href="#" onClick={(e) => { e.preventDefault(); window.open(googleUrl(), '_blank', 'noopener'); setSheet(false); }}>
                <span>
                  <strong>{c.std.google}</strong>
                  <span className="caps gray">{c.std.googleHint}</span>
                </span>
                <Arrow />
              </a>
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
