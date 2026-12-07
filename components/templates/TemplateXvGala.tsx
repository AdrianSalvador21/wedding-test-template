'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppSelector } from '../../src/store/hooks';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { xvSectionVisible, type XvSectionKey } from '../../lib/xv/sections';
import { XvContext } from '../xv/context';
import { galaFontVars } from '../xv-gala/fonts';
import {
  GalaAlbum,
  GalaCelebration,
  GalaClosing,
  GalaCountdown,
  GalaCourt,
  GalaDress,
  GalaFamily,
  GalaGallery,
  GalaGifts,
  GalaHero,
  GalaItinerary,
  GalaMessage,
  GalaMobileBar,
  GalaNav,
  GalaNote,
  GalaStay,
  GalaSymbols,
} from '../xv-gala/sections';
import RSVPGala from '../xv-gala/RSVPGala';
import '../xv-gala/gala.css';
import '../xv-gala/gala-extra.css';

// Spec 38 — template de XV "Gala" (template.id = 'xv-gala'): Neo Deco, esmeralda y dorado mate. Las
// secciones del prototipo aprobado; una sección sin datos no se pinta y la nav no la enlaza. En Gala
// la celebración reúne misa y recepción con sus mapas (no hay sección de lugares aparte).
const GALA_SLOTS = ['hero', 'heroMobile', 'message', 'itinerary', 'album', 'closing', 'welcome', 'card'] as const;

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...GALA_SLOTS]);
  const guestId = useSearchParams().get('guest');

  const visible = useCallback(
    (key: string) => !!wedding && xvSectionVisible(key as XvSectionKey, wedding, images.gallery.length),
    [wedding, images.gallery.length]
  );
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);

  const [onHero, setOnHero] = useState(true);
  const [onRsvp, setOnRsvp] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const hero = document.getElementById('inicio');
    const rsvp = document.getElementById('confirmar');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.target.id === 'inicio') setOnHero(en.intersectionRatio > 0.12);
          else setOnRsvp(en.isIntersecting);
        });
      },
      { threshold: [0, 0.12, 0.3] }
    );
    if (hero) io.observe(hero);
    if (rsvp) io.observe(rsvp);
    return () => io.disconnect();
  }, [ctx]);

  if (!ctx) return null;

  return (
    <XvContext.Provider value={ctx}>
      <div className={`xvg-inv ${galaFontVars}`} data-template-id="xv-gala">
        <GalaSymbols />
        <GalaNav solid={!onHero} />
        <GalaHero overlayVisible={overlayVisible} />
        <main>
          {visible('message') && <GalaMessage />}
          {visible('countdown') && <GalaCountdown />}
          {visible('celebration') && <GalaCelebration />}
          {visible('family') && <GalaFamily />}
          {visible('itinerary') && <GalaItinerary />}
          {visible('court') && <GalaCourt />}
          {visible('gallery') && <GalaGallery />}
          {visible('dress') && <GalaDress />}
          {visible('stay') && <GalaStay />}
          {visible('note') && <GalaNote />}
          {visible('gifts') && <GalaGifts />}
          {visible('album') && <GalaAlbum guestId={guestId} />}
          {visible('rsvp') && <RSVPGala />}
        </main>
        <GalaClosing />
        <GalaMobileBar off={onHero || onRsvp} />
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateXvGala({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
