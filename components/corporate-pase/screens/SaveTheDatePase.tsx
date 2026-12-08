'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { useTranslations } from '../../../lib/translations';
import { XvEnter } from '../../xv/Reveal';
import { bi } from '../../xv/format';
import { Em, accessTime, companyName, corp, dayAndMonth } from '../../corporate/format';
import { paseFontVars } from '../fonts';
import { PASE_COPY } from '../copy';
import '../pase.css';
import '../pase-extra.css';

// Spec 40 — un evento de empresa no usa "Aparta la fecha", pero el registro de templates pide la
// pantalla: si alguien lo activa, se ve el boleto cerrado con la fecha y el aviso de que la invitación
// completa llega pronto.
export default function SaveTheDatePase({ wedding }: { wedding: WeddingData; guestName: string | null }) {
  const { currentLanguage } = useTranslations('template');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const c = PASE_COPY[lang];
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const headline = bi(corp(wedding).headline, lang);
  return (
    <div className={`cpa cpa-inv cpa-scr ${paseFontVars}`} data-template-id="corporate-pase">
      <div className="welcome">
        <XvEnter as="p" className="caps" style={{ color: 'var(--on-pine-mute)' }}>
          {companyName(wedding)}
        </XvEnter>
        <XvEnter className="w-ticket" delay={0.15}>
          <div className="w-main">
            <span className="caps" style={{ color: 'var(--gold)' }}>
              {c.welcome.label}
            </span>
            {headline && (
              <p className="t">
                <Em text={headline} />
              </p>
            )}
          </div>
          <div className="perf-h w-perf" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="w-stub">
            {dm && <span className="d">{dm.day}</span>}
            <span className="m caps">
              {dm && <em>{lang === 'en' ? dm.month : dm.month.replace(/^de /, '')}</em>}
              {time && <span className="num">{lang === 'en' ? time : `${time} h`}</span>}
            </span>
          </div>
        </XvEnter>
        <XvEnter as="p" className="hint" delay={0.35}>
          {c.saveTheDate.soon}
        </XvEnter>
      </div>
    </div>
  );
}
