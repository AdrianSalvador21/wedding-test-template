'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { guestService } from '../../services/guestService';
import { isDemoId } from '../../lib/analytics/demos';
import { track } from '../../lib/analytics/client';
import { startTrace } from '../../lib/analytics/perf';
import type { FirebaseGuest } from '../../src/types/wedding';
import { XvReveal } from '../xv/Reveal';
import { fill } from './copy';
import { Arrow } from './sections';
import { dayMonth, eventDate, fullDate, honoreeName, maisonCopy, useMaison } from './useMaison';

// Spec 37 — confirmación de Maison. El guardado es el mismo de RSVPV2 (guestService.updateGuest con
// rsvpStatus + rsvpConfirmation, y modo demo sin escritura en las demos oficiales), más la canción.
// Se duplica la lógica en vez de extraerla de RSVPV2 para no tocar las bodas.

type Attend = 'yes' | 'no';

export default function RSVPMaison() {
  const { wedding, lang } = useMaison();
  const c = maisonCopy(lang);
  const searchParams = useSearchParams();
  const guestId = searchParams.get('guest');
  const weddingId = wedding.id;
  const isDemoMode = !guestId && isDemoId(weddingId);
  const name = honoreeName(wedding);

  const [guest, setGuest] = useState<FirebaseGuest | null>(null);
  const [loading, setLoading] = useState(true);
  const [attend, setAttend] = useState<Attend>('yes');
  const [people, setPeople] = useState(1);
  const [diet, setDiet] = useState('');
  const [song, setSong] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ attending: boolean; count: number; demo: boolean } | null>(null);

  const askSong = wedding.xv?.songRequest !== false;
  const showCount = !!wedding.selectedGuestTickets && wedding.showGuestsInput !== false;
  const maxSeats = Math.max(1, guest?.guestCount ?? wedding.rsvp?.maxGuests ?? 1);
  const deadline = wedding.event?.rsvpDeadline ? new Date(wedding.event.rsvpDeadline) : null;
  const date = eventDate(wedding);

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
      setError(c.rsvp.noGuest);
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
      trace.stop('ok', { template_id: 'xv-maison' });
      track('rsvp_submitted', { attending: attending ? 'yes' : 'no', guest_count: count });
      setDone({ attending, count, demo: false });
    } catch (err) {
      trace.stop('error', { template_id: 'xv-maison' });
      console.error('❌ Error guardando RSVP:', err);
      setError(c.rsvp.error);
    } finally {
      setSubmitting(false);
    }
  };

  const seatsLabel = (n: number) => (n === 1 ? c.rsvp.seat : fill(c.rsvp.seats, { n }));
  const placesLabel = (n: number) => (n === 1 ? c.rsvp.onePlace : fill(c.rsvp.places, { n }));
  const passName = guest?.name || (isDemoMode ? c.welcome.demoGuest : '');
  const canAnswer = isDemoMode || !!guest;

  return (
    <section className="rsvp" id="confirmar" aria-labelledby="rsvp-title">
      <div className="wrap">
        <XvReveal className="head">
          <p className="caps">{c.rsvp.eyebrow}</p>
          <h2 className="h2" id="rsvp-title">
            {c.rsvp.title} <em>{c.rsvp.titleEm}</em>?
          </h2>
          {deadline && !Number.isNaN(deadline.getTime()) && <p className="gray">{fill(c.rsvp.deadline, { date: fullDate(deadline, lang) })}</p>}
          {passName && (
            <div className="pass">
              <span className="caps gray">{c.rsvp.invitationFor}</span>
              <strong>{passName}</strong>
              <span className="caps">{seatsLabel(guest?.guestCount ?? Math.max(1, wedding.rsvp?.maxGuests ?? 1))}</span>
            </div>
          )}
        </XvReveal>
        <XvReveal className="form-col">
          {loading ? null : done ? (
            <div className="thanks">
              <strong>{done.attending ? c.rsvp.thanksYes : c.rsvp.thanksNo}</strong>
              <p>
                {done.attending
                  ? fill(c.rsvp.thanksYesText, { n: placesLabel(done.count), date: date ? dayMonth(date, lang) : '' })
                  : fill(c.rsvp.thanksNoText, { name })}
                {done.demo ? ` ${c.rsvp.demoNote}` : ''}
              </p>
              <button type="button" className="tlink caps" style={{ alignSelf: 'flex-start' }} onClick={() => setDone(null)}>
                {c.rsvp.edit}
              </button>
            </div>
          ) : !canAnswer ? (
            <p className="gray">{c.rsvp.noGuest}</p>
          ) : (
            <form onSubmit={submit} noValidate>
              <fieldset>
                <legend className="caps">{c.rsvp.attendance}</legend>
                <div className="opts">
                  <label>
                    <input type="radio" name="xvm-attend" id="xvm-a-yes" value="yes" checked={attend === 'yes'} onChange={() => setAttend('yes')} />
                    <span>{c.rsvp.yes}</span>
                  </label>
                  <label>
                    <input type="radio" name="xvm-attend" id="xvm-a-no" value="no" checked={attend === 'no'} onChange={() => setAttend('no')} />
                    <span>{c.rsvp.no}</span>
                  </label>
                </div>
              </fieldset>
              {attend === 'yes' && showCount && maxSeats > 1 && (
                <fieldset>
                  <legend className="caps">{c.rsvp.howMany}</legend>
                  <div className={`opts${maxSeats <= 4 ? ' n4' : ''}`} style={maxSeats < 4 ? { gridTemplateColumns: `repeat(${maxSeats}, 1fr)` } : maxSeats > 4 ? { gridTemplateColumns: 'repeat(4, 1fr)' } : undefined}>
                    {Array.from({ length: maxSeats }, (_, i) => i + 1).map((n) => (
                      <label key={n}>
                        <input type="radio" name="xvm-people" id={`xvm-p${n}`} value={n} checked={people === n} onChange={() => setPeople(n)} />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {attend === 'yes' && (
                <div>
                  <label className="flabel caps" htmlFor="xvm-diet">
                    {c.rsvp.diet}
                  </label>
                  <input className="field" type="text" id="xvm-diet" value={diet} onChange={(e) => setDiet(e.target.value)} placeholder={c.rsvp.dietPlaceholder} />
                </div>
              )}
              {attend === 'yes' && askSong && (
                <div>
                  <label className="flabel caps" htmlFor="xvm-song">
                    {c.rsvp.song}
                  </label>
                  <input className="field" type="text" id="xvm-song" value={song} onChange={(e) => setSong(e.target.value)} placeholder={c.rsvp.songPlaceholder} />
                </div>
              )}
              <div>
                <label className="flabel caps" htmlFor="xvm-note">
                  {fill(c.rsvp.note, { name })}
                </label>
                <textarea className="field" id="xvm-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.rsvp.notePlaceholder} />
              </div>
              {error && (
                <p className="gray" role="alert">
                  {error}
                </p>
              )}
              <button className="btn caps" type="submit" disabled={submitting}>
                {submitting ? c.rsvp.sending : c.rsvp.send} <Arrow />
              </button>
            </form>
          )}
        </XvReveal>
      </div>
    </section>
  );
}
