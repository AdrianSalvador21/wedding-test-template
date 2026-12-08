import { unstable_cache } from 'next/cache';
import type { WeddingData } from '../src/types/wedding';
import { getMockWeddingData } from '../src/data/mockData';
import { isDemoId } from './analytics/demos';
import { emptySummary, summaryFromDoc, type EventSummary } from './event-meta';

// Spec 35 — lectura del evento en el servidor (Node) para la metadata y la redirección del segmento
// equivocado. Solo devuelve lo público (tipo, nombres, fecha, lugar). Caché de 1 hora por evento.
export type { EventSummary } from './event-meta';

const ONE_HOUR = 3600;

// Lee el documento con firebase-admin. Lanza si Firestore falla, para que el error no se guarde en
// la caché; `getEventSummary` lo atrapa y responde con el resumen genérico.
async function readEventDoc(id: string): Promise<Partial<WeddingData> | null> {
  const { getAdminDb } = await import('./firebase-admin');
  const snap = await getAdminDb().collection('weddings').doc(id).get();
  return snap.exists ? (snap.data() as Partial<WeddingData>) : null;
}

function cachedRead(id: string, locale: string) {
  return unstable_cache(
    async () => {
      const doc = await readEventDoc(id);
      // Un id que no existe en Firestore usa los datos de prueba, igual que la invitación.
      const source = doc ?? (getMockWeddingData(id) as Partial<WeddingData> | null);
      return summaryFromDoc(source, isDemoId(id), locale);
    },
    // Spec 40 — v6: el resumen agrega `spanishOnly`, `eventName` y `loader` (carga de Escritura).
    ['event-summary-v6', id, locale],
    { revalidate: ONE_HOUR, tags: [`event-summary:${id}`] }
  )();
}

export async function getEventSummary(id: string, locale = 'es'): Promise<EventSummary> {
  if (!id || /[^a-zA-Z0-9\-_]/.test(id)) return emptySummary();
  try {
    return await cachedRead(id, locale === 'en' ? 'en' : 'es');
  } catch (error) {
    // Firestore caído o sin credenciales: la página carga igual, como boda y con título genérico.
    const mock = getMockWeddingData(id) as Partial<WeddingData> | null;
    if (mock) return summaryFromDoc(mock, isDemoId(id), locale);
    if (process.env.NODE_ENV === 'development') console.error('getEventSummary:', error);
    return { ...emptySummary(isDemoId(id)), unavailable: true };
  }
}
