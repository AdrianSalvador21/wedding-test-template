'use client';

import { accentCss, isAccent } from '../../lib/corporate/accent';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useAppSelector } from '../../src/store/hooks';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { XvContext } from '../xv/context';
import { grabadoFontVars } from '../corporate-grabado/fonts';
import {
  GrabadoAwards,
  GrabadoClosing,
  GrabadoContact,
  GrabadoDress,
  GrabadoHero,
  GrabadoMenu,
  GrabadoMessage,
  GrabadoNav,
  GrabadoPhotos,
  GrabadoProgram,
  GrabadoRoute,
  GrabadoTransport,
  GrabadoWhen,
  useGrabadoVisible,
} from '../corporate-grabado/sections';
import RSVPGrabado from '../corporate-grabado/RSVPGrabado';
import '../corporate-grabado/grabado.css';
import '../corporate-grabado/grabado-extra.css';

// Spec 40 — plantilla de evento de empresa "Grabado" (template.id = 'corporate-grabado'): papelería
// fina, cada bloque es una tarjeta grabada con filete oro doble. Secciones del diseño aprobado; una
// sección sin datos o apagada no se pinta y la nav no la enlaza.
const GRABADO_SLOTS = ['message', 'welcome', 'card'] as const;

function Sections({ overlayVisible }: { overlayVisible: boolean }) {
  const visible = useGrabadoVisible();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <>
      <GrabadoNav solid={solid} />
      <GrabadoHero overlayVisible={overlayVisible} />
      <main>
        {visible('message') && <GrabadoMessage />}
        {visible('photos') && <GrabadoPhotos />}
        {visible('when') && <GrabadoWhen />}
        {visible('route') && <GrabadoRoute />}
        {visible('program') && <GrabadoProgram />}
        {visible('dress') && <GrabadoDress />}
        {visible('awards') && <GrabadoAwards />}
        {visible('menu') && <GrabadoMenu />}
        {visible('transport') && <GrabadoTransport />}
        {visible('contact') && <GrabadoContact />}
        <RSVPGrabado />
      </main>
      <GrabadoClosing />
    </>
  );
}

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...GRABADO_SLOTS]);
  const visible = useCallback(() => true, []);
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);
  if (!ctx) return null;
  // Spec 40 — color de marca del evento: tema con acento para la invitación y sus pantallas (.cgr).
  const accent = isAccent(ctx.wedding.corporate?.accent) ? ctx.wedding.corporate!.accent! : null;
  return (
    <XvContext.Provider value={ctx}>
      {accent && (
        <style>{`${accentCss('.cgr', accent)}.cgr .btn{background:${accent};border-color:${accent}}.cgr .btn:hover{background:transparent;color:${accent}}.cgr .btn.ghost{background:transparent;color:${accent}}.cgr .btn.ghost:hover{background:${accent};color:#fff}`}</style>
      )}
      <div className={`cgr cgr-inv ${grabadoFontVars}`} data-template-id="corporate-grabado">
        <Sections overlayVisible={overlayVisible} />
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateCorporateGrabado({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
