'use client';

import { XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { dayMonth, eventDate, fill, fullDate, honoreeName } from '../xv/format';
import { useXvRsvp } from '../../hooks/useXvRsvp';
import { useGalaCopy } from './sections';

// Spec 38 — confirmación de Gala: "pase de gala" con el nombre del invitado y el formulario centrado
// del prototipo. La lógica es la común de los templates de XV (useXvRsvp).
export default function RSVPGala() {
  const { wedding, lang } = useXv();
  const c = useGalaCopy();
  const r = useXvRsvp(wedding, 'xv-gala', { noGuest: c.rsvp.noGuest, error: c.rsvp.error });
  const name = honoreeName(wedding);
  const date = eventDate(wedding);
  const seatsLabel = (n: number) => (n === 1 ? c.rsvp.seat : fill(c.rsvp.seats, { n }));
  const placesLabel = (n: number) => (n === 1 ? c.rsvp.onePlace : fill(c.rsvp.places, { n }));
  const passName = r.guest?.name || (r.isDemoMode ? c.welcome.demoGuest : '');

  return (
    <section id="confirmar" aria-labelledby="rsvp-title">
      <div className="wrap center">
        <XvReveal className="head">
          <p className="caps gold">{c.rsvp.eyebrow}</p>
          <h2 className="h2" id="rsvp-title">
            {c.rsvp.title}
          </h2>
          {r.deadline && !Number.isNaN(r.deadline.getTime()) && <p className="muted">{fill(c.rsvp.deadline, { date: fullDate(r.deadline, lang) })}</p>}
        </XvReveal>
        {passName && (
          <XvReveal className="pass" delay={0.1}>
            <p className="caps muted">{c.rsvp.invitationFor}</p>
            <p className="who">{passName}</p>
            <p className="caps gold">{seatsLabel(r.guest?.guestCount ?? Math.max(1, wedding.rsvp?.maxGuests ?? 1))}</p>
          </XvReveal>
        )}
        {r.loading ? null : r.done ? (
          <XvReveal className="thanks frame">
            <div className="in">
              <strong>{r.done.attending ? c.rsvp.thanksYes : c.rsvp.thanksNo}</strong>
              <p>
                {r.done.attending
                  ? fill(c.rsvp.thanksYesText, { n: placesLabel(r.done.count), date: date ? dayMonth(date, lang) : '' })
                  : fill(c.rsvp.thanksNoText, { name })}
                {r.done.demo ? ` ${c.rsvp.demoNote}` : ''}
              </p>
              <button type="button" className="tlink caps gold" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => r.setDone(null)}>
                {c.rsvp.edit}
              </button>
            </div>
          </XvReveal>
        ) : !r.canAnswer ? (
          <p className="muted" style={{ marginTop: 40 }}>
            {c.rsvp.noGuest}
          </p>
        ) : (
          <XvReveal as="form" onSubmit={r.submit} noValidate delay={0.15}>
            <fieldset>
              <legend>{c.rsvp.attendance}</legend>
              <div className="opts">
                <label>
                  <input type="radio" name="xvg-attend" id="xvg-a-yes" value="yes" checked={r.attend === 'yes'} onChange={() => r.setAttend('yes')} />
                  <span>{c.rsvp.yes}</span>
                </label>
                <label>
                  <input type="radio" name="xvg-attend" id="xvg-a-no" value="no" checked={r.attend === 'no'} onChange={() => r.setAttend('no')} />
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
                      <input type="radio" name="xvg-people" id={`xvg-p${n}`} value={n} checked={r.people === n} onChange={() => r.setPeople(n)} />
                      <span>{n}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {r.attend === 'yes' && (
              <div>
                <label className="flabel" htmlFor="xvg-diet">
                  {c.rsvp.diet}
                </label>
                <input className="field" type="text" id="xvg-diet" value={r.diet} onChange={(e) => r.setDiet(e.target.value)} placeholder={c.rsvp.dietPlaceholder} />
              </div>
            )}
            {r.attend === 'yes' && r.askSong && (
              <div>
                <label className="flabel" htmlFor="xvg-song">
                  {c.rsvp.song}
                </label>
                <input className="field" type="text" id="xvg-song" value={r.song} onChange={(e) => r.setSong(e.target.value)} placeholder={c.rsvp.songPlaceholder} />
              </div>
            )}
            <div>
              <label className="flabel" htmlFor="xvg-note">
                {fill(c.rsvp.note, { name })}
              </label>
              <textarea className="field" id="xvg-note" value={r.note} onChange={(e) => r.setNote(e.target.value)} placeholder={c.rsvp.notePlaceholder} />
            </div>
            {r.error && (
              <p className="muted" role="alert">
                {r.error}
              </p>
            )}
            <button className="btn" type="submit" disabled={r.submitting}>
              {r.submitting ? c.rsvp.sending : c.rsvp.send}
            </button>
          </XvReveal>
        )}
      </div>
    </section>
  );
}
