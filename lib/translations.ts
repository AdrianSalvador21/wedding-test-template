'use client';

// Importamos las traducciones directamente
import esMessages from '../messages/es.json';
import enMessages from '../messages/en.json';
import { usePathname } from 'next/navigation';
import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { EventType } from '../src/types/wedding';

export type Language = 'es' | 'en';

const messages = {
  es: esMessages,
  en: enMessages,
};

// Función para obtener un valor anidado usando notación de punto
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split('.');
  let current: unknown = obj;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && current !== null && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path; // Devuelve la clave original si no encuentra la traducción
    }
  }
  
  return current;
}

// Spec 36 — tipo de evento de la página. Para un tipo distinto de 'wedding', cada clave busca primero
// `events.{tipo}.{clave}` y, si no existe, la clave de siempre. Para una boda (o fuera del proveedor)
// no se consulta `events`: lee exactamente lo mismo que antes.
const EventTypeContext = createContext<EventType>('wedding');

export function EventTypeProvider({ eventType, children }: { eventType: EventType | undefined; children: ReactNode }) {
  return createElement(EventTypeContext.Provider, { value: eventType ?? 'wedding' }, children);
}

export function useEventType(): EventType {
  return useContext(EventTypeContext);
}

function lookup(source: Record<string, unknown>, fullKey: string, eventType: EventType | undefined): unknown {
  if (eventType && eventType !== 'wedding') {
    const overrideKey = `events.${eventType}.${fullKey}`;
    const override = getNestedValue(source, overrideKey);
    if (override !== overrideKey) return override;
  }
  return getNestedValue(source, fullKey);
}

// Función para detectar el idioma desde la URL
function detectLanguageFromPath(pathname: string): Language {
  console.log('DEBUG - Ruta actual:', pathname);
  
  // Si la URL empieza con /en, es inglés
  if (pathname.startsWith('/en')) {
    console.log('DEBUG - Detectado inglés por ruta /en');
    return 'en';
  }
  // Por defecto es español
  console.log('DEBUG - Detectado español por defecto');
  return 'es';
}

// Hook para traducciones
export function useTranslations(namespace: string = '') {
  const pathname = usePathname() || '/';
  
  const currentLanguage = detectLanguageFromPath(pathname);
  const currentMessages = messages[currentLanguage] || messages['es'];
  const eventType = useContext(EventTypeContext);
  
  const t = (key: string) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    const result = lookup(currentMessages, fullKey, eventType);
    // Log temporal para debug
    if (fullKey.includes('timeline.2018.title')) {
      console.log('DEBUG - Buscando:', fullKey);
      console.log('DEBUG - Idioma:', currentLanguage);
      console.log('DEBUG - Resultado:', result);
      console.log('DEBUG - Mensajes disponibles:', Object.keys(currentMessages));
    }
    return result as string;
  };
  
  const raw = (key: string) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return lookup(currentMessages, fullKey, eventType);
  };
  
  return { t, raw, currentLanguage };
}

// Función para usar sin hook (para casos donde no podemos usar hooks)
// Spec 36 — `eventType` opcional: misma regla de sobrescritura que `t()`.
export function getTranslation(key: string, language: Language = 'es', eventType?: EventType): string {
  const currentMessages = messages[language];
  return lookup(currentMessages, key, eventType) as string;
}

export { esMessages, enMessages }; 