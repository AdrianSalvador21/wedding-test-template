'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useAppSelector } from '../../src/store/hooks';
import { editorialAccentCss, isAccent } from '../../lib/corporate/accent';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { XvContext } from '../xv/context';
import { editorialFontVars } from '../corporate-editorial/fonts';
import {
  EditorialAwards,
  EditorialClosing,
  EditorialContact,
  EditorialCover,
  EditorialDress,
  EditorialMenu,
  EditorialMessage,
  EditorialNav,
  EditorialPhotos,
  EditorialProgram,
  EditorialRoute,
  EditorialTransport,
  EditorialWhen,
  useEditorialPages,
} from '../corporate-editorial/sections';
import RSVPEditorial from '../corporate-editorial/RSVPEditorial';
import '../corporate-editorial/editorial.css';
import '../corporate-editorial/editorial-extra.css';

// Spec 40 — plantilla de evento de empresa "Editorial" (template.id = 'corporate-editorial'): un informe
// anual. Cada sección es una página de revista con folio; una sección sin datos o apagada no se pinta y
// las páginas que quedan se numeran sin saltos.
const EDITORIAL_SLOTS = ['message'] as const;

function Sections({ overlayVisible }: { overlayVisible: boolean }) {
  const { visible, page, rsvpPage } = useEditorialPages();
  // Nav transparente sobre la portada, verde al empezar a bajar y papel al pasar la portada.
  const [mode, setMode] = useState<'clear' | 'tint' | 'solid'>('clear');
  useEffect(() => {
    const onScroll = () => {
      const cover = document.getElementById('e-top');
      const y = window.scrollY;
      const past = !!cover && y > cover.offsetHeight - 70;
      setMode(past ? 'solid' : y > 8 ? 'tint' : 'clear');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <>
      <EditorialNav mode={mode} />
      <EditorialCover overlayVisible={overlayVisible} />
      <main>
        {visible('message') && <EditorialMessage page={page('message')} />}
        {visible('photos') && <EditorialPhotos page={page('photos')} />}
        {visible('when') && <EditorialWhen page={page('when')} />}
        {visible('route') && <EditorialRoute page={page('route')} />}
        {visible('program') && <EditorialProgram page={page('program')} />}
        {visible('dress') && <EditorialDress page={page('dress')} />}
        {visible('awards') && <EditorialAwards page={page('awards')} />}
        {visible('menu') && <EditorialMenu page={page('menu')} />}
        {visible('transport') && <EditorialTransport page={page('transport')} />}
        {visible('contact') && <EditorialContact page={page('contact')} />}
        <RSVPEditorial page={rsvpPage} />
      </main>
      <EditorialClosing />
    </>
  );
}

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...EDITORIAL_SLOTS]);
  const visible = useCallback(() => true, []);
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);
  if (!ctx) return null;
  // Spec 40 — color de marca: detalles en las secciones claras; el verde de Editorial se queda.
  const accent = isAccent(ctx.wedding.corporate?.accent) ? ctx.wedding.corporate!.accent! : null;
  return (
    <XvContext.Provider value={ctx}>
      {accent && <style>{editorialAccentCss(accent)}</style>}
      <div className={`ced ced-inv ${editorialFontVars}`} data-template-id="corporate-editorial">
        <Sections overlayVisible={overlayVisible} />
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateCorporateEditorial({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
