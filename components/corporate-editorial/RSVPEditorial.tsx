'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, eventDate, fill } from '../xv/format';
import { useQrDataUrl, guestInvitationUrl } from '../checkIn/EntryQr';
import { useCorporateRsvp, type CorporateRsvpAnswer } from '../corporate/useCorporateRsvp';
import { Em, accessTime, companyName, corp, dayAndMonth, deadlineLabel, phoneLinks, plain } from '../corporate/format';
import { CORPORATE_RSVP_LIMITS } from '../../lib/corporateRsvp';
import { editorialFontVars } from './fonts';
import { LastItalic, deadlineRoman, useEditorialCopy } from './sections';

// Spec 40 — confirmación de Editorial (página "Confirmación" del diseño aprobado): un solo link para
// todos. Estados: formulario, "Ya confirmaste" (con "Cambiar respuesta" y el pase tipo credencial de
// prensa) y "Confirmaciones cerradas".

export default function RSVPEditorial({ page }: { page: number }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
  const r = c.rsvp;
  const k = corp(wedding);
  const askArea = !!k.rsvp?.askArea;
  const deadline = deadlineLabel(k.rsvp?.deadline, lang);
  const deadlineShort = deadlineRoman(k.rsvp?.deadline);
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
  const contactWho = contact?.name
    ? [contact.name, contact.phone ? (lang === 'en' ? `at ${phoneLinks(contact.phone).shown}` : `al ${phoneLinks(contact.phone).shown}`) : ''].filter(Boolean).join(' ')
    : '';
  const first = (rsvp.saved?.name || '').split(' ')[0];
  const mid = [companyName(wedding), plain(bi(k.eventName, lang))].filter(Boolean).join(' · ');

  return (
    <section className="pine" id="e-rsvp">
      <div className="wrap">
        <XvReveal className="folio caps">
          <span>{r.folio}</span>
          <span className="mid">{mid}</span>
          <span className="pg">{fill(c.page, { n: page })}</span>
        </XvReveal>
        <div className="rsvp-wrap">
          <XvReveal className="h-col" delay={0.05}>
            <p className="caps kicker">{r.kicker}</p>
            <h2 className="h2" style={{ marginTop: 14 }}>
              <Em text={r.title} />
            </h2>
            {deadlineShort && (
              <div className="deadline">
                <span className="caps mute">{r.deadline}</span>
                <span className="serif tab">{deadlineShort}</span>
              </div>
            )}
            {!rsvp.closed && (
              <p className="mute" style={{ marginTop: 14, maxWidth: '40ch' }}>
                {r.oneLink}
              </p>
            )}
          </XvReveal>

          <XvReveal className="f-col" delay={0.15}>
            {rsvp.view === 'form' && (
              <form className="form" onSubmit={submit} noValidate>
                <div className="field">
                  <label htmlFor="ced-name">{r.name}</label>
                  <input id="ced-name" name="name" type="text" autoComplete="name" maxLength={CORPORATE_RSVP_LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <fieldset className="field">
                  <legend>{r.attending}</legend>
                  <div className="choice">
                    <input type="radio" name="ced-att" id="ced-att-yes" checked={attending === true} onChange={() => setAttending(true)} />
                    <label htmlFor="ced-att-yes">{r.yes}</label>
                    <input type="radio" name="ced-att" id="ced-att-no" checked={attending === false} onChange={() => setAttending(false)} />
                    <label htmlFor="ced-att-no">{r.no}</label>
                  </div>
                </fieldset>
                {(askArea || attending !== false) && (
                  <div className={askArea && attending !== false ? 'two' : undefined}>
                    {askArea && (
                      <div className="field">
                        <label htmlFor="ced-area">{r.area}</label>
                        <input id="ced-area" name="area" type="text" maxLength={CORPORATE_RSVP_LIMITS.area} value={area} onChange={(e) => setArea(e.target.value)} />
                      </div>
                    )}
                    {attending !== false && (
                      <div className="field">
                        <label htmlFor="ced-diet">{r.diet}</label>
                        <input id="ced-diet" name="diet" type="text" placeholder={r.dietPh} maxLength={CORPORATE_RSVP_LIMITS.dietary} value={diet} onChange={(e) => setDiet(e.target.value)} />
                      </div>
                    )}
                  </div>
                )}
                <div className="field">
                  <label htmlFor="ced-msg">
                    {r.message} <span className="opt">{r.optional}</span>
                  </label>
                  <textarea id="ced-msg" name="msg" placeholder={r.messagePh} maxLength={CORPORATE_RSVP_LIMITS.message} value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>
                {rsvp.error && (
                  <p role="alert" className="ced-error">
                    {r[rsvp.error]}
                  </p>
                )}
                <button className="btn solid" type="submit" disabled={rsvp.sending}>
                  {rsvp.sending ? r.sending : r.send}
                </button>
                {rsvp.demo && <p className="ced-demo">{r.demo}</p>}
              </form>
            )}

            {rsvp.view === 'done' && rsvp.saved && (
              <div className="state" role="status">
                <p className="caps kicker">{rsvp.saved.attending ? r.doneKicker : r.doneKickerNo}</p>
                <p className="serif">
                  <Em text={fill(rsvp.saved.attending ? r.doneYes : r.doneNo, { name: first })} />
                </p>
                <dl>
                  <div>
                    <dt className="caps">{r.sumAttending}</dt>
                    <dd>{rsvp.saved.attending ? r.yes : r.no}</dd>
                  </div>
                  {askArea && rsvp.saved.area && (
                    <div>
                      <dt className="caps">{r.sumArea}</dt>
                      <dd>{rsvp.saved.area}</dd>
                    </div>
                  )}
                  {rsvp.saved.attending && (
                    <div>
                      <dt className="caps">{r.sumDiet}</dt>
                      <dd>{rsvp.saved.dietaryRestrictions || r.none}</dd>
                    </div>
                  )}
                </dl>
                <div className="row">
                  {rsvp.saved.attending && (
                    <button className="btn solid" type="button" onClick={() => setPassOpen(true)}>
                      {r.pass}
                    </button>
                  )}
                  {!rsvp.closed && (
                    <button className="btn" type="button" onClick={rsvp.change}>
                      {r.change}
                    </button>
                  )}
                </div>
              </div>
            )}

            {rsvp.view === 'closed' && (
              <div className="state">
                <p className="caps kicker">{r.closedKicker}</p>
                <p className="serif">
                  <Em text={deadline ? fill(r.closedTitle, { date: deadline }) : r.closedTitleNoDate} />
                </p>
                <p className="mute">{contactWho ? fill(r.closedHint, { who: contactWho }) : r.closedHintNoContact}</p>
              </div>
            )}
          </XvReveal>
        </div>
      </div>
      {passOpen && rsvp.saved && <EditorialPassModal answer={rsvp.saved} onClose={() => setPassOpen(false)} />}
    </section>
  );
}

/** Pase personal con el QR de entrada (el link personal del invitado), encima de la invitación. */
function EditorialPassModal({ answer, onClose }: { answer: CorporateRsvpAnswer; onClose: () => void }) {
  const { wedding, lang } = useXv();
  const c = useEditorialCopy();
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
    <div className={`ced ced-inv ced-scr ${editorialFontVars}`} role="dialog" aria-modal="true" aria-label={c.pass.title} style={{ position: 'fixed', inset: 0, zIndex: 80, overflowY: 'auto' }}>
      <EditorialPassCard name={answer.name} area={answer.area} guestUrlId={answer.guestId} weddingId={wedding.id} eventType={wedding.eventType} lang={lang} onClose={onClose} />
    </div>,
    document.body
  );
}

/** Credencial de prensa con el QR (también la usa la pantalla Pass del registro). */
export function EditorialPassCard({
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
  const c = useEditorialCopy();
  const url = entryUrl || guestInvitationUrl(weddingId, lang, guestUrlId, eventType);
  const qr = useQrDataUrl(url, '#111111', '#FBFAF8');
  const date = eventDate(wedding);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const k = corp(wedding);
  const raffle = !!k.awards?.enabled && !!bi(k.awards?.raffle, lang);
  const folio = (guestUrlId.split('-').pop() || guestUrlId).slice(-6).toUpperCase();
  const words = name.trim().split(/\s+/);
  const dateText = dm && date ? `${dm.day} ${lang === 'en' ? dm.month.slice(0, 3) : dm.month.replace(/^de /, '').slice(0, 3) + '.'}${time ? ` · ${time}` : ''}` : '';
  return (
    <div className="pass-screen" style={{ minHeight: '100%' }}>
      <div className="wrap">
        <p className="caps mute" style={{ textAlign: 'center', marginBottom: 18 }}>
          {c.pass.title}
        </p>
        <article className="badge">
          <div className="badge-top">
            <p className="name">
              <LastItalic text={companyName(wedding)} />
            </p>
            <p className="caps" style={{ color: 'var(--on-pine-mute)' }}>
              {c.pass.access}
            </p>
          </div>
          <div className="badge-body">
            <div>
              <p className="caps mute">{c.pass.guest}</p>
              <p className="holder">
                {words.length > 1 ? (
                  <>
                    {words[0]} <em>{words.slice(1).join(' ')}</em>
                  </>
                ) : (
                  name
                )}
              </p>
              {area && (
                <p className="mute" style={{ marginTop: 6 }}>
                  {area}
                </p>
              )}
            </div>
            {(dateText || venue) && (
              <dl>
                {dateText && (
                  <div>
                    <dt className="caps">{c.pass.date}</dt>
                    <dd className="tab">{dateText}</dd>
                  </div>
                )}
                {venue && (
                  <div>
                    <dt className="caps">{c.pass.place}</dt>
                    <dd>{venue}</dd>
                  </div>
                )}
              </dl>
            )}
            <div className="qr-box">
              <div className="ced-qr" role="img" aria-label={name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {qr ? <img src={qr} alt="" /> : null}
              </div>
              <p>{raffle ? c.pass.helpRaffle : c.pass.help}</p>
            </div>
          </div>
          <div className="badge-foot caps">
            <span>{plain(bi(k.eventName, lang))}</span>
            <span className="tab">{`${c.pass.folio} ${folio}`}</span>
          </div>
        </article>
        <div className="pass-actions">
          <button className="btn" type="button" onClick={onClose}>
            {c.pass.close}
          </button>
        </div>
      </div>
    </div>
  );
}
