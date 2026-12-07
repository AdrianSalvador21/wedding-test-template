'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppSelector } from '../../src/store/hooks';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { xvSectionVisible, type XvSectionKey } from '../../lib/xv/sections';
import { XvContext } from '../xv/context';
import { celestialFontVars } from '../xv-celestial/fonts';
import {
  CelestialAlbum,
  CelestialBand,
  CelestialCelebration,
  CelestialClosing,
  CelestialCountdown,
  CelestialCourt,
  CelestialDress,
  CelestialFamily,
  CelestialGallery,
  CelestialGifts,
  CelestialHero,
  CelestialItinerary,
  CelestialMessage,
  CelestialMobileBar,
  CelestialNav,
  CelestialNote,
  CelestialStay,
} from '../xv-celestial/sections';
import RSVPCelestial from '../xv-celestial/RSVPCelestial';
import '../xv-celestial/celestial.css';
import '../xv-celestial/celestial-extra.css';

// Spec 38 — template de XV "Celestial" (template.id = 'xv-celestial'): noche editorial, medianoche con
// bandas perla, estrella y luna como únicos acentos. Las secciones del prototipo aprobado (v3); una
// sección sin datos no se pinta y la nav no la enlaza.
const CELESTIAL_SLOTS = ['hero', 'heroMobile', 'message', 'band', 'album', 'closing', 'welcome', 'pass', 'card'] as const;

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...CELESTIAL_SLOTS]);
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
      <div className={`xvc-inv ${celestialFontVars}`} data-template-id="xv-celestial">
        <CelestialNav solid={!onHero} />
        <CelestialHero overlayVisible={overlayVisible} />
        <main>
          {visible('message') && <CelestialMessage />}
          {visible('countdown') && <CelestialCountdown />}
          {visible('celebration') && <CelestialCelebration />}
          <CelestialBand />
          {visible('family') && <CelestialFamily />}
          {visible('itinerary') && <CelestialItinerary />}
          {visible('court') && <CelestialCourt />}
          {visible('gallery') && <CelestialGallery />}
          {visible('dress') && <CelestialDress />}
          {visible('stay') && <CelestialStay />}
          {visible('note') && <CelestialNote />}
          {visible('gifts') && <CelestialGifts />}
          {visible('album') && <CelestialAlbum guestId={guestId} />}
          {visible('rsvp') && <RSVPCelestial />}
        </main>
        <CelestialClosing />
        <CelestialMobileBar off={onHero || onRsvp} />
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateXvCelestial({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
