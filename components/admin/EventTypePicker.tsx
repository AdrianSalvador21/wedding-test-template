'use client';

import { Building2, Crown, Heart } from 'lucide-react';
import type { EventType } from '../../src/types/wedding';
import { CREATABLE_EVENT_TYPES } from '../../lib/event-types/panel';

const TYPE_ICONS: Record<string, typeof Heart> = { wedding: Heart, xv: Crown, corporate: Building2 };

// Spec 40 — opción extra que solo ve el operador (variante `options`).
const CORPORATE_OPTION = { type: 'corporate' as EventType, label: 'Evento de empresa', hint: 'Un solo link y confirmaciones en vivo.' };

// Spec 39 — "¿Qué celebras?": Boda o XV años. `cards` en el onboarding; `options` en los modales.
export function EventTypePicker({
  value,
  onChange,
  variant = 'options',
  label = '¿Qué celebran?',
  withCorporate = false,
}: {
  value: EventType;
  onChange: (type: EventType) => void;
  variant?: 'cards' | 'options';
  label?: string;
  withCorporate?: boolean;
}) {
  if (variant === 'cards') {
    return (
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2.5">
        {CREATABLE_EVENT_TYPES.map(({ type, label: name, hint }) => {
          const Icon = TYPE_ICONS[type] ?? Heart;
          const on = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(type)}
              className={`text-left rounded-[14px] border-[1.5px] px-3.5 py-4 flex flex-col gap-2.5 transition-colors ${
                on ? 'border-[#AE5730] bg-[#FBF5F1]' : 'border-[rgba(0,0,0,0.14)] bg-white hover:bg-[#FAFAFA]'
              }`}
            >
              <span className={`w-[38px] h-[38px] rounded-full flex items-center justify-center ${on ? 'bg-[rgba(198,102,60,0.12)] text-[#AE5730]' : 'bg-[#F4F4F5] text-[#3F3F46]'}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[15px] font-semibold text-[#0A0A0A]">{name}</span>
              <span className="text-[12.5px] leading-[1.45] text-[#71717A]">{hint}</span>
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-[#27272A]">{label}</span>
      <div role="radiogroup" aria-label={label} className={`grid grid-cols-1 ${withCorporate ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5`}>
        {(withCorporate ? [...CREATABLE_EVENT_TYPES, CORPORATE_OPTION] : CREATABLE_EVENT_TYPES).map(({ type, label: name, hint }) => {
          const on = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(type)}
              className={`text-left rounded-xl border-[1.5px] px-3.5 py-3 flex gap-2.5 items-start transition-colors ${on ? 'border-[#AE5730]' : 'border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA]'}`}
            >
              <span className={`mt-0.5 w-4 h-4 rounded-full flex-shrink-0 box-border ${on ? 'border-[5px] border-[#AE5730]' : 'border-[1.5px] border-[#A1A1AA]'}`} />
              <span className="flex flex-col">
                <span className="text-sm font-semibold text-[#0A0A0A]">{name}</span>
                <span className="text-[12.5px] leading-[1.45] text-[#71717A]">{type === 'wedding' ? 'Igual que siempre.' : type === 'corporate' ? hint : 'Quinceañera, padrinos y corte.'}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
