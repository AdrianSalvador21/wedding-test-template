'use client';

import { XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { dayMonth, eventDate, fill, fullDate, honoreeName } from '../xv/format';
import { useXvRsvp } from '../../hooks/useXvRsvp';
import { useCelestialCopy } from './sections';

// Spec 38 — confirmación de Celestial: "¿Me acompañas?" a la izquierda y el formulario sobre la noche,
// como en el prototipo (v3). La lógica es la común de los templates de XV (useXvRsvp).
export default function RSVPCelestial() {
  const { wedding, lang } = useXv();
  const c = useCelestialCopy();
  const r = useXvRsvp(wedding, 'xv-celestial', { noGuest: c.rsvp.noGuest, error: c.rsvp.error });
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const seatsLabel = (n: number) => (n === 1 ? c.rsvp.seat : fill(c.rsvp.seats, { n }));
  const placesLabel = (n: number) => (n === 1 ? c.rsvp.onePlace : fill(c.rsvp.places, { n }));
  const passName = r.guest?.name || (r.isDemoMode ? c.welcome.demoGuest : '');

  return (
    <section className="tone-2" id="confirmar" aria-labelledby="rsvp-title">
      <div className="wrap split">
        <XvReveal className="head">
          <p className="caps">{c.rsvp.eyebrow}</p>
          <h2 className="h2" id="rsvp-title">
            {`${c.rsvp.title} ${c.rsvp.titleEm}?`}
          </h2>
          {r.deadline && !Number.isNaN(r.deadline.getTime()) && <p className="muted">{fill(c.rsvp.deadline, { date: fullDate(r.deadline, lang) })}</p>}
          {passName && (
            <div className="guest">
              <span className="caps muted" style={{ fontSize: 11 }}>
                {c.rsvp.invitationFor}
              </span>
              <strong>{passName}</strong>
              <span className="caps" style={{ fontSize: 11, color: 'var(--star)' }}>
                {seatsLabel(r.guest?.guestCount ?? Math.max(1, wedding.rsvp?.maxGuests ?? 1))}
              </span>
            </div>
          )}
        </XvReveal>
        <XvReveal className="body" delay={0.1}>
          {r.loading ? null : r.done ? (
            <div className="thanks">
              <strong>{r.done.attending ? c.rsvp.thanksYes : c.rsvp.thanksNo}</strong>
              <p className="muted">
                {r.done.attending
                  ? fill(c.rsvp.thanksYesText, { n: placesLabel(r.done.count), date: date ? dayMonth(date, lang) : '' })
                  : fill(c.rsvp.thanksNoText, { name })}
                {r.done.demo ? ` ${c.rsvp.demoNote}` : ''}
              </p>
              <button type="button" className="tlink caps" style={{ alignSelf: 'flex-start', background: 'none', border: 0, borderBottom: '1px solid currentColor', color: 'var(--pearl)', cursor: 'pointer', fontSize: 11 }} onClick={() => r.setDone(null)}>
                {c.rsvp.edit}
              </button>
            </div>
          ) : !r.canAnswer ? (
            <p className="muted">{c.rsvp.noGuest}</p>
          ) : (
            <form onSubmit={r.submit} noValidate>
              <fieldset>
                <legend>{c.rsvp.attendance}</legend>
                <div className="opts">
                  <label>
                    <input type="radio" name="xvc-attend" id="xvc-a-yes" value="yes" checked={r.attend === 'yes'} onChange={() => r.setAttend('yes')} />
                    <span>{c.rsvp.yes}</span>
                  </label>
                  <label>
                    <input type="radio" name="xvc-attend" id="xvc-a-no" value="no" checked={r.attend === 'no'} onChange={() => r.setAttend('no')} />
                    <span>{c.rsvp.no}</span>
                  </label>
                </div>
              </fieldset>
              {r.attend === 'yes' && r.showCount && r.maxSeats > 1 && (
                <fieldset>
                  <legend>{c.rsvp.howMany}</legend>
                  <div className="opts" style={{ gridTemplateColumns: `repeat(${Math.min(r.maxSeats, 4)}, 1fr)` }}>
                    {Array.from({ length: r.maxSeats }, (_, i) => i + 1).map((n) => (
                      <label key={n}>
                        <input type="radio" name="xvc-people" id={`xvc-p${n}`} value={n} checked={r.people === n} onChange={() => r.setPeople(n)} />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {r.attend === 'yes' && (
                <div>
                  <label className="flabel" htmlFor="xvc-diet">
                    {c.rsvp.diet}
                  </label>
                  <input className="field" type="text" id="xvc-diet" value={r.diet} onChange={(e) => r.setDiet(e.target.value)} placeholder={c.rsvp.dietPlaceholder} />
                </div>
              )}
              {r.attend === 'yes' && r.askSong && (
                <div>
                  <label className="flabel" htmlFor="xvc-song">
                    {c.rsvp.song}
                  </label>
                  <input className="field" type="text" id="xvc-song" value={r.song} onChange={(e) => r.setSong(e.target.value)} placeholder={c.rsvp.songPlaceholder} />
                </div>
              )}
              <div>
                <label className="flabel" htmlFor="xvc-note">
                  {fill(c.rsvp.note, { name })}
                </label>
                <textarea className="field" id="xvc-note" value={r.note} onChange={(e) => r.setNote(e.target.value)} placeholder={c.rsvp.notePlaceholder} />
              </div>
              {r.error && (
                <p className="muted" role="alert">
                  {r.error}
                </p>
              )}
              <button className="btn" type="submit" disabled={r.submitting} style={{ alignSelf: 'flex-start' }}>
                {r.submitting ? c.rsvp.sending : c.rsvp.send}
              </button>
            </form>
          )}
        </XvReveal>
      </div>
    </section>
  );
}
