'use client';

import { Suspense, useCallback, useMemo } from 'react';
import { useAppSelector } from '../../src/store/hooks';
import { escrituraAccentVars } from '../../lib/corporate/accent';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { XvContext } from '../xv/context';
import { temporadaFontVars } from '../corporate-temporada/fonts';
import {
  TemporadaAwards,
  TemporadaClosing,
  TemporadaContact,
  TemporadaCover,
  TemporadaDress,
  TemporadaMenu,
  TemporadaMessage,
  TemporadaProgram,
  TemporadaRoute,
  TemporadaTeam,
  TemporadaTransport,
  TemporadaWhen,
  Letterhead,
  useTemporadaClauses,
} from '../corporate-temporada/sections';
import RSVPTemporada from '../corporate-temporada/RSVPTemporada';
import '../corporate-temporada/temporada.css';
import '../corporate-temporada/temporada-extra.css';
import '../corporate-temporada/temporada-season.css';

// Plantilla de evento de empresa "Temporada" (template.id = 'corporate-temporada'): variante de fin de año
// de Escritura, más cálida y menos formal. Secciones a todo lo ancho (fecha y lugar y confirmación en verde
// pino con letras blancas), Fraunces + DM Sans y el logo con el nombre en lugar del sello. El color de
// marca (`corporate.accent`) es la tinta de botones, etiquetas e itálicas. Misma estructura que Escritura:
// un evento puede pasar de una a otra cambiando solo la plantilla en el panel.
const TEMPORADA_SLOTS = ['band', 'message', 'closing'] as const;

function Sections({ overlayVisible }: { overlayVisible: boolean }) {
  const { visible } = useTemporadaClauses();
  return (
    <div className="desk">
      <article className="sheet">
        <div className="pad">
          <Letterhead show={!overlayVisible} />
          <TemporadaCover overlayVisible={overlayVisible} />
        </div>
        <div className="pad">
          {visible('message') && <TemporadaMessage />}
          {visible('when') && <TemporadaWhen />}
          {visible('route') && <TemporadaRoute />}
          {visible('program') && <TemporadaProgram />}
          {visible('awards') && <TemporadaAwards />}
          {visible('menu') && <TemporadaMenu />}
          {visible('transport') && <TemporadaTransport />}
          {visible('dress') && <TemporadaDress />}
          {visible('team') && <TemporadaTeam />}
          <RSVPTemporada />
          {visible('contact') && <TemporadaContact />}
        </div>
        <div className="pad">
          <TemporadaClosing />
        </div>
      </article>
    </div>
  );
}

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...TEMPORADA_SLOTS]);
  const visible = useCallback(() => true, []);
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);
  if (!ctx) return null;
  return (
    <XvContext.Provider value={ctx}>
      <div className={`cet ${temporadaFontVars}`} data-template-id="corporate-temporada" style={escrituraAccentVars(ctx.wedding.corporate?.accent) as React.CSSProperties}>
        <div className="inv">
          <Sections overlayVisible={overlayVisible} />
        </div>
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateCorporateTemporada({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
