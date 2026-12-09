'use client';

import { useMemo } from 'react';
import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { XvEnter } from '../../xv/Reveal';
import { XvContext } from '../../xv/context';
import { bi } from '../../xv/format';
import { Em, accessTime, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { escrituraAccentVars } from '../../../lib/corporate/accent';
import { temporadaFontVars } from '../fonts';
import { TEMPORADA_COPY } from '../copy';
import { Lockup } from '../sections';
import '../temporada.css';
import '../temporada-extra.css';
import '../temporada-season.css';

// Spec 40 — un evento de empresa no usa "Aparta la fecha", pero el registro de templates pide la pantalla:
// si alguien lo activa, se ve el sello con la fecha y el aviso de que la invitación formal llega pronto.
const EMPTY_IMAGES = { loaded: true, slots: {}, gallery: [] };

export default function SaveTheDateTemporada({ wedding }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = TEMPORADA_COPY[lang];
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const visible = useMemo(() => () => true, []);
  const ctx = useMemo(() => ({ wedding, lang: lang as 'es' | 'en', images: EMPTY_IMAGES, visible }), [wedding, lang, visible]);
  const title = plain(bi(corp(wedding).eventName, lang)) || companyName(wedding);
  return (
    <XvContext.Provider value={ctx}>
      <div className={`cet cet-scr ${temporadaFontVars}`} data-template-id="corporate-temporada" style={escrituraAccentVars(wedding.corporate?.accent) as React.CSSProperties}>
        <div className="welcome" style={{ position: 'relative', minHeight: '100svh' }}>
          <div className="w-in">
            <XvEnter>
              <Lockup className="w-lockup" logoSize={104} />
            </XvEnter>
            <XvEnter as="h1" delay={0.15}>
              {dm ? <Em text={`${title} *${dm.day} ${lang === 'en' ? dm.month : dm.month.replace(/^de /, '')}*`} /> : title}
            </XvEnter>
            {time && (
              <XvEnter as="p" delay={0.25}>
                {lang === 'en' ? time : `${time} h`}
              </XvEnter>
            )}
            <XvEnter as="p" className="kicker" delay={0.35}>
              {c.saveTheDate.soon}
            </XvEnter>
          </div>
        </div>
      </div>
    </XvContext.Provider>
  );
}
