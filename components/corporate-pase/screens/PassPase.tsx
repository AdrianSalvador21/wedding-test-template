'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from '../../../lib/translations';
import { useEventImages } from '../../../hooks/useEventImages';
import type { EventDayPassProps } from '../../eventDay/EventDayPass';
import { XvContext } from '../../xv/context';
import { paseFontVars } from '../fonts';
import { PasePassScreen } from '../RSVPPase';
import '../pase.css';
import '../pase-extra.css';

// Spec 40 — pase de Pase de acceso para el registro de templates (modo "Día del evento"). Un evento de
// empresa no usa ese modo, pero el registro pide la pantalla: es el mismo pase personal con QR que se
// abre desde la confirmación.
export default function PassPase({ wedding, guest, guestUrlId, entryQrUrl = null, onClose }: EventDayPassProps) {
  const { currentLanguage } = useTranslations('eventDay');
  const lang = currentLanguage === 'en' ? 'en' : 'es';
  const reduce = useReducedMotion();
  const images = useEventImages(wedding.id);
  const visible = useMemo(() => () => true, []);
  const ctx = useMemo(() => ({ wedding, lang: lang as 'es' | 'en', images, visible }), [wedding, lang, images, visible]);
  return (
    <XvContext.Provider value={ctx}>
      <motion.div
        className={`cpa cpa-inv cpa-scr ${paseFontVars}`}
        role="dialog"
        aria-modal="true"
        data-template-id="corporate-pase"
        style={{ position: 'fixed', inset: 0, zIndex: 70, overflowY: 'auto' }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <PasePassScreen
          name={guest.name}
          area={guest.rsvpConfirmation?.area}
          guestUrlId={guestUrlId}
          weddingId={wedding.id}
          eventType={wedding.eventType}
          lang={lang}
          entryUrl={entryQrUrl}
          onClose={onClose}
        />
      </motion.div>
    </XvContext.Provider>
  );
}
