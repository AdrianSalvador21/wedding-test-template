'use client';

import type { EventDayPassProps } from '../eventDay/EventDayPass';
import InvitationLoading from '../InvitationLoading';
import { useTranslations } from '../../lib/translations';
import { useXvTemplate } from './registry';
import type { XvAlbumScreenProps, XvSaveTheDateProps, XvWelcomeProps } from './screen-types';

// Spec 38 — puentes entre las pantallas compartidas y el template de XV de cada evento. Mientras se
// descarga el módulo del template, la bienvenida y el pase no pintan nada (la invitación ya esperó
// al módulo en su carga) y aparta la fecha y el álbum muestran la pantalla de carga de siempre.

function Loading() {
  const { t } = useTranslations('template');
  return <InvitationLoading message={t('loading')} />;
}

export function XvTemplateView({ templateId, overlayVisible }: { templateId: string; overlayVisible: boolean }) {
  const mod = useXvTemplate(templateId);
  return mod ? <mod.Template overlayVisible={overlayVisible} /> : null;
}

export function XvWelcomeScreen({ templateId, ...props }: XvWelcomeProps & { templateId: string }) {
  const mod = useXvTemplate(templateId);
  return mod ? <mod.Welcome {...props} /> : null;
}

export function XvSaveTheDateScreen({ templateId, ...props }: XvSaveTheDateProps & { templateId: string }) {
  const mod = useXvTemplate(templateId);
  return mod ? <mod.SaveTheDate {...props} /> : <Loading />;
}

export function XvPassScreen({ templateId, ...props }: EventDayPassProps & { templateId: string }) {
  const mod = useXvTemplate(templateId);
  return mod ? <mod.Pass {...props} /> : null;
}

export function XvAlbumScreen({ templateId, ...props }: XvAlbumScreenProps & { templateId: string }) {
  const mod = useXvTemplate(templateId);
  return mod ? <mod.Album {...props} /> : <Loading />;
}
