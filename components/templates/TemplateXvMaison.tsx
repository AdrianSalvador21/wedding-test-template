'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppSelector } from '../../src/store/hooks';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { xvSectionVisible, type XvSectionKey } from '../../lib/xv/sections';
import { bodoni } from '../xv-maison/fonts';
import { MaisonContext, MAISON_SLOTS } from '../xv-maison/useMaison';
import {
  MaisonAlbum,
  MaisonCelebration,
  MaisonClosing,
  MaisonCountdown,
  MaisonCourt,
  MaisonDress,
  MaisonFamily,
  MaisonGallery,
  MaisonGifts,
  MaisonHero,
  MaisonItinerary,
  MaisonMessage,
  MaisonMobileBar,
  MaisonNav,
  MaisonNote,
  MaisonStay,
  MaisonVenues,
} from '../xv-maison/sections';
import RSVPMaison from '../xv-maison/RSVPMaison';
import '../xv-maison/maison.css';
import '../xv-maison/maison-extra.css';

// Spec 37 — template de XV "Maison" (template.id = 'xv-maison'). Las 16 secciones del prototipo
// aprobado; una sección sin datos no se pinta y la nav no la enlaza.
function TemplateXvMaisonContent({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...MAISON_SLOTS]);
  const searchParams = useSearchParams();
  const guestId = searchParams.get('guest');

  const visible = useCallback(
    (key: string) => !!wedding && xvSectionVisible(key as XvSectionKey, wedding, images.gallery.length),
    [wedding, images.gallery.length]
  );
  const ctx = useMemo(() => (wedding ? { wedding, lang: lang as 'es' | 'en', images, visible } : null), [wedding, lang, images, visible]);

  // Nav transparente sobre la portada y sólida después; barra móvil fuera de la portada y de la
  // confirmación. Mismo criterio que el prototipo.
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
    <MaisonContext.Provider value={ctx}>
      <div className={`xvm-inv ${bodoni.variable}`} data-template-id="xv-maison">
        <MaisonNav solid={!onHero} />
        <MaisonHero overlayVisible={overlayVisible} />
        <main>
          {visible('message') && <MaisonMessage />}
          {visible('countdown') && <MaisonCountdown />}
          {visible('celebration') && <MaisonCelebration />}
          {visible('family') && <MaisonFamily />}
          {visible('itinerary') && <MaisonItinerary />}
          {visible('court') && <MaisonCourt />}
          {visible('gallery') && <MaisonGallery />}
          {visible('venues') && <MaisonVenues />}
          {visible('dress') && <MaisonDress />}
          {visible('stay') && <MaisonStay />}
          {visible('note') && <MaisonNote />}
          {visible('gifts') && <MaisonGifts />}
          {visible('album') && <MaisonAlbum guestId={guestId} />}
          {visible('rsvp') && <RSVPMaison />}
        </main>
        <MaisonClosing />
        <MaisonMobileBar off={onHero || onRsvp} />
      </div>
    </MaisonContext.Provider>
  );
}

export default function TemplateXvMaison({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <TemplateXvMaisonContent overlayVisible={overlayVisible} />
    </Suspense>
  );
}
