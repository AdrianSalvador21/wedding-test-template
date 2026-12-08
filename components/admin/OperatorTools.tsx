'use client';

import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { Camera, Check, Copy, Info, Loader2, MessageCircle, Trash2, X } from 'lucide-react';
import { AdminToggle, manrope } from './ui';
import { useAuth, type LinkedWedding } from '../../lib/auth-context';
import { isValidWeddingId, slugifyWeddingNames } from '../../lib/wedding-defaults';
import { eventUrl } from '../../lib/event-links';
import { EMAIL_RE, MAX_OWNER_EMAILS, TEMPLATE_OPTIONS, isValidEmail, isValidIsoDate, type TemplateId } from '../../lib/admin-validation';
import { ALBUM_PRICE } from '../../lib/marketing-content';
import type { EventType } from '../../src/types/wedding';
import { EventTypePicker } from './EventTypePicker';
import { NewXvEventForm, XvTemplatePicker } from './NewXvEventForm';
import { CorporateTemplatePicker, NewCorporateEventForm } from './NewCorporateEventForm';
import type { XvTemplateId } from '../../lib/xv/templates';
import type { CorporateTemplateId } from '../../lib/corporate/templates';

// Alta de invitaciones y edición de correos con acceso (solo operador, spec 08).

export const inputClass = (error?: boolean) =>
  `w-full h-[46px] rounded-lg border bg-white px-4 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors ${
    error ? 'border-[#B91C1C]' : 'border-[rgba(0,0,0,0.14)]'
  }`;

// Modal/Field/Btn se exportan para reutilizarlos fuera de este archivo: spec 16 los usa en
// components/admin/FreeWeddingTools.tsx (alta y ajustes de autoservicio de bodas gratuitas),
// mismo patrón visual que el alta y los ajustes del operador.
export function Modal({ title, sub, onClose, children, width = 680 }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode; width?: number }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="admin-form admin-overlay fixed inset-0 z-[100] bg-[rgba(10,10,10,0.45)] flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      style={manrope}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-label={title} className="admin-modal bg-white rounded-2xl p-5 sm:p-7 w-full flex flex-col gap-[22px] my-auto" style={{ maxWidth: width }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="text-[22px] font-semibold tracking-[-0.01em] text-[#0A0A0A]">{title}</div>
            {sub && <div className="text-[13px] leading-normal text-[#3F3F46]">{sub}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="h-9 w-9 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F4F4F5]">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-[#27272A]">
        {label}
      </label>
      {children}
      {(error || hint) && <span className={`text-xs leading-normal ${error ? 'text-[#B91C1C]' : 'text-[#71717A]'}`}>{error || hint}</span>}
    </div>
  );
}

export function Btn({ children, onClick, type = 'button', ghost = false, loading = false, disabled = false }: { children: ReactNode; onClick?: () => void; type?: 'button' | 'submit'; ghost?: boolean; loading?: boolean; disabled?: boolean }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
        ghost ? 'bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA]' : 'bg-[#111111] text-white border border-transparent hover:bg-black'
      }`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold tracking-[0.04em] uppercase text-[#71717A]">{label}</span>
      <div className="flex items-center gap-2.5 border border-[rgba(0,0,0,0.08)] bg-[#FAFAFA] rounded-lg py-2 pl-3.5 pr-2">
        <span className="flex-1 min-w-0 text-[13px] text-[#0A0A0A] font-mono truncate">{value}</span>
        <button
          type="button"
          onClick={async () => {
            if (await copyText(value)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] text-[13px] font-semibold"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  );
}

const TEMPLATE_IMAGES: Record<TemplateId, string> = {
  'template-01': '/assets/landing/design-template-01.png',
  'template-02': '/assets/landing/design-template-02.png',
  'template-03': '/assets/landing/design-template-03.png',
  'template-04': '/assets/landing/design-template-04.png',
};

function TemplatePicker({ value, onChange, name }: { value: TemplateId; onChange: (id: TemplateId) => void; name: string }) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0 min-w-0">
      <legend className="text-[13px] font-semibold text-[#27272A] mb-2 p-0">Plantilla</legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TEMPLATE_OPTIONS.map((t) => {
          const selected = value === t.id;
          return (
            <label
              key={t.id}
              className={`flex flex-col gap-2.5 rounded-xl bg-white cursor-pointer min-w-0 ${selected ? 'border-2 border-[#111111] p-[11px]' : 'border border-[rgba(0,0,0,0.14)] p-3'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={TEMPLATE_IMAGES[t.id]} alt="" className="w-full aspect-[4/3] object-cover object-top rounded-lg bg-[#F4F4F5]" />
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

interface CreatedWedding {
  id: string;
  bride: string;
  groom: string;
  plannerEmail: string;
  emails: string[];
  albumOnly: boolean;
}

// ---------- Nueva invitación ----------

export function NewWeddingModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const auth = useAuth();
  const params = useParams();
  const locale = (params?.locale as string) || 'es';
  const uid = useId();

  const [bride, setBride] = useState('');
  const [groom, setGroom] = useState('');
  const [brideEmail, setBrideEmail] = useState('');
  const [groomEmail, setGroomEmail] = useState('');
  const [plannerEmail, setPlannerEmail] = useState('');
  const [date, setDate] = useState('');
  const [templateId, setTemplateId] = useState<TemplateId>('template-01');
  // Spec 30 — "Solo álbum de fotos": boda gratis, sin template, con el álbum ya activado.
  const [albumOnly, setAlbumOnly] = useState(false);
  const [weddingId, setWeddingId] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedWedding | null>(null);
  const [messageCopied, setMessageCopied] = useState(false);
  // Spec 39 — "Nuevo evento": con Boda el formulario es el de siempre; con XV se usa NewXvEventForm.
  const [eventType, setEventType] = useState<EventType>('wedding');
  const [xvDone, setXvDone] = useState(false);

  useEffect(() => {
    if (!idTouched) setWeddingId(slugifyWeddingNames(bride, groom));
  }, [bride, groom, idTouched]);

  const reset = () => {
    setBride('');
    setGroom('');
    setBrideEmail('');
    setGroomEmail('');
    setPlannerEmail('');
    setDate('');
    setTemplateId('template-01');
    setAlbumOnly(false);
    setWeddingId('');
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

    const next: Record<string, string> = {};
    const brideEmailTrim = brideEmail.trim().toLowerCase();
    const groomEmailTrim = groomEmail.trim().toLowerCase();
    const plannerEmailTrim = plannerEmail.trim().toLowerCase();
    // Spec 17 — bride/groom (nombre y correo) son opcionales: solo se valida el formato
    // de los correos que sí se llenaron, no que existan.
    if (brideEmailTrim && !EMAIL_RE.test(brideEmailTrim)) next.brideEmail = 'Escribe un correo válido.';
    if (groomEmailTrim && !EMAIL_RE.test(groomEmailTrim)) next.groomEmail = 'Escribe un correo válido.';
    if (plannerEmailTrim && !EMAIL_RE.test(plannerEmailTrim)) next.plannerEmail = 'Escribe un correo válido.';
    if (plannerEmailTrim && !next.plannerEmail && (plannerEmailTrim === brideEmailTrim || plannerEmailTrim === groomEmailTrim)) {
      next.plannerEmail = 'Debe ser distinto al correo de la pareja.';
    }
    if (!isValidIsoDate(date)) next.date = 'Elige la fecha de la boda.';
    const idProblem = idError(weddingId.trim());
    if (idProblem) next.weddingId = idProblem;
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (!brideEmailTrim && !groomEmailTrim && !plannerEmailTrim) {
      setBanner('Agrega al menos un correo: de la novia, el novio o el wedding planner.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await auth.authedFetch('/api/admin/weddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bride: bride.trim(),
          groom: groom.trim(),
          brideEmail: brideEmail.trim(),
          groomEmail: groomEmail.trim(),
          plannerEmail: plannerEmail.trim(),
          date,
          ...(albumOnly ? { albumOnly: true } : { templateId }),
          weddingId: weddingId.trim(),
        }),
      });
      if (res.status === 201) {
        const emails = Array.from(new Set([brideEmailTrim, groomEmailTrim, plannerEmailTrim].filter(Boolean)));
        setCreated({ id: weddingId.trim(), bride: bride.trim(), groom: groom.trim(), plannerEmail: plannerEmail.trim(), emails, albumOnly });
        onCreated();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setErrors({ weddingId: 'Ya existe una invitación con ese ID.' });
        setSuggestion(`${weddingId.trim()}-2`);
      } else if (res.status === 400 && data.field === 'owners') {
        setBanner('Agrega al menos un correo: de la novia, el novio o el wedding planner.');
      } else if (res.status === 400 && typeof data.field === 'string') {
        setErrors({ [data.field]: 'Revisa este campo.' });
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
    const inviteUrl = eventUrl(origin, { eventType: undefined, id: created.id, locale: 'es' });
    const loginUrl = `${origin}/login`;
    // Spec 17 — sin nombres de pareja (boda creada solo con el correo del planner), el
    // mensaje se dirige al planner en vez de "Hola {bride} y {groom}...".
    const hasCouple = !!(created.bride || created.groom);
    const emailsText = created.emails.length > 1 ? `${created.emails[0]} (o ${created.emails[1]})` : created.emails[0];
    const albumUrl = eventUrl(origin, { eventType: undefined, id: created.id, prefix: 'none', sub: 'fotos' });
    const albumMessage = `Hola${hasCouple ? ` ${created.bride} y ${created.groom}` : ''}, ya está listo el álbum de fotos de su boda en Invyta.\n\nPara administrarlo:\n1. Entren a ${loginUrl}\n2. Creen su cuenta con este correo: ${emailsText} y verifíquenlo desde el mensaje que les llega.\n3. Al entrar, vayan a la sección Fotos: ahí eligen el estilo del álbum, descargan el QR para las mesas y mandan a cada invitado su link.\n\nSi algo no funciona, respóndanme por aquí.`;
    const message = created.albumOnly
      ? albumMessage
      : hasCouple
      ? `Hola ${created.bride} y ${created.groom}, ya está lista la base de su invitación en Invyta.\n\nPara editarla:\n1. Entren a ${loginUrl}\n2. Creen su cuenta con este correo: ${emailsText} y verifíquenlo desde el mensaje que les llega.\n3. Al entrar, se abrirá directo su invitación.\n\nSi algo no funciona, respóndanme por aquí.`
      : `Hola, ya está lista la base de la invitación de tu cliente en Invyta (${created.id}).\n\nPara completarla:\n1. Entra a ${loginUrl}\n2. Crea tu cuenta con este correo: ${created.plannerEmail} y verifícalo desde el mensaje que te llega.\n3. Al entrar, la verás en "Mis invitaciones" junto con tus demás bodas.\n\nAhí puedes agregar los datos de la pareja cuando los tengas.`;

    return (
      <Modal
        title={created.albumOnly ? 'Álbum creado' : 'Invitación creada'}
        sub={hasCouple ? `${created.bride} y ${created.groom} ya pueden entrar con sus correos.` : 'El wedding planner ya puede entrar con su correo.'}
        onClose={onClose}
      >
        {created.albumOnly ? <CopyRow label="Álbum para los invitados" value={albumUrl} /> : <CopyRow label="Invitación para los invitados" value={inviteUrl} />}
        <CopyRow label="Entrada de la pareja" value={loginUrl} />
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
        {!created.albumOnly && (
          <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#3F3F46]">
            <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>Las fotos y la música se agregan aparte. Mientras tanto la invitación usa fotos de stock.</span>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={reset} className="text-[13px] font-semibold text-[#0A0A0A] underline">
            Crear otra invitación
          </button>
          <a
            href={`/${locale}/admin/panel/${created.id}/${created.albumOnly ? 'photos' : 'editor'}`}
            className="inline-flex items-center justify-center h-[46px] px-5 rounded-lg bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] text-sm font-semibold"
          >
            {created.albumOnly ? 'Ir a Fotos' : 'Ir al editor de la invitación'}
          </a>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={(eventType === 'xv' || eventType === 'corporate') && xvDone ? 'Invitación creada' : 'Nuevo evento'}
      sub={
        eventType === 'xv'
          ? 'Crea la base de los XV. La quinceañera o su familia entra con su correo y ve su panel.'
          : eventType === 'corporate'
            ? 'Crea la base del evento. La empresa entra con su correo y ve sus confirmaciones.'
            : 'Crea la base de la boda. La pareja entra con su correo y ve su panel.'
      }
      onClose={onClose}
    >
      {/* Spec 40 — solo el operador ve "Evento de empresa". */}
      {!xvDone && <EventTypePicker value={eventType} onChange={setEventType} withCorporate />}
      {eventType === 'xv' ? (
        <NewXvEventForm locale={locale} onClose={onClose} onCreated={onCreated} onDone={setXvDone} />
      ) : eventType === 'corporate' ? (
        <NewCorporateEventForm locale={locale} onClose={onClose} onCreated={onCreated} onDone={setXvDone} />
      ) : (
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
              { value: true, title: 'Solo álbum de fotos', body: `Boda gratis con el álbum ya activado ($${ALBUM_PRICE.standalone}). Sin template.` },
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
          <Field label="Nombre de la persona 2 (opcional)" htmlFor={`${uid}-bride`} error={errors.bride}>
            <input id={`${uid}-bride`} type="text" value={bride} onChange={(e) => setBride(e.target.value)} className={inputClass(!!errors.bride)} placeholder="María" />
          </Field>
          <Field label="Nombre de la persona 1 (opcional)" htmlFor={`${uid}-groom`} error={errors.groom}>
            <input id={`${uid}-groom`} type="text" value={groom} onChange={(e) => setGroom(e.target.value)} className={inputClass(!!errors.groom)} placeholder="Carlos" />
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Correo de la persona 2 (opcional)" htmlFor={`${uid}-bmail`} error={errors.brideEmail}>
              <input id={`${uid}-bmail`} type="email" value={brideEmail} onChange={(e) => setBrideEmail(e.target.value)} className={inputClass(!!errors.brideEmail)} placeholder="maria@correo.com" />
            </Field>
            <Field label="Correo de la persona 1 (opcional)" htmlFor={`${uid}-gmail`} error={errors.groomEmail}>
              <input id={`${uid}-gmail`} type="email" value={groomEmail} onChange={(e) => setGroomEmail(e.target.value)} className={inputClass(!!errors.groomEmail)} placeholder="carlos@correo.com" />
            </Field>
          </div>
          <span className="text-xs text-[#71717A]">Con estos correos podrán crear su cuenta y entrar a su invitación. Puedes dejarlos en blanco si la boda queda a cargo de un wedding planner.</span>
        </div>
        <Field
          label="Correo del wedding planner (opcional)"
          htmlFor={`${uid}-planner`}
          error={errors.plannerEmail}
          hint="Si esta boda viene de un wedding planner, agrega su correo para que también entre a administrarla. Debe haber al menos un correo entre la pareja y el planner."
        >
          <input
            id={`${uid}-planner`}
            type="email"
            value={plannerEmail}
            onChange={(e) => setPlannerEmail(e.target.value)}
            className={inputClass(!!errors.plannerEmail)}
            placeholder="ana@agenciabodas.mx"
          />
        </Field>
        <Field label="Fecha de la boda" htmlFor={`${uid}-date`} error={errors.date}>
          <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass(!!errors.date)} />
        </Field>
        {albumOnly ? (
          <div className="flex gap-2.5 items-start bg-[#FAFAFA] border border-dashed border-[rgba(0,0,0,0.16)] rounded-xl px-4 py-3.5 text-[13px] leading-normal text-[#3F3F46]">
            <Camera className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#AE5730]" />
            <span>
              <span className="font-semibold text-[#0A0A0A]">Sin elegir diseño.</span> El álbum empieza en modo abierto y con el estilo Moderno; la pareja puede cambiar ambos desde su panel. Si después contrata su invitación, se le asigna template en Ajustes.
            </span>
          </div>
        ) : (
          <TemplatePicker value={templateId} onChange={setTemplateId} name={`${uid}-tpl`} />
        )}
        <Field
          label={albumOnly ? 'Dirección del álbum' : 'Dirección de la invitación'}
          htmlFor={`${uid}-id`}
          error={errors.weddingId}
          hint="Es la parte que ven los invitados en su enlace. De 3 a 50 caracteres: letras, números y guiones. Si no hay nombres de pareja para sugerirla, escríbela tú directamente."
        >
          <div className={`flex items-stretch h-[46px] rounded-lg border overflow-hidden bg-white ${errors.weddingId ? 'border-[#B91C1C]' : 'border-[rgba(0,0,0,0.14)]'}`}>
            <span className="flex items-center px-3 bg-[#F4F4F5] text-[13px] text-[#71717A] font-mono">/wedding/</span>
            <input
              id={`${uid}-id`}
              type="text"
              value={weddingId}
              onChange={(e) => {
                setWeddingId(e.target.value);
                setIdTouched(true);
              }}
              className="flex-1 min-w-0 border-0 px-3.5 text-sm text-[#0A0A0A] font-mono focus:outline-none"
            />
          </div>
          {suggestion && (
            <button
              type="button"
              onClick={() => {
                setWeddingId(suggestion);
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
            Crear invitación
          </Btn>
        </div>
      </form>
      )}
    </Modal>
  );
}

// ---------- Correos con acceso ----------

export function OwnersModal({ wedding, onClose, onSaved }: { wedding: LinkedWedding; onClose: () => void; onSaved: () => void }) {
  const auth = useAuth();
  const uid = useId();
  const [emails, setEmails] = useState<string[]>(wedding.ownerEmails ?? []);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await auth.authedFetch(`/api/admin/weddings/${wedding.id}/owners`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data.emails)) setEmails(data.emails);
        }
      } catch {
        /* se conserva la lista con la que se abrió el modal */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wedding.id]);

  const add = () => {
    const value = input.trim().toLowerCase();
    if (!isValidEmail(value)) {
      setInputError('Escribe un correo válido.');
      return;
    }
    if (emails.includes(value)) {
      setInputError('Ese correo ya está en la lista.');
      return;
    }
    if (emails.length >= MAX_OWNER_EMAILS) {
      setInputError(`Máximo ${MAX_OWNER_EMAILS} correos por invitación.`);
      return;
    }
    setEmails((prev) => [...prev, value]);
    setInput('');
    setInputError(null);
  };

  const save = async () => {
    setError(null);
    if (emails.length === 0) {
      setError('Debe quedar al menos un correo con acceso.');
      return;
    }
    setSaving(true);
    try {
      const res = await auth.authedFetch(`/api/admin/weddings/${wedding.id}/owners`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emails }),
      });
      if (!res.ok) throw new Error('save failed');
      onSaved();
      onClose();
    } catch {
      setError('No pudimos guardar los correos. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Correos con acceso"
      sub={
        <>
          {wedding.title} · <span className="font-mono">{wedding.id}</span>
        </>
      }
      onClose={onClose}
      width={560}
    >
      <div className="flex flex-col gap-2">
        {loading && <div className="text-[13px] text-[#71717A]">Cargando correos...</div>}
        {emails.map((email) => (
          <div key={email} className="flex items-center gap-2.5 border border-[rgba(0,0,0,0.08)] rounded-lg py-1.5 pl-3.5 pr-1.5">
            <span className="flex-1 text-sm text-[#0A0A0A] break-all">{email}</span>
            <button
              type="button"
              aria-label={`Quitar ${email}`}
              onClick={() => setEmails((prev) => prev.filter((e) => e !== email))}
              className="h-9 w-9 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F4F4F5]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <Field label="Agregar correo" htmlFor={`${uid}-add`} error={inputError || undefined}>
        <div className="flex gap-2.5">
          <input
            id={`${uid}-add`}
            type="email"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setInputError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
            className={inputClass(!!inputError)}
            placeholder="nombre@correo.com"
          />
          <Btn ghost onClick={add}>
            Agregar
          </Btn>
        </div>
      </Field>
      <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#3F3F46]">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <span>Solo estos correos, ya verificados, pueden entrar a esta invitación. Los cambios se aplican la próxima vez que inicien sesión.</span>
      </div>
      {error && (
        <div role="alert" className="text-[13px] font-semibold text-[#B91C1C]">
          {error}
        </div>
      )}
      <div className="flex justify-end gap-3">
        <Btn ghost onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={save} loading={saving}>
          Guardar correos
        </Btn>
      </div>
    </Modal>
  );
}

// ---------- Ajustes de la invitación (plantilla y dirección) ----------

export function SettingsModal({ wedding, onClose, onSaved }: { wedding: LinkedWedding; onClose: () => void; onSaved: () => void }) {
  const auth = useAuth();
  const uid = useId();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  // Spec 39 — un XV elige entre los templates de XV y su dirección es /xv/.
  const isXv = wedding.eventType === 'xv';
  const isCorporate = wedding.eventType === 'corporate'; // Spec 40 — plantillas de empresa y /evento/
  const [initial, setInitial] = useState<{
    templateId: string;
    guestCount: number;
    plannerEmail: string | null;
    tier: 'free' | 'template';
    albumEnabled: boolean;
    albumActivatedAt: string | null;
    limited: boolean;
  } | null>(null);
  const [albumEnabled, setAlbumEnabled] = useState(false);
  // Spec 40 — panel del cliente limitado a Dashboard y Confirmaciones (solo eventos de empresa).
  const [limited, setLimited] = useState(false);
  const [templateId, setTemplateId] = useState<string>('template-01');
  const [newId, setNewId] = useState(wedding.id);
  const [plannerEmail, setPlannerEmail] = useState('');
  const [idProblem, setIdProblem] = useState<string | null>(null);
  const [plannerEmailError, setPlannerEmailError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await auth.authedFetch(`/api/admin/weddings/${wedding.id}`);
        if (!res.ok) throw new Error('load failed');
        const data = await res.json();
        if (cancelled) return;
        setInitial({
          templateId: data.templateId,
          guestCount: data.guestCount ?? 0,
          plannerEmail: data.plannerEmail ?? null,
          tier: data.tier === 'free' ? 'free' : 'template',
          albumEnabled: data.photoAlbum?.enabled === true,
          albumActivatedAt: data.photoAlbum?.activatedAt ?? null,
          limited: data.panelAccess === 'confirmations',
        });
        setAlbumEnabled(data.photoAlbum?.enabled === true);
        setLimited(data.panelAccess === 'confirmations');
        setTemplateId(data.templateId);
        setPlannerEmail(data.plannerEmail || '');
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wedding.id]);

  const guestCount = initial?.guestCount ?? 0;
  const locked = guestCount > 0;
  const trimmedId = newId.trim();
  const idChanged = trimmedId !== wedding.id;
  const templateChanged = !!initial && templateId !== initial.templateId;
  const plannerEmailTrim = plannerEmail.trim().toLowerCase();
  const plannerEmailChanged = !!initial && plannerEmailTrim !== (initial.plannerEmail || '');
  // Spec 30 — el álbum se puede activar también en bodas gratis (álbum sin invitación).
  const albumAllowed = !!initial;
  const albumChanged = !!initial && albumEnabled !== initial.albumEnabled;
  const limitedChanged = !!initial && limited !== initial.limited;
  const changed = templateChanged || (!locked && idChanged) || plannerEmailChanged || albumChanged || limitedChanged;

  const save = async () => {
    setError(null);
    setSuggestion(null);
    setPlannerEmailError(null);
    if (!locked && idChanged) {
      if (trimmedId.length < 3 || trimmedId.length > 50 || !/^[a-zA-Z0-9\-_]+$/.test(trimmedId)) {
        setIdProblem('Usa de 3 a 50 caracteres: letras, números y guiones.');
        return;
      }
      if (!isValidWeddingId(trimmedId)) {
        setIdProblem('Ese ID está reservado. Usa otro.');
        return;
      }
    }
    setIdProblem(null);
    if (plannerEmailChanged && plannerEmailTrim && !EMAIL_RE.test(plannerEmailTrim)) {
      setPlannerEmailError('Escribe un correo válido.');
      return;
    }

    setSaving(true);
    try {
      const body: Record<string, string | null | { enabled: boolean }> = {};
      if (templateChanged) body.templateId = templateId;
      if (!locked && idChanged) body.newWeddingId = trimmedId;
      if (plannerEmailChanged) body.plannerEmail = plannerEmailTrim || null;
      if (albumChanged) body.photoAlbum = { enabled: albumEnabled };
      if (limitedChanged) body.panelAccess = limited ? 'confirmations' : null;
      const res = await auth.authedFetch(`/api/admin/weddings/${wedding.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        onSaved();
        onClose();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.error === 'has_guests') {
        setInitial((prev) => (prev ? { ...prev, guestCount: data.guestCount ?? 1 } : prev));
        setNewId(wedding.id);
        setError('Esta invitación ya tiene invitados, así que la dirección no se puede cambiar.');
      } else if (res.status === 409) {
        setIdProblem('Ya existe una invitación con ese ID.');
        setSuggestion(`${trimmedId}-2`);
      } else if (res.status === 400 && data.field === 'newWeddingId') {
        setIdProblem('Ese ID no es válido.');
      } else if (res.status === 400 && data.field === 'plannerEmail') {
        setPlannerEmailError('Debe ser un correo válido y distinto a los demás correos con acceso.');
      } else if (res.status === 400 && data.field === 'photoAlbum') {
        setError('El álbum de fotos solo se puede activar en bodas con diseño.');
      } else if (res.status === 400 && data.error === 'owners_limit') {
        setError('Esta invitación ya tiene el máximo de 6 correos con acceso. Quita uno antes de agregar el del planner.');
      } else {
        setError('No pudimos guardar los cambios. Inténtalo de nuevo.');
      }
    } catch {
      setError('No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Ajustes de la invitación"
      sub={
        <>
          {wedding.title} · <span className="font-mono">{wedding.id}</span>
        </>
      }
      onClose={onClose}
    >
      {loading && <div className="text-[13px] text-[#71717A]">Cargando ajustes...</div>}
      {loadError && (
        <div role="alert" className="text-[13px] font-semibold text-[#B91C1C]">
          No pudimos cargar los ajustes. Cierra e inténtalo de nuevo.
        </div>
      )}
      {initial && (
        <>
          {isXv ? (
            <XvTemplatePicker value={templateId as XvTemplateId} onChange={setTemplateId} name={`${uid}-tpl`} />
          ) : isCorporate ? (
            <CorporateTemplatePicker value={templateId as CorporateTemplateId} onChange={setTemplateId} name={`${uid}-tpl`} />
          ) : (
            <TemplatePicker value={templateId as TemplateId} onChange={setTemplateId} name={`${uid}-tpl`} />
          )}
          <Field
            label="Correo del wedding planner (opcional)"
            htmlFor={`${uid}-planner`}
            error={plannerEmailError || undefined}
            hint="Si quitas este correo, ese planner deja de tener acceso a esta invitación."
          >
            <div className="flex gap-2.5">
              <input
                id={`${uid}-planner`}
                type="email"
                value={plannerEmail}
                onChange={(e) => setPlannerEmail(e.target.value)}
                placeholder="ana@agenciabodas.mx"
                className={`${inputClass(!!plannerEmailError)} flex-1`}
              />
              {plannerEmail && (
                <button
                  type="button"
                  onClick={() => setPlannerEmail('')}
                  className="h-[46px] px-4 rounded-lg bg-white text-[#B91C1C] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] text-[13px] font-semibold whitespace-nowrap"
                >
                  Quitar
                </button>
              )}
            </div>
          </Field>
          <Field
            label="Dirección de la invitación"
            htmlFor={`${uid}-id`}
            error={idProblem || undefined}
            hint={
              locked
                ? `Esta invitación ya tiene ${guestCount} ${guestCount === 1 ? 'invitado' : 'invitados'}: cambiar la dirección rompería sus enlaces.`
                : 'Es la parte que ven los invitados en su enlace. Solo se puede cambiar mientras la invitación no tenga invitados.'
            }
          >
            <div className={`flex items-stretch h-[46px] rounded-lg border overflow-hidden ${locked ? 'bg-[#F4F4F5]' : 'bg-white'} ${idProblem ? 'border-[#B91C1C]' : 'border-[rgba(0,0,0,0.14)]'}`}>
              <span className="flex items-center px-3 bg-[#F4F4F5] text-[13px] text-[#71717A] font-mono">{isXv ? '/xv/' : isCorporate ? '/evento/' : '/wedding/'}</span>
              <input
                id={`${uid}-id`}
                type="text"
                value={newId}
                disabled={locked}
                onChange={(e) => {
                  setNewId(e.target.value);
                  setIdProblem(null);
                  setSuggestion(null);
                }}
                className="flex-1 min-w-0 border-0 px-3.5 text-sm text-[#0A0A0A] font-mono focus:outline-none disabled:bg-[#F4F4F5] disabled:text-[#71717A]"
              />
            </div>
            {suggestion && (
              <button
                type="button"
                onClick={() => {
                  setNewId(suggestion);
                  setIdProblem(null);
                  setSuggestion(null);
                }}
                className="self-start text-xs font-semibold text-[#0A0A0A] underline"
              >
                Usar {suggestion}
              </button>
            )}
          </Field>
          <div className="flex flex-col gap-3 border-t border-[rgba(0,0,0,0.08)] pt-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">Extras</span>
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[#0A0A0A]">Álbum de fotos de invitados ({initial.tier === 'free' && !templateChanged ? `$${ALBUM_PRICE.standalone}, sin invitación` : `$${ALBUM_PRICE.withInvitation}`})</span>
                <span className={`text-[13px] font-semibold ${albumEnabled ? 'text-[#15803D]' : 'text-[#71717A]'}`}>
                  {albumEnabled
                    ? initial.albumEnabled && initial.albumActivatedAt
                      ? `Activado el ${new Date(initial.albumActivatedAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}`
                      : 'Se activará al guardar'
                    : 'Apagado'}
                </span>
              </div>
              {albumAllowed ? (
                <AdminToggle checked={albumEnabled} onChange={setAlbumEnabled} ariaLabel="Álbum de fotos de invitados" />
              ) : (
                <span className="text-xs font-semibold text-[#71717A]">No disponible</span>
              )}
            </div>
            <span className="text-xs text-[#71717A] leading-normal">
              Actívalo cuando la pareja haya pagado. Al apagarlo no se borra ninguna foto.
            </span>
            {isCorporate && (
              <div className="flex items-center justify-between gap-4 border-t border-[rgba(0,0,0,0.06)] pt-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-[#0A0A0A]">Panel del cliente: solo confirmaciones</span>
                  <span className="text-[13px] text-[#71717A] leading-normal">La empresa solo ve Dashboard, Confirmaciones, Lista de invitados y Fotos. La invitación la llena Invyta. Tú sigues viendo todo.</span>
                </div>
                <AdminToggle checked={limited} onChange={setLimited} ariaLabel="Panel del cliente: solo confirmaciones" />
              </div>
            )}
          </div>
          {!locked && idChanged && (
            <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#3F3F46]">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>
                Si ya copiaste fotos o música con el ID anterior (<span className="font-mono">public/assets/wedding-images/{wedding.id}/</span> y <span className="font-mono">music/{wedding.id}.mp3</span>), renómbralas a <span className="font-mono">{trimmedId || 'el ID nuevo'}</span> y vuelve a desplegar.
              </span>
            </div>
          )}
        </>
      )}
      {error && (
        <div role="alert" className="text-[13px] font-semibold text-[#B91C1C]">
          {error}
        </div>
      )}
      <div className="flex justify-end gap-3">
        <Btn ghost onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={save} loading={saving} disabled={!initial || !changed}>
          Guardar cambios
        </Btn>
      </div>
    </Modal>
  );
}
