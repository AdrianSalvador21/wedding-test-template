'use client';

import { ArrowDown, ArrowUp, Globe, Plus, Trash2 } from 'lucide-react';
import type { CorporateBi, CorporateData, WeddingData } from '../../../../../../src/types/wedding';
import { AdminToggle, displayFont } from '../../../../../../components/admin/ui';
import { EnField, useEditorAi } from './ai-parts';

// Spec 40 — pestañas del editor propias de un evento de empresa: Empresa, Lugar y cómo llegar,
// Reconocimientos y rifa, Menú, Transporte, Contacto y Confirmación. Evento y Programa reusan las de
// siempre. Mismo sistema visual que las pestañas de boda y XV.

type Update = (path: string, value: string | number | boolean | object | null) => void;

const input =
  'w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors';
const label = 'block text-[13px] font-semibold text-[#27272A] mb-2';
const h3 = 'text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2';
const hint = 'text-sm text-[#71717A] mt-2';

const EMPTY: CorporateBi = { es: '', en: '' };
const bi = (v: CorporateBi | undefined): CorporateBi => ({ es: v?.es ?? '', en: v?.en ?? '' });

/** Campo bilingüe: español siempre; inglés si el evento tiene invitaciones en inglés. */
function BiField({
  id,
  text,
  value,
  onChange,
  metaKey,
  rows,
  placeholder,
  help,
}: {
  id: string;
  text: string;
  value: CorporateBi | undefined;
  onChange: (v: CorporateBi) => void;
  metaKey: string;
  rows?: number;
  placeholder?: string;
  help?: string;
}) {
  const v = bi(value);
  // Sin inglés, el texto en inglés no se usa: se limpia para que no aparezca como respaldo del español.
  const { hasEnglish } = useEditorAi();
  const setEs = (es: string) => onChange(hasEnglish ? { ...v, es } : { es, en: '' });
  return (
    <>
      <div>
        <label className={label} htmlFor={id}>
          {text}
        </label>
        {rows ? (
          <textarea id={id} rows={rows} value={v.es} onChange={(e) => setEs(e.target.value)} className={input} placeholder={placeholder} />
        ) : (
          <input id={id} type="text" value={v.es} onChange={(e) => setEs(e.target.value)} className={input} placeholder={placeholder} />
        )}
        {help && <p className={hint}>{help}</p>}
      </div>
      <EnField label={`${text} (English)`} rows={rows} value={v.en} onChange={(en) => onChange({ ...v, en })} source={v.es} metaKey={metaKey} />
    </>
  );
}

function SectionToggle({ title, on, onChange, children }: { title: string; on: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border border-[rgba(0,0,0,0.1)] bg-white rounded-xl px-4 sm:px-5 py-4">
      <div className="flex flex-col gap-1">
        <span className="text-[15px] font-semibold text-[#0A0A0A]">{title}</span>
        <span className="text-[13px] leading-relaxed text-[#71717A]">{children}</span>
      </div>
      <AdminToggle checked={on} onChange={onChange} ariaLabel={title} />
    </div>
  );
}

function RowActions({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (to: number) => void; onRemove: () => void }) {
  const btn = 'h-9 w-9 flex items-center justify-center rounded-lg border border-[rgba(0,0,0,0.12)] text-[#3F3F46] hover:bg-[#FAFAFA] disabled:opacity-40';
  return (
    <div className="flex gap-1.5">
      <button type="button" className={btn} onClick={() => onMove(index - 1)} disabled={index === 0} aria-label="Subir">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" className={btn} onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label="Bajar">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" className={btn} onClick={onRemove} aria-label="Quitar">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-dashed border-[rgba(0,0,0,0.24)] text-sm font-semibold text-[#0A0A0A] hover:bg-[#FAFAFA]">
      <Plus className="h-4 w-4" />
      {children}
    </button>
  );
}

const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const corp = (data: WeddingData): Partial<CorporateData> => data.corporate ?? {};

// ---------- Empresa ----------
export function CompanySection({ data, update }: { data: WeddingData; update: Update }) {
  const ai = useEditorAi();
  const c = corp(data);
  const company = data.honorees?.[0] ?? { name: '' };
  const msg = c.message ?? {};
  const setMsg = (patch: Partial<NonNullable<CorporateData['message']>>) => update('corporate.message', { ...msg, ...patch });

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Empresa</h2>

      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Empresa y evento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className={label} htmlFor="co-name">Nombre de la empresa</label>
            <input
              id="co-name"
              type="text"
              value={company.name || ''}
              onChange={(e) => {
                const list = [...(data.honorees ?? [])];
                list[0] = { ...(list[0] ?? { name: '' }), name: e.target.value };
                update('honorees', list);
              }}
              className={input}
              placeholder="Grupo Altavista"
            />
          </div>
          <div>
            <label className={label} htmlFor="co-logo">Logo (URL de la imagen, opcional)</label>
            <input id="co-logo" type="url" value={c.logoUrl || ''} onChange={(e) => update('corporate.logoUrl', e.target.value)} className={input} placeholder="/assets/wedding-images/mi-evento/logo.png" />
            <p className={hint}>De preferencia PNG o SVG con fondo transparente.</p>
          </div>
        </div>
        <div>
          <label className={label} htmlFor="co-accent">Color de marca (opcional)</label>
          <div className="flex items-center gap-3">
            <input id="co-accent" type="color" value={c.accent || '#A8875A'} onChange={(e) => update('corporate.accent', e.target.value)} className="h-[46px] w-[60px] border border-[rgba(0,0,0,0.14)] rounded-lg p-1 bg-white cursor-pointer" />
            <input type="text" value={c.accent || ''} onChange={(e) => update('corporate.accent', e.target.value)} className={`${input} max-w-[160px] font-mono`} placeholder="#880016" aria-label="Color de marca (hex)" />
            {c.accent && (
              <button type="button" onClick={() => update('corporate.accent', null)} className="text-[13px] font-semibold text-[#0A0A0A] underline">
                Quitar
              </button>
            )}
          </div>
          <p className={hint}>El color del logo. Tiñe filetes, botones y secciones oscuras de la plantilla. Vacío = colores de la plantilla.</p>
        </div>
        <BiField id="co-event" text="Nombre del evento" value={c.eventName} onChange={(v) => update('corporate.eventName', v)} metaKey="corporate|eventName" placeholder="Comida de fin de año" />
        <BiField id="co-headline" text="Título de la portada" value={c.headline} onChange={(v) => update('corporate.headline', v)} metaKey="corporate|headline" placeholder="Cerramos el año juntos" />
      </div>

      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Quién invita (opcional)</h3>
        <p className="text-[13px] text-[#71717A] -mt-2">Aparece en la portada, arriba de la fecha. Si lo dejas vacío, la portada muestra el nombre de la empresa.</p>
        <div>
          <label className={label} htmlFor="co-host">Nombre</label>
          <input id="co-host" type="text" value={c.host?.name || ''} onChange={(e) => update('corporate.host', { ...(c.host ?? {}), name: e.target.value })} className={input} placeholder="Lic. José Antonio Reyes Duarte" />
        </div>
        <BiField id="co-host-role" text="Cargo" value={c.host?.role} onChange={(v) => update('corporate.host', { ...(c.host ?? { name: '' }), role: v })} metaKey="corporate|hostRole" placeholder="Titular de la Notaría 29 del Estado de México" />
        <BiField id="co-host-line" text="Frase de invitación" value={c.host?.line} onChange={(v) => update('corporate.host', { ...(c.host ?? { name: '' }), line: v })} metaKey="corporate|hostLine" placeholder="Se complace en invitarlos a su" />
      </div>

      <div className="border border-[rgba(0,0,0,0.1)] bg-white rounded-xl px-4 sm:px-5 py-4 space-y-3">
        <div className="flex items-start gap-3">
          <input type="checkbox" id="has-english" checked={ai.hasEnglish} onChange={(e) => update('hasEnglish', e.target.checked)} className="h-[18px] w-[18px] mt-0.5 accent-[#111111] flex-shrink-0" />
          <label htmlFor="has-english" className="flex flex-col gap-1 cursor-pointer">
            <span className="text-[15px] font-semibold text-[#0A0A0A]">¿Tendrás invitaciones en inglés?</span>
            <span className="text-[13px] leading-relaxed text-[#71717A]">Por defecto tus invitados ven la invitación solo en español. Actívalo si alguno la necesitará en inglés.</span>
          </label>
        </div>
        {ai.hasEnglish && (
          <div className="flex items-start gap-2.5 bg-[#F5F3FF] border border-[rgba(109,40,217,0.25)] rounded-[10px] px-3.5 py-3 text-[13px] leading-relaxed text-[#4C1D95]">
            <Globe className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#6D28D9]" />
            <span>
              Ahora verás campos en inglés en cada sección. Tradúcelos con IA campo por campo, o todos a la vez desde el botón <strong className="font-semibold">Inglés</strong> de la barra superior.
            </span>
          </div>
        )}
      </div>

      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Mensaje de la dirección</h3>
        <BiField id="co-quote" text="Frase destacada" value={msg.quote} onChange={(v) => setMsg({ quote: v })} metaKey="corporate|quote" placeholder="Este año lo construimos entre todos." />
        <BiField
          id="co-message"
          text="Mensaje"
          rows={6}
          value={msg.paragraphs}
          onChange={(v) => setMsg({ paragraphs: v })}
          metaKey="corporate|message"
          placeholder="Queremos agradecer a cada persona de este equipo. Los esperamos para cerrar el año juntos."
          help="Deja una línea en blanco entre párrafos."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className={label} htmlFor="co-sign">Firma</label>
            <input id="co-sign" type="text" value={msg.signature || ''} onChange={(e) => setMsg({ signature: e.target.value })} className={input} placeholder="Mariana Ortiz" />
          </div>
          <div className="space-y-4">
            <BiField id="co-role" text="Cargo" value={msg.signatureRole} onChange={(v) => setMsg({ signatureRole: v })} metaKey="corporate|signatureRole" placeholder="Directora general" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Lugar y cómo llegar ----------
export function VenueArrivalSection({ data, update }: { data: WeddingData; update: Update }) {
  const venue = data.event?.receptionVenue;
  const arrival = corp(data).arrival ?? {};
  const setArrival = (patch: Partial<NonNullable<CorporateData['arrival']>>) => update('corporate.arrival', { ...arrival, ...patch });
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Lugar y cómo llegar</h2>
      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Lugar</h3>
        <BiField id="co-venue" text="Nombre del lugar" value={venue?.name} onChange={(v) => update('event.receptionVenue.name', v)} metaKey="corporate|venue" placeholder="Casa Olmo" />
        <div>
          <label className={label} htmlFor="co-address">Dirección</label>
          <input id="co-address" type="text" value={venue?.address || ''} onChange={(e) => update('event.receptionVenue.address', e.target.value)} className={input} placeholder="Av. Presidente Masaryk 410, Polanco, CDMX" />
        </div>
        <div>
          <label className={label} htmlFor="co-maps">Link de Google Maps</label>
          <input id="co-maps" type="url" value={venue?.mapsUrl || ''} onChange={(e) => update('event.receptionVenue.mapsUrl', e.target.value)} className={input} placeholder="https://maps.app.goo.gl/…" />
        </div>
      </div>
      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Cómo llegar</h3>
        <BiField id="co-parking" text="Estacionamiento o valet" rows={2} value={arrival.parking} onChange={(v) => setArrival({ parking: v })} metaKey="corporate|parking" placeholder="Valet sin costo en la entrada principal." />
        <BiField id="co-notes" text="Otras indicaciones" rows={3} value={arrival.notes} onChange={(v) => setArrival({ notes: v })} metaKey="corporate|arrivalNotes" placeholder="Metro Polanco a 8 minutos caminando. Al terminar habrá taxis seguros en la entrada." />
      </div>
    </div>
  );
}

// ---------- Reconocimientos y rifa ----------
export function AwardsSection({ data, update }: { data: WeddingData; update: Update }) {
  const awards = corp(data).awards ?? { enabled: false, categories: [] };
  const set = (patch: Partial<NonNullable<CorporateData['awards']>>) => update('corporate.awards', { ...awards, ...patch });
  const cats = awards.categories ?? [];
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Reconocimientos y rifa</h2>
      <SectionToggle title="Mostrar en la invitación" on={!!awards.enabled} onChange={(v) => set({ enabled: v })}>
        Las categorías de reconocimiento y la rifa entre los asistentes.
      </SectionToggle>
      {awards.enabled && (
        <>
          <BiField id="co-awards-intro" text="Introducción" rows={2} value={awards.intro} onChange={(v) => set({ intro: v })} metaKey="corporate|awardsIntro" placeholder="Reconoceremos a quienes hicieron la diferencia este año." />
          <div className="space-y-4">
            <h3 className={h3}>Categorías</h3>
            {cats.map((cat, i) => (
              <div key={i} className="rounded-xl border border-[rgba(0,0,0,0.1)] p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-[#71717A]">Categoría {i + 1}</span>
                  <RowActions index={i} count={cats.length} onMove={(to) => set({ categories: move(cats, i, to) })} onRemove={() => set({ categories: cats.filter((_, j) => j !== i) })} />
                </div>
                <BiField id={`co-cat-${i}`} text="Nombre" value={cat.name} onChange={(v) => set({ categories: cats.map((x, j) => (j === i ? { ...x, name: v } : x)) })} metaKey={`corporate|award${i}`} placeholder="Colaborador del año" />
                <BiField id={`co-catd-${i}`} text="Descripción (opcional)" value={cat.description} onChange={(v) => set({ categories: cats.map((x, j) => (j === i ? { ...x, description: v } : x)) })} metaKey={`corporate|awardDesc${i}`} placeholder="Por su compromiso y su actitud todo el año." />
              </div>
            ))}
            <AddButton onClick={() => set({ categories: [...cats, { name: { ...EMPTY } }] })}>Agregar categoría</AddButton>
          </div>
          <BiField id="co-raffle" text="Rifa" rows={2} value={awards.raffle} onChange={(v) => set({ raffle: v })} metaKey="corporate|raffle" placeholder="Al final rifaremos premios entre todos los asistentes." />
        </>
      )}
    </div>
  );
}

// ---------- Menú ----------
export function MenuSection({ data, update }: { data: WeddingData; update: Update }) {
  const menu = corp(data).menu ?? { enabled: false, courses: [] };
  const set = (patch: Partial<NonNullable<CorporateData['menu']>>) => update('corporate.menu', { ...menu, ...patch });
  const courses = menu.courses ?? [];
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Menú</h2>
      <SectionToggle title="Mostrar en la invitación" on={!!menu.enabled} onChange={(v) => set({ enabled: v })}>
        Los tiempos del menú. Es informativo: los invitados no eligen platillo.
      </SectionToggle>
      {menu.enabled && (
        <div className="space-y-4">
          {courses.map((course, i) => (
            <div key={i} className="rounded-xl border border-[rgba(0,0,0,0.1)] p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[#71717A]">Tiempo {i + 1}</span>
                <RowActions index={i} count={courses.length} onMove={(to) => set({ courses: move(courses, i, to) })} onRemove={() => set({ courses: courses.filter((_, j) => j !== i) })} />
              </div>
              <BiField id={`co-course-${i}`} text="Tiempo" value={course.name} onChange={(v) => set({ courses: courses.map((x, j) => (j === i ? { ...x, name: v } : x)) })} metaKey={`corporate|course${i}`} placeholder="Entrada" />
              <BiField id={`co-coursed-${i}`} text="Platillo" value={course.description} onChange={(v) => set({ courses: courses.map((x, j) => (j === i ? { ...x, description: v } : x)) })} metaKey={`corporate|courseDesc${i}`} placeholder="Crema de elote con epazote" />
            </div>
          ))}
          <AddButton onClick={() => set({ courses: [...courses, { name: { ...EMPTY } }] })}>Agregar tiempo</AddButton>
        </div>
      )}
    </div>
  );
}

// ---------- Transporte ----------
export function TransportSection({ data, update }: { data: WeddingData; update: Update }) {
  const transport = corp(data).transport ?? { enabled: false, items: [] };
  const set = (patch: Partial<NonNullable<CorporateData['transport']>>) => update('corporate.transport', { ...transport, ...patch });
  const items = transport.items ?? [];
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Transporte</h2>
      <SectionToggle title="Mostrar en la invitación" on={!!transport.enabled} onChange={(v) => set({ enabled: v })}>
        Salidas y regresos si la empresa lleva a su equipo.
      </SectionToggle>
      {transport.enabled && (
        <div className="space-y-4">
          {items.map((item, i) => (
            <div key={i} className="rounded-xl border border-[rgba(0,0,0,0.1)] p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[#71717A]">Salida {i + 1}</span>
                <RowActions index={i} count={items.length} onMove={(to) => set({ items: move(items, i, to) })} onRemove={() => set({ items: items.filter((_, j) => j !== i) })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-4">
                <div className="space-y-4">
                  <BiField id={`co-tr-${i}`} text="Nombre" value={item.label} onChange={(v) => set({ items: items.map((x, j) => (j === i ? { ...x, label: v } : x)) })} metaKey={`corporate|transport${i}`} placeholder="Ida" />
                </div>
                <div>
                  <label className={label} htmlFor={`co-trt-${i}`}>Hora</label>
                  <input id={`co-trt-${i}`} type="time" value={item.time || ''} onChange={(e) => set({ items: items.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} className={input} />
                </div>
              </div>
              <BiField id={`co-trp-${i}`} text="Punto de salida" value={item.place} onChange={(v) => set({ items: items.map((x, j) => (j === i ? { ...x, place: v } : x)) })} metaKey={`corporate|transportPlace${i}`} placeholder="Oficinas Reforma, acceso principal" />
            </div>
          ))}
          <AddButton onClick={() => set({ items: [...items, { label: { ...EMPTY } }] })}>Agregar salida</AddButton>
        </div>
      )}
    </div>
  );
}

// ---------- Contacto ----------
export function ContactSection({ data, update }: { data: WeddingData; update: Update }) {
  const contact = corp(data).contact ?? { enabled: false, name: '' };
  const set = (patch: Partial<NonNullable<CorporateData['contact']>>) => update('corporate.contact', { ...contact, ...patch });
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Contacto para dudas</h2>
      <SectionToggle title="Mostrar en la invitación" on={!!contact.enabled} onChange={(v) => set({ enabled: v })}>
        A quién escribir si alguien tiene dudas del evento.
      </SectionToggle>
      {contact.enabled && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className={label} htmlFor="co-contact">Nombre</label>
              <input id="co-contact" type="text" value={contact.name || ''} onChange={(e) => set({ name: e.target.value })} className={input} placeholder="Laura Méndez" />
            </div>
            <div>
              <label className={label} htmlFor="co-phone">WhatsApp</label>
              <input id="co-phone" type="tel" value={contact.phone || ''} onChange={(e) => set({ phone: e.target.value })} className={input} placeholder="+52 55 1234 5678" />
            </div>
          </div>
          <BiField id="co-contact-role" text="Cargo" value={contact.role} onChange={(v) => set({ role: v })} metaKey="corporate|contactRole" placeholder="Recursos Humanos" />
        </div>
      )}
    </div>
  );
}

// ---------- Confirmación ----------
export function CorporateRsvpSection({ data, update }: { data: WeddingData; update: Update }) {
  const rsvp = corp(data).rsvp ?? { askArea: false };
  const set = (patch: Partial<CorporateData['rsvp']>) => update('corporate.rsvp', { ...rsvp, ...patch });
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Confirmación</h2>
      <p className="text-[14px] leading-relaxed text-[#3F3F46] -mt-2">
        Todos reciben el mismo link. Cada persona escribe su nombre y confirma; aparece en Confirmaciones y en Lista de invitados al momento.
      </p>
      <div>
        <label className={label} htmlFor="co-deadline">Último día para confirmar</label>
        <input id="co-deadline" type="date" value={rsvp.deadline || ''} onChange={(e) => set({ deadline: e.target.value })} className={`${input} max-w-[260px]`} />
        <p className={hint}>Después de este día la invitación ya no acepta confirmaciones. Déjalo vacío para no cerrar.</p>
      </div>
      <SectionToggle title="Pedir teléfono" on={!!rsvp.askPhone} onChange={(v) => set({ askPhone: v })}>
        Agrega el campo &quot;Teléfono&quot; (obligatorio) a la confirmación y una columna en Confirmaciones y en el Excel.
      </SectionToggle>
      <SectionToggle title="Pedir área o departamento" on={!!rsvp.askArea} onChange={(v) => set({ askArea: v })}>
        Agrega el campo &quot;Área o departamento&quot; a la confirmación y una columna en Confirmaciones.
      </SectionToggle>
    </div>
  );
}

/** Avance de las pestañas propias de empresa; `null` para las que se calculan como siempre. */
export function isCorporateSectionComplete(section: string, data: WeddingData, hasEnglish: boolean): boolean | null {
  const c = corp(data);
  const ok = (v: CorporateBi | undefined) => !!v?.es?.trim() && (!hasEnglish || !!v?.en?.trim());
  switch (section) {
    case 'company':
      return !!data.honorees?.[0]?.name?.trim() && ok(c.eventName) && ok(c.headline) && ok(c.message?.paragraphs);
    case 'venue':
      return !!data.event?.receptionVenue?.name?.es && !!data.event?.receptionVenue?.mapsUrl;
    case 'awards':
      return !c.awards?.enabled || (c.awards.categories ?? []).length > 0;
    case 'menu':
      return !c.menu?.enabled || (c.menu.courses ?? []).length > 0;
    case 'transport':
      return !c.transport?.enabled || (c.transport.items ?? []).length > 0;
    case 'contact':
      return !c.contact?.enabled || (!!c.contact.name?.trim() && !!c.contact.phone?.trim());
    case 'rsvp':
      return !!c.rsvp?.deadline;
    default:
      return null;
  }
}

// ---------- Vestimenta: colores sugeridos (evento de empresa) ----------
const DRESS_PALETTE = [
  { hex: '#111111', name: 'Negro' },
  { hex: '#1E2A44', name: 'Azul marino' },
  { hex: '#4A4E54', name: 'Gris Oxford' },
  { hex: '#5E1A24', name: 'Vino' },
  { hex: '#1F3B2D', name: 'Verde botella' },
  { hex: '#8A7356', name: 'Camel' },
];

/** Colores sugeridos de la vestimenta. Se guardan como "#hex Nombre" en event.dressCode.colors.recommended. */
export function CorporateDressColors({ data, update }: { data: WeddingData; update: Update }) {
  const current = (data.event?.dressCode?.colors?.recommended ?? []) as string[];
  const has = (hex: string) => current.some((v) => v.toLowerCase().startsWith(hex.toLowerCase()));
  const toggle = (c: { hex: string; name: string }) => {
    const next = has(c.hex) ? current.filter((v) => !v.toLowerCase().startsWith(c.hex.toLowerCase())) : [...current, `${c.hex} ${c.name}`];
    update('event.dressCode.colors', { recommended: next.slice(0, 6), avoid: data.event?.dressCode?.colors?.avoid ?? [] });
  };
  return (
    <div className="space-y-4 sm:space-y-6 mt-8">
      <h3 className={h3}>Colores sugeridos</h3>
      <p className="text-[13px] text-[#71717A] -mt-2">Aparecen como círculos con su nombre en la sección de vestimenta. Elige hasta 6.</p>
      <div className="flex flex-wrap gap-3">
        {DRESS_PALETTE.map((c) => {
          const on = has(c.hex);
          return (
            <button
              key={c.hex}
              type="button"
              onClick={() => toggle(c)}
              aria-pressed={on}
              className={`inline-flex items-center gap-2 h-10 pl-2 pr-3.5 rounded-full border text-[13px] font-semibold ${on ? 'border-[#111111] bg-[#FAFAFA] text-[#0A0A0A]' : 'border-[rgba(0,0,0,0.14)] text-[#3F3F46] hover:bg-[#FAFAFA]'}`}
            >
              <span className="h-6 w-6 rounded-full border border-[rgba(0,0,0,0.12)]" style={{ background: c.hex }} />
              {c.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
