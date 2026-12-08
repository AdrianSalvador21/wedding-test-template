import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import type { FirebaseGuest, WeddingData } from '../../../../../src/types/wedding';
import { getEventType } from '../../../../../lib/event-types';
import { guestUrlId } from '../../../../../lib/checkIn';
import { isCorporateRsvpClosed, isValidPhone, nameKey, parseCorporateRsvp } from '../../../../../lib/corporateRsvp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Spec 40 — confirmación abierta de un evento de empresa (un solo link para todos). Cada confirmación
// es un invitado (`guests`) con `selfRegistered`, como los que crea la hostess en la puerta (spec 33):
// así Dashboard, Confirmaciones, Lista de invitados, Mesas y Check-in funcionan sin cambios. Se escribe
// solo desde el servidor. Mismo nombre (sin acentos ni mayúsculas) o el guestId del dispositivo →
// se actualiza ese invitado en lugar de crear otro.

const NO_STORE = { 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

async function getDb() {
  const { getAdminDb } = await import('../../../../../lib/firebase-admin');
  return getAdminDb();
}

type Db = Awaited<ReturnType<typeof getDb>>;

async function loadCorporate(db: Db, id: string): Promise<WeddingData | null> {
  const snap = await db.collection('weddings').doc(id).get();
  if (!snap.exists) return null;
  const data = snap.data() as WeddingData;
  return getEventType(data) === 'corporate' ? data : null;
}

async function findGuest(db: Db, eventId: string, guestId: string | undefined, key: string) {
  if (guestId) {
    const byId = await db.collection('guests').where('weddingId', '==', eventId).where('guestId', '==', guestId).limit(1).get();
    if (!byId.empty) return byId.docs[0];
  }
  // Por nombre se compara en memoria: también encuentra a quien la empresa agregó a mano en Lista de
  // invitados (sin `nameKey`). Un evento de empresa tiene a lo más unos cientos de invitados.
  const all = await db.collection('guests').where('weddingId', '==', eventId).get();
  return all.docs.find((d) => {
    const g = d.data() as FirebaseGuest;
    return (g.nameKey || nameKey(g.name || '')) === key;
  }) ?? null;
}

// "Actividad reciente" del Dashboard: mismo formato que `activityService` (colección `activityLog`).
// Una falla al registrarla no debe tumbar la confirmación.
async function logActivity(db: Db, eventId: string, guestName: string, attending: boolean) {
  try {
    await db.collection('activityLog').add({
      weddingId: eventId,
      type: attending ? 'guest_confirmed' : 'guest_declined',
      guestName,
      message: attending ? `${guestName} confirmó su asistencia` : `${guestName} no podrá asistir`,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('corporate rsvp activity', error);
  }
}

// La respuesta guardada de un invitado (para "Ya confirmaste" en otro momento o dispositivo).
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const guestId = request.nextUrl.searchParams.get('guestId');
    if (!guestId) return json({ error: 'missing_guest' }, 400);
    const db = await getDb();
    if (!(await loadCorporate(db, params.id))) return json({ error: 'not_found' }, 404);
    const snap = await db.collection('guests').where('weddingId', '==', params.id).where('guestId', '==', guestId).limit(1).get();
    if (snap.empty) return json({ error: 'not_found' }, 404);
    const g = snap.docs[0].data() as FirebaseGuest;
    const c = g.rsvpConfirmation;
    return json({
      guestId,
      name: g.name,
      attending: c?.attending ?? null,
      area: c?.area ?? '',
      dietaryRestrictions: c?.dietaryRestrictions ?? '',
      message: c?.message ?? '',
      phone: g.phone ?? '',
    });
  } catch (error) {
    console.error('corporate rsvp get', error);
    return json({ error: 'server_error' }, 500);
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const parsed = parseCorporateRsvp(await request.json().catch(() => null));
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    const input = parsed.value;

    const db = await getDb();
    const event = await loadCorporate(db, params.id);
    if (!event) return json({ error: 'not_found' }, 404);
    if (isCorporateRsvpClosed(event.corporate)) return json({ error: 'closed' }, 410);
    // Teléfono: obligatorio y válido solo si el evento lo pide; si no, se ignora.
    const askPhone = !!event.corporate?.rsvp?.askPhone;
    if (askPhone && (!input.phone || !isValidPhone(input.phone))) return json({ error: 'invalid_phone' }, 400);
    const phone = askPhone ? input.phone : undefined;

    const key = nameKey(input.name);
    const now = new Date().toISOString();
    const confirmation: NonNullable<FirebaseGuest['rsvpConfirmation']> = {
      attending: input.attending,
      guestCount: 1,
      submittedAt: now,
      ...(event.corporate?.rsvp?.askArea && input.area ? { area: input.area } : {}),
      ...(input.dietaryRestrictions ? { dietaryRestrictions: input.dietaryRestrictions } : {}),
      ...(input.message ? { message: input.message } : {}),
    };
    const status: FirebaseGuest['rsvpStatus'] = input.attending ? 'confirmed' : 'declined';

    const existing = await findGuest(db, params.id, input.guestId, key);
    if (existing) {
      const prev = existing.data() as FirebaseGuest;
      // Si coincidió por nombre (otro dispositivo), se conserva el nombre como se escribió la primera
      // vez ("Ana López", no "ana lopez"); con el guestId del dispositivo, se acepta la corrección.
      const sameDevice = !!input.guestId && prev.guestId === input.guestId;
      const name = sameDevice || !prev.name ? input.name : prev.name;
      await existing.ref.update({ name, nameKey: nameKey(name), rsvpStatus: status, rsvpConfirmation: confirmation, ...(phone ? { phone } : {}), updatedAt: now });
      // Solo si cambió la respuesta: corregir el teléfono o el mensaje no es actividad nueva.
      if (prev.rsvpStatus !== status) await logActivity(db, params.id, name, input.attending);
      return json({ guestId: prev.guestId || existing.id, attending: input.attending, updated: true });
    }

    const guestId = guestUrlId(input.name, randomBytes(3).toString('hex'));
    const guest: Omit<FirebaseGuest, 'id'> = {
      weddingId: params.id,
      guestId,
      name: input.name,
      nameKey: key,
      ...(phone ? { phone } : {}),
      plusOneAllowed: false,
      guestCount: 1,
      language: input.lang ?? 'es',
      rsvpStatus: status,
      rsvpConfirmation: confirmation,
      selfRegistered: { at: now },
      createdAt: now,
      updatedAt: now,
    };
    await db.collection('guests').add(guest);
    await logActivity(db, params.id, input.name, input.attending);
    return json({ guestId, attending: input.attending, updated: false }, 201);
  } catch (error) {
    console.error('corporate rsvp post', error);
    return json({ error: 'server_error' }, 500);
  }
}
