'use client';

import { useXvRsvp } from '../../hooks/useXvRsvp';
import { XvReveal } from '../xv/Reveal';
import { fill } from './copy';
import { Arrow } from './sections';
import { dayMonth, eventDate, fullDate, honoreeName, maisonCopy, useMaison } from './useMaison';

// Spec 37 — confirmación de Maison. Spec 38 — la lógica (cargar al invitado, modo demo, guardar con
// canción) vive en useXvRsvp, compartida por los templates de XV; aquí solo se pinta el formulario.
// Las bodas siguen con RSVPV2.

export default function RSVPMaison() {
  const { wedding, lang } = useMaison();
  const c = maisonCopy(lang);
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const {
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
  } = useXvRsvp(wedding, 'xv-maison', { noGuest: c.rsvp.noGuest, error: c.rsvp.error });

  const seatsLabel = (n: number) => (n === 1 ? c.rsvp.seat : fill(c.rsvp.seats, { n }));
  const placesLabel = (n: number) => (n === 1 ? c.rsvp.onePlace : fill(c.rsvp.places, { n }));
  const passName = guest?.name || (isDemoMode ? c.welcome.demoGuest : '');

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
