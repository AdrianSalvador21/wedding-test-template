'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { XvEnter } from '../../xv/Reveal';
import { bi } from '../../xv/format';
import { companyName, corp, dayAndMonth } from '../../corporate/format';
import { editorialFontVars } from '../fonts';
import { EDITORIAL_COPY } from '../copy';
import { LastItalic, headlineLines } from '../sections';
import '../editorial.css';
import '../editorial-extra.css';

// Spec 40 — un evento de empresa no usa "Aparta la fecha", pero el registro de templates pide la
// pantalla: si alguien lo activa, se ve la portada verde con la fecha y el aviso de que la invitación
// completa llega pronto.
export default function SaveTheDateEditorial({ wedding }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = EDITORIAL_COPY[lang];
  const dm = dayAndMonth(wedding, lang);
  const lines = headlineLines(bi(corp(wedding).headline, lang));
  return (
    <div className={`ced ced-inv ced-scr ${editorialFontVars}`} data-template-id="corporate-editorial">
      <div className="cover ced-std">
        <div className="wrap">
          <XvEnter>
            <div className="mast">
              <p className="name">
                <LastItalic text={companyName(wedding)} />
              </p>
              <p className="issue caps">{c.mast.issue}</p>
            </div>
          </XvEnter>
          {dm && (
            <XvEnter as="p" className="big-num tab" delay={0.12} style={{ marginTop: 40 }}>
              {dm.day}
            </XvEnter>
          )}
          {dm && (
            <XvEnter as="p" className="caps" delay={0.2} style={{ marginTop: 18, color: 'var(--gold-soft)' }}>
              {lang === 'en' ? `${dm.weekday}, ${dm.month}` : `${dm.weekday} ${dm.month}`}
            </XvEnter>
          )}
          {lines.length > 0 && (
            <XvEnter as="p" className="cover-title" delay={0.3} style={{ marginTop: 28, fontSize: 'clamp(48px, 12cqi, 110px)' }}>
              {lines.map((l, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  {l.em ? <em>{l.text}</em> : l.text}
                </span>
              ))}
            </XvEnter>
          )}
          <XvEnter as="p" className="caps" delay={0.4} style={{ marginTop: 32, color: 'var(--on-pine-mute)' }}>
            {c.saveTheDate.soon}
          </XvEnter>
        </div>
      </div>
    </div>
  );
}
