'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, fill } from '../xv/format';
import { useQrDataUrl, guestInvitationUrl } from '../checkIn/EntryQr';
import { useCorporateRsvp, type CorporateRsvpAnswer } from '../corporate/useCorporateRsvp';
import { accessTime, companyName, corp, dayAndMonth, deadlineLabel, phoneLinks, Em } from '../corporate/format';
import { CORPORATE_RSVP_LIMITS } from '../../lib/corporateRsvp';
import { grabadoFontVars } from './fonts';
import { Plate, Rule, useGrabadoCopy } from './sections';

// Spec 40 — confirmación de Grabado: tarjeta de respuesta "R. S. V. P." con un solo link para todos.
// Estados del diseño aprobado: formulario, "Ya confirmaste" (con "Cambiar respuesta" y el pase) y
// "Confirmaciones cerradas".

const Tick = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export default function RSVPGrabado() {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  const r = c.rsvp;
  const k = corp(wedding);
  const askArea = !!k.rsvp?.askArea;
  const deadline = deadlineLabel(k.rsvp?.deadline, lang);
  const rsvp = useCorporateRsvp(wedding, lang);
  const [passOpen, setPassOpen] = useState(false);

  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [attending, setAttending] = useState<boolean | null>(null);
  const [diet, setDiet] = useState('');
  const [message, setMessage] = useState('');

  // Al cambiar la respuesta, el formulario empieza con lo que ya se había enviado.
  useEffect(() => {
    if (rsvp.view !== 'form' || !rsvp.saved) return;
    setName(rsvp.saved.name);
    setArea(rsvp.saved.area);
    setAttending(rsvp.saved.attending);
    setDiet(rsvp.saved.dietaryRestrictions);
    setMessage(rsvp.saved.message);
  }, [rsvp.view, rsvp.saved]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void rsvp.submit({ name, attending, area: askArea ? area : '', dietaryRestrictions: diet, message });
  };

  const contact = k.contact?.enabled ? k.contact : undefined;
  const contactWho = contact?.name ? [contact.name, bi(contact.role, lang)].filter(Boolean).join(lang === 'en' ? ', ' : ' de ') : '';
  const first = (rsvp.saved?.name || '').split(' ')[0];

  return (
    <section className="stone" id="g-rsvp">
      <div className="wrap">
        <XvReveal>
          <Plate className="reply">
            <p className="caps gold">{r.eyebrow}</p>
            <p className="rt">{r.title}</p>
            {deadline && rsvp.view === 'form' && (
              <p className="deadline">
                {r.deadline.split('{date}')[0]}
                <b className="num">{deadline}</b>
                {r.deadline.split('{date}')[1]}
              </p>
            )}
            <Rule />

            {rsvp.view === 'form' && (
              <form className="form" onSubmit={submit} noValidate>
                <div className="field">
                  <label htmlFor="cgr-name">{r.name}</label>
                  <input
                    className="line"
                    id="cgr-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={CORPORATE_RSVP_LIMITS.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                {askArea && (
                  <div className="field">
                    <label htmlFor="cgr-area">{r.area}</label>
                    <input className="line" id="cgr-area" name="area" type="text" maxLength={CORPORATE_RSVP_LIMITS.area} value={area} onChange={(e) => setArea(e.target.value)} />
                  </div>
                )}
                <fieldset className="field">
                  <legend>{r.attending}</legend>
                  <div className="yesno">
                    <label>
                      <input type="radio" name="att" value="yes" checked={attending === true} onChange={() => setAttending(true)} />
                      <span>{r.yes}</span>
                    </label>
                    <label>
                      <input type="radio" name="att" value="no" checked={attending === false} onChange={() => setAttending(false)} />
                      <span>{r.no}</span>
                    </label>
                  </div>
                </fieldset>
                {attending !== false && (
                  <div className="field">
                    <label htmlFor="cgr-diet">{r.diet}</label>
                    <input
                      className="line"
                      id="cgr-diet"
                      name="diet"
                      type="text"
                      placeholder={r.dietPh}
                      maxLength={CORPORATE_RSVP_LIMITS.dietary}
                      value={diet}
                      onChange={(e) => setDiet(e.target.value)}
                    />
                  </div>
                )}
                <div className="field">
                  <label htmlFor="cgr-msg">
                    {r.message} <span className="opt">{r.optional}</span>
                  </label>
                  <textarea
                    className="line"
                    id="cgr-msg"
                    name="msg"
                    placeholder={r.messagePh}
                    maxLength={CORPORATE_RSVP_LIMITS.message}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                {rsvp.error && (
                  <p role="alert" className="cgr-error">
                    {r[rsvp.error]}
                  </p>
                )}
                <button className="btn" type="submit" disabled={rsvp.sending}>
                  {rsvp.sending ? r.sending : r.send}
                </button>
                {rsvp.demo && <p className="cgr-demo">{r.demo}</p>}
              </form>
            )}

            {rsvp.view === 'done' && rsvp.saved && (
              <div className="done" role="status">
                <span className="tick">
                  <Tick />
                </span>
                <h3>{fill(rsvp.saved.attending ? r.doneYes : r.doneNo, { name: first })}</h3>
                {!rsvp.closed && <p>{deadline ? fill(r.doneHintUntil, { date: deadline }) : r.doneHint}</p>}
                <dl className="summary">
                  <div>
                    <dt>{r.sumAttending}</dt>
                    <dd>{rsvp.saved.attending ? r.yes : r.no}</dd>
                  </div>
                  {askArea && rsvp.saved.area && (
                    <div>
                      <dt>{r.sumArea}</dt>
                      <dd>{rsvp.saved.area}</dd>
                    </div>
                  )}
                  {rsvp.saved.attending && (
                    <div>
                      <dt>{r.sumDiet}</dt>
                      <dd>{rsvp.saved.dietaryRestrictions || r.none}</dd>
                    </div>
                  )}
                </dl>
                <div className="btns">
                  {rsvp.saved.attending && (
                    <button type="button" className="btn" onClick={() => setPassOpen(true)}>
                      {r.pass}
                    </button>
                  )}
                  {!rsvp.closed && (
                    <button type="button" className="linkbtn" onClick={rsvp.change}>
                      {r.change}
                    </button>
                  )}
                </div>
              </div>
            )}

            {rsvp.view === 'closed' && (
              <div className="closed">
                <h3>{deadline ? fill(r.closedTitle, { date: deadline }) : r.closedTitleNoDate}</h3>
                <p>{contactWho ? fill(r.closedHint, { who: contactWho }) : r.closedHintNoContact}</p>
                {contact?.phone && (
                  <p className="num" style={{ fontFamily: 'var(--serif)', fontSize: 20, color: 'var(--ink)' }}>
                    {phoneLinks(contact.phone).shown}
                  </p>
                )}
              </div>
            )}
          </Plate>
        </XvReveal>
      </div>
      {passOpen && rsvp.saved && <GrabadoPassModal answer={rsvp.saved} onClose={() => setPassOpen(false)} />}
    </section>
  );
}

/** Pase personal con el QR de entrada (el link personal del invitado), encima de la invitación. */
function GrabadoPassModal({ answer, onClose }: { answer: CorporateRsvpAnswer; onClose: () => void }) {
  const { wedding, lang } = useXv();
  const c = useGrabadoCopy();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className={`cgr cgr-scr ${grabadoFontVars}`} role="dialog" aria-modal="true" aria-label={c.pass.eyebrow} style={{ position: 'fixed', inset: 0, zIndex: 80, overflowY: 'auto' }}>
      <GrabadoPassCard
        name={answer.name}
        area={answer.area}
        guestUrlId={answer.guestId}
        weddingId={wedding.id}
        eventType={wedding.eventType}
        lang={lang}
        onClose={onClose}
      />
    </div>,
    document.body
  );
}

/** Tarjeta del pase (también la usa la pantalla Pass del registro). */
export function GrabadoPassCard({
  name,
  area,
  guestUrlId,
  weddingId,
  eventType,
  lang,
  entryUrl,
  onClose,
}: {
  name: string;
  area?: string;
  guestUrlId: string;
  weddingId: string;
  eventType?: Parameters<typeof guestInvitationUrl>[3];
  lang: 'es' | 'en';
  entryUrl?: string | null;
  onClose: () => void;
}) {
  const { wedding } = useXv();
  const c = useGrabadoCopy();
  const url = entryUrl || guestInvitationUrl(weddingId, lang, guestUrlId, eventType);
  const qr = useQrDataUrl(url, '#16302A', '#FFFFFF');
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const raffle = !!corp(wedding).awards?.enabled && !!bi(corp(wedding).awards?.raffle, lang);
  const folio = (guestUrlId.split('-').pop() || guestUrlId).slice(-6).toUpperCase();
  return (
    <div className="screen pass" style={{ minHeight: '100%' }}>
      <Plate>
        <p className="caps gold">{c.pass.eyebrow}</p>
        <p className="nm">{name}</p>
        {area && <p className="area">{area}</p>}
        <Rule />
        <div className="qr" role="img" aria-label={name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img src={qr} alt="" style={{ width: '100%', height: '100%', display: 'block' }} /> : null}
        </div>
        <p className="folio num">{`${c.pass.folio} · ${folio}`}</p>
        {dm && (
          <p className="when">
            {dm.weekday} <em>{lang === 'en' ? `${dm.month} ${dm.day}` : `${dm.day} ${dm.month}`}</em>
            <br />
            <span className="num">{[time ? (lang === 'en' ? time : `${time} h`) : '', venue].filter(Boolean).join(' · ')}</span>
          </p>
        )}
        <p className="help">
          <Em text={raffle ? c.pass.helpRaffle : c.pass.help} />
        </p>
        <div className="pass-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            {c.pass.close}
          </button>
        </div>
        <p className="caps gray" style={{ fontSize: 9.5 }}>
          {companyName(wedding)}
        </p>
      </Plate>
    </div>
  );
}
