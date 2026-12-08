'use client';

import { useMemo } from 'react';
import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { XvEnter } from '../../xv/Reveal';
import { XvContext } from '../../xv/context';
import { bi } from '../../xv/format';
import { Em, accessTime, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { escrituraAccentVars } from '../../../lib/corporate/accent';
import { escrituraFontVars } from '../fonts';
import { ESCRITURA_COPY } from '../copy';
import { Seal } from '../sections';
import '../escritura.css';
import '../escritura-extra.css';

// Spec 40 — un evento de empresa no usa "Aparta la fecha", pero el registro de templates pide la pantalla:
// si alguien lo activa, se ve el sello con la fecha y el aviso de que la invitación formal llega pronto.
const EMPTY_IMAGES = { loaded: true, slots: {}, gallery: [] };

export default function SaveTheDateEscritura({ wedding }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = ESCRITURA_COPY[lang];
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const visible = useMemo(() => () => true, []);
  const ctx = useMemo(() => ({ wedding, lang: lang as 'es' | 'en', images: EMPTY_IMAGES, visible }), [wedding, lang, visible]);
  const title = plain(bi(corp(wedding).eventName, lang)) || companyName(wedding);
  return (
    <XvContext.Provider value={ctx}>
      <div className={`ces ces-scr ${escrituraFontVars}`} data-template-id="corporate-escritura" style={escrituraAccentVars(wedding.corporate?.accent) as React.CSSProperties}>
        <div className="welcome" style={{ position: 'relative', minHeight: '100svh' }}>
          <div className="w-in">
            <XvEnter style={{ color: 'var(--wine)' }}>
              <Seal />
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
