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

// ---------- Plantilla Temporada ----------
// Misma identidad que la invitación: papel claro, logo con el nombre abajo, título en Fraunces con la
// segunda línea en itálica del color de marca, y la fecha en un panel verde pino. Sin la foto del sello.
const T = { paper: '#FAF8F4', ink: '#1E2731', gray: '#5E646B', pine: '#16302A', sage: '#A9B5AE', wine: '#7A2533' };

async function temporadaFonts() {
  // Rutas fijas: el empaquetador solo incluye los archivos de un `new URL(…, import.meta.url)` literal.
  const read = (url: URL) => fetch(url).then((r) => r.arrayBuffer());
  const [regular, semi, italic, sansMedium, sansSemi] = await Promise.all([
    read(new URL('../app/_fonts/Fraunces-Regular.woff', import.meta.url)),
    read(new URL('../app/_fonts/Fraunces-SemiBold.woff', import.meta.url)),
    read(new URL('../app/_fonts/Fraunces-Italic.woff', import.meta.url)),
    read(new URL('../app/_fonts/DMSans-Medium.woff', import.meta.url)),
    read(new URL('../app/_fonts/DMSans-SemiBold.woff', import.meta.url)),
  ]);
  return [
    { name: 'Fraunces', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Fraunces', data: semi, weight: 600 as const, style: 'normal' as const },
    { name: 'Fraunces', data: italic, weight: 400 as const, style: 'italic' as const },
    { name: 'DM Sans', data: sansMedium, weight: 500 as const, style: 'normal' as const },
    { name: 'DM Sans', data: sansSemi, weight: 600 as const, style: 'normal' as const },
  ];
}

/** "Comida de fin de año" → ["Comida de", "fin de año"]; con *itálica* marcada, se respeta. */
function titleLines(text: string): [string, string] {
  const marked = /^(.*?)\*(.+?)\*\s*$/.exec(text);
  if (marked) return [marked[1].trim(), marked[2].trim()];
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return [text.trim(), ''];
  const cut = Math.floor(words.length / 2);
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

/** "Notaría 29 del Estado de México" → ["Notaría 29", "del Estado de México"]. */
function nameLines(name: string): [string, string] {
  const m = /^(.+?)\s+((?:del|de la|de)\s.+)$/i.exec(name.trim());
  return m ? [m[1], m[2]] : [name.trim(), ''];
}

/** Logo como URL absoluta, solo si existe y es imagen; si no, la tarjeta va sin logo. */
async function readLogo(origin: string, url: string | null): Promise<string | null> {
  if (!url) return null;
  const src = /^https?:\/\//.test(url) ? url : `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  const head = await fetch(src, { method: 'HEAD', next: { revalidate: ONE_HOUR } });
  const type = head.headers.get('content-type') || '';
  return head.ok && type.startsWith('image/') && !type.includes('svg') ? src : null;
}

async function temporadaOg(summary: EventSummary, locale: string, origin: string) {
  const card = summary.card!;
  const en = locale === 'en';
  const wine = card.accent || T.wine;
  const [first, second] = titleLines(summary.eventName || card.company);
  const [nameA, nameB] = nameLines(card.company);
  const [logo, fonts] = await Promise.all([readLogo(origin, card.logoUrl).catch(() => null), temporadaFonts()]);
  const d = summary.date ? new Date(summary.date) : null;
  const valid = d && !Number.isNaN(d.getTime());
  const part = (o: Intl.DateTimeFormatOptions) =>
    valid ? d!.toLocaleDateString(en ? 'en-US' : 'es-MX', { ...o, timeZone: 'America/Mexico_City' }) : '';
  const day = part({ day: 'numeric' });
  const month = part({ month: 'long' });
  const weekday = part({ weekday: 'long' }).replace(/^\w/, (m) => m.toUpperCase());
  const year = part({ year: 'numeric' });

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: T.paper }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 790, padding: '64px 72px 60px 80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo && <img src={logo} alt="" height={92} style={{ height: 92, objectFit: 'contain' }} />}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', fontFamily: 'DM Sans', fontWeight: 600, fontSize: 21, letterSpacing: 4.5, textTransform: 'uppercase', color: T.ink }}>{nameA}</div>
              {nameB && <div style={{ display: 'flex', fontFamily: 'DM Sans', fontWeight: 500, fontSize: 17, letterSpacing: 3.5, textTransform: 'uppercase', color: T.ink }}>{nameB}</div>}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontFamily: 'DM Sans', fontWeight: 600, fontSize: 19, letterSpacing: 3, textTransform: 'uppercase', color: wine, marginBottom: 18 }}>
              {en ? "Let's celebrate together" : 'Celebremos juntos'}
            </div>
            <div style={{ display: 'flex', fontFamily: 'Fraunces', fontSize: 92, lineHeight: 0.98, letterSpacing: -2, color: T.ink }}>{first}</div>
            {second && <div style={{ display: 'flex', fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 92, lineHeight: 1.08, letterSpacing: -2, color: wine }}>{second}</div>}
          </div>
          <div style={{ display: 'flex', fontFamily: 'DM Sans', fontWeight: 500, fontSize: 24, color: T.gray }}>{summary.city}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexGrow: 1, background: T.pine, padding: '64px 56px 56px' }}>
          <div style={{ display: 'flex', width: 34, height: 3, background: wine }} />
          {valid ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontFamily: 'Fraunces', fontSize: 210, lineHeight: 0.8, letterSpacing: -8, color: '#FFFFFF' }}>{day}</div>
              <div style={{ display: 'flex', fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 52, color: '#FFFFFF', marginTop: 22 }}>{month}</div>
              <div style={{ display: 'flex', fontFamily: 'DM Sans', fontWeight: 500, fontSize: 24, color: T.sage, marginTop: 8 }}>{`${weekday} · ${year}`}</div>
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
          <div style={{ display: 'flex', fontFamily: 'Fraunces', fontWeight: 600, fontSize: 30, letterSpacing: -0.5, color: T.sage }}>invyta</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts }
  );
}

export async function eventOgImage(params: { id: string; locale: string }, origin: string) {
  try {
    if (!params.id || /[^a-zA-Z0-9\-_]/.test(params.id)) return brandOg();
    const summary = await readSummary(params.id, params.locale);
    if (!summary) return brandOg();
    // Plantilla Temporada: tarjeta propia, clara, con el logo y la fecha en verde pino (sin foto).
    if (summary.card) return await temporadaOg(summary, params.locale, origin);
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
  } catch (e) {
    console.error('[event-og]', e);
    return brandOg();
  }
}
