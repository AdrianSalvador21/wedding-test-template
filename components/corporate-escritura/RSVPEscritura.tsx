'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { XvEnter, XvReveal } from '../xv/Reveal';
import { useXv } from '../xv/context';
import { bi, fill } from '../xv/format';
import { useQrDataUrl, guestInvitationUrl } from '../checkIn/EntryQr';
import { useCorporateRsvp, type CorporateRsvpAnswer } from '../corporate/useCorporateRsvp';
import { Em, accessTime, companyName, corp, corporateCalendarUrl, dayAndMonth, deadlineLabel, plain } from '../corporate/format';
import { CORPORATE_RSVP_LIMITS } from '../../lib/corporateRsvp';
import { escrituraAccentVars } from '../../lib/corporate/accent';
import { eventUrl } from '../../lib/event-links';
import { SITE } from '../../lib/site';
import { escrituraFontVars } from './fonts';
import { ROMAN, Seal, useEscrituraClauses, useEscrituraCopy } from './sections';

// Spec 40 — confirmación de Escritura (un solo link): cláusula con el formulario y, al confirmar, el sello
// "Asistencia confirmada" con el resumen, "Ver mi pase" y "Cambiar respuesta". Si ya pasó la fecha límite,
// "Confirmaciones cerradas".

export default function RSVPEscritura() {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
  const r = c.rsvp;
  const { index } = useEscrituraClauses();
  const i = index('rsvp');
  const k = corp(wedding);
  const askArea = !!k.rsvp?.askArea;
  const deadline = deadlineLabel(k.rsvp?.deadline, lang);
  const rsvp = useCorporateRsvp(wedding, lang);
  const [passOpen, setPassOpen] = useState(false);

  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [attending, setAttending] = useState<boolean | null>(null);
  const [diet, setDiet] = useState('');
  const askPhone = !!k.rsvp?.askPhone;
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  // Al cambiar la respuesta, el formulario empieza con lo que ya se había enviado.
  useEffect(() => {
    if (rsvp.view !== 'form' || !rsvp.saved) return;
    setName(rsvp.saved.name);
    setArea(rsvp.saved.area);
    setAttending(rsvp.saved.attending);
    setDiet(rsvp.saved.dietaryRestrictions);
    setPhone(rsvp.saved.phone || '');
    setMessage(rsvp.saved.message);
  }, [rsvp.view, rsvp.saved]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void rsvp.submit({ name, attending, area: askArea ? area : '', dietaryRestrictions: diet, message, phone: askPhone ? phone : '' });
  };

  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const when = dm ? (lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday.toLowerCase()} ${dm.day} ${dm.month}`) : '';
  const at = time ? (lang === 'en' ? ` at ${time}` : ` a las ${time} h`) : '';

  return (
    <section className="clause" id="e-rsvp">
      <XvReveal className="c-head">
        <p className="label wine">{[ROMAN[i] ?? '', r.tag].filter(Boolean).join(' · ')}</p>
      </XvReveal>
      <div className={`rsvp${rsvp.view === 'done' ? ' sent' : ''}`}>
        <XvReveal>
          <h2 className="h2">
            <Em text={rsvp.view === 'closed' && !rsvp.saved ? r.closedTitle : r.title} />
          </h2>
          <div className="prose">
            <p>{rsvp.view === 'closed' && !rsvp.saved ? r.closedHint : deadline ? `${r.intro} ${fill(r.deadline, { date: deadline })}` : r.intro}</p>
          </div>
        </XvReveal>

        {rsvp.view === 'form' && (
          <XvReveal as="form" className="form" delay={0.12} onSubmit={submit} noValidate>
            <div className="field">
              <label className="label" htmlFor="ces-name">
                {r.name}
              </label>
              <input id="ces-name" type="text" autoComplete="name" placeholder={r.namePh} maxLength={CORPORATE_RSVP_LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {askPhone && (
              <div className="field">
                <label className="label" htmlFor="ces-phone">
                  {r.phone}
                </label>
                <input id="ces-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={r.phonePh} maxLength={CORPORATE_RSVP_LIMITS.phone} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            )}
            <fieldset className="field">
              <legend className="label">{r.attending}</legend>
              <div className="choice">
                <input type="radio" name="ces-att" id="ces-att-yes" checked={attending === true} onChange={() => setAttending(true)} />
                <label htmlFor="ces-att-yes">{r.yes}</label>
                <input type="radio" name="ces-att" id="ces-att-no" checked={attending === false} onChange={() => setAttending(false)} />
                <label htmlFor="ces-att-no">{r.no}</label>
              </div>
            </fieldset>
            {askArea && (
              <div className={`field${attending !== false ? ' ces-half' : ''}`}>
                <label className="label" htmlFor="ces-area">
                  {r.area}
                </label>
                <input id="ces-area" type="text" maxLength={CORPORATE_RSVP_LIMITS.area} value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
            )}
            {attending !== false && (
              <div className={`field${askArea ? ' ces-half' : ''}`}>
                <label className="label" htmlFor="ces-diet">
                  {r.diet}
                </label>
                <input id="ces-diet" type="text" placeholder={r.dietPh} maxLength={CORPORATE_RSVP_LIMITS.dietary} value={diet} onChange={(e) => setDiet(e.target.value)} />
              </div>
            )}
            <div className="field">
              <label className="label" htmlFor="ces-msg">
                {r.message} <span className="ces-opt">{r.optional}</span>
              </label>
              <textarea id="ces-msg" rows={2} placeholder={r.messagePh} maxLength={CORPORATE_RSVP_LIMITS.message} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            {rsvp.error && (
              <p className="err" role="alert">
                {r[rsvp.error]}
              </p>
            )}
            <button type="submit" className="btn" disabled={rsvp.sending}>
              {rsvp.sending ? r.sending : r.send}
            </button>
            {rsvp.demo && <p className="ces-sample">{r.demo}</p>}
          </XvReveal>
        )}

        {rsvp.view === 'done' && rsvp.saved && (
          <XvReveal className="done" role="status">
            <div className="stamp">{rsvp.saved.attending ? r.stampYes : r.stampNo}</div>
            <h3>
              <Em text={fill(r.thanks, { name: rsvp.saved.name })} />
            </h3>
            <div className="summary">
              <span>
                <b>{r.sumAnswer}:</b> {rsvp.saved.attending ? r.yes : r.no}
              </span>
              {askPhone && rsvp.saved.phone && (
                <span>
                  <b>{r.sumPhone}:</b> {rsvp.saved.phone}
                </span>
              )}
              {askArea && rsvp.saved.area && (
                <span>
                  <b>{r.sumArea}:</b> {rsvp.saved.area}
                </span>
              )}
              {rsvp.saved.attending && (
                <span>
                  <b>{r.sumDiet}:</b> {rsvp.saved.dietaryRestrictions || r.none}
                </span>
              )}
              {rsvp.saved.attending && when && <span>{fill(r.expect, { date: when, time: at })}</span>}
            </div>
            <div className="actions">
              {rsvp.saved.attending && (
                <button type="button" className="btn" onClick={() => setPassOpen(true)}>
                  {r.pass}
                </button>
              )}
              {!rsvp.closed && (
                <button type="button" className="link" onClick={rsvp.change}>
                  {r.change}
                </button>
              )}
            </div>
          </XvReveal>
        )}
      </div>
      {passOpen && rsvp.saved && <PassModal answer={rsvp.saved} onClose={() => setPassOpen(false)} />}
    </section>
  );
}

function PassModal({ answer, onClose }: { answer: CorporateRsvpAnswer; onClose: () => void }) {
  const { wedding, lang } = useXv();
  const c = useEscrituraCopy();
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
    <div
      className={`ces ces-scr ${escrituraFontVars}`}
      role="dialog"
      aria-modal="true"
      aria-label={c.pass.label}
      style={{ ...(escrituraAccentVars(corp(wedding).accent) as React.CSSProperties), position: 'fixed', inset: 0, zIndex: 80, overflowY: 'auto' }}
    >
      <EscrituraPassScreen name={answer.name} area={answer.area} guestUrlId={answer.guestId} weddingId={wedding.id} eventType={wedding.eventType} lang={lang} onClose={onClose} />
    </div>,
    document.body
  );
}

/** Pase personal con QR (también la pantalla Pass del registro). Necesita el XvContext. */
export function EscrituraPassScreen({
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
  const c = useEscrituraCopy();
  const url = entryUrl || guestInvitationUrl(weddingId, lang, guestUrlId, eventType);
  const qr = useQrDataUrl(url, '#1E2731', '#FFFFFF');
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const folio = (guestUrlId.split('-').pop() || guestUrlId).slice(-6).toUpperCase();
  const calendar = corporateCalendarUrl(wedding, lang, eventUrl(SITE.url, { eventType: wedding.eventType, id: wedding.id, locale: lang, prefix: 'as-needed' }));
  return (
    <div className="ces-pass-screen">
      <XvEnter as="article" className="sheet ces-pass">
        <div className="ces-pass-in">
          <div className="ces-pass-top">
            <span className="label">{c.pass.label}</span>
            <span className="label wine">N.º {folio}</span>
          </div>
          <Seal className="ces-pass-seal" style={{ color: 'var(--wine)' }} />
          <p className="label">{plain(bi(corp(wedding).eventName, lang)) || companyName(wedding)}</p>
          <p className="ces-pass-name">{name}</p>
          {area && <p className="label">{area}</p>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img className="ces-qr" src={qr} alt={name} /> : <span className="ces-qr" />}
          <ul className="ces-pass-facts">
            {dm && (
              <li>
                <span className="label">{c.pass.date}</span>
                <span>{lang === 'en' ? `${dm.month} ${dm.day}` : `${dm.day} ${dm.month}`}</span>
              </li>
            )}
            {time && (
              <li>
                <span className="label">{c.pass.time}</span>
                <span>{lang === 'en' ? time : `${time} h`}</span>
              </li>
            )}
            {venue && (
              <li>
                <span className="label">{c.pass.place}</span>
                <span>{venue}</span>
              </li>
            )}
            <li>
              <span className="label">{c.pass.admit}</span>
              <span>{c.pass.admitValue}</span>
            </li>
          </ul>
          <p className="ces-sample">{c.pass.note}</p>
        </div>
      </XvEnter>
      <XvEnter className="actions ces-pass-actions" delay={0.2}>
        <button className="btn" type="button" onClick={onClose}>
          {c.pass.close}
        </button>
        {calendar && (
          <a className="btn ghost" href={calendar} target="_blank" rel="noopener noreferrer">
            {c.pass.calendar}
          </a>
        )}
      </XvEnter>
    </div>
  );
}
