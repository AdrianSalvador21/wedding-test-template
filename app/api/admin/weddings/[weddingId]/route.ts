import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/serverAuth';
import { isValidWeddingId } from '../../../../../lib/wedding-defaults';
import { defaultTemplateFor, isAnyTemplateId, isTemplateIdFor, isValidEmail, MAX_OWNER_EMAILS } from '../../../../../lib/admin-validation';
import { getEventType } from '../../../../../lib/event-types';

export const runtime = 'nodejs';

const notFound = () => NextResponse.json({ error: 'not_found' }, { status: 404 });
const invalid = (field: string) => NextResponse.json({ error: 'invalid_input', field }, { status: 400 });
const ownersLimit = () => NextResponse.json({ error: 'owners_limit' }, { status: 400 });

const isAlreadyExists = (err: unknown) => {
  const code = err && typeof err === 'object' ? (err as { code?: unknown }).code : undefined;
  return code === 6 || code === 'already-exists';
};

class HasGuestsError extends Error {
  constructor(public guestCount: number) {
    super('has_guests');
  }
}
class NotFoundError extends Error {}
class OwnersLimitError extends Error {}
class PlannerEmailConflictError extends Error {}
class InvalidTemplateError extends Error {}

// Spec 29 — enciende o apaga el álbum de fotos. La primera vez que se enciende queda en modo
// abierto y con la fecha de activación; después solo cambia `enabled` y se conservan el modo y la fecha.
function nextPhotoAlbum(current: unknown, enabled: boolean, now: string): Record<string, unknown> | null {
  const prev = current && typeof current === 'object' ? (current as Record<string, unknown>) : null;
  if (!prev) return enabled ? { enabled: true, mode: 'open', activatedAt: now } : null;
  return {
    ...prev,
    enabled,
    mode: prev.mode === 'disposable' ? 'disposable' : 'open',
    activatedAt: typeof prev.activatedAt === 'string' ? prev.activatedAt : now,
  };
}

// Spec 17 — agrega/quita el correo del planner de la lista de dueños de la boda, sin
// tocar los demás correos. Puro: no valida el límite, eso lo hace quien la llama.
function applyPlannerEmailToOwners(currentEmails: string[], prevPlannerEmail: string | null, nextPlannerEmail: string | null): string[] {
  let emails = currentEmails;
  if (prevPlannerEmail && prevPlannerEmail !== nextPlannerEmail) {
    emails = emails.filter((e) => e !== prevPlannerEmail);
  }
  if (nextPlannerEmail && !emails.includes(nextPlannerEmail)) {
    emails = [...emails, nextPlannerEmail];
  }
  return emails;
}

// Datos de los ajustes de una invitación: plantilla actual y cuántos invitados tiene
// (mientras tenga alguno, la dirección no se puede cambiar).
export async function GET(request: NextRequest, { params }: { params: { weddingId: string } }) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  if (!isValidWeddingId(params.weddingId)) return notFound();

  try {
    const { getAdminDb } = await import('../../../../../lib/firebase-admin');
    const db = getAdminDb();
    const snap = await db.collection('weddings').doc(params.weddingId).get();
    if (!snap.exists) return notFound();
    const count = await db.collection('guests').where('weddingId', '==', params.weddingId).count().get();
    const templateId = snap.data()?.template?.id;
    const plannerEmail = snap.data()?.plannerEmail;
    const photoAlbum = snap.data()?.photoAlbum;
    // Spec 39 — un XV conserva su template de XV (antes se convertía en 'template-01').
    const eventType = getEventType(snap.data());
    return NextResponse.json({
      id: params.weddingId,
      templateId: isTemplateIdFor(eventType, templateId) ? templateId : defaultTemplateFor(eventType),
      ...(eventType !== 'wedding' ? { eventType } : {}),
      guestCount: count.data().count,
      plannerEmail: typeof plannerEmail === 'string' ? plannerEmail : null,
      tier: snap.data()?.tier === 'free' ? 'free' : 'template',
      photoAlbum: {
        enabled: photoAlbum?.enabled === true,
        activatedAt: typeof photoAlbum?.activatedAt === 'string' ? photoAlbum.activatedAt : null,
      },
      // Spec 40 — panel del cliente limitado a confirmaciones
      panelAccess: snap.data()?.panelAccess === 'confirmations' ? 'confirmations' : null,
    });
  } catch (error) {
    console.error('Error en GET /api/admin/weddings/[weddingId]:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

// Cambia la plantilla y/o la dirección (ID) de una invitación. La plantilla se puede cambiar
// siempre; la dirección solo si no hay invitados, porque sus enlaces dejarían de funcionar.
export async function PATCH(request: NextRequest, { params }: { params: { weddingId: string } }) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  const id = params.weddingId;
  if (!isValidWeddingId(id)) return notFound();

  let body: { templateId?: unknown; newWeddingId?: unknown; plannerEmail?: unknown; photoAlbum?: unknown; panelAccess?: unknown };
  try {
    body = await request.json();
  } catch {
    return invalid('body');
  }

  const hasTemplate = body.templateId !== undefined;
  const newId = typeof body.newWeddingId === 'string' ? body.newWeddingId.trim() : undefined;
  const renaming = newId !== undefined && newId !== id;
  // Spec 17 — plannerEmail: string (asignar/cambiar) o null (quitar); undefined = no tocar.
  const hasPlannerChange = body.plannerEmail !== undefined;
  if (hasTemplate && !isAnyTemplateId(body.templateId)) return invalid('templateId');
  if (newId !== undefined && !isValidWeddingId(newId)) return invalid('newWeddingId');
  let plannerEmailValue: string | null = null;
  if (hasPlannerChange) {
    if (body.plannerEmail === null) {
      plannerEmailValue = null;
    } else if (typeof body.plannerEmail === 'string') {
      plannerEmailValue = body.plannerEmail.trim().toLowerCase();
      if (!isValidEmail(plannerEmailValue)) return invalid('plannerEmail');
    } else {
      return invalid('plannerEmail');
    }
  }
  // Spec 29 — photoAlbum: { enabled: boolean }; undefined = no tocar.
  const hasAlbumChange = body.photoAlbum !== undefined;
  let albumEnabled = false;
  if (hasAlbumChange) {
    const raw = body.photoAlbum as { enabled?: unknown } | null;
    if (!raw || typeof raw !== 'object' || typeof raw.enabled !== 'boolean') return invalid('photoAlbum');
    albumEnabled = raw.enabled;
  }
  // Spec 40 — panelAccess: 'confirmations' limita el panel del cliente; null lo regresa a completo.
  const hasPanelAccessChange = body.panelAccess !== undefined;
  if (hasPanelAccessChange && body.panelAccess !== null && body.panelAccess !== 'confirmations') return invalid('panelAccess');
  const panelAccessValue = body.panelAccess === 'confirmations' ? 'confirmations' : null;
  if (!hasTemplate && !renaming && !hasPlannerChange && !hasAlbumChange && !hasPanelAccessChange) return invalid('body');

  let db: FirebaseFirestore.Firestore;
  try {
    const { getAdminDb } = await import('../../../../../lib/firebase-admin');
    db = getAdminDb();
  } catch (error) {
    console.error('Configuración de firebase-admin:', error);
    return NextResponse.json({ error: 'server_misconfigured' }, { status: 500 });
  }
  const oldRef = db.collection('weddings').doc(id);
  const now = new Date().toISOString();

  try {
    if (!renaming) {
      const snap = await oldRef.get();
      if (!snap.exists) return notFound();
      const data = snap.data() as FirebaseFirestore.DocumentData;
      const prevPlannerEmail = typeof data.plannerEmail === 'string' ? data.plannerEmail : null;
      // Spec 39 — el template debe corresponder al tipo del evento.
      if (hasTemplate && !isTemplateIdFor(getEventType(data), body.templateId)) return invalid('templateId');

      const update: Record<string, unknown> = { updatedAt: now };
      if (hasPanelAccessChange) update.panelAccess = panelAccessValue;
      if (hasAlbumChange) {
        // Spec 30 — el álbum también se puede encender en bodas gratis (álbum sin invitación).
        const album = nextPhotoAlbum(data.photoAlbum, albumEnabled, now);
        if (album) update.photoAlbum = album;
      }
      // Spec 16: asignar plantilla es el único punto donde una boda pasa de 'free' a 'template'.
      if (hasTemplate) {
        update['template.id'] = body.templateId;
        update.tier = 'template';
      }

      if (hasPlannerChange) {
        const ownersRef = db.collection('weddingOwners').doc(id);
        const ownersSnap = await ownersRef.get();
        const currentEmails: string[] = Array.isArray(ownersSnap.data()?.emails) ? (ownersSnap.data()!.emails as string[]) : [];
        const otherOwnerEmails = currentEmails.filter((e) => e !== prevPlannerEmail);
        if (plannerEmailValue && otherOwnerEmails.includes(plannerEmailValue)) return invalid('plannerEmail');

        const nextEmails = applyPlannerEmailToOwners(currentEmails, prevPlannerEmail, plannerEmailValue);
        if (nextEmails.length > MAX_OWNER_EMAILS) return ownersLimit();

        update.plannerEmail = plannerEmailValue;
        if (nextEmails.length !== currentEmails.length || nextEmails.some((e, i) => e !== currentEmails[i])) {
          await ownersRef.set({ emails: nextEmails }, { merge: true });
        }
      }

      await oldRef.update(update);
      return NextResponse.json({ id });
    }

    const newRef = db.collection('weddings').doc(newId as string);
    const oldOwnersRef = db.collection('weddingOwners').doc(id);
    const newOwnersRef = db.collection('weddingOwners').doc(newId as string);
    const guestsQuery = db.collection('guests').where('weddingId', '==', id).limit(1);

    await db.runTransaction(async (tx) => {
      const [wedding, owners, guests] = await Promise.all([tx.get(oldRef), tx.get(oldOwnersRef), tx.get(guestsQuery)]);
      if (!wedding.exists) throw new NotFoundError();
      if (!guests.empty) {
        const count = await db.collection('guests').where('weddingId', '==', id).count().get();
        throw new HasGuestsError(count.data().count);
      }

      const data = wedding.data() as FirebaseFirestore.DocumentData;
      if (hasTemplate && !isTemplateIdFor(getEventType(data), body.templateId)) throw new InvalidTemplateError();
      const prevPlannerEmail = typeof data.plannerEmail === 'string' ? data.plannerEmail : null;
      const currentEmails: string[] = owners.exists && Array.isArray(owners.data()?.emails) ? (owners.data()!.emails as string[]) : [];

      let finalEmails = currentEmails;
      if (hasPlannerChange) {
        const otherOwnerEmails = currentEmails.filter((e) => e !== prevPlannerEmail);
        if (plannerEmailValue && otherOwnerEmails.includes(plannerEmailValue)) throw new PlannerEmailConflictError();
        finalEmails = applyPlannerEmailToOwners(currentEmails, prevPlannerEmail, plannerEmailValue);
        if (finalEmails.length > MAX_OWNER_EMAILS) throw new OwnersLimitError();
      }

      const moved = {
        ...data,
        id: newId,
        event: { ...(data.event || {}), weddingId: newId },
        updatedAt: now,
        ...(hasTemplate ? { template: { id: body.templateId }, tier: 'template' } : {}),
        ...(hasPlannerChange ? { plannerEmail: plannerEmailValue } : {}),
        ...(hasPanelAccessChange ? { panelAccess: panelAccessValue } : {}),
      };
      if (hasAlbumChange) {
        const album = nextPhotoAlbum(data.photoAlbum, albumEnabled, now);
        if (album) (moved as Record<string, unknown>).photoAlbum = album;
      }
      tx.create(newRef, moved);
      tx.delete(oldRef);
      if (owners.exists) {
        tx.create(newOwnersRef, { ...(owners.data() as FirebaseFirestore.DocumentData), emails: finalEmails });
        tx.delete(oldOwnersRef);
      } else if (finalEmails.length > 0) {
        tx.create(newOwnersRef, { emails: finalEmails });
      }
    });
    return NextResponse.json({ id: newId });
  } catch (error) {
    if (error instanceof NotFoundError) return notFound();
    if (error instanceof HasGuestsError) return NextResponse.json({ error: 'has_guests', guestCount: error.guestCount }, { status: 409 });
    if (error instanceof OwnersLimitError) return ownersLimit();
    if (error instanceof PlannerEmailConflictError) return invalid('plannerEmail');
    if (error instanceof InvalidTemplateError) return invalid('templateId');
    if (isAlreadyExists(error)) return NextResponse.json({ error: 'wedding_exists' }, { status: 409 });
    console.error('Error en PATCH /api/admin/weddings/[weddingId]:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
