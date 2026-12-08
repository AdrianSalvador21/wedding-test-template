'use client';

import { Suspense, useCallback, useMemo } from 'react';
import { useAppSelector } from '../../src/store/hooks';
import { escrituraAccentVars } from '../../lib/corporate/accent';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { XvContext } from '../xv/context';
import { escrituraFontVars } from '../corporate-escritura/fonts';
import {
  EscrituraAwards,
  EscrituraClosing,
  EscrituraContact,
  EscrituraCover,
  EscrituraDress,
  EscrituraMenu,
  EscrituraMessage,
  EscrituraProgram,
  EscrituraRoute,
  EscrituraTeam,
  EscrituraTransport,
  EscrituraWhen,
  Letterhead,
  useEscrituraClauses,
} from '../corporate-escritura/sections';
import RSVPEscritura from '../corporate-escritura/RSVPEscritura';
import '../corporate-escritura/escritura.css';
import '../corporate-escritura/escritura-extra.css';

// Spec 40 — plantilla de evento de empresa "Escritura" (template.id = 'corporate-escritura'): la invitación
// como escritura notarial, clara y sobria. Hoja blanca sobre piedra con margen de protocolo, membrete,
// cláusulas numeradas con foja, firma y sello. El color de marca (`corporate.accent`) es la tinta.
const ESCRITURA_SLOTS = ['band', 'message', 'closing'] as const;

function Sections({ overlayVisible }: { overlayVisible: boolean }) {
  const { visible } = useEscrituraClauses();
  return (
    <div className="desk">
      <article className="sheet">
        <div className="pad">
          <Letterhead show={!overlayVisible} />
          <EscrituraCover overlayVisible={overlayVisible} />
        </div>
        <div className="pad">
          {visible('message') && <EscrituraMessage />}
          {visible('when') && <EscrituraWhen />}
          {visible('route') && <EscrituraRoute />}
          {visible('program') && <EscrituraProgram />}
          {visible('awards') && <EscrituraAwards />}
          {visible('menu') && <EscrituraMenu />}
          {visible('transport') && <EscrituraTransport />}
          {visible('dress') && <EscrituraDress />}
          {visible('team') && <EscrituraTeam />}
          <RSVPEscritura />
          {visible('contact') && <EscrituraContact />}
        </div>
        <div className="pad">
          <EscrituraClosing />
        </div>
      </article>
    </div>
  );
}

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...ESCRITURA_SLOTS]);
  const visible = useCallback(() => true, []);
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);
  if (!ctx) return null;
  return (
    <XvContext.Provider value={ctx}>
      <div className={`ces ${escrituraFontVars}`} data-template-id="corporate-escritura" style={escrituraAccentVars(ctx.wedding.corporate?.accent) as React.CSSProperties}>
        <div className="inv">
          <Sections overlayVisible={overlayVisible} />
        </div>
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateCorporateEscritura({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
