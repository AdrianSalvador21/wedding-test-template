'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { Camera, Check, Copy, MessageCircle } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { isValidWeddingId, slugifyEventId } from '../../lib/wedding-defaults';
import { eventUrl } from '../../lib/event-links';
import { EMAIL_RE, XV_TEMPLATE_OPTIONS, isValidIsoDate } from '../../lib/admin-validation';
import type { XvTemplateId } from '../../lib/xv/templates';
import { ALBUM_PRICE } from '../../lib/marketing-content';
import { Btn, CopyRow, Field, copyText, inputClass } from './OperatorTools';

// Spec 39 — alta de un XV desde el operador ("Nuevo evento" → XV años). Mismo patrón visual que el
// formulario de boda de NewWeddingModal, con los datos de XV: quinceañera, hasta 3 correos de acceso,
// planner opcional, fecha, uno de los 4 templates de XV y la dirección `/xv/{id}`.

// Miniatura de cada template: la portada de su demo.
export const XV_TEMPLATE_IMAGES: Record<XvTemplateId, string> = {
  'xv-maison': '/assets/wedding-images/xv-maison-demo/hero-mobile.jpg',
  'xv-gala': '/assets/wedding-images/xv-gala-demo/hero-mobile.jpg',
  'xv-romance': '/assets/wedding-images/xv-romance-demo/hero-mobile.jpg',
  'xv-celestial': '/assets/wedding-images/xv-celestial-demo/hero-mobile.jpg',
};

export function XvTemplatePicker({ value, onChange, name }: { value: XvTemplateId; onChange: (id: XvTemplateId) => void; name: string }) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0 min-w-0">
      <legend className="text-[13px] font-semibold text-[#27272A] mb-2 p-0">Plantilla</legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {XV_TEMPLATE_OPTIONS.map((t) => {
          const selected = value === t.id;
          return (
            <label
              key={t.id}
              className={`flex flex-col gap-2.5 rounded-xl bg-white cursor-pointer min-w-0 ${selected ? 'border-2 border-[#111111] p-[11px]' : 'border border-[rgba(0,0,0,0.14)] p-3'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={XV_TEMPLATE_IMAGES[t.id]} alt="" className="w-full aspect-[4/3] object-cover object-[50%_22%] rounded-lg bg-[#F4F4F5]" />
              <div className="flex items-center gap-2">
                <input type="radio" name={name} checked={selected} onChange={() => onChange(t.id)} className="accent-[#111111] m-0" />
                <span className="text-sm font-semibold text-[#0A0A0A]">{t.name}</span>
              </div>
              <span className="text-xs leading-snug text-[#71717A]">{t.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface CreatedXv {
  id: string;
  name: string;
  emails: string[];
  plannerEmail: string;
  albumOnly: boolean;
}

export function NewXvEventForm({ locale, onClose, onCreated, onDone }: { locale: string; onClose: () => void; onCreated: () => void; onDone: (done: boolean) => void }) {
  const auth = useAuth();
  const uid = useId();

  const [name, setName] = useState('');
  const [email1, setEmail1] = useState('');
  const [email2, setEmail2] = useState('');
  const [plannerEmail, setPlannerEmail] = useState('');
  const [date, setDate] = useState('');
  const [templateId, setTemplateId] = useState<XvTemplateId>('xv-maison');
  const [albumOnly, setAlbumOnly] = useState(false);
  const [eventId, setEventId] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedXv | null>(null);
  const [messageCopied, setMessageCopied] = useState(false);

  useEffect(() => {
    if (!idTouched) setEventId(slugifyEventId('xv', [name], date));
  }, [name, date, idTouched]);

  useEffect(() => onDone(!!created), [created, onDone]);

  const reset = () => {
    setName('');
    setEmail1('');
    setEmail2('');
    setPlannerEmail('');
    setDate('');
    setTemplateId('xv-maison');
    setAlbumOnly(false);
    setEventId('');
    setIdTouched(false);
    setErrors({});
    setSuggestion(null);
    setBanner(null);
    setCreated(null);
  };

  const idError = (id: string): string | null => {
    if (id.length < 3 || id.length > 50 || !/^[a-zA-Z0-9\-_]+$/.test(id)) return 'Usa de 3 a 50 caracteres: letras, números y guiones.';
    if (!isValidWeddingId(id)) return 'Ese ID está reservado. Usa otro.';
    return null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSuggestion(null);
    const owners = [email1, email2].map((v) => v.trim().toLowerCase()).filter(Boolean);
    const planner = plannerEmail.trim().toLowerCase();
    const next: Record<string, string> = {};
    if (email1.trim() && !EMAIL_RE.test(email1.trim())) next.email1 = 'Escribe un correo válido.';
    if (email2.trim() && !EMAIL_RE.test(email2.trim())) next.email2 = 'Escribe un correo válido.';
    if (planner && !EMAIL_RE.test(planner)) next.plannerEmail = 'Escribe un correo válido.';
    if (planner && !next.plannerEmail && owners.includes(planner)) next.plannerEmail = 'Debe ser distinto a los correos de acceso.';
    if (!isValidIsoDate(date)) next.date = 'Elige la fecha de los XV.';
    const idProblem = idError(eventId.trim());
    if (idProblem) next.weddingId = idProblem;
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (owners.length === 0 && !planner) {
      setBanner('Agrega al menos un correo: de la familia o del wedding planner.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await auth.authedFetch('/api/admin/weddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'xv',
          honorees: name.trim() ? [name.trim()] : [],
          ownerEmails: owners,
          plannerEmail: planner,
          date,
          ...(albumOnly ? { albumOnly: true } : { templateId }),
          weddingId: eventId.trim(),
        }),
      });
      if (res.status === 201) {
        setCreated({ id: eventId.trim(), name: name.trim(), emails: Array.from(new Set([...owners, planner].filter(Boolean))), plannerEmail: planner, albumOnly });
        onCreated();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setErrors({ weddingId: 'Ya existe una invitación con ese ID.' });
        setSuggestion(`${eventId.trim()}-2`);
      } else if (res.status === 400 && data.field === 'owners') {
        setBanner('Agrega al menos un correo: de la familia o del wedding planner.');
      } else if (res.status === 400 && typeof data.field === 'string') {
        setErrors({ [data.field === 'ownerEmails' ? 'email1' : data.field]: 'Revisa este campo.' });
      } else {
        setBanner('No pudimos crear la invitación. Inténtalo de nuevo.');
      }
    } catch {
      setBanner('No pudimos crear la invitación. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const inviteUrl = eventUrl(origin, { eventType: 'xv', id: created.id, locale: 'es' });
    const albumUrl = eventUrl(origin, { eventType: 'xv', id: created.id, prefix: 'none', sub: 'fotos' });
    const loginUrl = `${origin}/login`;
    const hasFamily = created.emails.some((e) => e !== created.plannerEmail);
    const emailsText = created.emails.length > 1 ? `${created.emails[0]} (o ${created.emails[1]})` : created.emails[0];
    const who = created.name ? ` ${created.name}` : '';
    const message = created.albumOnly
      ? `Hola${who}, ya está listo el álbum de fotos de tus XV en Invyta.\n\nPara administrarlo:\n1. Entra a ${loginUrl}\n2. Crea tu cuenta con este correo: ${emailsText} y verifícalo desde el mensaje que te llega.\n3. Al entrar, ve a la sección Fotos: ahí eliges el estilo del álbum, descargas el QR para las mesas y mandas a cada invitado su link.\n\nSi algo no funciona, respóndeme por aquí.`
      : hasFamily
        ? `Hola${who}, ya está lista la base de la invitación de tus XV en Invyta.\n\nPara editarla:\n1. Entra a ${loginUrl}\n2. Crea tu cuenta con este correo: ${emailsText} y verifícalo desde el mensaje que te llega.\n3. Al entrar, se abrirá directo tu invitación.\n\nSi algo no funciona, respóndeme por aquí.`
        : `Hola, ya está lista la base de la invitación de tu cliente en Invyta (${created.id}).\n\nPara completarla:\n1. Entra a ${loginUrl}\n2. Crea tu cuenta con este correo: ${created.plannerEmail} y verifícalo desde el mensaje que te llega.\n3. Al entrar, la verás en "Mis invitaciones" junto con tus demás eventos.\n\nAhí puedes agregar los datos de la quinceañera cuando los tengas.`;
    return (
      <div className="flex flex-col gap-[22px]">
        <p className="m-0 text-[13px] text-[#3F3F46]">{hasFamily ? 'La familia ya puede entrar con sus correos.' : 'El wedding planner ya puede entrar con su correo.'}</p>
        {created.albumOnly ? <CopyRow label="Álbum para los invitados" value={albumUrl} /> : <CopyRow label="Invitación para los invitados" value={inviteUrl} />}
        <CopyRow label="Entrada de la familia" value={loginUrl} />
        <div className="flex flex-col gap-2">
          <label htmlFor={`${uid}-msg`} className="text-[13px] font-semibold text-[#27272A]">
            Mensaje para WhatsApp
          </label>
          <textarea id={`${uid}-msg`} readOnly rows={10} value={message} className="w-full resize-none rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#0A0A0A]" />
          <div className="flex flex-wrap gap-2.5">
            <Btn
              onClick={async () => {
                if (await copyText(message)) {
                  setMessageCopied(true);
                  setTimeout(() => setMessageCopied(false), 2000);
                }
              }}
            >
              {messageCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {messageCopied ? 'Mensaje copiado' : 'Copiar mensaje'}
            </Btn>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-lg bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              Abrir en WhatsApp
            </a>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={reset} className="text-[13px] font-semibold text-[#0A0A0A] underline">
            Crear otro evento
          </button>
          <a
            href={`/${locale}/admin/panel/${created.id}/${created.albumOnly ? 'photos' : 'editor'}`}
            className="inline-flex items-center justify-center h-[46px] px-5 rounded-lg bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] text-sm font-semibold"
          >
            {created.albumOnly ? 'Ir a Fotos' : 'Ir al editor de la invitación'}
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-[22px]">
      {banner && (
        <div role="alert" className="flex gap-2.5 items-start bg-[rgba(185,28,28,0.06)] border border-[rgba(185,28,28,0.3)] rounded-[10px] px-3.5 py-3 text-[13px] text-[#7F1D1D]">
          {banner}
        </div>
      )}
      <fieldset className="flex flex-col gap-2 m-0 p-0 border-0">
        <legend className="text-[13px] font-semibold text-[#27272A] mb-2">Tipo</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { value: false, title: 'Con invitación', body: `Invitación con diseño. El álbum se activa aparte ($${ALBUM_PRICE.withInvitation}).` },
            { value: true, title: 'Solo álbum de fotos', body: `Evento gratis con el álbum ya activado ($${ALBUM_PRICE.standalone}). Sin template.` },
          ].map((o) => (
            <label
              key={o.title}
              className={`flex gap-3 items-start p-3.5 rounded-xl cursor-pointer ${albumOnly === o.value ? 'border-2 border-[#AE5730] bg-[rgba(198,102,60,0.04)]' : 'border border-[rgba(0,0,0,0.14)]'}`}
            >
              <input type="radio" name={`${uid}-tipo`} checked={albumOnly === o.value} onChange={() => setAlbumOnly(o.value)} className="mt-1 accent-[#AE5730]" />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-[#0A0A0A]">{o.title}</span>
                <span className="text-[12.5px] leading-snug text-[#71717A]">{o.body}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Nombre de la quinceañera (opcional)" htmlFor={`${uid}-name`} error={errors.honorees}>
          <input id={`${uid}-name`} type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass(!!errors.honorees)} placeholder="Ximena" />
        </Field>
        <Field label="Fecha de los XV" htmlFor={`${uid}-date`} error={errors.date}>
          <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass(!!errors.date)} />
        </Field>
      </div>
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Correo de acceso 1 (opcional)" htmlFor={`${uid}-e1`} error={errors.email1}>
            <input id={`${uid}-e1`} type="email" value={email1} onChange={(e) => setEmail1(e.target.value)} className={inputClass(!!errors.email1)} placeholder="mama@correo.com" />
          </Field>
          <Field label="Correo de acceso 2 (opcional)" htmlFor={`${uid}-e2`} error={errors.email2}>
            <input id={`${uid}-e2`} type="email" value={email2} onChange={(e) => setEmail2(e.target.value)} className={inputClass(!!errors.email2)} placeholder="ximena@correo.com" />
          </Field>
        </div>
        <span className="text-xs text-[#71717A]">Con estos correos podrán crear su cuenta y entrar a su invitación. Puedes dejarlos en blanco si el evento queda a cargo de un wedding planner.</span>
      </div>
      <Field
        label="Correo del wedding planner (opcional)"
        htmlFor={`${uid}-planner`}
        error={errors.plannerEmail}
        hint="Si este evento viene de un wedding planner, agrega su correo para que también entre a administrarlo. Debe haber al menos un correo entre la familia y el planner."
      >
        <input id={`${uid}-planner`} type="email" value={plannerEmail} onChange={(e) => setPlannerEmail(e.target.value)} className={inputClass(!!errors.plannerEmail)} placeholder="ana@agenciabodas.mx" />
      </Field>
      {albumOnly ? (
        <div className="flex gap-2.5 items-start bg-[#FAFAFA] border border-dashed border-[rgba(0,0,0,0.16)] rounded-xl px-4 py-3.5 text-[13px] leading-normal text-[#3F3F46]">
          <Camera className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#AE5730]" />
          <span>
            <span className="font-semibold text-[#0A0A0A]">Sin elegir diseño.</span> El álbum empieza en modo abierto; la familia puede cambiarlo desde su panel. Si después contrata su invitación, se le asigna template en Ajustes.
          </span>
        </div>
      ) : (
        <XvTemplatePicker value={templateId} onChange={setTemplateId} name={`${uid}-tpl`} />
      )}
      <Field
        label={albumOnly ? 'Dirección del álbum' : 'Dirección de la invitación'}
        htmlFor={`${uid}-id`}
        error={errors.weddingId}
        hint="Es la parte que ven los invitados en su enlace. Se sugiere con el nombre y el año; de 3 a 50 caracteres: letras, números y guiones."
      >
        <div className={`flex items-stretch h-[46px] rounded-lg border overflow-hidden bg-white ${errors.weddingId ? 'border-[#B91C1C]' : 'border-[rgba(0,0,0,0.14)]'}`}>
          <span className="flex items-center px-3 bg-[#F4F4F5] text-[13px] text-[#71717A] font-mono">/xv/</span>
          <input
            id={`${uid}-id`}
            type="text"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              setIdTouched(true);
            }}
            className="flex-1 min-w-0 border-0 px-3.5 text-sm text-[#0A0A0A] font-mono focus:outline-none"
          />
        </div>
        {suggestion && (
          <button
            type="button"
            onClick={() => {
              setEventId(suggestion);
              setIdTouched(true);
              setErrors((prev) => ({ ...prev, weddingId: '' }));
              setSuggestion(null);
            }}
            className="self-start text-xs font-semibold text-[#0A0A0A] underline"
          >
            Usar {suggestion}
          </button>
        )}
      </Field>
      <div className="flex justify-end gap-3">
        <Btn ghost onClick={onClose}>
          Cancelar
        </Btn>
        <Btn type="submit" loading={submitting}>
          Crear XV
        </Btn>
      </div>
    </form>
  );
}
