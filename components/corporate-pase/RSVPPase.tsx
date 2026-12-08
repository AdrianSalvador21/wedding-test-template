'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { XvEnter, XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, fill } from '../xv/format';
import { useQrDataUrl, guestInvitationUrl } from '../checkIn/EntryQr';
import { useCorporateRsvp, type CorporateRsvpAnswer } from '../corporate/useCorporateRsvp';
import { Em, accessTime, companyName, corp, corporateCalendarUrl, dayAndMonth, deadlineLabel, plain } from '../corporate/format';
import { CORPORATE_RSVP_LIMITS } from '../../lib/corporateRsvp';
import { eventUrl } from '../../lib/event-links';
import { SITE } from '../../lib/site';
import { paseFontVars } from './fonts';
import { LastEm, Perf, shortDots, usePaseCopy } from './sections';

// Spec 40 — confirmación de Pase de acceso: una solicitud con talón y un solo link para todos. Estados
// del diseño aprobado: formulario, "Ya confirmaste" (con "Ver mi pase" y "Cambiar respuesta") y
// "Confirmaciones cerradas". El talón recibe el sello "Admitido", "No asiste" o "Cerrado".

/** Folio del pase a partir del id del invitado: "daniela-rios-a3f9c1" → "A3F9C1". */
export const folioOf = (guestId: string) => (guestId.split('-').pop() || guestId).slice(-6).toUpperCase();

export default function RSVPPase() {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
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
  const who = contact?.name ? [contact.name, bi(contact.role, lang)].filter(Boolean).join(lang === 'en' ? ', ' : ', de ') : r.closedWhoFallback;
  const first = (rsvp.saved?.name || '').split(' ')[0];
  const deadlineLong = useMemo(() => {
    if (!k.rsvp?.deadline || !/^\d{4}-\d{2}-\d{2}$/.test(k.rsvp.deadline)) return '';
    const d = new Date(`${k.rsvp.deadline}T18:00:00.000Z`);
    const weekday = d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { weekday: 'long', timeZone: 'America/Mexico_City' });
    return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${deadline}`;
  }, [k.rsvp?.deadline, lang, deadline]);

  const stamp =
    rsvp.view === 'closed' && !rsvp.saved
      ? { cls: 'on off', text: r.stampClosed }
      : rsvp.view === 'done' && rsvp.saved
        ? rsvp.saved.attending
          ? { cls: 'on', text: r.stampYes }
          : { cls: 'on off', text: r.stampNo }
        : null;

  return (
    <section id="p-rsvp">
      <div className="wrap rsvp-grid">
        <XvReveal className="head">
          <span className="tag gold">{r.tag}</span>
          <h2 className="h2">
            <Em text={r.title} />
          </h2>
          {deadlineLong && (
            <div className="deadline">
              <span className="caps gray">{r.deadlineLabel}</span>
              <span className="big num">{deadlineLong}</span>
            </div>
          )}
          <p className="gray">{k.host?.name?.trim() ? r.introGuest : r.intro}</p>
        </XvReveal>
        <XvReveal className="app" delay={0.15}>
          <div className="app-main">
            {rsvp.view === 'form' && (
              <form className="form" onSubmit={submit} noValidate>
                <div className={askArea ? 'two' : undefined}>
                  <div className="field">
                    <label htmlFor="cpa-name">{r.name}</label>
                    <input
                      id="cpa-name"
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
                      <label htmlFor="cpa-area">{r.area}</label>
                      <input id="cpa-area" name="area" type="text" maxLength={CORPORATE_RSVP_LIMITS.area} value={area} onChange={(e) => setArea(e.target.value)} />
                    </div>
                  )}
                </div>
                <fieldset className="field">
                  <legend>{r.attending}</legend>
                  <div className="choice">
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
                    <label htmlFor="cpa-diet">{r.diet}</label>
                    <input id="cpa-diet" name="diet" type="text" placeholder={r.dietPh} maxLength={CORPORATE_RSVP_LIMITS.dietary} value={diet} onChange={(e) => setDiet(e.target.value)} />
                  </div>
                )}
                <div className="field">
                  <label htmlFor="cpa-msg">{r.message}</label>
                  <textarea id="cpa-msg" name="msg" rows={2} placeholder={r.messagePh} maxLength={CORPORATE_RSVP_LIMITS.message} value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>
                {rsvp.error && (
                  <p role="alert" className="cpa-error">
                    {r[rsvp.error]}
                  </p>
                )}
                <div>
                  <button className="btn" type="submit" disabled={rsvp.sending}>
                    {rsvp.sending ? r.sending : r.send}
                  </button>
                </div>
                {rsvp.demo && <p className="sample">{r.demo}</p>}
              </form>
            )}

            {rsvp.view === 'done' && rsvp.saved && (
              <div className="state-panel" role="status">
                <p className="caps gray">{r.doneLabel}</p>
                <p className="big">
                  <Em text={fill(rsvp.saved.attending ? r.doneYes : r.doneNo, { name: first })} />
                </p>
                <ul className="summary">
                  <li>
                    <span className="caps k">{r.sumAttending}</span>
                    <span>{rsvp.saved.attending ? r.yes : r.no}</span>
                  </li>
                  {askArea && rsvp.saved.area && (
                    <li>
                      <span className="caps k">{r.sumArea}</span>
                      <span>{rsvp.saved.area}</span>
                    </li>
                  )}
                  {rsvp.saved.attending && (
                    <li>
                      <span className="caps k">{r.sumDiet}</span>
                      <span>{rsvp.saved.dietaryRestrictions || r.none}</span>
                    </li>
                  )}
                </ul>
                <div className="actions">
                  {rsvp.saved.attending && (
                    <button className="btn" type="button" onClick={() => setPassOpen(true)}>
                      {r.pass}
                    </button>
                  )}
                  {!rsvp.closed && (
                    <button className="btn ghost" type="button" onClick={rsvp.change}>
                      {r.change}
                    </button>
                  )}
                </div>
              </div>
            )}

            {rsvp.view === 'closed' && (
              <div className="state-panel">
                <p className="caps gray">{r.closedLabel}</p>
                <p className="big">
                  <Em text={r.closedTitle} />
                </p>
                <p className="gray">{deadline ? fill(r.closedHint, { date: deadline, who }) : fill(r.closedHintNoDate, { who })}</p>
                {contact && (
                  <div>
                    <a className="btn ghost" href="#p-contact">
                      {r.seeContact}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
          <Perf className="app-perf" />
          <div className="app-stub">
            <span className="caps label">{r.stubLabel}</span>
            <span className="folio">{rsvp.saved ? `N.º ${folioOf(rsvp.saved.guestId)}` : 'N.º ——'}</span>
            <span className="caps label">{rsvp.saved ? r.stubAdmit : rsvp.view === 'closed' ? '—' : r.stubPending}</span>
            <span className={`admit ${stamp?.cls ?? ''}`} aria-hidden={!stamp}>
              {stamp?.text ?? r.stampYes}
              <small>{shortDots(wedding)}</small>
            </span>
          </div>
        </XvReveal>
      </div>
      {passOpen && rsvp.saved && <PasePassModal answer={rsvp.saved} onClose={() => setPassOpen(false)} />}
    </section>
  );
}

/** Pase personal con el QR de entrada (el link personal del invitado), encima de la invitación. */
function PasePassModal({ answer, onClose }: { answer: CorporateRsvpAnswer; onClose: () => void }) {
  const { wedding, lang } = useXv();
  const c = usePaseCopy();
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
    <div className={`cpa cpa-inv cpa-scr ${paseFontVars}`} role="dialog" aria-modal="true" aria-label={c.pass.label} style={{ position: 'fixed', inset: 0, zIndex: 80, overflowY: 'auto' }}>
      <PasePassScreen name={answer.name} area={answer.area} guestUrlId={answer.guestId} weddingId={wedding.id} eventType={wedding.eventType} lang={lang} onClose={onClose} />
    </div>,
    document.body
  );
}

/** Pantalla del pase (también la usa la pantalla Pass del registro). Necesita el XvContext. */
export function PasePassScreen({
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
  const c = usePaseCopy();
  const url = entryUrl || guestInvitationUrl(weddingId, lang, guestUrlId, eventType);
  const qr = useQrDataUrl(url, '#16302A', '#FBFAF8');
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const raffle = !!corp(wedding).awards?.enabled && !!bi(corp(wedding).awards?.raffle, lang);
  const folio = folioOf(guestUrlId);
  const calendar = corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' }));
  return (
    <div className="pass-screen">
      <XvEnter as="p" className="caps gray">
        {c.pass.label}
      </XvEnter>
      <XvEnter as="article" className="pass" delay={0.12}>
        <div className="pass-top">
          <span className="caps">{companyName(wedding)}</span>
          <span className="caps gray num">N.º {folio}</span>
        </div>
        <div className="pass-id">
          <span className="caps" style={{ color: 'var(--gold)' }}>
            {plain(bi(corp(wedding).eventName, lang))}
          </span>
          <p className="who">
            <LastEm text={name} />
          </p>
          {area && <span className="caps gray">{area}</span>}
        </div>
        <Perf style={{ ['--notch' as string]: 'var(--stone)' }} />
        <div className="pass-qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img className="qr" src={qr} alt={name} /> : <span className="qr" />}
        </div>
        <div className="pass-facts">
          {dm && (
            <div>
              <span className="caps gray">{c.pass.date}</span>
              <span className="v">{lang === 'en' ? `${dm.weekday.slice(0, 3)} ${dm.month.slice(0, 3)} ${dm.day}` : `${dm.weekday.slice(0, 3)} ${dm.day} ${dm.month.replace(/^de /, '').slice(0, 3)}`}</span>
            </div>
          )}
          {time && (
            <div>
              <span className="caps gray">{c.pass.time}</span>
              <span className="v">{lang === 'en' ? time : `${time} h`}</span>
            </div>
          )}
          {venue && (
            <div>
              <span className="caps gray">{c.pass.place}</span>
              <span className="v">{venue}</span>
            </div>
          )}
          <div>
            <span className="caps gray">{c.pass.admit}</span>
            <span className="v">{c.pass.admitValue}</span>
          </div>
        </div>
        <Perf style={{ ['--notch' as string]: 'var(--stone)' }} />
        <div className="pass-foot caps">
          <span>{c.pass.foot}</span>
          <span className="num">{folio}</span>
        </div>
      </XvEnter>
      <XvEnter className="actions" delay={0.3} style={{ justifyContent: 'center' }}>
        <button className="btn" type="button" onClick={onClose}>
          {c.pass.close}
        </button>
        {calendar && (
          <a className="btn ghost" href={calendar} target="_blank" rel="noopener noreferrer">
            {c.pass.calendar}
          </a>
        )}
      </XvEnter>
      <XvEnter as="p" className="note" delay={0.4}>
        {raffle ? `${c.pass.note} ${c.pass.raffle}` : c.pass.note}
      </XvEnter>
    </div>
  );
}
