import { ImageResponse } from 'next/og';
import type { WeddingData } from '../src/types/wedding';
import { getMockWeddingData } from '../src/data/mockData';
import { L } from './brand';
import { brandOg, loadFonts, OG_SIZE } from './og-brand';
import { isDemoId } from './analytics/demos';
import { eventMetaTitle, formatEventDate, fromRestFields, summaryFromDoc, type EventSummary } from './event-meta';

// Spec 35 — imagen para compartir de cada invitación (1200×630). Corre en edge (ver og-brand.tsx):
// ahí no existe firebase-admin, así que lee el evento con la API REST pública de Firestore y la
// foto de portada con /api/wedding-images/{id}, las dos con revalidación de 1 hora.
// Cuando el spec 09 cierre las reglas de Firestore, esta lectura debe pasar por una ruta de servidor.

const ONE_HOUR = 3600;

async function readSummary(id: string, locale: string): Promise<EventSummary | null> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (project && key) {
    const url = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/weddings/${encodeURIComponent(id)}?key=${key}`;
    const res = await fetch(url, { next: { revalidate: ONE_HOUR } });
    if (res.ok) {
      const json = (await res.json()) as { fields?: Record<string, never> };
      return summaryFromDoc(fromRestFields(json.fields ?? {}) as Partial<WeddingData>, isDemoId(id), locale);
    }
    if (res.status !== 404) throw new Error(`firestore ${res.status}`);
  }
  // No existe en Firestore: datos de prueba, igual que la invitación y la metadata.
  const mock = getMockWeddingData(id) as Partial<WeddingData> | null;
  return mock ? summaryFromDoc(mock, isDemoId(id), locale) : null;
}

async function readHero(origin: string, id: string, slotFallback = false): Promise<string | null> {
  const res = await fetch(`${origin}/api/wedding-images/${encodeURIComponent(id)}`, { next: { revalidate: ONE_HOUR } });
  if (!res.ok) return null;
  const json = (await res.json()) as { heroImage?: string | null; slots?: { hero?: string } };
  // Spec 40 — un evento de empresa no tiene galería: su portada llega como slot `hero`.
  const heroPath = json.heroImage || (slotFallback ? json.slots?.hero : null);
  if (!heroPath) return null;
  const src = `${origin}${heroPath}`;
  // Confirma que la foto existe y es una imagen antes de dibujarla (si falla, la tarjeta de marca).
  const head = await fetch(src, { method: 'HEAD', next: { revalidate: ONE_HOUR } });
  const type = head.headers.get('content-type') || '';
  return head.ok && type.startsWith('image/') ? src : null;
}

export async function eventOgImage(params: { id: string; locale: string }, origin: string) {
  try {
    if (!params.id || /[^a-zA-Z0-9\-_]/.test(params.id)) return brandOg();
    const summary = await readSummary(params.id, params.locale);
    if (!summary) return brandOg();
    const title = eventMetaTitle(summary, params.locale);
    const date = formatEventDate(summary.date, params.locale);
    const hero = await readHero(origin, params.id, summary.eventType === 'corporate').catch(() => null);
    const fonts = await loadFonts();

    if (hero) {
      return new ImageResponse(
        (
          <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: L.charcoal, fontFamily: 'Fraunces' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt="" width={1200} height={630} style={{ position: 'absolute', inset: 0, width: 1200, height: 630, objectFit: 'cover', objectPosition: 'center 15%' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.72) 100%)' }} />
            <div style={{ position: 'absolute', left: 72, right: 72, bottom: 64, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', fontSize: 78, lineHeight: 1.04, color: '#FFFFFF', letterSpacing: -1, maxWidth: 1000 }}>{title}</div>
              {date && <div style={{ display: 'flex', fontSize: 26, color: 'rgba(255,255,255,0.88)', letterSpacing: 5, textTransform: 'uppercase' }}>{date}</div>}
            </div>
            <div style={{ position: 'absolute', top: 44, right: 56, display: 'flex', fontSize: 34, color: 'rgba(255,255,255,0.9)', letterSpacing: -0.5 }}>invyta</div>
          </div>
        ),
        { ...OG_SIZE, fonts }
      );
    }

    // Sin foto de portada: tarjeta de marca con el título y la fecha.
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', background: L.ivory, fontFamily: 'Fraunces' }}>
          <div style={{ width: 20, height: '100%', display: 'flex', background: L.terracota }} />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexGrow: 1, padding: '72px 80px' }}>
            <div style={{ display: 'flex', fontSize: 40, color: L.charcoal, letterSpacing: -0.5 }}>invyta</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.05, color: L.charcoal, maxWidth: 960 }}>{title}</div>
              {date && <div style={{ display: 'flex', fontSize: 28, color: L.terracotaDark, letterSpacing: 5, textTransform: 'uppercase' }}>{date}</div>}
            </div>
          </div>
        </div>
      ),
      { ...OG_SIZE, fonts }
    );
  } catch {
    return brandOg();
  }
}
