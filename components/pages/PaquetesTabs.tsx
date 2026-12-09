'use client';

import React, { useState } from 'react';
import PackagesComparison from '../landing/PackagesComparison';
import { PackageCards } from '../site/sections';
import { EVENT_THEME, M, serif, sans } from '../site/ui';
import { ALBUM_PRICE, EVENT_LABEL, formatPrice, type MarketingEvent } from '../../lib/marketing-content';

// Spec 41 — pestañas Bodas · XV años · Eventos de /paquetes. Bodas conserva la comparativa
// (tabla en escritorio, selector en celular); XV y Eventos van en tarjetas.
const TABS: MarketingEvent[] = ['bodas', 'xv', 'eventos'];

export default function PaquetesTabs({ initial }: { initial: MarketingEvent }) {
  const [tab, setTab] = useState<MarketingEvent>(initial);

  const select = (id: MarketingEvent) => {
    setTab(id);
    // La pestaña queda en la URL para compartirla (?evento=xv), sin recargar.
    const url = new URL(window.location.href);
    url.searchParams.set('evento', id);
    window.history.replaceState(null, '', url.toString());
  };

  return (
    <div className="flex flex-col gap-11" style={sans}>
      <div role="tablist" aria-label="Tipo de evento" className="flex flex-wrap gap-8">
        {TABS.map((id) => {
          const selected = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => select(id)}
              className="min-h-[44px] px-0.5 bg-transparent border-0 border-b-2 cursor-pointer text-[26px] md:text-[28px] font-medium transition-colors"
              style={{ ...serif, color: selected ? M.ink : '#9A918A', borderColor: selected ? EVENT_THEME[id].accent : 'transparent' }}
            >
              {EVENT_LABEL[id]}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" aria-label={EVENT_LABEL[tab]}>
        {tab === 'bodas' ? <PackagesComparison /> : <PackageCards event={tab} />}
      </div>

      <div className="grid sm:grid-cols-3 border-t border-[#1B1916]">
        {[
          ['Álbum de fotos', `Tus invitados suben sus fotos. ${formatPrice(ALBUM_PRICE.withInvitation)} MXN más, con cualquier invitación.`],
          ['Entrega urgente', 'Si tu fecha está cerca, pregúntanos por WhatsApp.'],
          ['Cambios después de la entrega', 'Ajustes de textos y fechas cuando ya la compartiste.'],
        ].map(([title, text], i) => (
          <div key={title} className={`flex flex-col gap-1.5 pt-6 ${i === 1 ? 'sm:px-7' : i === 0 ? 'sm:pr-7' : 'sm:pl-7'}`}>
            <span className="font-semibold">{title}</span>
            <span className="text-[15px] text-[#6A6259]">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
