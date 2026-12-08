'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Camera, CalendarClock, Download, Eye, EyeOff, Lock, QrCode, Trash2, Users } from 'lucide-react';
import { getEventType } from '../../../../../../lib/event-types';
import { getPanelText } from '../../../../../../lib/event-types/panel';
import { usePanelData } from '../../../../../../components/admin/panel/PanelDataContext';
import { AdminButton, AdminStatCard, AdminStatusPill, AdminTopBar, manrope } from '../../../../../../components/admin/ui';
import { useAuth } from '../../../../../../lib/auth-context';
import { ALBUM_WEDDING_LIMIT, formatAlbumDate, formatAlbumTime, photoFileName, type AlbumMode, type AlbumPhase, type AlbumStyleId } from '../../../../../../lib/album';
import AlbumQrCard, { albumPath, albumPublicUrl, downloadAlbumQr } from '../../../../../../components/admin/album/AlbumQrCard';
import { isModuleTemplate } from '../../../../../../lib/xv/templates';
import AlbumShareCard from '../../../../../../components/admin/album/AlbumShareCard';
import DeletePhotoModal from '../../../../../../components/admin/album/DeletePhotoModal';
import AlbumZipModal, { type ZipPhoto } from '../../../../../../components/admin/album/AlbumZipModal';
import AlbumSalesPanel from '../../../../../../components/admin/album/AlbumSalesPanel';
import PanelPhotoViewer from '../../../../../../components/admin/album/PanelPhotoViewer';
import AlbumStyleCard from '../../../../../../components/admin/album/AlbumStyleCard';

// Spec 29 — sección "Fotos" del panel: venta del álbum si no está activado; si lo está, el modo,
// las fechas, el QR para las mesas y la galería con ocultar/mostrar y borrar (escritorio y celular).

interface PanelPhoto {
  id: string;
  thumbUrl: string;
  url: string;
  uploaderName: string | null;
  hidden: boolean;
  createdAt: string;
}

interface PanelAlbum {
  phase: AlbumPhase;
  mode: AlbumMode;
  uploadsClosed: boolean;
  standalone: boolean; // Spec 30 — boda gratis: álbum sin invitación
  style: AlbumStyleId;
  opensAt: string | null;
  closesAt: string | null;
  revealAt: string | null;
  expiresAt: string | null;
  stats: { total: number; hidden: number; participants: number };
  photos: PanelPhoto[];
}

function photoWhen(iso: string) {
  const d = new Date(iso);
  const sameDay = formatAlbumDate(d, 'es') === formatAlbumDate(new Date(), 'es');
  return `${sameDay ? 'Hoy' : formatAlbumDate(d, 'es', { day: 'numeric', month: 'short' })}, ${formatAlbumTime(d, 'es')}`;
}

export default function PhotosPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;
  const auth = useAuth();
  const { weddingData, setWeddingData } = usePanelData();
  const [album, setAlbum] = useState<PanelAlbum | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<'all' | 'hidden'>('all');
  const [deleteTarget, setDeleteTarget] = useState<PanelPhoto | null>(null);
  const [zipPhotos, setZipPhotos] = useState<ZipPhoto[] | null>(null);
  const [modeError, setModeError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [qrBusy, setQrBusy] = useState(false);

  const tier = weddingData?.tier === 'free' ? 'free' : 'template';
  // Spec 30 — también las bodas gratis tienen álbum (sin invitación) cuando el operador lo activa.
  const enabled = weddingData?.photoAlbum?.enabled === true;
  const names = { bride: weddingData?.couple?.bride?.name || '', groom: weddingData?.couple?.groom?.name || '' };
  // Spec 39 — textos por tipo de evento ("la boda" / "los XV").
  const panelText = getPanelText(getEventType(weddingData));
  const language = weddingData?.defaultLanguage === 'en' ? 'en' : 'es';

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await auth.authedFetch(`/api/panel/album/${weddingId}`);
      if (!res.ok) throw new Error('load');
      setAlbum(await res.json());
    } catch {
      setLoadError(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  const fetchPhoto = useCallback(
    (id: string, signal: AbortSignal) => auth.authedFetch(`/api/panel/album/${weddingId}/photos/${id}`, { signal }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weddingId]
  );

  const visiblePhotos = useMemo(() => (album ? album.photos.filter((p) => (filter === 'hidden' ? p.hidden : true)) : []), [album, filter]);

  // Si la foto del visor sale de la lista (se borró, o se mostró estando en "Ocultas"), el visor
  // pasa a la que quedó en su lugar; sin fotos, se cierra.
  useEffect(() => {
    if (viewerIndex === null) return;
    if (visiblePhotos.length === 0) setViewerIndex(null);
    else if (viewerIndex >= visiblePhotos.length) setViewerIndex(visiblePhotos.length - 1);
  }, [visiblePhotos, viewerIndex]);

  const setHidden = async (photo: PanelPhoto, hidden: boolean) => {
    setBusyId(photo.id);
    try {
      const res = await auth.authedFetch(`/api/panel/album/${weddingId}/photos/${photo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hidden }),
      });
      if (!res.ok) throw new Error('hide');
      setAlbum((prev) =>
        prev
          ? {
              ...prev,
              photos: prev.photos.map((p) => (p.id === photo.id ? { ...p, hidden } : p)),
              stats: { ...prev.stats, hidden: prev.stats.hidden + (hidden ? 1 : -1) },
            }
          : prev
      );
    } catch {
      // Si falla, la foto conserva su estado; el botón queda listo para reintentar.
    } finally {
      setBusyId(null);
    }
  };

  const deletePhoto = async (photo: PanelPhoto) => {
    const res = await auth.authedFetch(`/api/panel/album/${weddingId}/photos/${photo.id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('delete');
    setAlbum((prev) => {
      if (!prev) return prev;
      const photos = prev.photos.filter((p) => p.id !== photo.id);
      return { ...prev, photos, stats: { ...prev.stats, total: photos.length, hidden: photos.filter((p) => p.hidden).length } };
    });
    setDeleteTarget(null);
  };

  // Spec 29 — descarga una foto (2048 px) por la misma ruta con sesión que usa el ZIP, así no
  // depende de configurar CORS en el bucket. El nombre lleva a quien la subió y la fecha.
  // Descarga directa desde Firebase: el archivo trae Content-Disposition (ver saveJpeg), así que
  // el enlace lo guarda en vez de abrirlo. Si la foto ya se vio en el visor, el navegador la toma de
  // su caché y no vuelve a bajarla.
  const downloadPhoto = (photo: { id: string; url: string; uploaderName: string | null; createdAt: string }) => {
    const a = document.createElement('a');
    a.href = photo.url;
    a.download = photoFileName(photo);
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // Spec 29 — la pareja cierra o abre la subida de fotos de los invitados.
  const toggleUploads = async (closed: boolean) => {
    const res = await auth.authedFetch(`/api/panel/album/${weddingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uploadsClosed: closed }),
    });
    if (!res.ok) throw new Error('uploads');
    const data = await res.json();
    setAlbum((prev) => (prev ? { ...prev, uploadsClosed: data.uploadsClosed, phase: data.phase } : prev));
    setWeddingData((prev) => (prev && prev.photoAlbum ? { ...prev, photoAlbum: { ...prev.photoAlbum, uploadsClosed: data.uploadsClosed } } : prev));
  };

  const changeMode = async (mode: AlbumMode) => {
    if (!album || album.mode === mode) return;
    setModeError(null);
    const res = await auth.authedFetch(`/api/panel/album/${weddingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    });
    if (res.ok) {
      setAlbum({ ...album, mode });
      setWeddingData((prev) => (prev && prev.photoAlbum ? { ...prev, photoAlbum: { ...prev.photoAlbum, mode } } : prev));
    } else if (res.status === 409) {
      setModeError('El modo ya no se puede cambiar.');
      void load();
    } else {
      setModeError('No pudimos cambiar el modo. Inténtalo de nuevo.');
    }
  };

  // Spec 30 — estilo del álbum en una boda gratis.
  const changeStyle = async (style: AlbumStyleId) => {
    const res = await auth.authedFetch(`/api/panel/album/${weddingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ style }),
    });
    if (!res.ok) throw new Error('style');
    setAlbum((prev) => (prev ? { ...prev, style } : prev));
    setWeddingData((prev) => (prev && prev.photoAlbum ? { ...prev, photoAlbum: { ...prev.photoAlbum, style } } : prev));
  };

  // Diseño del QR y del álbum: el estilo elegido (boda gratis) o el template de la invitación.
  const albumStyle = album?.style ?? weddingData?.template?.id;
  // Spec 37/38 — cada template de XV tiene su propia tarjeta QR; las bodas siguen con el estilo de su álbum.
  const qrTemplate = isModuleTemplate(weddingData?.template?.id) ? weddingData?.template?.id : albumStyle;

  const openZip = () => {
    if (!album) return;
    const visible = album.photos.filter((p) => !p.hidden);
    if (visible.length === 0) return;
    setZipPhotos(visible.map((p) => ({ id: p.id, uploaderName: p.uploaderName, createdAt: p.createdAt })));
  };

  const downloadQr = async () => {
    setQrBusy(true);
    try {
      await downloadAlbumQr(weddingId, qrTemplate, names, language, weddingData?.eventType, weddingData ?? undefined);
    } finally {
      setQrBusy(false);
    }
  };

  if (!weddingData) return null;

  if (!enabled) {
    return (
      <div className="admin-form min-h-screen min-h-[100dvh] bg-[#FAFAFA]" style={manrope}>
        <AdminTopBar
          title={
            // "Extra" junto al título y no en una línea aparte: el header queda del mismo alto que el resto.
            <span className="inline-flex items-center gap-2.5">
              Fotos
              <AdminStatusPill tone="template">Extra</AdminStatusPill>
            </span>
          }
        />
        <AlbumSalesPanel weddingId={weddingId} eventDate={weddingData.event?.date} standalone={tier === 'free'} />
      </div>
    );
  }

  const locked = album ? album.phase !== 'before' : false;
  const closesShort = album?.closesAt ? formatAlbumDate(new Date(album.closesAt), 'es', { day: 'numeric', month: 'short' }).replace('.', '') : '—';
  const opensLong = album?.opensAt ? formatAlbumDate(new Date(album.opensAt), 'es', { day: 'numeric', month: 'long' }) : '';
  const closesLong = album?.closesAt ? formatAlbumDate(new Date(album.closesAt), 'es') : '';
  const expiresLong = album?.expiresAt ? formatAlbumDate(new Date(album.expiresAt), 'es') : '';
  const revealLong = album?.revealAt ? formatAlbumDate(new Date(album.revealAt), 'es', { day: 'numeric', month: 'long' }) : '';
  const visibleCount = album ? album.photos.filter((p) => !p.hidden).length : 0;

  const modes: { id: AlbumMode; title: string; desc: string }[] = [
    { id: 'open', title: 'Álbum abierto', desc: 'Cada foto aparece en el álbum en cuanto se sube.' },
    { id: 'disposable', title: 'Cámara desechable', desc: `Cada invitado ve solo sus fotos. El álbum se revela el ${revealLong || `día siguiente de ${panelText.the}`} a las 10:00.` },
  ];

  return (
    <div className="admin-form min-h-screen min-h-[100dvh] bg-[#FAFAFA]" style={manrope}>
      <AdminTopBar
        title="Fotos"
        meta={
          <>
            <AdminStatusPill tone="active">Álbum activo</AdminStatusPill>
            {album?.phase === 'closed' && <AdminStatusPill tone="pending">Subida cerrada</AdminStatusPill>}
            {album && <span className="text-[12.5px] font-semibold text-[#71717A]">{album.mode === 'open' ? 'Modo: álbum abierto' : 'Modo: cámara desechable'}</span>}
          </>
        }
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <AdminButton variant="ghost" onClick={downloadQr} disabled={qrBusy} className="flex-1 sm:flex-none">
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">Descargar QR</span>
              <span className="sm:hidden">QR</span>
            </AdminButton>
            <AdminButton onClick={openZip} disabled={!album || visibleCount === 0} className="flex-[2] sm:flex-none">
              <Download className="h-4 w-4" />
              Descargar todo
            </AdminButton>
          </div>
        }
      />

      <div className="px-4 sm:px-10 py-6 sm:py-8 flex flex-col gap-5">
        {loadError && (
          <div role="alert" className="flex items-center justify-between gap-3 bg-white border border-[rgba(0,0,0,0.08)] rounded-2xl p-5 text-sm text-[#3F3F46]">
            No pudimos cargar las fotos.
            <AdminButton variant="ghost" onClick={() => void load()}>
              Reintentar
            </AdminButton>
          </div>
        )}

        {album && album.stats.total >= ALBUM_WEDDING_LIMIT * 0.8 && (
          // Aviso de espacio: desde el 80 % del tope de la boda (las ocultas también cuentan).
          <div role="status" className={`rounded-2xl border p-4 sm:p-5 text-sm leading-normal ${album.stats.total >= ALBUM_WEDDING_LIMIT ? 'bg-[#FEF2F2] border-[rgba(185,28,28,0.2)] text-[#7F1D1D]' : 'bg-[#FFFBEB] border-[rgba(180,83,9,0.2)] text-[#78350F]'}`}>
            <span className="font-semibold">
              {album.stats.total >= ALBUM_WEDDING_LIMIT
                ? `Tu álbum llegó al máximo de ${ALBUM_WEDDING_LIMIT.toLocaleString('es-MX')} fotos.`
                : `Tu álbum va en ${album.stats.total.toLocaleString('es-MX')} de ${ALBUM_WEDDING_LIMIT.toLocaleString('es-MX')} fotos.`}
            </span>{' '}
            {album.stats.total >= ALBUM_WEDDING_LIMIT
              ? 'Tus invitados ya no pueden subir más. Si borras fotos, se libera espacio para nuevas.'
              : 'Al llegar al máximo ya no se podrán subir más. Las fotos ocultas también cuentan; si borras las que no quieras, se libera espacio.'}
          </div>
        )}

        {album?.standalone && (
          <AlbumStyleCard style={album.style} names={names} albumHref={albumPath(weddingId, language, weddingData.eventType)} disabled={album.phase === 'expired'} onChange={changeStyle} />
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <AdminStatCard icon={Camera} label="Fotos subidas" value={album ? album.stats.total : '—'} />
          <AdminStatCard
            icon={Users}
            label={<><span className="hidden sm:inline">Invitaciones que participaron</span><span className="sm:hidden">Participaron</span></>}
            value={album ? album.stats.participants : '—'}
            tone="success"
          />
          <AdminStatCard icon={EyeOff} label="Ocultas" value={album ? album.stats.hidden : '—'} tone="pending" />
          <AdminStatCard icon={CalendarClock} label="Cierre de subida" value={closesShort} />
        </div>

        {album && (
          <AlbumShareCard
            url={albumPublicUrl(weddingId, language, weddingData.eventType)}
            openHref={albumPath(weddingId, language, weddingData.eventType)}
            phase={album.phase}
            mode={album.mode}
            uploadsClosed={album.uploadsClosed}
            windowEnded={!!album.closesAt && Date.now() > new Date(album.closesAt).getTime()}
            closesLabel={closesLong}
            onToggleUploads={toggleUploads}
          />
        )}

        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <section className="bg-white border border-[rgba(0,0,0,0.08)] rounded-2xl p-5 flex flex-col gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">Modo del álbum</span>
            <div role="radiogroup" aria-label="Modo del álbum" className="flex flex-col gap-2">
              {modes.map((m) => {
                const on = album?.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={!album || locked}
                    onClick={() => void changeMode(m.id)}
                    className={`flex gap-3 items-start text-left px-3.5 py-3 rounded-[10px] transition-colors disabled:cursor-not-allowed ${
                      on ? 'border-[1.5px] border-[#AE5730] bg-[rgba(198,102,60,0.04)]' : 'border border-[rgba(0,0,0,0.12)] bg-white hover:bg-[#FAFAFA]'
                    } ${locked && !on ? 'opacity-60' : ''}`}
                  >
                    <span className={`w-[18px] h-[18px] rounded-full box-border flex-shrink-0 mt-px ${on ? 'border-[5px] border-[#AE5730]' : 'border-[1.5px] border-[#A1A1AA]'}`} />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-[#0A0A0A]">{m.title}</span>
                      <span className="text-[13px] font-medium text-[#71717A] leading-snug">{m.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {locked && (
              <span className="flex gap-1.5 items-center text-[12.5px] font-semibold text-[#71717A]">
                <Lock className="h-3.5 w-3.5" />
                El modo ya no se puede cambiar
              </span>
            )}
            {modeError && <span role="alert" className="text-[12.5px] font-semibold text-[#B91C1C]">{modeError}</span>}
          </section>

          <section className="bg-white border border-[rgba(0,0,0,0.08)] rounded-2xl p-5 flex flex-col gap-3.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">Fechas</span>
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-[#3F3F46]">Subida de fotos</span>
              <span className="text-sm font-medium text-[#0A0A0A] leading-snug">{opensLong && closesLong ? `Del ${opensLong} al ${closesLong}` : `Define la ${panelText.dateLabel.toLowerCase()} en el Editor.`}</span>
            </div>
            <div className="flex flex-col gap-1 border-t border-[rgba(0,0,0,0.06)] pt-3">
              <span className="text-[13px] font-semibold text-[#3F3F46]">Se guardan hasta</span>
              <span className="text-sm font-medium text-[#0A0A0A] leading-snug">{expiresLong ? `${expiresLong}. Descárgalas antes.` : '—'}</span>
            </div>
            <span className="text-[12.5px] font-semibold text-[#71717A]">Hasta 30 fotos por invitación o por teléfono.</span>
          </section>

          {/* En celular el QR ya está en el botón "QR" de la barra superior. */}
          <div className="hidden lg:flex lg:flex-col [&>section]:flex-1">
            <AlbumQrCard weddingId={weddingId} templateId={qrTemplate} names={names} language={language} eventType={weddingData.eventType} event={weddingData} />
          </div>
        </div>

        <section className="bg-white border border-[rgba(0,0,0,0.08)] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">Fotos de los invitados</span>
            <div className="flex items-center gap-1 bg-[#F4F4F5] rounded-lg p-1" role="tablist" aria-label="Filtrar fotos">
              {(['all', 'hidden'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold ${filter === f ? 'bg-white text-[#0A0A0A] shadow-sm' : 'text-[#71717A]'}`}
                >
                  {f === 'all' ? `Todas · ${album?.stats.total ?? 0}` : `Ocultas · ${album?.stats.hidden ?? 0}`}
                </button>
              ))}
            </div>
          </div>

          {album && album.photos.length === 0 && (
            <div className="bg-[#FAFAFA] border-[1.5px] border-dashed border-[rgba(0,0,0,0.18)] rounded-xl px-5 py-12 text-center text-sm font-medium text-[#3F3F46]">
              {`Aún no hay fotos. Comparte el QR o el link de la invitación el ${panelText.eventDayLabel}.`}
            </div>
          )}
          {album && album.photos.length > 0 && visiblePhotos.length === 0 && <p className="m-0 text-sm text-[#71717A]">No hay fotos ocultas.</p>}

          {visiblePhotos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-3.5 sm:[grid-template-columns:repeat(auto-fill,minmax(160px,1fr))]">
              {visiblePhotos.map((p, i) => {
                const name = p.uploaderName || 'Invitado';
                const toggleLabel = p.hidden ? 'Mostrar foto' : 'Ocultar foto';
                return (
                  <div key={p.id} className="flex flex-col gap-1.5 sm:gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setViewerIndex(i)}
                      aria-label={`Ver foto de ${name}`}
                      className="relative aspect-square rounded-[10px] overflow-hidden bg-[#F4F4F5] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AE5730] focus-visible:ring-offset-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.thumbUrl} alt={`Foto de ${name}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]" style={{ opacity: p.hidden ? 0.35 : 1 }} />
                      {p.hidden && <span className="absolute left-2 top-2 text-xs font-semibold text-[#3F3F46] bg-[#F4F4F5] px-2.5 py-0.5 rounded-full">Oculta</span>}
                    </button>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-semibold text-[#0A0A0A] truncate">{name}</span>
                      <span className="text-xs font-medium text-[#71717A]">{photoWhen(p.createdAt)}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" aria-label="Descargar foto" title="Descargar" onClick={() => downloadPhoto(p)} className="flex-1 h-11 sm:h-9 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white text-[#3F3F46] hover:bg-[#F4F4F5] flex items-center justify-center">
                        <Download className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label={toggleLabel} title={toggleLabel} disabled={busyId === p.id} onClick={() => void setHidden(p, !p.hidden)} className="flex-1 h-11 sm:h-9 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white text-[#3F3F46] hover:bg-[#F4F4F5] flex items-center justify-center disabled:opacity-50">
                        {p.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button type="button" aria-label="Borrar foto" title="Borrar" onClick={() => setDeleteTarget(p)} className="flex-1 h-11 sm:h-9 rounded-lg border border-[rgba(185,28,28,0.25)] bg-white text-[#B91C1C] hover:bg-[rgba(185,28,28,0.06)] flex items-center justify-center">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {viewerIndex !== null && visiblePhotos[viewerIndex] && (
        <PanelPhotoViewer
          photos={visiblePhotos}
          index={viewerIndex}
          busy={busyId === visiblePhotos[viewerIndex].id}
          when={photoWhen}
          onMove={setViewerIndex}
          onClose={() => setViewerIndex(null)}
          onToggleHidden={(photo) => {
            const target = album?.photos.find((x) => x.id === photo.id);
            if (target) void setHidden(target, !target.hidden);
          }}
          onDownload={downloadPhoto}
          onDelete={(photo) => {
            const target = album?.photos.find((x) => x.id === photo.id);
            if (target) setDeleteTarget(target);
          }}
        />
      )}
      {deleteTarget && (
        <DeletePhotoModal
          thumbUrl={deleteTarget.thumbUrl}
          caption={`${deleteTarget.uploaderName || 'Invitado'} · ${photoWhen(deleteTarget.createdAt)}`}
          onConfirm={() => deletePhoto(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
        />
      )}
      {zipPhotos && <AlbumZipModal weddingId={weddingId} photos={zipPhotos} fetchPhoto={fetchPhoto} onClose={() => setZipPhotos(null)} />}
    </div>
  );
}
