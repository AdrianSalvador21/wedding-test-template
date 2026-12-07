import type { ReactNode } from 'react';
import type { AlbumPhase } from '../../lib/album';
import type { WeddingData } from '../../src/types/wedding';

// Spec 38 — props comunes de las pantallas propias de cada template de XV (las arma el registro,
// components/xv/registry.ts, y las reciben Maison, Gala, Romance y Celestial por igual).

export interface XvWelcomeProps {
  wedding: WeddingData;
  guestName: string | null;
  seats: number | null;
  message: string | null;
  isDemo: boolean;
  lang: 'es' | 'en';
  albumCta: { href: string; label: string } | null;
  onOpen: () => void;
}

export interface XvSaveTheDateProps {
  wedding: WeddingData;
  guestName: string | null;
}

export interface XvAlbumData {
  phase: AlbumPhase;
  honoree?: string;
  opensAt: string | null;
  guestName: string | null;
  remaining: number;
  albumFull?: boolean;
  photos: { id: string; thumbUrl: string; uploaderName: string | null }[];
  total: number;
}

export interface XvAlbumScreenProps {
  weddingId: string;
  locale: string;
  data: XvAlbumData;
  isGuestLink: boolean;
  name: string;
  onName: (value: string) => void;
  onUpload: () => void;
  limitReached: boolean;
  notice: string | null;
  revealed: boolean;
  onOpenPhoto: (index: number) => void;
  children?: ReactNode;
}
