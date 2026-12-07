'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppSelector } from '../../src/store/hooks';
import { selectCurrentWedding } from '../../src/store/slices/weddingSlice';
import { useTranslations } from '../../lib/translations';
import { useEventImages } from '../../hooks/useEventImages';
import { xvSectionVisible, type XvSectionKey } from '../../lib/xv/sections';
import { XvContext } from '../xv/context';
import { romanceFontVars } from '../xv-romance/fonts';
import {
  RomanceAlbum,
  RomanceBand,
  RomanceCelebration,
  RomanceClosing,
  RomanceCountdown,
  RomanceCourt,
  RomanceDress,
  RomanceFamily,
  RomanceGallery,
  RomanceGifts,
  RomanceHero,
  RomanceItinerary,
  RomanceMessage,
  RomanceMobileBar,
  RomanceNav,
  RomanceNote,
  RomanceStay,
} from '../xv-romance/sections';
import RSVPRomance from '../xv-romance/RSVPRomance';
import '../xv-romance/romance.css';
import '../xv-romance/romance-extra.css';

// Spec 38 — template de XV "Romance" (template.id = 'xv-romance'): papelería crema y vino, caligrafía
// en el nombre y sello de lacre. Las secciones del prototipo aprobado (v3); una sección sin datos no
// se pinta y la nav no la enlaza. La celebración reúne misa y recepción con sus mapas.
const ROMANCE_SLOTS = ['hero', 'heroMobile', 'message', 'band', 'note', 'album', 'welcome', 'pass', 'card'] as const;

function Content({ overlayVisible }: { overlayVisible: boolean }) {
  const wedding = useAppSelector(selectCurrentWedding);
  const { currentLanguage } = useTranslations();
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const images = useEventImages(wedding?.id, [...ROMANCE_SLOTS]);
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
      <div className={`xvr-inv ${romanceFontVars}`} data-template-id="xv-romance">
        <RomanceNav />
        <RomanceHero overlayVisible={overlayVisible} />
        <main>
          {visible('message') && <RomanceMessage />}
          {visible('countdown') && <RomanceCountdown />}
          {visible('celebration') && <RomanceCelebration />}
          <RomanceBand />
          {visible('family') && <RomanceFamily />}
          {visible('itinerary') && <RomanceItinerary />}
          {visible('court') && <RomanceCourt />}
          {visible('gallery') && <RomanceGallery />}
          {visible('dress') && <RomanceDress />}
          {visible('stay') && <RomanceStay />}
          {visible('note') && <RomanceNote />}
          {visible('gifts') && <RomanceGifts />}
          {visible('album') && <RomanceAlbum guestId={guestId} />}
          {visible('rsvp') && <RSVPRomance />}
        </main>
        <RomanceClosing />
        <RomanceMobileBar off={onHero || onRsvp} />
      </div>
    </XvContext.Provider>
  );
}

export default function TemplateXvRomance({ overlayVisible }: { overlayVisible: boolean }) {
  return (
    <Suspense fallback={null}>
      <Content overlayVisible={overlayVisible} />
    </Suspense>
  );
}
