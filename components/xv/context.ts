'use client';

import { createContext, useContext } from 'react';
import type { WeddingData } from '../../src/types/wedding';
import type { EventImages } from '../../hooks/useEventImages';
import type { XvLang } from './format';

// Spec 38 — datos comunes que reciben las secciones de un template de XV.
export interface XvContextValue {
  wedding: WeddingData;
  lang: XvLang;
  images: EventImages;
  visible: (key: string) => boolean;
}

export const XvContext = createContext<XvContextValue | null>(null);

export function useXv(): XvContextValue {
  const value = useContext(XvContext);
  if (!value) throw new Error('useXv fuera de un template de XV');
  return value;
}
