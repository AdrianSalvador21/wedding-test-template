'use client';

import { useEffect, useState } from 'react';
import type React from 'react';
import { useSearchParams } from 'next/navigation';
import { guestService } from '../services/guestService';
import { isDemoId } from '../lib/analytics/demos';
import { track } from '../lib/analytics/client';
import { startTrace } from '../lib/analytics/perf';
import type { FirebaseGuest, WeddingData } from '../src/types/wedding';

// Spec 38 — lógica de la confirmación de los templates de XV (Maison, Gala, Romance, Celestial). Es la
// misma que tenía RSVPMaison (spec 37): carga al invitado de `?guest=`, modo demo sin escritura en las
// demos oficiales y guardado con guestService.updateGuest (rsvpStatus + rsvpConfirmation, con canción).
// Las bodas siguen con RSVPV2 y no usan este hook. Cada template solo pinta su formulario.

export type XvAttend = 'yes' | 'no';

export interface XvRsvpDone {
  attending: boolean;
  count: number;
  demo: boolean;
}

export function useXvRsvp(wedding: WeddingData, templateId: string, messages: { noGuest: string; error: string }) {
  const searchParams = useSearchParams();
  const guestId = searchParams.get('guest');
  const weddingId = wedding.id;
  const isDemoMode = !guestId && isDemoId(weddingId);

  const [guest, setGuest] = useState<FirebaseGuest | null>(null);
  const [loading, setLoading] = useState(true);
  const [attend, setAttend] = useState<XvAttend>('yes');
  const [people, setPeople] = useState(1);
  const [diet, setDiet] = useState('');
  const [song, setSong] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<XvRsvpDone | null>(null);

  const askSong = wedding.xv?.songRequest !== false;
  const showCount = !!wedding.selectedGuestTickets && wedding.showGuestsInput !== false;
  const maxSeats = Math.max(1, guest?.guestCount ?? wedding.rsvp?.maxGuests ?? 1);
  const deadline = wedding.event?.rsvpDeadline ? new Date(wedding.event.rsvpDeadline) : null;
  const canAnswer = isDemoMode || !!guest;

  useEffect(() => {
    let alive = true;
    if (isDemoMode) {
      setPeople(Math.max(1, wedding.rsvp?.maxGuests ?? 1));
      setLoading(false);
      return;
    }
    if (!guestId) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const g = await guestService.getGuestByGuestId(guestId, weddingId);
        if (!alive) return;
        if (g) {
          setGuest(g);
          setPeople(Math.max(1, g.guestCount));
          const r = g.rsvpConfirmation;
          if (r) {
            setAttend(r.attending ? 'yes' : 'no');
            if (r.guestCount) setPeople(r.guestCount);
            setDiet(r.dietaryRestrictions || '');
            setSong(r.song || '');
            setNote(r.message || '');
            setDone({ attending: r.attending, count: r.guestCount ?? g.guestCount, demo: false });
          }
        }
      } catch (err) {
        console.error('Error verificando RSVP existente:', err);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [isDemoMode, guestId, weddingId, wedding.rsvp?.maxGuests]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const attending = attend === 'yes';
    const count = showCount ? people : guest?.guestCount ?? 1;
    if (isDemoMode) {
      setSubmitting(true);
      setError(null);
      await new Promise((r) => setTimeout(r, 500));
      track('rsvp_submitted', { attending: attending ? 'yes' : 'no', guest_count: count });
      setDone({ attending, count, demo: true });
      setSubmitting(false);
      return;
    }
    if (!guestId || !guest) {
      setError(messages.noGuest);
      return;
    }
    setSubmitting(true);
    setError(null);
    const trace = startTrace('rsvp_submit');
    try {
      const rsvpConfirmation: NonNullable<FirebaseGuest['rsvpConfirmation']> = {
        attending,
        submittedAt: new Date().toISOString(),
      };
      if (attending && showCount) rsvpConfirmation.guestCount = people;
      if (note.trim()) rsvpConfirmation.message = note.trim();
      if (attending && diet.trim()) rsvpConfirmation.dietaryRestrictions = diet.trim();
      if (attending && askSong && song.trim()) rsvpConfirmation.song = song.trim();
      await guestService.updateGuest(guest.id, { rsvpStatus: attending ? 'confirmed' : 'declined', rsvpConfirmation });
      trace.stop('ok', { template_id: templateId });
      track('rsvp_submitted', { attending: attending ? 'yes' : 'no', guest_count: count });
      setDone({ attending, count, demo: false });
    } catch (err) {
      trace.stop('error', { template_id: templateId });
      console.error('❌ Error guardando RSVP:', err);
      setError(messages.error);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    guest,
    loading,
    isDemoMode,
    canAnswer,
    attend,
    setAttend,
    people,
    setPeople,
    diet,
    setDiet,
    song,
    setSong,
    note,
    setNote,
    submitting,
    error,
    done,
    setDone,
    submit,
    askSong,
    showCount,
    maxSeats,
    deadline,
  };
}
