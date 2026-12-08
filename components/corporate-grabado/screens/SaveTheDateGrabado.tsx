'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { XvEnter } from '../../xv/Reveal';
import { bi } from '../../xv/format';
import { Em, companyName, corp, dayAndMonth } from '../../corporate/format';
import { grabadoFontVars } from '../fonts';
import { GRABADO_COPY } from '../copy';
import '../grabado.css';
import '../grabado-extra.css';

// Spec 40 — un evento de empresa no usa "Aparta la fecha", pero el registro de templates pide la
// pantalla: si alguien lo activa, se ve una tarjeta grabada con la fecha y el aviso de que la
// invitación completa llega pronto.
export default function SaveTheDateGrabado({ wedding }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = GRABADO_COPY[lang];
  const dm = dayAndMonth(wedding, lang);
  const headline = bi(corp(wedding).headline, lang);
  return (
    <div className={`cgr cgr-scr ${grabadoFontVars}`} data-template-id="corporate-grabado">
      <div className="screen pass">
        <div className="plate">
          <div className="pi">
            <XvEnter as="p" className="caps gold">
              {companyName(wedding)}
            </XvEnter>
            {dm && (
              <XvEnter className="datebox" delay={0.12}>
                <span className="day" style={{ fontSize: 'clamp(96px, 30cqi, 150px)' }}>
                  {dm.day}
                </span>
                <span className="month">{dm.month}</span>
              </XvEnter>
            )}
            {headline && (
              <XvEnter as="p" className="nm" delay={0.24}>
                <Em text={headline} />
              </XvEnter>
            )}
            <XvEnter as="p" className="help" delay={0.34}>
              {c.saveTheDate.soon}
            </XvEnter>
          </div>
        </div>
      </div>
    </div>
  );
}
