'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Globe, Music, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { EventFamily, WeddingData } from '../../../../../../src/types/wedding';
import { getEventProfile, getEventType } from '../../../../../../lib/event-types';
import { AiBadge, AiButton, AdminToggle, displayFont } from '../../../../../../components/admin/ui';
import { AiStoryModal, EnField, usageHint, useEditorAi } from './ai-parts';

// Spec 39 — pestañas del editor propias de un XV: Quinceañera, Familia y padrinos, y Social. Mismo
// sistema visual que el resto del editor (encabezados, campos y avisos de las pestañas de boda).

type Update = (path: string, value: string | number | boolean | object | null) => void;

const input =
  'w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors';
const label = 'block text-[13px] font-semibold text-[#27272A] mb-2';
const h3 = 'text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2';
const hint = 'text-sm text-[#71717A] mt-2';

const uid = () => Math.random().toString(36).slice(2, 9);

// Los párrafos del mensaje se editan en un solo campo, separados por una línea en blanco.
const joinParagraphs = (list: { es: string; en: string }[] | undefined, lang: 'es' | 'en') =>
  (list ?? []).map((p) => p[lang] || '').filter(Boolean).join('\n\n');
const splitParagraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function mergeParagraphs(current: { es: string; en: string }[] | undefined, lang: 'es' | 'en', text: string) {
  const parts = splitParagraphs(text);
  const other = lang === 'es' ? 'en' : 'es';
  const prev = current ?? [];
  const n = Math.max(parts.length, lang === 'es' ? 0 : prev.length);
  return Array.from({ length: n }, (_, i) => ({ [lang]: parts[i] || '', [other]: prev[i]?.[other] || '' }) as { es: string; en: string });
}

const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: 'rosa', hex: '#E9C2C4' },
  { name: 'azul cielo', hex: '#BFD7EA' },
  { name: 'champaña', hex: '#E2D2B2' },
  { name: 'lila', hex: '#CDBBE0' },
  { name: 'azul medianoche', hex: '#16224F' },
];

// ---------- Quinceañera ----------
export function HonoreeSection({ data, update }: { data: WeddingData; update: Update }) {
  const ai = useEditorAi();
  const [showModal, setShowModal] = useState(false);
  const [byAi, setByAi] = useState(false);
  const limitReached = ai.remaining('storyGenerate') <= 0;
  const honoree = data.honorees?.[0] ?? { name: '' };
  const name = honoree.name?.trim() || 'la quinceañera';
  const msg = data.xv?.message;
  const reserved = data.xv?.reservedColor;
  const songOn = data.xv?.songRequest !== false;

  const setHonoree = (field: 'name' | 'fullName', value: string) => {
    const list = [...(data.honorees ?? [])];
    list[0] = { ...(list[0] ?? { name: '' }), [field]: value };
    update('honorees', list);
  };
  const setColor = (patch: Partial<{ hex: string; name: { es: string; en: string } }>) =>
    update('xv.reservedColor', { hex: reserved?.hex || '#E9C2C4', name: reserved?.name || { es: '', en: '' }, ...patch });

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Información de la quinceañera</h2>

      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Nombre</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className={label} htmlFor="xv-name">Nombre (así aparece en la invitación)</label>
            <input id="xv-name" type="text" value={honoree.name || ''} onChange={(e) => setHonoree('name', e.target.value)} className={input} placeholder="Ximena" />
          </div>
          <div>
            <label className={label} htmlFor="xv-fullname">Nombre completo</label>
            <input id="xv-fullname" type="text" value={honoree.fullName || ''} onChange={(e) => setHonoree('fullName', e.target.value)} className={input} placeholder="Ximena Ríos Treviño" />
            <p className={hint}>Se usa en los datos de la cuenta y en regalos.</p>
          </div>
        </div>
        <div>
          <label className={label} htmlFor="xv-place">Ciudad</label>
          <input id="xv-place" type="text" value={data.xv?.place || ''} onChange={(e) => update('xv.place', e.target.value)} className={input} placeholder="Guadalajara · Jalisco" />
          <p className={hint}>Aparece en la portada y al pie de la invitación.</p>
        </div>
      </div>

      {/* ¿Invitaciones en inglés? — el mismo interruptor de la pestaña Pareja */}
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

      {/* Mensaje de la quinceañera */}
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(0,0,0,0.08)] pb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Mensaje de la quinceañera</h3>
            {byAi && <AiBadge>Generado con IA</AiBadge>}
          </div>
          <AiButton onClick={() => setShowModal(true)} disabled={limitReached}>
            <Sparkles className="h-3.5 w-3.5" />
            {limitReached ? 'Ya usaste tus 5 generaciones para esto' : `Redactor de textos con IA${usageHint(ai, 'storyGenerate')}`}
          </AiButton>
        </div>
        <div>
          <label className={label} htmlFor="xv-quote">Frase destacada</label>
          <input
            id="xv-quote"
            type="text"
            value={msg?.quote?.es || ''}
            onChange={(e) => update('xv.message', { paragraphs: msg?.paragraphs ?? [], quote: { es: e.target.value, en: msg?.quote?.en || '' } })}
            className={input}
            placeholder="Quince años caben en una noche si la paso con quienes me hicieron ser yo."
          />
        </div>
        <EnField
          label="Frase destacada (English)"
          value={msg?.quote?.en || ''}
          onChange={(v) => update('xv.message', { paragraphs: msg?.paragraphs ?? [], quote: { es: msg?.quote?.es || '', en: v } })}
          source={msg?.quote?.es || ''}
          metaKey="xv|quote"
        />
        <div>
          <label className={label} htmlFor="xv-message">Mensaje</label>
          <textarea
            id="xv-message"
            rows={6}
            value={joinParagraphs(msg?.paragraphs, 'es')}
            onChange={(e) => {
              update('xv.message', { ...(msg?.quote ? { quote: msg.quote } : {}), paragraphs: mergeParagraphs(msg?.paragraphs, 'es', e.target.value) });
              setByAi(false);
            }}
            className={input}
            placeholder="Desde niña imaginé esta noche. Hoy sé que lo importante son las personas que han estado conmigo en cada paso. Por eso quiero que estés ahí."
          />
          <p className={hint}>Lo escribe {name} en primera persona. Deja una línea en blanco entre párrafos.</p>
        </div>
        <EnField
          label="Mensaje (English)"
          rows={6}
          value={joinParagraphs(msg?.paragraphs, 'en')}
          onChange={(v) => update('xv.message', { ...(msg?.quote ? { quote: msg.quote } : {}), paragraphs: mergeParagraphs(msg?.paragraphs, 'en', v) })}
          source={joinParagraphs(msg?.paragraphs, 'es')}
          metaKey="xv|message"
        />
      </div>

      {showModal && (
        <AiStoryModal
          weddingId={ai.weddingId}
          withEnglish={ai.hasEnglish}
          variant="xv"
          onClose={() => setShowModal(false)}
          onUseText={(es, en) => {
            const esParts = splitParagraphs(es);
            const enParts = en ? splitParagraphs(en) : [];
            update('xv.message', {
              ...(msg?.quote ? { quote: msg.quote } : {}),
              paragraphs: esParts.map((p, i) => ({ es: p, en: enParts[i] || '' })),
            });
            if (en !== null) ai.setMeta('xv|message', es);
            setByAi(true);
            setShowModal(false);
          }}
        />
      )}

      {/* Color reservado */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Color reservado</h3>
        <p className="text-[13px] text-[#71717A] -mt-2">El color del vestido de {name}. La invitación pide a las invitadas elegir otro tono.</p>
        <div className="flex flex-wrap items-center gap-2.5">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setColor({ hex: c.hex, name: { es: c.name, en: reserved?.name?.en || '' } })}
              aria-label={c.name}
              title={c.name}
              className={`h-[34px] w-[34px] rounded-full border-2 border-white ${reserved?.hex?.toLowerCase() === c.hex.toLowerCase() ? 'shadow-[0_0_0_2px_#0A0A0A]' : 'shadow-[0_0_0_1px_rgba(0,0,0,0.14)]'}`}
              style={{ background: c.hex }}
            />
          ))}
          <label className="ml-1.5 inline-flex items-center gap-2 text-[13px] text-[#71717A]">
            Otro
            <input type="color" value={reserved?.hex || '#E9C2C4'} onChange={(e) => setColor({ hex: e.target.value })} className="h-[34px] w-[34px] border-0 p-0 bg-transparent cursor-pointer" />
          </label>
          {reserved && (
            <button type="button" onClick={() => update('xv.reservedColor', null)} className="text-[13px] font-semibold text-[#71717A] hover:text-[#0A0A0A] underline">
              Quitar
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className={label} htmlFor="xv-color-name">Nombre del color</label>
            <input
              id="xv-color-name"
              type="text"
              value={reserved?.name?.es || ''}
              onChange={(e) => setColor({ name: { es: e.target.value, en: reserved?.name?.en || '' } })}
              className={input}
              placeholder="rosa"
            />
          </div>
          <EnField
            label="Nombre del color (English)"
            value={reserved?.name?.en || ''}
            onChange={(v) => setColor({ name: { es: reserved?.name?.es || '', en: v } })}
            source={reserved?.name?.es || ''}
            metaKey="xv|reservedColor"
            placeholder="pink"
          />
        </div>
        {reserved?.hex && (
          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] border border-dashed border-[rgba(0,0,0,0.14)] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#3F3F46]">
            <span className="h-[30px] w-[30px] rounded-full flex-shrink-0" style={{ background: reserved.hex }} />
            <span>
              Así se lee en la invitación: <span className="font-semibold text-[#0A0A0A]">El {reserved.name?.es || 'color'} es el color de {name} esa noche.</span> Te pedimos elegir otro tono.
            </span>
          </div>
        )}
      </div>

      {/* Canción en la confirmación */}
      <div className="border border-[rgba(0,0,0,0.1)] bg-white rounded-xl px-4 sm:px-5 py-4 flex items-center gap-3">
        <Music className="h-[18px] w-[18px] text-[#AE5730] flex-shrink-0" />
        <div className="flex-1 flex flex-col gap-1">
          <span className="text-[15px] font-semibold text-[#0A0A0A]">Pedir una canción en la confirmación</span>
          <span className="text-[13px] leading-relaxed text-[#71717A]">Tus invitados pueden sugerir “una canción que no puede faltar”. Las verás en Confirmaciones.</span>
        </div>
        <AdminToggle checked={songOn} onChange={(v) => update('xv.songRequest', v)} ariaLabel="Pedir canción" />
      </div>
    </div>
  );
}

// ---------- Familia y padrinos ----------
export function FamilySection({ data, update }: { data: WeddingData; update: Update }) {
  const profile = getEventProfile(getEventType(data));
  const fam: EventFamily = data.family ?? { enabled: false, parents: [], sponsors: [], court: [] };
  const parents = fam.parents.length ? fam.parents : [{ id: 'mama', label: 'Mi mamá', names: '' }, { id: 'papa', label: 'Mi papá', names: '' }];
  const court = fam.court ?? [];
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const save = (patch: Partial<EventFamily>) => update('family', { ...fam, parents, ...patch });

  const usedRoles = new Set(fam.sponsors.map((s) => s.role.trim().toLowerCase()));
  const moveSponsor = (i: number, dir: -1 | 1) => {
    const list = [...fam.sponsors];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    save({ sponsors: list });
  };
  const addName = (groupId: string) => {
    const name = (drafts[groupId] || '').trim();
    if (!name) return;
    save({ court: court.map((g) => (g.id === groupId ? { ...g, names: [...g.names, name] } : g)) });
    setDrafts((d) => ({ ...d, [groupId]: '' }));
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Familia y padrinos</h2>

      <div className="border border-[rgba(0,0,0,0.1)] bg-white rounded-xl px-4 sm:px-5 py-4 flex items-center gap-3">
        <div className="flex-1 flex flex-col gap-1">
          <span className="text-[15px] font-semibold text-[#0A0A0A]">Mostrar en la invitación</span>
          <span className="text-[13px] leading-relaxed text-[#71717A]">Aparece como “Con la bendición de Dios y de mis padres”, con los padrinos y la corte de honor.</span>
        </div>
        <AdminToggle checked={fam.enabled} onChange={(v) => save({ enabled: v })} ariaLabel="Mostrar familia y padrinos" />
      </div>

      <div className={`space-y-6 sm:space-y-8 ${fam.enabled ? '' : 'opacity-50'}`}>
        {/* Papás */}
        <div className="space-y-4 sm:space-y-6">
          <h3 className={h3}>Papás</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {parents.map((p, i) => (
              <div key={p.id}>
                <label className={label} htmlFor={`xv-parent-${p.id}`}>{p.label === 'Mi mamá' ? 'Mamá' : p.label === 'Mi papá' ? 'Papá' : p.label}</label>
                <input
                  id={`xv-parent-${p.id}`}
                  type="text"
                  value={p.names}
                  onChange={(e) => save({ parents: parents.map((x, k) => (k === i ? { ...x, names: e.target.value } : x)) })}
                  className={input}
                  placeholder={i === 0 ? 'Mariana Treviño' : 'Alejandro Ríos Garza'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Padrinos */}
        <div className="space-y-4">
          <h3 className={h3}>Padrinos</h3>
          <div className="flex flex-wrap gap-1.5">
            {profile.sponsorRoles.map((role) => {
              const used = usedRoles.has(role.toLowerCase());
              return (
                <button
                  key={role}
                  type="button"
                  disabled={used}
                  onClick={() => save({ sponsors: [...fam.sponsors, { id: uid(), role, names: '' }] })}
                  className={`text-xs font-semibold rounded-full px-2.5 py-1.5 ${used ? 'bg-[#F4F4F5] text-[#A1A1AA] line-through cursor-default' : 'bg-[#F4F4F5] text-[#3F3F46] hover:bg-[#E4E4E7]'}`}
                >
                  {role}
                </button>
              );
            })}
          </div>
          <p className="text-[13px] text-[#71717A]">Roles sugeridos para XV. Toca uno para agregarlo, o agrega padrinos con un rol propio.</p>
          {fam.sponsors.length > 0 && (
            <div className="border border-[rgba(0,0,0,0.08)] rounded-xl overflow-hidden bg-white">
              {fam.sponsors.map((s, i) => (
                <div key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[200px_minmax(0,1fr)_auto] gap-3 items-center px-3 py-2.5 border-t first:border-t-0 border-[rgba(0,0,0,0.06)]">
                  <input
                    type="text"
                    aria-label="Rol"
                    value={s.role}
                    onChange={(e) => save({ sponsors: fam.sponsors.map((x, k) => (k === i ? { ...x, role: e.target.value } : x)) })}
                    className={`${input} py-2.5 col-start-1 row-start-1`}
                    placeholder="Velación"
                  />
                  <input
                    type="text"
                    aria-label="Nombres"
                    value={s.names}
                    onChange={(e) => save({ sponsors: fam.sponsors.map((x, k) => (k === i ? { ...x, names: e.target.value } : x)) })}
                    className={`${input} py-2.5 col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1`}
                    placeholder="Jorge y Lucía Treviño"
                  />
                  <div className="flex items-center gap-0.5 row-start-1 col-start-2 md:col-start-3">
                    <button type="button" onClick={() => moveSponsor(i, -1)} disabled={i === 0} aria-label="Subir" className="h-9 w-9 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#FAFAFA] disabled:opacity-30">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => moveSponsor(i, 1)} disabled={i === fam.sponsors.length - 1} aria-label="Bajar" className="h-9 w-9 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#FAFAFA] disabled:opacity-30">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => save({ sponsors: fam.sponsors.filter((_, k) => k !== i) })} aria-label="Quitar" className="h-9 w-9 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#FAFAFA] hover:text-[#B91C1C]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => save({ sponsors: [...fam.sponsors, { id: uid(), role: '', names: '' }] })}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0A0A0A] bg-white border border-dashed border-[rgba(0,0,0,0.2)] rounded-[10px] px-3.5 py-2.5 hover:bg-[#FAFAFA]"
          >
            <Plus className="h-4 w-4" />
            Agregar padrinos
          </button>
        </div>

        {/* Corte de honor */}
        <div className="space-y-4">
          <h3 className={h3}>Corte de honor</h3>
          {court.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {court.map((g) => (
                <div key={g.id} className="border border-[rgba(0,0,0,0.08)] rounded-xl bg-white p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      aria-label="Nombre del grupo"
                      value={g.group}
                      onChange={(e) => save({ court: court.map((x) => (x.id === g.id ? { ...x, group: e.target.value } : x)) })}
                      className="text-sm font-semibold text-[#0A0A0A] border-0 p-0 bg-transparent focus:outline-none min-w-0 flex-1"
                      placeholder="Damas"
                    />
                    <button type="button" onClick={() => save({ court: court.filter((x) => x.id !== g.id) })} aria-label={`Quitar ${g.group || 'grupo'}`} className="h-8 w-8 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#FAFAFA] hover:text-[#B91C1C]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {g.names.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {g.names.map((n, k) => (
                        <span key={`${n}-${k}`} className="inline-flex items-center gap-1.5 text-[13px] bg-[#FAFAFA] border border-[rgba(0,0,0,0.08)] rounded-full pl-3 pr-1.5 py-1">
                          {n}
                          <button
                            type="button"
                            aria-label={`Quitar ${n}`}
                            onClick={() => save({ court: court.map((x) => (x.id === g.id ? { ...x, names: x.names.filter((_, j) => j !== k) } : x)) })}
                            className="h-5 w-5 flex items-center justify-center rounded-full text-[#71717A] hover:text-[#0A0A0A]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <input
                    type="text"
                    value={drafts[g.id] || ''}
                    onChange={(e) => setDrafts((d) => ({ ...d, [g.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addName(g.id);
                      }
                    }}
                    onBlur={() => addName(g.id)}
                    className={`${input} py-2.5`}
                    placeholder="Escribe un nombre y presiona Enter"
                  />
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              const missing = ['Damas', 'Chambelanes'].find((n) => !court.some((g) => g.group === n));
              save({ court: [...court, { id: uid(), group: missing ?? '', names: [] }] });
            }}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0A0A0A] bg-white border border-dashed border-[rgba(0,0,0,0.2)] rounded-[10px] px-3.5 py-2.5 hover:bg-[#FAFAFA]"
          >
            <Plus className="h-4 w-4" />
            Agregar grupo
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Social (XV): hashtag e Instagram de la quinceañera ----------
export function XvSocialSection({ data, update }: { data: WeddingData; update: Update }) {
  const honoree = data.honorees?.[0];
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Redes Sociales</h2>
      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Hashtag de tus XV</h3>
        <div>
          <label className={label} htmlFor="xv-hashtag">Hashtag Principal</label>
          <input id="xv-hashtag" type="text" value={data.couple?.hashtag || ''} onChange={(e) => update('couple.hashtag', e.target.value)} className={input} placeholder="#XVXimena" />
          <p className={hint}>Este hashtag aparecerá en la invitación para que los invitados lo usen en redes sociales</p>
        </div>
      </div>
      <div className="space-y-4 sm:space-y-6">
        <h3 className={h3}>Instagram</h3>
        <div>
          <label className={label} htmlFor="xv-instagram">Instagram de {honoree?.name?.trim() || 'la quinceañera'}</label>
          <input
            id="xv-instagram"
            type="text"
            value={honoree?.instagram || ''}
            onChange={(e) => {
              const list = [...(data.honorees ?? [])];
              list[0] = { ...(list[0] ?? { name: '' }), instagram: e.target.value };
              update('honorees', list);
            }}
            className={input}
            placeholder="@ximena"
          />
        </div>
      </div>
    </div>
  );
}

// Una sección de XV está completa (avance "N/9").
export function isXvSectionComplete(section: string, data: WeddingData): boolean | null {
  switch (section) {
    case 'honoree':
      return !!(data.honorees?.[0]?.name?.trim() && (data.xv?.message?.paragraphs ?? []).some((p) => p.es?.trim()));
    case 'family': {
      const fam = data.family;
      if (!fam?.enabled) return true;
      return fam.parents.some((p) => p.names?.trim()) || fam.sponsors.some((s) => s.names?.trim());
    }
    case 'social':
      return !!data.couple?.hashtag?.trim();
    default:
      return null; // el resto usa las reglas de siempre
  }
}
