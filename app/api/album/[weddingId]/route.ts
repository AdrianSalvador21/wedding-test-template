import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { ALBUM_PHOTO_LIMIT, ALBUM_WEDDING_LIMIT, albumStyleId, isUuid, isWeddingIdFormat } from '../../../../lib/album';
import { isDemoId } from '../../../../lib/analytics/demos';
import { isModuleTemplate } from '../../../../lib/xv/templates';
import { getMockWeddingData } from '../../../../src/data/mockData';
import {
  albumDates,
  albumMode,
  albumPhase,
  countUploaderPhotos,
  findGuest,
  getAdminDeps,
  isRevealed,
  listWeddingPhotos,
  loadWedding,
  toPublicPhoto,
} from '../../../../lib/albumServer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Spec 29 — lectura pública del álbum. En modo abierto devuelve todas las fotos visibles; en modo
// cámara desechable, antes del revelado, solo las de quien pregunta (guestId o deviceId).
// Spec 37 — las demos de XV viven como mock local (no hay documento en Firestore). Solo aplica a
// demos oficiales de un tipo que no es boda: las demos de boda siguen leyendo solo Firestore.
function demoXvWedding(weddingId: string) {
  if (!isDemoId(weddingId)) return null;
  const mock = getMockWeddingData(weddingId);
  return mock && mock.eventType && mock.eventType !== 'wedding' ? mock : null;
}

// Spec 37 — en eventos que no son boda, el nombre de quien celebra (portada del álbum de XV).
function honoreeOf(wedding: object): { honoree?: string } {
  const doc = wedding as { eventType?: string; honorees?: { name?: string }[] };
  return doc.eventType && doc.eventType !== 'wedding' ? { honoree: doc.honorees?.[0]?.name ?? '' } : {};
}

// Spec 37/38 — cada template de XV tiene su álbum propio; el resto, el estilo de siempre.
function albumThemeId(wedding: Parameters<typeof albumStyleId>[0]): string {
  const id = wedding.template?.id;
  return isModuleTemplate(id) ? id : albumStyleId(wedding);
}

// Spec 37 — solo en desarrollo: ?preview-phase=open|closed en una demo de XV, con las fotos de su
// galería como fotos de ejemplo, para revisar las tres fases del diseño sin esperar a la fecha.
function demoPreview(weddingId: string, value: string | null) {
  if (process.env.NODE_ENV !== 'development' || (value !== 'open' && value !== 'closed')) return null;
  const dir = path.join(process.cwd(), 'public', 'assets', 'wedding-images', weddingId, 'gallery');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
  const names = ['Tía Lupita', 'Mariana', 'Papá', 'Andrea', 'Tío Ramón', 'Sofía'];
  const photos = files.map((f, i) => {
    const url = `/assets/wedding-images/${weddingId}/gallery/${f}`;
    return { id: `demo-${i}`, thumbUrl: url, url, width: 900, height: 1200, uploaderName: names[i % names.length], createdAt: new Date().toISOString() };
  });
  return { phase: value as 'open' | 'closed', photos };
}

export async function GET(request: NextRequest, { params }: { params: { weddingId: string } }) {
  const weddingId = params.weddingId;
  if (!isWeddingIdFormat(weddingId)) return NextResponse.json({ error: 'album_unavailable' }, { status: 404 });

  const guestParam = request.nextUrl.searchParams.get('guest') || '';
  const deviceParam = request.nextUrl.searchParams.get('device') || '';

  try {
    const { db } = await getAdminDeps();
    const stored0 = await loadWedding(db, weddingId);
    const demo = stored0 ? null : demoXvWedding(weddingId);
    const wedding = stored0 ?? demo;
    if (!wedding) return NextResponse.json({ error: 'album_unavailable' }, { status: 404 });

    const preview = demo ? demoPreview(weddingId, request.nextUrl.searchParams.get('preview-phase')) : null;
    const phase = preview?.phase ?? albumPhase(wedding);
    const names = {
      bride: wedding.couple?.bride?.name ?? '',
      groom: wedding.couple?.groom?.name ?? '',
    };
    const base = {
      phase,
      mode: albumMode(wedding),
      names,
      // Spec 30 — diseño del álbum: el template de la invitación o el estilo elegido en una boda gratis.
      templateId: albumThemeId(wedding),
      // Sin invitación no hay foto de portada (la página no la busca).
      standalone: wedding.tier === 'free',
      ...honoreeOf(wedding),
      ...albumDates(wedding),
    };
    if (phase === 'disabled' || phase === 'expired') {
      return NextResponse.json({ ...base, guestName: null, remaining: 0, albumFull: false, photos: [], total: 0 });
    }

    if (demo) {
      // Demo de XV: sin invitados ni fotos guardadas (las de ejemplo solo con ?preview-phase en local).
      const photos = preview?.photos ?? [];
      return NextResponse.json({ ...base, revealed: true, guestName: null, remaining: ALBUM_PHOTO_LIMIT, albumFull: false, photos, total: photos.length });
    }

    const guest = guestParam ? await findGuest(db, weddingId, guestParam) : null;
    const uploader = guest ? { guestId: guestParam } : isUuid(deviceParam) ? { deviceId: deviceParam } : null;

    const stored = await listWeddingPhotos(db, weddingId);
    // El tope de la boda cuenta también las ocultas: siguen ocupando espacio hasta que se borran.
    const weddingLeft = Math.max(0, ALBUM_WEDDING_LIMIT - stored.length);
    const all = stored.filter((p) => !p.hidden);
    const revealed = isRevealed(wedding);
    const visible = revealed
      ? all
      : all.filter((p) => (uploader?.guestId ? p.guestId === uploader.guestId : uploader?.deviceId ? p.deviceId === uploader.deviceId : false));

    const used = uploader ? await countUploaderPhotos(db, weddingId, uploader) : 0;

    return NextResponse.json({
      ...base,
      revealed,
      guestName: guest?.name ?? null,
      remaining: Math.max(0, Math.min(ALBUM_PHOTO_LIMIT - used, weddingLeft)),
      albumFull: weddingLeft === 0,
      photos: visible.map(toPublicPhoto),
      total: all.length,
    });
  } catch (error) {
    console.error('Error en GET /api/album/[weddingId]:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
