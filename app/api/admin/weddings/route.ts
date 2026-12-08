import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/serverAuth';
import { createInitialEventData, createInitialWeddingData, isValidWeddingId } from '../../../../lib/wedding-defaults';
import { getEventProfile, isEventType } from '../../../../lib/event-types';
import type { EventType } from '../../../../src/types/wedding';
import { isTemplateId, isTemplateIdFor, isValidEmail, isValidIsoDate, normalizeEmailList } from '../../../../lib/admin-validation';
import { DEFAULT_ALBUM_STYLE } from '../../../../lib/album';

export const runtime = 'nodejs';

const invalid = (field: string) => NextResponse.json({ error: 'invalid_input', field }, { status: 400 });
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const isAlreadyExists = (err: unknown) => {
  const code = err && typeof err === 'object' ? (err as { code?: unknown }).code : undefined;
  return code === 6 || code === 'already-exists';
};

// Alta de una invitación (solo operador): crea weddings/<id> y weddingOwners/<id> en una
// sola operación atómica. Si el ID ya existe, no escribe nada.
// Spec 30 — con `albumOnly: true` crea una boda gratis (sin template) con el álbum de fotos ya
// activado: el álbum sin invitación para quien escribe directo por WhatsApp.
export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return invalid('body');
  }

  // Spec 34 — sin `eventType` (o 'wedding') se sigue el camino de siempre, sin cambios. El operador
  // puede crear cualquier tipo, aunque su perfil no esté habilitado (eventos de prueba).
  if (body.eventType !== undefined && body.eventType !== 'wedding') {
    if (!isEventType(body.eventType)) return invalid('eventType');
    return createNonWeddingEvent(body.eventType, body);
  }

  const bride = text(body.bride, 80);
  const groom = text(body.groom, 80);
  const brideEmail = text(body.brideEmail, 120).toLowerCase();
  const groomEmail = text(body.groomEmail, 120).toLowerCase();
  const plannerEmail = text(body.plannerEmail, 120).toLowerCase();
  const date = text(body.date, 10);
  const weddingId = text(body.weddingId, 50);
  const albumOnly = body.albumOnly === true;

  // Spec 17 — bride/groom (nombre y correo) son opcionales de forma independiente: el
  // staff puede crear la boda de un cliente de un wedding planner solo con el correo
  // del planner, sin esperar los datos de la pareja.
  if (brideEmail && !isValidEmail(brideEmail)) return invalid('brideEmail');
  if (groomEmail && !isValidEmail(groomEmail)) return invalid('groomEmail');
  if (plannerEmail && !isValidEmail(plannerEmail)) return invalid('plannerEmail');
  if (plannerEmail && (plannerEmail === brideEmail || plannerEmail === groomEmail)) return invalid('plannerEmail');
  if (!isValidIsoDate(date)) return invalid('date');
  if (!albumOnly && !isTemplateId(body.templateId)) return invalid('templateId');
  if (!isValidWeddingId(weddingId)) return invalid('weddingId');
  const ownerEmails = [brideEmail, groomEmail, plannerEmail].filter(Boolean);
  if (ownerEmails.length === 0) return invalid('owners');
  const emails = normalizeEmailList(ownerEmails, 1, 3);
  if (!emails) return invalid('owners');

  const wedding = createInitialWeddingData(weddingId);
  if (bride) wedding.couple.bride.name = bride; // "persona 2" en el editor
  if (groom) wedding.couple.groom.name = groom; // "persona 1" en el editor
  wedding.plannerEmail = plannerEmail || null; // Spec 17
  wedding.event.date = `${date}T16:00:00.000Z`; // mismo formato que escribe el editor
  if (albumOnly) {
    // Igual que una boda gratis creada por la pareja (`/api/weddings/free`), con el álbum activo.
    wedding.tier = 'free';
    wedding.selectedGuestTickets = false;
    wedding.photoAlbum = { enabled: true, mode: 'open', activatedAt: new Date().toISOString(), style: DEFAULT_ALBUM_STYLE };
  } else {
    wedding.template = { id: body.templateId as string };
  }

  try {
    const { getAdminDb } = await import('../../../../lib/firebase-admin');
    const db = getAdminDb();
    const batch = db.batch();
    batch.create(db.collection('weddings').doc(weddingId), wedding as unknown as FirebaseFirestore.DocumentData);
    batch.create(db.collection('weddingOwners').doc(weddingId), { emails });
    await batch.commit();
    return NextResponse.json({ id: weddingId }, { status: 201 });
  } catch (error) {
    if (isAlreadyExists(error)) return NextResponse.json({ error: 'wedding_exists' }, { status: 409 });
    console.error('Error en POST /api/admin/weddings:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

// Spec 34 — alta de un evento que no es boda desde el operador. Las validaciones de `plannerEmail`,
// `templateId`, `albumOnly`, fecha e id son las mismas que en la boda; los dueños llegan en
// `ownerEmails` (1 a 3) en lugar de `brideEmail`/`groomEmail`.
async function createNonWeddingEvent(eventType: EventType, body: Record<string, unknown>) {
  const profile = getEventProfile(eventType);
  const names = Array.isArray(body.honorees) ? body.honorees.map((n) => text(n, 80)).filter(Boolean) : [];
  const plannerEmail = text(body.plannerEmail, 120).toLowerCase();
  const date = text(body.date, 10);
  const weddingId = text(body.weddingId, 50);
  const albumOnly = body.albumOnly === true;
  const rawOwners = Array.isArray(body.ownerEmails) ? body.ownerEmails.map((e) => text(e, 120).toLowerCase()).filter(Boolean) : [];

  if (names.length > profile.honorees.max) return invalid('honorees');
  if (rawOwners.some((e) => !isValidEmail(e))) return invalid('ownerEmails');
  if (plannerEmail && !isValidEmail(plannerEmail)) return invalid('plannerEmail');
  if (plannerEmail && rawOwners.includes(plannerEmail)) return invalid('plannerEmail');
  if (!isValidIsoDate(date)) return invalid('date');
  // Spec 39 — el template debe ser de su tipo (un XV usa los templates de XV).
  if (!albumOnly && !isTemplateIdFor(eventType, body.templateId)) return invalid('templateId');
  if (!isValidWeddingId(weddingId)) return invalid('weddingId');
  const ownerEmails = [...rawOwners, plannerEmail].filter(Boolean);
  if (ownerEmails.length === 0) return invalid('owners');
  const emails = normalizeEmailList(ownerEmails, 1, 3);
  if (!emails) return invalid('owners');

  const event = createInitialEventData(weddingId, eventType);
  event.honorees = names.map((name) => ({ name }));
  event.plannerEmail = plannerEmail || null;
  event.event.date = `${date}T16:00:00.000Z`;
  if (albumOnly) {
    event.tier = 'free';
    event.selectedGuestTickets = false;
    event.photoAlbum = { enabled: true, mode: 'open', activatedAt: new Date().toISOString(), style: DEFAULT_ALBUM_STYLE };
  } else {
    event.template = { id: body.templateId as string };
  }
  // Spec 40 — evento de empresa armado por Invyta: el cliente solo ve Dashboard y Confirmaciones.
  if (eventType === 'corporate' && body.panelAccess === 'confirmations') event.panelAccess = 'confirmations';

  try {
    const { getAdminDb } = await import('../../../../lib/firebase-admin');
    const db = getAdminDb();
    const batch = db.batch();
    batch.create(db.collection('weddings').doc(weddingId), event as unknown as FirebaseFirestore.DocumentData);
    batch.create(db.collection('weddingOwners').doc(weddingId), { emails });
    await batch.commit();
    return NextResponse.json({ id: weddingId }, { status: 201 });
  } catch (error) {
    if (isAlreadyExists(error)) return NextResponse.json({ error: 'wedding_exists' }, { status: 409 });
    console.error('Error en POST /api/admin/weddings (evento):', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
