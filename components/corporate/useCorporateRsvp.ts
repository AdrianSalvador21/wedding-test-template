'use client';

import { useCallback, useEffect, useState } from 'react';
import type { WeddingData } from '../../src/types/wedding';
import { isDemoId } from '../../lib/analytics/demos';
import { corporateRsvpStorageKey, isCorporateRsvpClosed, isValidPhone } from '../../lib/corporateRsvp';

// Spec 40 — lógica de la confirmación abierta (un solo link) que comparten las plantillas de empresa.
// Envía a /api/events/{id}/rsvp; el dispositivo recuerda la respuesta para mostrar "Ya confirmaste" y
// poder cambiarla. En las demos no llama al servidor: el éxito se simula en el navegador.

export interface CorporateRsvpAnswer {
  guestId: string;
  name: string;
  attending: boolean;
  area: string;
  dietaryRestrictions: string;
  message: string;
  phone?: string; // solo si el evento pide teléfono
}

export type CorporateRsvpView = 'form' | 'done' | 'closed';
export type CorporateRsvpErrorKey = 'errName' | 'errAttending' | 'errClosed' | 'errServer' | 'errPhone';

function readSaved(eventId: string): CorporateRsvpAnswer | null {
  try {
    const raw = window.localStorage.getItem(corporateRsvpStorageKey(eventId));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<CorporateRsvpAnswer>;
    if (typeof v.guestId !== 'string' || typeof v.name !== 'string' || typeof v.attending !== 'boolean') return null;
    return { guestId: v.guestId, name: v.name, attending: v.attending, area: v.area || '', dietaryRestrictions: v.dietaryRestrictions || '', message: v.message || '', phone: v.phone || '' };
  } catch {
    return null;
  }
}

function writeSaved(eventId: string, answer: CorporateRsvpAnswer) {
  try {
    window.localStorage.setItem(corporateRsvpStorageKey(eventId), JSON.stringify(answer));
  } catch {
    // Sin localStorage (modo privado): la respuesta ya quedó en el servidor.
  }
}

export function useCorporateRsvp(wedding: WeddingData, lang: 'es' | 'en') {
  const eventId = wedding.id;
  const demo = isDemoId(eventId);
  const closed = isCorporateRsvpClosed(wedding.corporate);
  const [saved, setSaved] = useState<CorporateRsvpAnswer | null>(null);
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<CorporateRsvpErrorKey | null>(null);

  useEffect(() => {
    setSaved(readSaved(eventId));
  }, [eventId]);

  const view: CorporateRsvpView = saved && !editing ? 'done' : closed ? 'closed' : 'form';

  const submit = useCallback(
    async (values: Omit<CorporateRsvpAnswer, 'guestId' | 'attending'> & { attending: boolean | null }) => {
      setError(null);
      const name = values.name.trim().replace(/\s+/g, ' ');
      if (name.length < 2) return setError('errName');
      if (values.attending === null) return setError('errAttending');
      if (wedding.corporate?.rsvp?.askPhone && !isValidPhone(values.phone ?? '')) return setError('errPhone');
      const answer = { ...values, name, attending: values.attending };
      if (demo) {
        const done = { ...answer, guestId: saved?.guestId || 'demo-0042' };
        writeSaved(eventId, done);
        setSaved(done);
        setEditing(false);
        return;
      }
      setSending(true);
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(eventId)}/rsvp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...answer, guestId: saved?.guestId, lang }),
        });
        if (res.status === 410) return setError('errClosed');
        if (res.status === 400) {
          const data = await res.json().catch(() => ({}));
          return setError(data.error === 'invalid_attending' ? 'errAttending' : data.error === 'invalid_name' ? 'errName' : data.error === 'invalid_phone' ? 'errPhone' : 'errServer');
        }
        if (!res.ok) return setError('errServer');
        const data = (await res.json()) as { guestId: string };
        const done = { ...answer, guestId: data.guestId };
        writeSaved(eventId, done);
        setSaved(done);
        setEditing(false);
      } catch {
        setError('errServer');
      } finally {
        setSending(false);
      }
    },
    [demo, eventId, lang, saved?.guestId, wedding.corporate?.rsvp?.askPhone]
  );

  return {
    view,
    saved,
    sending,
    error,
    demo,
    closed,
    submit,
    change: () => {
      setError(null);
      setEditing(true);
    },
  };
}
