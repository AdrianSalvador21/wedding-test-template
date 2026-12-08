'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useAppSelector } from '../../src/store/hooks';
import { isAccent, paseAccentCss } from '../../lib/corporate/accent';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { XvContext } from '../xv/context';
import { paseFontVars } from '../corporate-pase/fonts';
import {
  PaseAwards,
  PaseClosing,
  PaseContact,
  PaseDress,
  PaseHero,
  PaseMenu,
  PaseMessage,
  PaseNav,
  PasePhotos,
  PaseProgram,
  PaseRoute,
  PaseTransport,
  PaseWhen,
  usePaseVisible,
} from '../corporate-pase/sections';
import RSVPPase from '../corporate-pase/RSVPPase';
import '../corporate-pase/pase.css';
import '../corporate-pase/pase-extra.css';

// Spec 40 — plantilla de evento de empresa "Pase de acceso" (template.id = 'corporate-pase'): todo es
// papelería de acceso (boleto con talón perforado, cupones, comanda, credenciales). Secciones del diseño
// aprobado; una sección sin datos o apagada no se pinta y la nav no la enlaza.
const PASE_SLOTS = ['message'] as const;

function Sections({ overlayVisible }: { overlayVisible: boolean }) {
  const visible = usePaseVisible();
  return (
    <>
      <PaseHero overlayVisible={overlayVisible} />
      <main>
        {visible('message') && <PaseMessage />}
        {visible('when') && <PaseWhen afterMessage={visible('message')} />}
        {visible('photos') && <PasePhotos />}
        {visible('route') && <PaseRoute />}
        {visible('program') && <PaseProgram />}
        {visible('awards') && <PaseAwards />}
        {visible('menu') && <PaseMenu />}
        {visible('transport') && <PaseTransport />}
        {visible('dress') && <PaseDress />}
        <RSVPPase />
        {visible('contact') && <PaseContact />}
      </main>
      <PaseClosing />
    </>
  );
}

/** Barra fija fuera del contenedor de la invitación: un ancestro con `overflow` anula `sticky`. */
function FixedNav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <PaseNav solid={solid} />;
}

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...PASE_SLOTS]);
  const visible = useCallback(() => true, []);
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);
  if (!ctx) return null;
  // Spec 40 — color de marca: detalles del acento sobre el papel; el verde de Pase se queda.
  const accent = isAccent(ctx.wedding.corporate?.accent) ? ctx.wedding.corporate!.accent! : null;
  return (
    <XvContext.Provider value={ctx}>
      {accent && <style>{paseAccentCss(accent)}</style>}
      <div className={`cpa ${paseFontVars}`} data-template-id="corporate-pase">
        <FixedNav />
        <div className="cpa-inv">
          <Sections overlayVisible={overlayVisible} />
        </div>
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateCorporatePase({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
