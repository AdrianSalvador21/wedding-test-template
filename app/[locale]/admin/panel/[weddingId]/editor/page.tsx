'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { saveWeddingDoc } from '../../../../../../lib/weddingSave';
import { track } from '../../../../../../lib/analytics/client';
import { startTrace } from '../../../../../../lib/analytics/perf';
import { db } from '../../../../../../lib/firebase';
import { WeddingData, AccommodationOption, GiftRegistryItem, FirebaseTableSeat } from '../../../../../../src/types/wedding';
import EditorNotAvailablePanel from '../../../../../../components/admin/panel/EditorNotAvailablePanel';
import { createInitialEventData } from '../../../../../../lib/wedding-defaults';
import { hasEventBasicInfo } from '../../../../../../lib/event-identity';
import { getEventType } from '../../../../../../lib/event-types';
import { getPanelText } from '../../../../../../lib/event-types/panel';
import { FamilySection, HonoreeSection, XvSocialSection, isXvSectionComplete } from './xv-sections';
import {
  AwardsSection,
  CompanySection,
  ContactSection,
  CorporateDressColors,
  CorporateRsvpSection,
  MenuSection,
  TransportSection,
  VenueArrivalSection,
  isCorporateSectionComplete,
} from './corporate-sections';
import { eventPath } from '../../../../../../lib/event-links';
import { AdminTopBar, AdminSidebarNavItem, AdminSectionChip, AdminButton, AiButton, AiBadge, manrope, displayFont } from '../../../../../../components/admin/ui';
import { usePanelData } from '../../../../../../components/admin/panel/PanelDataContext';
import { getEnglishProgress, resolveHasEnglish, setByPath } from '../../../../../../lib/wedding-language';
import { flattenUsage, limitForKey } from '../../../../../../lib/aiLimits';
import {
  EditorAiProvider,
  EnField,
  EnglishPanel,
  AiStoryModal,
  requestDraft,
  postAi,
  usageHint,
  useAiPlaceSuggestions,
  useEditorAi,
  AI_TEXT,
} from './ai-parts';
import {
  Save,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Heart,
  Gift,
  Settings,
  Loader2,
  Sparkles,
  Globe,
  Info,
  CalendarHeart,
  ExternalLink,
  Armchair,
  TriangleAlert,
  ChevronDown,
  QrCode,
  Crown,
  Users,
  Building2,
  Award,
  UtensilsCrossed,
  Bus,
  Phone,
  MailCheck
} from 'lucide-react';
import { seatService } from '../../../../../../services/seatService';
import { getSeatedGuestCount, resolveGuestAttendance } from '../../../../../../services/guestService';
import { DEFAULT_EVENT_DAY, eventDayEndsAt, eventDayStartsAt } from '../../../../../../lib/eventDay';
import { ALBUM_TIME_ZONE, isAlbumEnabled } from '../../../../../../lib/album';

// Función para migrar/completar datos bilingües faltantes
const migrateWeddingData = (data: Record<string, unknown>): WeddingData => {
  // Spec 34 — parte de `{ ...data }` para conservar `eventType`, `honorees`, `hosts` y `family`.
  // No cambiar a una lista de campos permitidos.
  const migrated = { ...data } as unknown as WeddingData;
  
  // Preservar keys personalizadas si existen
  if (data.selectedGuestTickets !== undefined) {
    migrated.selectedGuestTickets = data.selectedGuestTickets as boolean;
  }
  if (data.hasDiet !== undefined) {
    migrated.hasDiet = data.hasDiet as boolean;
  }
  if (data.hasInstagram !== undefined) {
    migrated.hasInstagram = data.hasInstagram as boolean;
  }
  if (data.hasFacebook !== undefined) {
    migrated.hasFacebook = data.hasFacebook as boolean;
  }
  if (data.showGuestsInput !== undefined) {
    migrated.showGuestsInput = data.showGuestsInput as boolean;
  }
  if (data.showRecommendedPlaces !== undefined) {
    migrated.showRecommendedPlaces = data.showRecommendedPlaces as boolean;
  }
  if (data.showConfirmCta !== undefined) {
    migrated.showConfirmCta = data.showConfirmCta as boolean;
  }
  // Spec 27 — modo "Aparta la fecha": se conserva y el mensaje se normaliza a { es, en }.
  if (data.saveTheDate && typeof data.saveTheDate === 'object') {
    const std = data.saveTheDate as { enabled?: unknown; place?: unknown; message?: unknown };
    const msg = std.message as string | { es?: string; en?: string } | undefined;
    migrated.saveTheDate = {
      enabled: std.enabled === true,
      place: typeof std.place === 'string' ? std.place : '',
      message: typeof msg === 'string' ? { es: msg, en: '' } : { es: msg?.es || '', en: msg?.en || '' },
    };
  }

  // Spec 32 — modo "Día del evento": se conserva tal cual para que guardar otra pestaña no lo borre.
  if (data.eventDay && typeof data.eventDay === 'object') {
    const ed = data.eventDay as Partial<Record<'enabled' | 'showTable' | 'showFloorPlan' | 'showAlbum', unknown>>;
    migrated.eventDay = {
      enabled: ed.enabled === true,
      showTable: ed.showTable !== false,
      showFloorPlan: ed.showFloorPlan !== false,
      showAlbum: ed.showAlbum !== false,
    };
  }

  // Migrar giftRegistry.message
  if (migrated.giftRegistry?.message && typeof migrated.giftRegistry.message === 'string') {
    migrated.giftRegistry.message = {
      es: migrated.giftRegistry.message,
      en: ''
    };
  } else if (!migrated.giftRegistry?.message) {
    migrated.giftRegistry = migrated.giftRegistry || {};
    migrated.giftRegistry.message = { es: '', en: '' };
  }
  
  // Migrar adultOnlyEvent.message
  if (migrated.adultOnlyEvent?.message && typeof migrated.adultOnlyEvent.message === 'string') {
    migrated.adultOnlyEvent.message = {
      es: migrated.adultOnlyEvent.message,
      en: ''
    };
  } else if (!migrated.adultOnlyEvent?.message) {
    migrated.adultOnlyEvent = migrated.adultOnlyEvent || {};
    migrated.adultOnlyEvent.message = { es: '', en: '' };
  }
  
  // Migrar accommodation.hotels descriptions
  if (migrated.accommodation?.hotels) {
    migrated.accommodation.hotels = (migrated.accommodation.hotels as unknown as Record<string, unknown>[]).map((hotel) => {
      if (hotel.description && typeof hotel.description === 'string') {
        return {
          ...hotel,
          description: { es: hotel.description, en: '' }
        };
      } else if (!hotel.description) {
        return {
          ...hotel,
          description: { es: '', en: '' }
        };
      }
      return hotel;
    }) as unknown as AccommodationOption[];
  }
  
  // Migrar accommodation.recommendedPlaces descriptions
  if (migrated.accommodation?.recommendedPlaces) {
    migrated.accommodation.recommendedPlaces = (migrated.accommodation.recommendedPlaces as unknown as Record<string, unknown>[]).map((place) => {
      if (place.description && typeof place.description === 'string') {
        return {
          ...place,
          description: { es: place.description, en: '' }
        };
      } else if (!place.description) {
        return {
          ...place,
          description: { es: '', en: '' }
        };
      }
      return place;
    }) as unknown as AccommodationOption[];
  }
  
  // Migrar giftRegistry.registries descriptions
  if (migrated.giftRegistry?.registries) {
    migrated.giftRegistry.registries = (migrated.giftRegistry.registries as unknown as Record<string, unknown>[]).map((registry) => {
      if (registry.description && typeof registry.description === 'string') {
        return {
          ...registry,
          description: { es: registry.description, en: '' }
        };
      } else if (!registry.description) {
        return {
          ...registry,
          description: { es: '', en: '' }
        };
      }
      return registry;
    }) as unknown as GiftRegistryItem[];
  }
  
  // Migrar giftRegistry.bankAccount.description
  if (migrated.giftRegistry?.bankAccount?.description && typeof migrated.giftRegistry.bankAccount.description === 'string') {
    migrated.giftRegistry.bankAccount.description = {
      es: migrated.giftRegistry.bankAccount.description,
      en: ''
    };
  } else if (migrated.giftRegistry?.bankAccount && !migrated.giftRegistry.bankAccount.description) {
    migrated.giftRegistry.bankAccount.description = { es: '', en: '' };
  }
  
  return migrated as WeddingData;
};

function WeddingEditorContent() {
  const params = useParams();
  const weddingId = params.weddingId as string;
  const locale = (params.locale as string) || 'es';

  const [weddingData, setWeddingData] = useState<WeddingData | null>(null);
  const [loading, setLoading] = useState(true);
  // Corrección: una boda del tier gratuito (spec 16) no tiene Editor; navegar directo a
  // esta URL debe bloquearla aquí, no solo ocultar el link del menú.
  const [freeTierBlocked, setFreeTierBlocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('couple');
  // Sidebar interno de 9 secciones — colapsable, igual que el sidebar global (spec 21),
  // pero con su propia preferencia guardada (son dos sidebars distintos).
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  useEffect(() => {
    try {
      setSidebarCollapsed(window.localStorage.getItem('invyta-editor-sidebar-collapsed') === '1');
    } catch {
      // localStorage no disponible — queda expandido por defecto.
    }
  }, []);
  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('invyta-editor-sidebar-collapsed', next ? '1' : '0');
      } catch {
        // Si falla, simplemente no persiste entre sesiones.
      }
      return next;
    });
  };
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [aiUsage, setAiUsage] = useState<Record<string, number>>({});
  const [englishPanelOpen, setEnglishPanelOpen] = useState(false);
  const hasEnglish = resolveHasEnglish(weddingData);
  // Spec 39 — un XV tiene sus propias pestañas y textos; una boda sigue exactamente igual.
  const eventType = getEventType(weddingData);
  const isXv = eventType === 'xv';
  const panelText = getPanelText(eventType);
  // Spec 40 — evento de empresa: sus 9 pestañas propias.
  const isCorporate = eventType === 'corporate';
  useEffect(() => {
    if (isXv && activeTab === 'couple') setActiveTab('honoree');
    if (isCorporate && activeTab === 'couple') setActiveTab('company');
  }, [isXv, isCorporate, activeTab]);

  // Usos de IA restantes por contador (los consumidos vienen del documento y de cada respuesta del servidor).
  const remaining = (key: string) => Math.max(0, limitForKey(key) - (aiUsage[key] ?? 0));
  const setUsage = (key: string, used: number) => setAiUsage((prev) => ({ ...prev, [key]: used }));
  const translateLimit = remaining('translate') <= 0;

  // Cambios sin guardar: compara contra lo último cargado o guardado. Los usos de IA
  // consumen intentos, así que perder un borrador sin guardar cuesta algo real.
  const savedSnapshot = useRef<string | null>(null);
  const serializeForDirty = (d: WeddingData | null) => (d ? JSON.stringify({ ...d, aiUsage: undefined, updatedAt: undefined }) : '');
  const isDirty = !!weddingData && savedSnapshot.current !== null && serializeForDirty(weddingData) !== savedSnapshot.current;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  // Cargar datos de la boda: el fetch real (getDoc) ya lo hace el layout compartido
  // (components/admin/panel/PanelDataContext, spec 21). Aquí solo se aplica la
  // migración bilingüe específica del editor sobre el weddingData que llega del
  // contexto, igual que hacía loadWeddingData antes de este spec.
  const { weddingData: contextWeddingData } = usePanelData();

  useEffect(() => {
    if (!contextWeddingData || weddingData) return;

    // Corrección: el tier gratuito (spec 16) no tiene Editor. Se corta aquí, antes de
    // migrar o guardar nada, para no arriesgar los datos de una boda que no debería
    // pasar por este flujo.
    if ((contextWeddingData.tier ?? 'template') === 'free') {
      setFreeTierBlocked(true);
      setLoading(false);
      return;
    }

    setAiUsage(flattenUsage(contextWeddingData.aiUsage));

    try {
      // Spec 34 — para una boda es la misma expresión de siempre.
      const hasBasicInfo = hasEventBasicInfo(contextWeddingData);
      const docRef = doc(db, 'weddings', weddingId);

      if (hasBasicInfo) {
        const migratedData = migrateWeddingData(contextWeddingData as unknown as Record<string, unknown>);
        setWeddingData(migratedData);
        savedSnapshot.current = serializeForDirty(migratedData);
        void saveWeddingDoc(docRef, migratedData);
      } else {
        const initialData = createInitialEventData(weddingId, getEventType(contextWeddingData));
        setWeddingData(initialData);
        savedSnapshot.current = serializeForDirty(initialData);
        void saveWeddingDoc(docRef, initialData);
      }
    } catch (err) {
      console.error('Error cargando datos:', err);
      setError('Error al cargar los datos de la boda');
    } finally {
      setLoading(false);
    }
  }, [contextWeddingData, weddingData, weddingId]);

  // Guardar cambios
  const handleSave = async () => {
    if (!weddingData) return;
    
    try {
      setSaving(true);
      const docRef = doc(db, 'weddings', weddingId);
      
      // Debug: verificar si las keys personalizadas están presentes
      console.log('🔍 handleSave - Keys personalizadas:', {
        selectedGuestTickets: weddingData.selectedGuestTickets,
        hasDiet: weddingData.hasDiet,
        hasInstagram: weddingData.hasInstagram,
        hasFacebook: weddingData.hasFacebook,
        showGuestsInput: weddingData.showGuestsInput,
        showRecommendedPlaces: weddingData.showRecommendedPlaces
      });
      
      const updatedData = {
        ...weddingData,
        updatedAt: new Date().toISOString()
      };
      
      const saveTrace = startTrace('editor_save');
      try {
        await saveWeddingDoc(docRef, updatedData);
      } catch (saveError) {
        saveTrace.stop('error', { template_id: weddingData.template?.id });
        throw saveError;
      }
      saveTrace.stop('ok', { template_id: weddingData.template?.id });
      track('editor_saved', {});
      setWeddingData(updatedData);
      savedSnapshot.current = serializeForDirty(updatedData);
      setSaveMessage('¡Cambios guardados exitosamente!');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error('Error guardando:', err);
      setError('Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  // Actualizar datos anidados
  const updateWeddingData = (path: string, value: string | number | boolean | object | null) => {
    if (!weddingData) return;
    
    // Actualización funcional: varias llamadas seguidas (ej. story.es y story.en)
    // parten del estado más reciente en vez de pisarse entre sí.
    setWeddingData((prev) => {
      if (!prev) return prev;
      const newData = JSON.parse(JSON.stringify(prev));
      setByPath(newData, path, value);
      return newData;
    });
  };

  const setI18nMeta = (key: string, source: string | null) => {
    setWeddingData((prev) => {
      if (!prev) return prev;
      const meta = { ...(prev.i18nMeta || {}) };
      if (source === null) {
        if (!(key in meta)) return prev;
        delete meta[key];
      } else {
        meta[key] = source;
      }
      return { ...prev, i18nMeta: meta };
    });
  };

  const applyEnglish = (rows: { field: { id: string; path: string; es: string }; en: string }[]) => {
    setWeddingData((prev) => {
      if (!prev) return prev;
      const newData = JSON.parse(JSON.stringify(prev));
      const meta = { ...(newData.i18nMeta || {}) };
      rows.forEach((row) => {
        setByPath(newData, row.field.path, row.en);
        meta[row.field.id] = row.field.es;
      });
      newData.i18nMeta = meta;
      return newData;
    });
  };

  // Verificar si una sección está completa
  const isSectionComplete = (section: string): boolean => {
    if (!weddingData) return false;
    if (isXv) {
      const xvResult = isXvSectionComplete(section, weddingData);
      if (xvResult !== null) return xvResult;
    }
    if (isCorporate) {
      const corporateResult = isCorporateSectionComplete(section, weddingData, hasEnglish);
      if (corporateResult !== null) return corporateResult;
    }
    
    switch (section) {
      case 'couple':
        return !!(
          weddingData.couple?.bride?.name &&
          weddingData.couple?.groom?.name &&
          weddingData.couple?.story?.es
        );
      case 'event':
        return !!(
          weddingData.event?.date &&
          weddingData.event?.time
        );
      case 'venues':
        return !!(
          getSafeValue(weddingData.event?.ceremonyVenue || {}, 'name.es') &&
          weddingData.event?.ceremonyVenue?.mapsUrl &&
          getSafeValue(weddingData.event?.receptionVenue || {}, 'name.es') &&
          weddingData.event?.receptionVenue?.mapsUrl
        );
      case 'timeline':
        return !!(weddingData.timeline && weddingData.timeline.length > 0);
      case 'accommodation':
        return !!(
          weddingData.accommodation?.hotels && 
          weddingData.accommodation.hotels.length > 0 &&
          weddingData.accommodation.hotels.every((hotel: {name?: string; description?: string | { es: string; en: string }; mapsUrl?: string}) => {
            const hasDescription = typeof hotel.description === 'object'
              ? (hotel.description.es && (!hasEnglish || hotel.description.en))
              : hotel.description;
            return hotel.name && hasDescription && hotel.mapsUrl;
          })
        );
      case 'recommendedPlaces':
        return !!(
          weddingData.accommodation?.recommendedPlaces && 
          weddingData.accommodation.recommendedPlaces.length > 0 &&
          weddingData.accommodation.recommendedPlaces.every((place: {name?: string; description?: string | { es: string; en: string }; mapsUrl?: string}) => {
            const hasDescription = typeof place.description === 'object'
              ? (place.description.es && (!hasEnglish || place.description.en))
              : place.description;
            return place.name && hasDescription && place.mapsUrl;
          })
        );
      case 'gifts':
        if (!weddingData.giftRegistry?.enabled) return false;
        
        // Al menos una tienda debe estar completa (con nombre y URL)
        const hasCompleteRegistry = weddingData.giftRegistry.registries && 
          weddingData.giftRegistry.registries.some((registry: {name?: string; url?: string}) => 
            registry.name && registry.url
          );
        
        // O debe tener cuenta bancaria completa
        const hasCompleteBankAccount = weddingData.giftRegistry.bankAccount && 
          weddingData.giftRegistry.bankAccount.bankName && 
          weddingData.giftRegistry.bankAccount.accountName;
        
        return !!(hasCompleteRegistry || hasCompleteBankAccount);
      case 'social':
        return !!(
          weddingData.couple?.hashtag &&
          (weddingData.couple?.bride?.instagram || weddingData.couple?.groom?.instagram ||
           weddingData.couple?.bride?.facebook || weddingData.couple?.groom?.facebook ||
           weddingData.couple?.coupleEmail)
        );
      case 'settings':
        // Si no está habilitado, se considera completo
        if (!weddingData.adultOnlyEvent?.enabled) return true;
        
        // Si está habilitado, debe tener mensaje
        const message = weddingData.adultOnlyEvent.message;
        if (typeof message === 'object') {
          // Si es bilingüe, ambos idiomas deben estar completos
          return !!(message.es && message.es.trim() && (!hasEnglish || (message.en && message.en.trim())));
        } else {
          // Si es string simple, debe estar completo
          return !!(message && message.trim());
        }
      default:
        return false;
    }
  };

  // Spec 27 — "Aparta la fecha" va primero, pero fuera de `tabs`: el contador "N/9 secciones"
  // sigue midiendo solo el contenido de la invitación.
  const saveTheDateTab = { id: 'saveTheDate', label: 'Aparta la fecha', icon: CalendarHeart };
  const saveTheDateOn = !!weddingData?.saveTheDate?.enabled;
  // Spec 32 — "Día del evento" va justo después, también fuera del contador.
  const eventDayTab = { id: 'eventDay', label: 'Día del evento', icon: Armchair };
  const eventDayOn = !!weddingData?.eventDay?.enabled;
  // Spec 40 — un evento de empresa no tiene Aparta la fecha ni Día del evento.
  const specialTabs = isCorporate
    ? []
    : [
        { ...saveTheDateTab, on: saveTheDateOn, onLabel: 'Activo' },
        { ...eventDayTab, on: eventDayOn, onLabel: 'Habilitado' },
      ];

  // NOTA: Galería OCULTA según solicitud del usuario
  const tabs = isCorporate
    ? [
        { id: 'company', label: 'Empresa', icon: Building2 },
        { id: 'event', label: 'Evento', icon: Calendar },
        { id: 'venue', label: 'Lugar y cómo llegar', icon: MapPin },
        { id: 'timeline', label: 'Cronograma', icon: Clock },
        { id: 'awards', label: 'Reconocimientos y rifa', icon: Award },
        { id: 'menu', label: 'Menú', icon: UtensilsCrossed },
        { id: 'transport', label: 'Transporte', icon: Bus },
        { id: 'contact', label: 'Contacto', icon: Phone },
        { id: 'rsvp', label: 'Confirmación', icon: MailCheck },
      ]
    : isXv
    ? [
        { id: 'honoree', label: 'Quinceañera', icon: Crown },
        { id: 'family', label: 'Familia y padrinos', icon: Users },
        { id: 'event', label: 'Evento', icon: Calendar },
        { id: 'venues', label: 'Lugares', icon: MapPin },
        { id: 'timeline', label: 'Cronograma', icon: Clock },
        { id: 'accommodation', label: 'Hoteles', icon: MapPin },
        { id: 'gifts', label: 'Regalos', icon: Gift },
        { id: 'social', label: 'Social', icon: User },
        { id: 'settings', label: 'Niños', icon: Settings },
      ]
    : [
    { id: 'couple', label: 'Pareja', icon: Heart },
    { id: 'event', label: 'Evento', icon: Calendar },
    { id: 'venues', label: 'Lugares', icon: MapPin },
    { id: 'timeline', label: 'Cronograma', icon: Clock },
    { id: 'accommodation', label: 'Hoteles Recomendados', icon: MapPin },
    { id: 'recommendedPlaces', label: 'Lugares Recomendados', icon: MapPin },
    { id: 'gifts', label: 'Regalos', icon: Gift },
    { id: 'social', label: 'Social', icon: User },
    { id: 'settings', label: 'Solo adultos', icon: Settings }
  ];

  if (loading) {
    return (
      <div className="min-h-screen min-h-[100dvh] bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#111111] mx-auto mb-4" />
          <p className="text-[#3F3F46]" style={manrope}>Cargando editor...</p>
        </div>
      </div>
    );
  }

  if (freeTierBlocked) {
    return <EditorNotAvailablePanel weddingId={weddingId} locale={locale} />;
  }

  if (error) {
    return (
      <div className="min-h-screen min-h-[100dvh] bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center" style={manrope}>
          <p className="text-[#B91C1C] mb-4">{error}</p>
          <AdminButton onClick={() => window.location.reload()}>Reintentar</AdminButton>
        </div>
      </div>
    );
  }

  const completedCount = tabs.filter((tab) => isSectionComplete(tab.id)).length;
  const englishProgress = getEnglishProgress(weddingData);
  const ceremonyInfo = {
    name: weddingData?.event?.ceremonyVenue?.name?.es || '',
    address: weddingData?.event?.ceremonyVenue?.address || '',
  };
  const receptionInfo = {
    name: weddingData?.event?.receptionVenue?.name?.es || '',
    address: weddingData?.event?.receptionVenue?.address || '',
  };

  return (
    <EditorAiProvider
      value={{
        weddingId,
        hasEnglish,
        meta: weddingData?.i18nMeta || {},
        setMeta: setI18nMeta,
        translateLimit,
        setTranslateLimit: (v) => {
          if (v) setUsage('translate', limitForKey('translate'));
        },
        setUsage,
        remaining,
        goToTab: setActiveTab,
      }}
    >
    <div className="admin-form bg-[#FAFAFA] md:h-full md:flex md:flex-col md:overflow-hidden" style={manrope}>
      <AdminTopBar
        title="Editor de Invitación"
        meta={
          <div className="flex items-center gap-3 w-full max-w-[300px]">
            <div className="flex-1 h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#AE5730] transition-all"
                style={{ width: `${(completedCount / tabs.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-[#3F3F46] whitespace-nowrap">
              {completedCount}/{tabs.length} secciones
            </span>
          </div>
        }
        actions={
          <>
            {isDirty && !saving && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#71717A]">
                <span className="h-2 w-2 rounded-full bg-[#6D28D9]" />
                Cambios sin guardar
              </span>
            )}
            {saveMessage && !isDirty && (
              <span className="hidden sm:inline text-sm font-semibold text-[#15803D]">{saveMessage}</span>
            )}
            {hasEnglish && (
              <button
                type="button"
                onClick={() => setEnglishPanelOpen(true)}
                aria-pressed={englishPanelOpen}
                className="inline-flex items-center gap-2 h-11 pl-4 pr-2 rounded-full bg-[#F5F3FF] text-[#6D28D9] border border-[rgba(109,40,217,0.25)] hover:bg-[#EDE9FE] text-[13px] font-semibold transition-colors"
              >
                <Globe className="h-[15px] w-[15px]" />
                Inglés
                <span className="inline-flex items-center h-7 px-2.5 rounded-full bg-white text-[12px]">
                  {englishProgress.done}/{englishProgress.total}
                </span>
              </button>
            )}
            <AdminButton onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="hidden sm:inline">Guardando...</span>
                  <span className="sm:hidden">...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">Guardar cambios</span>
                  <span className="sm:hidden">Guardar</span>
                </>
              )}
            </AdminButton>
          </>
        }
      />

      <div className="flex flex-col md:flex-row md:flex-1 md:min-h-0 md:overflow-hidden">
        {/* Sidebar de navegación — escritorio: altura completa, fijo, colapsable (mismo patrón que el sidebar global) */}
        <div
          className={`hidden md:flex md:flex-col flex-shrink-0 bg-white border-r border-[rgba(0,0,0,0.08)] md:h-full overflow-y-auto transition-[width] duration-200 ${
            sidebarCollapsed ? 'md:w-[72px] p-2.5' : 'md:w-[260px] p-4'
          }`}
        >
          <div className={`flex items-center mb-3 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            {!sidebarCollapsed && (
              <div className="text-[11px] font-semibold uppercase tracking-widest text-[#71717A] px-1">
                {panelText.editorHeader}
              </div>
            )}
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              className="h-7 w-7 flex-shrink-0 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#FAFAFA] hover:text-[#0A0A0A]"
            >
              {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
          <div className="flex flex-col gap-1">
            {specialTabs.map((special) => (
              <button
                key={special.id}
                type="button"
                onClick={() => setActiveTab(special.id)}
                title={sidebarCollapsed ? special.label : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-left transition-colors ${
                  sidebarCollapsed ? 'justify-center' : ''
                } ${activeTab === special.id ? 'bg-[rgba(198,102,60,0.08)] text-[#AE5730] font-semibold' : 'text-[#3F3F46] hover:bg-[#FAFAFA] font-semibold'}`}
              >
                <special.icon className="h-[18px] w-[18px] flex-shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1">{special.label}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        special.on ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#F4F4F5] text-[#52525B]'
                      }`}
                    >
                      {special.on ? special.onLabel : 'Apagado'}
                    </span>
                  </>
                )}
              </button>
            ))}
            <div className="h-px bg-[rgba(0,0,0,0.06)] mx-1 my-1.5" />
            {tabs.map((tab) => (
              <AdminSidebarNavItem
                key={tab.id}
                icon={tab.icon}
                label={tab.label}
                active={activeTab === tab.id}
                complete={isSectionComplete(tab.id)}
                collapsed={sidebarCollapsed}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
        </div>

        {/* Chips de sección — móvil */}
        <div className="md:hidden bg-white border-b border-[rgba(0,0,0,0.08)] px-4 py-3 flex gap-2 overflow-x-auto">
          {specialTabs.map((special) => (
            <AdminSectionChip
              key={special.id}
              icon={special.icon}
              label={special.label}
              active={activeTab === special.id}
              onClick={() => setActiveTab(special.id)}
            />
          ))}
          {tabs.map((tab) => (
            <AdminSectionChip
              key={tab.id}
              icon={tab.icon}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </div>

        {/* Contenido de la sección activa — único que hace scroll en escritorio */}
        <div className="flex-1 min-w-0 md:h-full md:overflow-y-auto">
        <div className="p-4 sm:p-8 pb-28 md:pb-8">
          <div className="max-w-5xl">
            {activeTab === saveTheDateTab.id && (
              <SaveTheDateSection
                data={weddingData}
                weddingId={weddingId}
                locale={locale}
                onChange={(field, value) => updateWeddingData(field, value)}
                goToTab={setActiveTab}
                namesTab={isXv ? { id: 'honoree', label: 'Quinceañera' } : undefined}
              />
            )}
            {activeTab === eventDayTab.id && (
              <EventDaySection
                data={weddingData}
                weddingId={weddingId}
                locale={locale}
                onChange={(field, value) => updateWeddingData(field, value)}
                goToTab={setActiveTab}
                eventDayLabel={panelText.eventDayLabel}
              />
            )}
            {isXv && weddingData && activeTab === 'honoree' && (
              <HonoreeSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isXv && weddingData && activeTab === 'family' && (
              <FamilySection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'company' && (
              <CompanySection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'venue' && (
              <VenueArrivalSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'awards' && (
              <AwardsSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'menu' && (
              <MenuSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'transport' && (
              <TransportSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'contact' && (
              <ContactSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {isCorporate && weddingData && activeTab === 'rsvp' && (
              <CorporateRsvpSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {!isXv && !isCorporate && activeTab === 'couple' && (
              <CoupleSection
                data={(weddingData?.couple || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`couple.${field}`, value)}
                onRootChange={(field, value) => updateWeddingData(field, value)}
              />
            )}
            {activeTab === 'event' && (
              <EventSection
                data={(weddingData?.event || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`event.${field}`, value)}
                dateLabel={panelText.dateLabel}
                xvTimes={isXv}
              />
            )}
            {isCorporate && weddingData && activeTab === 'event' && (
              <CorporateDressColors data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {activeTab === 'venues' && (
              <VenuesSection
                ceremonyVenue={(weddingData?.event?.ceremonyVenue || {}) as Record<string, unknown>}
                receptionVenue={(weddingData?.event?.receptionVenue || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`event.${field}`, value)}
                ceremonyLabel={isXv ? 'Misa' : undefined}
              />
            )}
            {activeTab === 'timeline' && (
              <TimelineSection
                data={(weddingData?.timeline || []) as unknown as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(field, value)}
                ceremonyTime={weddingData?.event?.time || ''}
                ceremony={ceremonyInfo}
                reception={receptionInfo}
              />
            )}
            {activeTab === 'accommodation' && (
              <AccommodationSection
                data={(weddingData?.accommodation || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`accommodation.${field}`, value)}
                ceremony={ceremonyInfo}
                reception={receptionInfo}
              />
            )}
            {activeTab === 'recommendedPlaces' && (
              <RecommendedPlacesSection
                data={(weddingData?.accommodation || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`accommodation.${field}`, value)}
                ceremony={ceremonyInfo}
                reception={receptionInfo}
              />
            )}
            {activeTab === 'gifts' && (
              <GiftsSection
                data={(weddingData || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(field, value)}
                isXv={isXv}
              />
            )}
            {isXv && weddingData && activeTab === 'social' && (
              <XvSocialSection data={weddingData} update={(field, value) => updateWeddingData(field, value)} />
            )}
            {!isXv && activeTab === 'social' && (
              <SocialSection
                data={(weddingData?.couple || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(`couple.${field}`, value)}
              />
            )}
            {activeTab === 'settings' && (
              <SettingsSection
                data={(weddingData || {}) as Record<string, unknown>}
                onChange={(field, value) => updateWeddingData(field, value)}
                title={isXv ? 'Niños' : undefined}
                isXv={isXv}
              />
            )}

            {/* Guardar — escritorio: botón normal al final del contenido de cada sección, no fijo
                ni flotante. Aparece al llegar al fondo de la página, como cualquier otro campo. */}
            <div className="hidden md:flex items-center justify-between gap-4 mt-10 pt-6 border-t border-[rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-2">
                {isDirty && !saving && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#71717A]">
                    <span className="h-2 w-2 rounded-full bg-[#6D28D9]" />
                    Cambios sin guardar
                  </span>
                )}
                {saveMessage && !isDirty && <span className="text-sm font-semibold text-[#15803D]">{saveMessage}</span>}
              </div>
              <AdminButton onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Guardar cambios
                  </>
                )}
              </AdminButton>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Barra fija de guardado — móvil */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[rgba(0,0,0,0.08)] px-4 pt-3 z-40"
        style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}
      >
        {isDirty && !saving && <p className="text-center text-xs font-semibold text-[#71717A] mb-2">Cambios sin guardar</p>}
        <AdminButton onClick={handleSave} disabled={saving} className="w-full">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Guardar cambios
            </>
          )}
        </AdminButton>
      </div>

      <EnglishPanel
        open={englishPanelOpen}
        onClose={() => setEnglishPanelOpen(false)}
        done={englishProgress.done}
        total={englishProgress.total}
        pending={englishProgress.pending}
        onApply={applyEnglish}
      />
    </div>
    </EditorAiProvider>
  );
}

// Helper function para acceso seguro a propiedades anidadas
const getSafeValue = (obj: Record<string, unknown>, path: string, defaultValue: string | number | boolean = ''): string => {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return String(defaultValue);
    }
  }
  return String(current || defaultValue);
};

// Interfaces para props
interface SectionProps {
  data: Record<string, unknown>;
  onChange: (field: string, value: string | number | boolean | object | null) => void;
}

interface VenueInfo {
  name: string;
  address: string;
}

interface VenuesSectionProps {
  ceremonyVenue: Record<string, unknown>;
  receptionVenue: Record<string, unknown>;
  onChange: (field: string, value: string | number | boolean | object | null) => void;
}

function CoupleSection({
  data,
  onChange,
  onRootChange,
}: SectionProps & { onRootChange: SectionProps['onChange'] }) {
  const ai = useEditorAi();
  const [showStoryModal, setShowStoryModal] = useState(false);
  const storyLimitReached = ai.remaining('storyGenerate') <= 0;
  const [storyGeneratedByAi, setStoryGeneratedByAi] = useState(false);

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Información de la Pareja</h2>
      
      {/* Nombres */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Nombres</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Nombre de la persona 2
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'bride.name')}
              onChange={(e) => onChange('bride.name', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="María"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Nombre de la persona 1
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'groom.name')}
              onChange={(e) => onChange('groom.name', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Carlos"
            />
          </div>
        </div>
      </div>

      {/* Teléfonos */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Teléfonos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Teléfono de la persona 2
            </label>
            <input
              type="tel"
              value={getSafeValue(data, 'bride.phone')}
              onChange={(e) => onChange('bride.phone', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="+52 55 1234-5678"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Teléfono de la persona 1
            </label>
            <input
              type="tel"
              value={getSafeValue(data, 'groom.phone')}
              onChange={(e) => onChange('groom.phone', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="+52 55 8765-4321"
            />
          </div>
        </div>
      </div>

      {/* ¿Invitaciones en inglés? */}
      <div className="border border-[rgba(0,0,0,0.1)] bg-white rounded-xl px-4 sm:px-5 py-4 space-y-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="has-english"
            checked={ai.hasEnglish}
            onChange={(e) => onRootChange('hasEnglish', e.target.checked)}
            className="h-[18px] w-[18px] mt-0.5 accent-[#111111] flex-shrink-0"
          />
          <label htmlFor="has-english" className="flex flex-col gap-1 cursor-pointer">
            <span className="text-[15px] font-semibold text-[#0A0A0A]">¿Tendrás invitaciones en inglés?</span>
            <span className="text-[13px] leading-relaxed text-[#71717A]">
              Por defecto tus invitados ven la invitación solo en español. Actívalo si alguno la necesitará en inglés.
            </span>
          </label>
        </div>
        {ai.hasEnglish && (
          <div className="flex items-start gap-2.5 bg-[#F5F3FF] border border-[rgba(109,40,217,0.25)] rounded-[10px] px-3.5 py-3 text-[13px] leading-relaxed text-[#4C1D95]">
            <Globe className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#6D28D9]" />
            <span>
              Ahora verás campos en inglés en cada sección. Tradúcelos con IA campo por campo, o todos a la vez desde el botón <strong className="font-semibold">Inglés</strong> de la barra superior.
            </span>
          </div>
        )}
      </div>

      {/* Historia de amor */}
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(0,0,0,0.08)] pb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Historia de Amor</h3>
            {storyGeneratedByAi && <AiBadge>Generado con IA</AiBadge>}
          </div>
          <AiButton onClick={() => setShowStoryModal(true)} disabled={storyLimitReached}>
            <Sparkles className="h-3.5 w-3.5" />
            {storyLimitReached ? 'Ya usaste tus 5 generaciones para esto' : `Redactor de textos con IA${usageHint(ai, 'storyGenerate')}`}
          </AiButton>
        </div>
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Historia en Español
            </label>
            <textarea
              rows={4}
              value={getSafeValue(data, 'story.es')}
              onChange={(e) => { onChange('story.es', e.target.value); setStoryGeneratedByAi(false); }}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Hace más de 6 años, el destino nos unió en una cafetería de la ciudad..."
            />
          </div>
          <EnField
            label="Historia en Inglés"
            rows={4}
            value={getSafeValue(data, 'story.en')}
            onChange={(v) => onChange('story.en', v)}
            source={getSafeValue(data, 'story.es')}
            metaKey="couple|story"
            placeholder="More than 6 years ago, destiny brought us together in a city café..."
          />
        </div>
      </div>

      {showStoryModal && (
        <AiStoryModal
          weddingId={ai.weddingId}
          withEnglish={ai.hasEnglish}
          onClose={() => setShowStoryModal(false)}
          onUseText={(es, en) => {
            onChange('story.es', es);
            if (en !== null) {
              onChange('story.en', en);
              ai.setMeta('couple|story', es);
            }
            setStoryGeneratedByAi(true);
            setShowStoryModal(false);
          }}
        />
      )}

      {/* Frase especial */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Frase Especial</h3>
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Frase en Español
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'quote.es')}
              onChange={(e) => onChange('quote.es', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="El amor no es solo mirarse el uno al otro, sino mirar juntos en la misma dirección."
            />
          </div>
          <EnField
            label="Frase en Inglés"
            value={getSafeValue(data, 'quote.en')}
            onChange={(v) => onChange('quote.en', v)}
            source={getSafeValue(data, 'quote.es')}
            metaKey="couple|quote"
            placeholder="Love is not just looking at each other, but looking together in the same direction."
          />
        </div>
      </div>
    </div>
  );
}

function EventSection({ data, onChange, dateLabel = 'Fecha de la boda', xvTimes = false }: SectionProps & { dateLabel?: string; xvTimes?: boolean }) {
  const ai = useEditorAi();
  const [dresscodeLoading, setDresscodeLoading] = useState(false);
  const [dresscodeError, setDresscodeError] = useState<string | null>(null);
  const dresscodeLimitReached = ai.remaining('dresscodeGenerate') <= 0;
  const [dresscodeGeneratedByAi, setDresscodeGeneratedByAi] = useState(false);

  const handleGenerateDresscode = async () => {
    setDresscodeLoading(true);
    setDresscodeError(null);
    const result = await requestDraft(ai, '/api/ai/dresscode', {
      weddingId: ai.weddingId,
      style: getSafeValue(data, 'dressCode.style.es'),
      withEnglish: ai.hasEnglish,
    });
    if (result.ok) {
      track('ai_used', { feature: 'dresscode' });
      onChange('dressCode.description.es', result.es);
      if (ai.hasEnglish && result.en) {
        onChange('dressCode.description.en', result.en);
        ai.setMeta('dressCode|description', result.es);
      }
      setDresscodeGeneratedByAi(true);
    } else if (result.limit) {
      setDresscodeError(AI_TEXT.LIMIT_TEXT);
    } else {
      setDresscodeError(AI_TEXT.ERROR_TEXT);
    }
    setDresscodeLoading(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Información del Evento</h2>

      {/* Fecha y hora */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Fecha y Hora</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              {dateLabel}
            </label>
            <input
              type="date"
              value={getSafeValue(data, 'date') ? getSafeValue(data, 'date').split('T')[0] : ''}
              onChange={(e) => onChange('date', e.target.value + 'T16:00:00.000Z')}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
            />
          </div>
          {xvTimes ? (
            // Spec 39 — los templates de XV muestran la hora de la misa y la de la recepción (event.ceremony
            // y event.reception). `event.time` sigue a la misa: lo usan el avance y la IA del cronograma.
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">Hora de la misa</label>
                <input
                  type="time"
                  value={getSafeValue(data, 'ceremony.time') || getSafeValue(data, 'time')}
                  onChange={(e) => {
                    onChange('ceremony.time', e.target.value);
                    onChange('time', e.target.value);
                  }}
                  className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">Hora de la recepción</label>
                <input
                  type="time"
                  value={getSafeValue(data, 'reception.time')}
                  onChange={(e) => onChange('reception.time', e.target.value)}
                  className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
                />
              </div>
            </div>
          ) : (
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Hora del evento
            </label>
            <input
              type="time"
              value={getSafeValue(data, 'time')}
              onChange={(e) => onChange('time', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
            />
          </div>
          )}
        </div>
      </div>

      {/* Código de vestimenta */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Código de Vestimenta</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Estilo en Español
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'dressCode.style.es')}
              onChange={(e) => onChange('dressCode.style.es', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Formal / Cocktail"
            />
          </div>
          <EnField
            label="Estilo en Inglés"
            value={getSafeValue(data, 'dressCode.style.en')}
            onChange={(v) => onChange('dressCode.style.en', v)}
            source={getSafeValue(data, 'dressCode.style.es')}
            metaKey="dressCode|style"
            placeholder="Formal / Cocktail"
          />
        </div>

        <div className="space-y-4 sm:space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <label className="block text-[13px] font-semibold text-[#27272A]">
                  Descripción en Español
                </label>
                {dresscodeGeneratedByAi && <AiBadge>Generado con IA</AiBadge>}
              </div>
              <AiButton onClick={handleGenerateDresscode} disabled={dresscodeLoading || dresscodeLimitReached}>
                <Sparkles className="h-3.5 w-3.5" />
                {dresscodeLoading
                  ? 'Redactando...'
                  : dresscodeLimitReached
                    ? 'Ya usaste tus 5 generaciones para esto'
                    : `Redactar con IA${usageHint(ai, 'dresscodeGenerate')}`}
              </AiButton>
            </div>
            <textarea
              rows={3}
              value={getSafeValue(data, 'dressCode.description.es')}
              onChange={(e) => { onChange('dressCode.description.es', e.target.value); setDresscodeGeneratedByAi(false); }}
              readOnly={dresscodeLoading}
              className={`w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors ${dresscodeLoading ? 'ai-field-loading' : ''}`}
              placeholder={xvTimes ? 'Quiero que te sientas elegante y cómodo en mi celebración' : 'Queremos que te sientas elegante y cómodo en nuestra celebración'}
            />
            {dresscodeError && (
              <p className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">{dresscodeError}</p>
            )}
          </div>
          <EnField
            label="Descripción en Inglés"
            rows={3}
            value={getSafeValue(data, 'dressCode.description.en')}
            onChange={(v) => onChange('dressCode.description.en', v)}
            source={getSafeValue(data, 'dressCode.description.es')}
            metaKey="dressCode|description"
            placeholder={xvTimes ? 'I want you to feel elegant and comfortable at my celebration' : 'We want you to feel elegant and comfortable at our celebration'}
          />
        </div>
      </div>
    </div>
  );
}

function VenuesSection({ ceremonyVenue, receptionVenue, onChange, ceremonyLabel = 'Ceremonia' }: VenuesSectionProps & { ceremonyLabel?: string }) {
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Lugares del Evento</h2>
      
      {/* Lugar de ceremonia */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">{ceremonyLabel}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Nombre en Español
            </label>
            <input
              type="text"
              value={getSafeValue(ceremonyVenue, 'name.es')}
              onChange={(e) => onChange('ceremonyVenue.name.es', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Iglesia del Sagrado Corazón"
            />
          </div>
          <EnField
            label="Nombre en Inglés"
            value={getSafeValue(ceremonyVenue, 'name.en')}
            onChange={(v) => onChange('ceremonyVenue.name.en', v)}
            source={getSafeValue(ceremonyVenue, 'name.es')}
            metaKey="ceremonyVenue|name"
            placeholder="Sacred Heart Church"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Dirección
            </label>
            <input
              type="text"
              value={getSafeValue(ceremonyVenue, 'address')}
              onChange={(e) => onChange('ceremonyVenue.address', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Calle de los Santos 456, Ciudad, Estado 12345"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              URL de Google Maps
            </label>
            <input
              type="url"
              value={getSafeValue(ceremonyVenue, 'mapsUrl')}
              onChange={(e) => onChange('ceremonyVenue.mapsUrl', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="https://maps.google.com/..."
            />
          </div>
        </div>
      </div>

      {/* Lugar de recepción */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Recepción</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Nombre en Español
            </label>
            <input
              type="text"
              value={getSafeValue(receptionVenue, 'name.es')}
              onChange={(e) => onChange('receptionVenue.name.es', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Jardines del Edén"
            />
          </div>
          <EnField
            label="Nombre en Inglés"
            value={getSafeValue(receptionVenue, 'name.en')}
            onChange={(v) => onChange('receptionVenue.name.en', v)}
            source={getSafeValue(receptionVenue, 'name.es')}
            metaKey="receptionVenue|name"
            placeholder="Eden Gardens"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Dirección
            </label>
            <input
              type="text"
              value={getSafeValue(receptionVenue, 'address')}
              onChange={(e) => onChange('receptionVenue.address', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Av. Principal 123, Ciudad, Estado 12345"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              URL de Google Maps
            </label>
            <input
              type="url"
              value={getSafeValue(receptionVenue, 'mapsUrl')}
              onChange={(e) => onChange('receptionVenue.mapsUrl', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="https://maps.google.com/..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

interface TimelineSuggestion {
  time: string;
  title: { es: string; en: string };
  description: { es: string; en: string };
  icon: string;
}

function TimelineSection({
  data,
  onChange,
  ceremonyTime,
  ceremony,
  reception,
}: SectionProps & { ceremonyTime: string; ceremony: VenueInfo; reception: VenueInfo }) {
  const ai = useEditorAi();
  // Asegurar que data sea siempre un array
  const timelineData = Array.isArray(data) ? data : [];

  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const suggestLimitReached = ai.remaining('timelineSuggest') <= 0;
  const [suggestions, setSuggestions] = useState<TimelineSuggestion[]>([]);

  const handleSuggest = async () => {
    setSuggestLoading(true);
    setSuggestError(null);
    try {
      const { status, data: json } = await postAi(ai, '/api/ai/timeline-suggest', {
        weddingId: ai.weddingId,
        ceremonyTime,
        ceremony,
        reception,
        withEnglish: ai.hasEnglish,
        existingEvents: timelineData.map((e: { time?: string }) => ({ time: e.time || '', title: getSafeValue(e as Record<string, unknown>, 'title.es') })),
      });
      if (status === 429) {
        setSuggestError(AI_TEXT.LIMIT_TEXT);
        return;
      }
      if (status !== 200) throw new Error('request failed');
      track('ai_used', { feature: 'suggest' });
      setSuggestions(Array.isArray(json.events) ? (json.events as TimelineSuggestion[]) : []);
    } catch {
      setSuggestError(AI_TEXT.ERROR_TEXT);
    } finally {
      setSuggestLoading(false);
    }
  };

  const toEvent = (event: TimelineSuggestion, index: number) => ({
    id: `event-${Date.now()}-${index}`,
    time: event.time,
    title: event.title,
    description: event.description,
    icon: event.icon,
  });

  // Los eventos sugeridos se insertan en su lugar por hora, no al final.
  const byTime = (list: { time?: string }[]) => [...list].sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));

  const acceptSuggestion = (index: number) => {
    onChange('timeline', byTime([...timelineData, toEvent(suggestions[index], index)]));
    setSuggestions((prev) => prev.filter((_, i) => i !== index));
  };

  const discardSuggestion = (index: number) => {
    setSuggestions((prev) => prev.filter((_, i) => i !== index));
  };

  const acceptAllSuggestions = () => {
    onChange('timeline', byTime([...timelineData, ...suggestions.map(toEvent)]));
    setSuggestions([]);
  };

  const discardAllSuggestions = () => setSuggestions([]);

  const addTimelineEvent = () => {
    const newEvent = {
      id: `event-${Date.now()}`,
      time: '16:00',
      title: { es: '', en: '' },
      description: { es: '', en: '' },
      icon: 'MapPin'
    };
    const newTimelineData = [...timelineData, newEvent];
    onChange('timeline', newTimelineData);
  };

  const removeTimelineEvent = (index: number) => {
    const newData = [...timelineData];
    newData.splice(index, 1);
    onChange('timeline', newData);
  };

  const updateTimelineEvent = (index: number, field: string, value: string | number | boolean | object | null) => {
    const newData = [...timelineData];
    const keys = field.split('.');
    let current = newData[index];
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    onChange('timeline', newData);
  };

  const iconOptions = [
    'MapPin', 'Heart', 'Music', 'Utensils', 'Users', 'Wine', 'Clock', 'Star', 'Gift'
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-[26px] text-[#0A0A0A]" style={displayFont}>Cronograma del Evento</h2>
        <AiButton onClick={handleSuggest} disabled={suggestLoading || suggestLimitReached}>
          <Sparkles className="h-3.5 w-3.5" />
          {suggestLoading
            ? 'Generando...'
            : suggestLimitReached
              ? 'Ya usaste tus 5 generaciones para esto'
              : `Sugerir itinerario con IA${usageHint(ai, 'timelineSuggest')}`}
        </AiButton>
      </div>

      {suggestError && <p className="text-[13px] font-semibold text-[#B91C1C]">{suggestError}</p>}

      {suggestLoading && <div className="h-28 rounded-xl ai-field-loading" />}

      {(suggestions.length > 0 || suggestLoading) && (
        <div className="flex items-start gap-2.5 bg-[#F5F3FF] border border-[rgba(109,40,217,0.25)] rounded-[10px] px-3.5 py-3 text-[13px] leading-relaxed text-[#4C1D95]">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#6D28D9]" />
          <span className="flex-1">
            <strong className="font-semibold">Basado en tu información:</strong> hora del evento {ceremonyTime || 'sin definir'}
            {(ceremony.name || ceremony.address) && <> · ceremonia en {ceremony.name || ceremony.address}</>}
            {(reception.name || reception.address) && <> · recepción en {[reception.name, reception.address].filter(Boolean).join(', ')}</>}.
          </span>
          <button type="button" onClick={() => ai.goToTab('event')} className="font-semibold text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap">
            Editar en Evento
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="bg-[#F5F3FF] border border-[rgba(109,40,217,0.2)] rounded-xl p-3 sm:p-4 lg:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#6D28D9]">Itinerario sugerido</h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={acceptAllSuggestions}
                className="text-[12px] font-semibold text-white bg-[#6D28D9] hover:bg-[#5B21B6] px-3 py-1.5 rounded-full transition-colors"
              >
                Agregar todas
              </button>
              <button
                type="button"
                onClick={discardAllSuggestions}
                className="text-[12px] font-semibold text-[#6D28D9] border border-[rgba(109,40,217,0.3)] hover:bg-white px-3 py-1.5 rounded-full transition-colors"
              >
                Descartar todas
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {suggestions.map((event, index) => (
              <div
                key={`${event.time}-${index}`}
                className="bg-white rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-[rgba(109,40,217,0.15)]"
              >
                <div>
                  <div className="text-[12px] font-semibold text-[#6D28D9]">{event.time} · {event.icon}</div>
                  <div className="text-sm font-semibold text-[#0A0A0A]">{event.title.es}</div>
                  <div className="text-[13px] text-[#3F3F46]">{event.description.es}</div>
                  {event.title.en && (
                    <div className="text-[12px] text-[#71717A]">
                      <span className="font-semibold">EN</span> {event.title.en} · {event.description.en}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => acceptSuggestion(index)}
                    className="text-[12px] font-semibold text-white bg-[#6D28D9] hover:bg-[#5B21B6] px-3 py-1.5 rounded-full transition-colors"
                  >
                    Agregar
                  </button>
                  <button
                    type="button"
                    onClick={() => discardSuggestion(index)}
                    className="text-[12px] font-semibold text-[#71717A] border border-[rgba(0,0,0,0.14)] hover:bg-[#FAFAFA] px-3 py-1.5 rounded-full transition-colors"
                  >
                    Descartar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {timelineData.map((event: {id: string; title?: {es: string; en: string}; time?: string; description?: {es: string; en: string}; icon?: string}, index: number) => (
          <div key={event.id} className="bg-[#FAFAFA] p-3 sm:p-4 lg:p-6 rounded-xl border border-[rgba(0,0,0,0.08)]">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
              <h3 className="text-base font-semibold text-[#0A0A0A]">Evento #{index + 1}</h3>
              <button
                onClick={() => removeTimelineEvent(index)}
                className="self-start sm:self-center text-[#B91C1C] hover:text-[#7F1D1D] text-sm font-semibold px-3 py-1 border border-[rgba(185,28,28,0.3)] rounded-full hover:bg-[rgba(185,28,28,0.06)] transition-colors"
              >
                Eliminar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                  Hora
                </label>
                <input
                  type="time"
                  value={event.time}
                  onChange={(e) => updateTimelineEvent(index, 'time', e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                  Icono
                </label>
                <select
                  value={event.icon}
                  onChange={(e) => updateTimelineEvent(index, 'icon', e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                >
                  {iconOptions.map((icon) => (
                    <option key={icon} value={icon}>{icon}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                  Título (Español)
                </label>
                <input
                  type="text"
                  value={getSafeValue(event, 'title.es')}
                  onChange={(e) => updateTimelineEvent(index, 'title.es', e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                />
              </div>
              <EnField
                size="sm"
                label="Título (Inglés)"
                value={getSafeValue(event, 'title.en')}
                onChange={(v) => updateTimelineEvent(index, 'title.en', v)}
                source={getSafeValue(event, 'title.es')}
                metaKey={`timeline|${event.id}|title`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                  Descripción (Español)
                </label>
                <textarea
                  rows={2}
                  value={getSafeValue(event, 'description.es')}
                  onChange={(e) => updateTimelineEvent(index, 'description.es', e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                />
              </div>
              <EnField
                size="sm"
                rows={2}
                label="Descripción (Inglés)"
                value={getSafeValue(event, 'description.en')}
                onChange={(v) => updateTimelineEvent(index, 'description.en', v)}
                source={getSafeValue(event, 'description.es')}
                metaKey={`timeline|${event.id}|description`}
              />
            </div>
          </div>
        ))}

        {timelineData.length === 0 ? (
          <div className="text-center py-8 text-[#71717A]">
            <p className="mb-4">No hay eventos en el cronograma</p>
            <p className="text-sm mb-6">Crea el primer evento para comenzar a construir tu cronograma</p>
          </div>
        ) : null}

        {/* Botón para agregar evento - siempre visible */}
        <div className="text-center pt-4 border-t border-[rgba(0,0,0,0.08)] mt-6">
          <button
            type="button"
            onClick={addTimelineEvent}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#AE5730] text-white rounded-full hover:bg-[#8F4524] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.15)] focus:ring-offset-2 transition-colors text-sm font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-pointer"
          >
            + {timelineData.length === 0 ? 'Agregar Primer Evento' : 'Agregar Evento'}
          </button>
        </div>
      </div>
    </div>
  );
}

function venuesLabel(ceremony: VenueInfo, reception: VenueInfo): string {
  return [ceremony.name || ceremony.address, reception.name || reception.address].filter(Boolean).join(' y ');
}

function AccommodationSection({
  data,
  onChange,
  ceremony,
  reception,
}: SectionProps & { ceremony: VenueInfo; reception: VenueInfo }) {
  const hotelsData = Array.isArray(data?.hotels) ? data.hotels : [];

  const addHotel = () => {
    const newHotel = {
      id: `hotel-${Date.now()}`,
      name: '',
      description: { es: '', en: '' },
      mapsUrl: ''
    };
    const newHotelsData = [...hotelsData, newHotel];
    onChange('hotels', newHotelsData);
  };

  const removeHotel = (index: number) => {
    const newData = [...hotelsData];
    newData.splice(index, 1);
    onChange('hotels', newData);
  };

  const updateHotel = (index: number, field: string, value: string | number | boolean | object | null) => {
    const newData = [...hotelsData];
    newData[index] = { ...newData[index], [field]: value };
    onChange('hotels', newData);
  };

  const suggest = useAiPlaceSuggestions({
    endpoint: '/api/ai/hotels-suggest',
    usageKey: 'hotelsSuggest',
    idPrefix: 'hotel',
    buttonLabel: 'Sugerir hoteles con IA',
    heading: 'Hoteles sugeridos',
    subtitle: `Cerca de ${venuesLabel(ceremony, reception)}`,
    helpText: 'Agrega la dirección de la ceremonia o de la recepción para recibir sugerencias de hoteles con IA.',
    existingNames: hotelsData.map((h: { name?: string }) => h.name || ''),
    ceremony,
    reception,
    onAdd: (items) => onChange('hotels', [...hotelsData, ...items]),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-[26px] text-[#0A0A0A]" style={displayFont}>Hoteles Recomendados</h2>
        <div className="flex flex-wrap items-center gap-2">
          {suggest.button}
          <button
            onClick={addHotel}
            className="bg-[#AE5730] text-white px-4 py-2 rounded-full hover:bg-[#8F4524] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.15)] focus:ring-offset-2 transition-colors text-sm font-semibold"
          >
            + Agregar Hotel
          </button>
        </div>
      </div>

      {suggest.panel}

      <div className="space-y-4">
        {hotelsData.map((hotel: {id: string; name?: string; description?: string | { es: string; en: string }; mapsUrl?: string}, index: number) => {
          const descriptionEs = typeof hotel.description === 'object' ? hotel.description?.es || '' : hotel.description || '';
          const descriptionEn = typeof hotel.description === 'object' ? hotel.description?.en || '' : '';

          return (
            <div key={hotel.id} className="bg-[#FAFAFA] p-3 sm:p-4 lg:p-6 rounded-xl border border-[rgba(0,0,0,0.08)]">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <h3 className="text-base font-semibold text-[#0A0A0A]">Hotel #{index + 1}</h3>
                <button
                  onClick={() => removeHotel(index)}
                  className="self-start sm:self-center text-[#B91C1C] hover:text-[#7F1D1D] text-sm font-semibold px-3 py-1 border border-[rgba(185,28,28,0.3)] rounded-full hover:bg-[rgba(185,28,28,0.06)] transition-colors"
                >
                  Eliminar
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                    Nombre del Hotel
                  </label>
                  <input
                    type="text"
                    value={hotel.name || ''}
                    onChange={(e) => updateHotel(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                    placeholder="Hotel Boutique Plaza"
                  />
                </div>

                {/* Descripción en Español */}
                <div>
                  <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                    Descripción (Español)
                  </label>
                  <textarea
                    rows={3}
                    value={descriptionEs}
                    onChange={(e) => updateHotel(index, 'description', {
                      es: e.target.value,
                      en: descriptionEn
                    })}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                    placeholder="Descripción del hotel en español..."
                  />
                </div>

                {/* Descripción en Inglés */}
                <EnField
                  size="sm"
                  rows={3}
                  label="Descripción (English)"
                  value={descriptionEn}
                  onChange={(v) => updateHotel(index, 'description', { es: descriptionEs, en: v })}
                  source={descriptionEs}
                  metaKey={`hotels|${hotel.id}|description`}
                  placeholder="Hotel description in English..."
                />

                <div>
                  <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                    URL de Google Maps
                  </label>
                  <input
                    type="url"
                    value={hotel.mapsUrl || ''}
                    onChange={(e) => updateHotel(index, 'mapsUrl', e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                    placeholder="https://maps.google.com/..."
                  />
                </div>
              </div>
            </div>
          );
        })}

        {hotelsData.length === 0 && (
          <div className="text-center py-8 text-[#71717A]">
            <p className="mb-4">No hay hoteles agregados</p>
            <p className="text-sm">Agrega el primer hotel para comenzar</p>
          </div>
        )}
      </div>
    </div>
  );
}

function RecommendedPlacesSection({
  data,
  onChange,
  ceremony,
  reception,
}: SectionProps & { ceremony: VenueInfo; reception: VenueInfo }) {
  const ai = useEditorAi();
  const placesData = Array.isArray(data?.recommendedPlaces) ? data.recommendedPlaces : [];
  const hotelsData = Array.isArray(data?.hotels) ? data.hotels : [];

  const [placeGenerateLoading, setPlaceGenerateLoading] = useState<Record<string, boolean>>({});
  const [placeGenerateError, setPlaceGenerateError] = useState<Record<string, string>>({});

  const addPlace = () => {
    const newPlace = {
      id: `place-${Date.now()}`,
      name: '',
      description: { es: '', en: '' },
      mapsUrl: ''
    };
    const newPlacesData = [...placesData, newPlace];
    onChange('recommendedPlaces', newPlacesData);
  };

  const removePlace = (index: number) => {
    const newData = [...placesData];
    newData.splice(index, 1);
    onChange('recommendedPlaces', newData);
  };

  const updatePlace = (index: number, field: string, value: string | number | boolean | object | null) => {
    const newData = [...placesData];
    newData[index] = { ...newData[index], [field]: value };
    onChange('recommendedPlaces', newData);
  };

  const handleGeneratePlaceDescription = async (placeId: string, placeName: string, index: number) => {
    setPlaceGenerateLoading((prev) => ({ ...prev, [placeId]: true }));
    setPlaceGenerateError((prev) => ({ ...prev, [placeId]: '' }));
    const result = await requestDraft(ai, '/api/ai/place-description', {
      weddingId: ai.weddingId,
      placeId,
      placeName,
      withEnglish: ai.hasEnglish,
    });
    if (result.ok) {
      track('ai_used', { feature: 'place_description' });
      const currentDescription = placesData[index]?.description;
      const currentEn = typeof currentDescription === 'object' ? currentDescription?.en || '' : '';
      const useEn = ai.hasEnglish && result.en;
      updatePlace(index, 'description', { es: result.es, en: useEn ? result.en : currentEn });
      if (useEn) ai.setMeta(`places|${placeId}|description`, result.es);
    } else if (result.limit) {
      setPlaceGenerateError((prev) => ({ ...prev, [placeId]: AI_TEXT.LIMIT_TEXT }));
    } else {
      setPlaceGenerateError((prev) => ({ ...prev, [placeId]: AI_TEXT.ERROR_TEXT }));
    }
    setPlaceGenerateLoading((prev) => ({ ...prev, [placeId]: false }));
  };

  const suggest = useAiPlaceSuggestions({
    endpoint: '/api/ai/places-suggest',
    usageKey: 'placesSuggest',
    idPrefix: 'place',
    buttonLabel: 'Sugerir lugares con IA',
    heading: 'Lugares sugeridos',
    subtitle: 'Para visitar cerca de la boda. Los hoteles van en su propia sección.',
    helpText: 'Agrega la dirección de la ceremonia o de la recepción para recibir sugerencias de lugares con IA.',
    existingNames: [
      ...placesData.map((p: { name?: string }) => p.name || ''),
      ...hotelsData.map((h: { name?: string }) => h.name || ''),
    ],
    ceremony,
    reception,
    onAdd: (items) => onChange('recommendedPlaces', [...placesData, ...items]),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-[26px] text-[#0A0A0A]" style={displayFont}>Lugares Recomendados</h2>
        <div className="flex flex-wrap items-center gap-2">
          {suggest.button}
          <button
            onClick={addPlace}
            className="bg-[#AE5730] text-white px-4 py-2 rounded-full hover:bg-[#8F4524] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.15)] focus:ring-offset-2 transition-colors text-sm font-semibold"
          >
            + Agregar Lugar
          </button>
        </div>
      </div>

      {suggest.panel}

      <div className="space-y-4">
        {placesData.map((place: {id: string; name?: string; description?: string | { es: string; en: string }; mapsUrl?: string}, index: number) => {
          const descriptionEs = typeof place.description === 'object' ? place.description?.es || '' : place.description || '';
          const descriptionEn = typeof place.description === 'object' ? place.description?.en || '' : '';

          return (
            <div key={place.id} className="bg-[#FAFAFA] p-3 sm:p-4 lg:p-6 rounded-xl border border-[rgba(0,0,0,0.08)]">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <h3 className="text-base font-semibold text-[#0A0A0A]">Lugar #{index + 1}</h3>
                <button
                  onClick={() => removePlace(index)}
                  className="self-start sm:self-center text-[#B91C1C] hover:text-[#7F1D1D] text-sm font-semibold px-3 py-1 border border-[rgba(185,28,28,0.3)] rounded-full hover:bg-[rgba(185,28,28,0.06)] transition-colors"
                >
                  Eliminar
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                    Nombre del Lugar
                  </label>
                  <input
                    type="text"
                    value={place.name || ''}
                    onChange={(e) => updatePlace(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                    placeholder="Restaurante La Terraza"
                  />
                </div>

                {/* Descripción en Español */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="block text-[13px] font-semibold text-[#27272A]">
                      Descripción (Español)
                    </label>
                    <AiButton
                      onClick={() => handleGeneratePlaceDescription(place.id, place.name || '', index)}
                      disabled={!!placeGenerateLoading[place.id] || ai.remaining(`placeGenerate.${place.id}`) <= 0}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {placeGenerateLoading[place.id]
                        ? 'Redactando...'
                        : ai.remaining(`placeGenerate.${place.id}`) <= 0
                          ? 'Ya usaste tus 5 generaciones para esto'
                          : `Redactar con IA${usageHint(ai, `placeGenerate.${place.id}`)}`}
                    </AiButton>
                  </div>
                  <textarea
                    rows={3}
                    value={descriptionEs}
                    onChange={(e) => updatePlace(index, 'description', {
                      es: e.target.value,
                      en: descriptionEn
                    })}
                    readOnly={!!placeGenerateLoading[place.id]}
                    className={`w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] ${placeGenerateLoading[place.id] ? 'ai-field-loading' : ''}`}
                    placeholder="Descripción del lugar en español..."
                  />
                  {placeGenerateError[place.id] && (
                    <p className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">{placeGenerateError[place.id]}</p>
                  )}
                </div>

                {/* Descripción en Inglés */}
                <EnField
                  size="sm"
                  rows={3}
                  label="Descripción (English)"
                  value={descriptionEn}
                  onChange={(v) => updatePlace(index, 'description', { es: descriptionEs, en: v })}
                  source={descriptionEs}
                  metaKey={`places|${place.id}|description`}
                  placeholder="Place description in English..."
                />

                <div>
                  <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                    URL de Google Maps
                  </label>
                  <input
                    type="url"
                    value={place.mapsUrl || ''}
                    onChange={(e) => updatePlace(index, 'mapsUrl', e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                    placeholder="https://maps.google.com/..."
                  />
                </div>
              </div>
            </div>
          );
        })}

        {placesData.length === 0 && (
          <div className="text-center py-8 text-[#71717A]">
            <p className="mb-4">No hay lugares agregados</p>
            <p className="text-sm">Agrega el primer lugar para comenzar</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Spec 39 — textos de ejemplo de Regalos por tipo de evento. Boda: los de siempre.
const GIFTS_PLACEHOLDERS = {
  wedding: {
    message: 'Tu presencia es nuestro regalo más valioso, pero si deseas hacernos un obsequio, hemos preparado algunas opciones:',
    messageEn: 'Your presence is our most valuable gift, but if you wish to give us a present, we have prepared some options:',
    registry: 'Mesa de regalos con todo lo que necesitamos para nuestro hogar',
    registryEn: 'Gift registry with everything we need for our home',
    bank: 'También puedes contribuir directamente a nuestra cuenta bancaria',
    bankEn: 'You can also contribute directly to our bank account',
  },
  xv: {
    message: 'Tu presencia es mi mejor regalo, pero si quieres tener un detalle conmigo, aquí van algunas opciones:',
    messageEn: 'Your presence is my best gift, but if you would like to give me something, here are a few options:',
    registry: 'Mesa de regalos con algunas cosas que me encantarían para esta nueva etapa',
    registryEn: 'Gift registry with a few things I would love for this new chapter',
    bank: 'También puedes hacerme un regalo directo a mi cuenta bancaria',
    bankEn: 'You can also send your gift directly to my bank account',
  },
};

function GiftsSection({ data, onChange, isXv = false }: SectionProps & { isXv?: boolean }) {
  // Spec 39 — en XV los ejemplos hablan en primera persona (la quinceañera); en boda, los de siempre.
  const ph = isXv ? GIFTS_PLACEHOLDERS.xv : GIFTS_PLACEHOLDERS.wedding;
  const giftRegistryData = (data && typeof data === 'object' && 'giftRegistry' in data && data.giftRegistry) 
    ? data.giftRegistry as {enabled: boolean; message: string | { es: string; en: string }; registries: unknown[]; bankAccount: unknown}
    : { enabled: false, message: { es: '', en: '' }, registries: [], bankAccount: null };

  const addRegistry = () => {
    const newRegistry = {
      id: `registry-${Date.now()}`,
      name: '',
      description: { es: '', en: '' },
      url: ''
    };
    const newRegistries = [...giftRegistryData.registries, newRegistry];
    onChange('giftRegistry.registries', newRegistries);
  };

  const removeRegistry = (index: number) => {
    const newRegistries = [...giftRegistryData.registries];
    newRegistries.splice(index, 1);
    onChange('giftRegistry.registries', newRegistries);
  };

  const updateRegistry = (index: number, field: string, value: string | number | boolean | object | null) => {
    const newRegistries = [...giftRegistryData.registries];
    const currentItem = newRegistries[index] as Record<string, unknown> || {};
    newRegistries[index] = { ...currentItem, [field]: value };
    onChange('giftRegistry.registries', newRegistries);
  };

  const updateBankAccount = (field: string, value: string | number | boolean | object | null) => {
    const bankAccount = giftRegistryData.bankAccount as Record<string, unknown> || {};
    onChange('giftRegistry.bankAccount', { ...bankAccount, [field]: value });
  };

  const enableBankAccount = (enabled: boolean) => {
    if (enabled) {
      onChange('giftRegistry.bankAccount', {
        bankName: '',
        accountName: '',
        accountNumber: '',
        clabe: '',
        description: { es: '', en: '' }
      });
    } else {
      onChange('giftRegistry.bankAccount', null);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Mesa de Regalos</h2>
      
      {/* Habilitar mesa de regalos */}
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="gift-registry-enabled"
            checked={giftRegistryData.enabled}
            onChange={(e) => onChange('giftRegistry.enabled', e.target.checked)}
            className="h-4 w-4 accent-[#111111] border-[rgba(0,0,0,0.2)] rounded"
          />
          <label htmlFor="gift-registry-enabled" className="ml-2 block text-sm font-semibold text-[#0A0A0A]">
            Habilitar mesa de regalos
          </label>
        </div>

        {giftRegistryData.enabled && (
          <>
            {/* Mensaje bilingüe */}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                  Mensaje para los invitados (Español)
                </label>
                <textarea
                  rows={3}
                  value={typeof giftRegistryData.message === 'object' ? giftRegistryData.message?.es || '' : giftRegistryData.message || ''}
                  onChange={(e) => {
                    const currentMessage = typeof giftRegistryData.message === 'object' ? giftRegistryData.message : { es: giftRegistryData.message || '', en: '' };
                    onChange('giftRegistry.message', { ...currentMessage, es: e.target.value });
                  }}
                  className="w-full px-3 py-2 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
                  placeholder={ph.message}
                />
              </div>
              <EnField
                rows={3}
                size="sm"
                label="Mensaje para los invitados (English)"
                value={typeof giftRegistryData.message === 'object' ? giftRegistryData.message?.en || '' : ''}
                onChange={(v) => {
                  const currentMessage = typeof giftRegistryData.message === 'object' ? giftRegistryData.message : { es: giftRegistryData.message || '', en: '' };
                  onChange('giftRegistry.message', { ...currentMessage, en: v });
                }}
                source={typeof giftRegistryData.message === 'object' ? giftRegistryData.message?.es || '' : giftRegistryData.message || ''}
                metaKey="gifts|message"
                placeholder={ph.messageEn}
              />
            </div>

            {/* Lista de registros */}
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h3 className="text-base font-semibold text-[#0A0A0A]">Tiendas de Regalos</h3>
                <button
                  onClick={addRegistry}
                  className="bg-[#AE5730] text-white px-4 py-2 rounded-full hover:bg-[#8F4524] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.15)] focus:ring-offset-2 transition-colors text-sm font-semibold"
                >
                  + Agregar Tienda
                </button>
              </div>

              <div className="space-y-4">
                {(giftRegistryData.registries as {id: string; name?: string; url?: string; description?: string | { es: string; en: string }}[]).map((registry, index: number) => {
                  const descriptionEs = typeof registry.description === 'object' ? registry.description?.es || '' : registry.description || '';
                  const descriptionEn = typeof registry.description === 'object' ? registry.description?.en || '' : '';
                  
                  return (
                    <div key={registry.id} className="bg-[#FAFAFA] p-3 sm:p-4 lg:p-6 rounded-xl border border-[rgba(0,0,0,0.08)]">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                        <h4 className="text-base font-semibold text-[#0A0A0A]">Tienda #{index + 1}</h4>
                        <button
                          onClick={() => removeRegistry(index)}
                          className="self-start sm:self-center text-[#B91C1C] hover:text-[#7F1D1D] text-sm font-semibold px-3 py-1 border border-[rgba(185,28,28,0.3)] rounded-full hover:bg-[rgba(185,28,28,0.06)] transition-colors"
                        >
                          Eliminar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                            Nombre de la Tienda
                          </label>
                          <input
                            type="text"
                            value={registry.name || ''}
                            onChange={(e) => updateRegistry(index, 'name', e.target.value)}
                            className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                            placeholder="Liverpool, El Palacio de Hierro, Amazon..."
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                            URL de la Mesa de Regalos
                          </label>
                          <input
                            type="url"
                            value={registry.url || ''}
                            onChange={(e) => updateRegistry(index, 'url', e.target.value)}
                            className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                            placeholder="https://mesaderegalos.liverpool.com.mx/..."
                          />
                        </div>
                        
                        {/* Descripción en Español */}
                        <div className="md:col-span-2">
                          <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                            Descripción (Español)
                          </label>
                          <textarea
                            rows={2}
                            value={descriptionEs}
                            onChange={(e) => updateRegistry(index, 'description', { 
                              es: e.target.value, 
                              en: descriptionEn 
                            })}
                            className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                            placeholder={ph.registry}
                          />
                        </div>
                        
                        {/* Descripción en Inglés */}
                        <div className="md:col-span-2">
                          <EnField
                            rows={2}
                            size="sm"
                            label="Descripción (English)"
                            value={descriptionEn}
                            onChange={(v) => updateRegistry(index, 'description', { es: descriptionEs, en: v })}
                            source={descriptionEs}
                            metaKey={`registries|${registry.id}|description`}
                            placeholder={ph.registryEn}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {giftRegistryData.registries.length === 0 && (
                  <div className="text-center py-8 text-[#71717A]">
                    <p className="mb-4">No hay tiendas agregadas</p>
                    <p className="text-sm">Agrega la primera tienda para comenzar tu mesa de regalos</p>
                  </div>
                )}
              </div>
            </div>

            {/* Cuenta Bancaria */}
            <div className="space-y-4 sm:space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="bank-account-enabled"
                  checked={!!giftRegistryData.bankAccount}
                  onChange={(e) => enableBankAccount(e.target.checked)}
                  className="h-4 w-4 accent-[#111111] border-[rgba(0,0,0,0.2)] rounded"
                />
                <label htmlFor="bank-account-enabled" className="ml-2 block text-sm font-semibold text-[#0A0A0A]">
                  Agregar cuenta bancaria
                </label>
              </div>

              {!!giftRegistryData.bankAccount && (
                <div className="bg-[#FAFAFA] p-3 sm:p-4 lg:p-6 rounded-xl border border-[rgba(0,0,0,0.08)]">
                  <h4 className="text-base font-semibold text-[#0A0A0A] mb-4">Información Bancaria</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                        Nombre del Banco
                      </label>
                      <input
                        type="text"
                        value={getSafeValue(giftRegistryData.bankAccount as Record<string, unknown>, 'bankName')}
                        onChange={(e) => updateBankAccount('bankName', e.target.value)}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                        placeholder="Banco BBVA, Santander, Banorte..."
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                        Titular de la Cuenta
                      </label>
                      <input
                        type="text"
                        value={getSafeValue(giftRegistryData.bankAccount as Record<string, unknown>, 'accountName')}
                        onChange={(e) => updateBankAccount('accountName', e.target.value)}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                        placeholder="Nombre completo del titular"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                        Número de Cuenta
                      </label>
                      <input
                        type="text"
                        value={getSafeValue(giftRegistryData.bankAccount as Record<string, unknown>, 'accountNumber')}
                        onChange={(e) => updateBankAccount('accountNumber', e.target.value)}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                        placeholder="1234567890"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                        CLABE Interbancaria
                      </label>
                      <input
                        type="text"
                        value={getSafeValue(giftRegistryData.bankAccount as Record<string, unknown>, 'clabe')}
                        onChange={(e) => updateBankAccount('clabe', e.target.value)}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                        placeholder="012345678901234567"
                        maxLength={18}
                      />
                    </div>
                    {/* Descripción en Español */}
                    <div className="md:col-span-2">
                      <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                        Descripción (Español)
                      </label>
                      <textarea
                        rows={2}
                        value={(() => {
                          const bankAccount = giftRegistryData.bankAccount as Record<string, unknown>;
                          const description = bankAccount?.description;
                          return typeof description === 'object' && description ? (description as {es: string; en: string}).es || '' : typeof description === 'string' ? description : '';
                        })()}
                        onChange={(e) => {
                          const bankAccount = giftRegistryData.bankAccount as Record<string, unknown>;
                          const currentDescription = typeof bankAccount?.description === 'object' ? bankAccount.description as {es: string; en: string} : { es: bankAccount?.description as string || '', en: '' };
                          updateBankAccount('description', { ...currentDescription, es: e.target.value });
                        }}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
                        placeholder={ph.bank}
                      />
                    </div>
                    
                    {/* Descripción en Inglés */}
                    <div className="md:col-span-2">
                      <EnField
                        rows={2}
                        size="sm"
                        label="Descripción (English)"
                        value={(() => {
                          const description = (giftRegistryData.bankAccount as Record<string, unknown>)?.description;
                          return typeof description === 'object' && description ? (description as {es: string; en: string}).en || '' : '';
                        })()}
                        onChange={(v) => {
                          const bankAccount = giftRegistryData.bankAccount as Record<string, unknown>;
                          const currentDescription = typeof bankAccount?.description === 'object' ? bankAccount.description as {es: string; en: string} : { es: bankAccount?.description as string || '', en: '' };
                          updateBankAccount('description', { ...currentDescription, en: v });
                        }}
                        source={(() => {
                          const description = (giftRegistryData.bankAccount as Record<string, unknown>)?.description;
                          return typeof description === 'object' && description ? (description as {es: string; en: string}).es || '' : typeof description === 'string' ? description : '';
                        })()}
                        metaKey="bank|description"
                        placeholder={ph.bankEn}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SocialSection({ data, onChange }: SectionProps) {
  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>Redes Sociales</h2>
      
      {/* Hashtag de la boda */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Hashtag de la Boda</h3>
        <div>
          <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
            Hashtag Principal
          </label>
          <input
            type="text"
            value={getSafeValue(data, 'hashtag')}
            onChange={(e) => onChange('hashtag', e.target.value)}
            className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
            placeholder="#MariaYCarlos2025"
          />
          <p className="text-sm text-[#71717A] mt-2">
            Este hashtag aparecerá en la invitación para que los invitados lo usen en redes sociales
          </p>
        </div>
      </div>

      {/* Redes sociales de la pareja */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Redes Sociales de la Pareja</h3>
        
        {/* Instagram de la novia */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Instagram de la Novia
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'bride.instagram')}
              onChange={(e) => onChange('bride.instagram', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="@maria_gonzalez"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Instagram del Novio
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'groom.instagram')}
              onChange={(e) => onChange('groom.instagram', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="@carlos_lopez"
            />
          </div>
        </div>

        {/* Facebook de la pareja */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Facebook de la Novia
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'bride.facebook')}
              onChange={(e) => onChange('bride.facebook', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Maria Gonzalez"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
              Facebook del Novio
            </label>
            <input
              type="text"
              value={getSafeValue(data, 'groom.facebook')}
              onChange={(e) => onChange('groom.facebook', e.target.value)}
              className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
              placeholder="Carlos Lopez"
            />
          </div>
        </div>
      </div>

      {/* Email de contacto */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Contacto</h3>
        <div>
          <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
            Email de la Pareja
          </label>
          <input
            type="email"
            value={getSafeValue(data, 'coupleEmail')}
            onChange={(e) => onChange('coupleEmail', e.target.value)}
            className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
            placeholder="maria.carlos@ejemplo.com"
          />
          <p className="text-sm text-[#71717A] mt-2">
            Email de contacto para preguntas sobre la boda
          </p>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ data, onChange, title = 'Solo adultos', isXv = false }: SectionProps & { title?: string; isXv?: boolean }) {
  const adultOnlyData = (data && typeof data === 'object' && 'adultOnlyEvent' in data && data.adultOnlyEvent) 
    ? data.adultOnlyEvent as {enabled: boolean; message: string | { es: string; en: string }}
    : { enabled: false, message: { es: '', en: '' } };

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-[26px] text-[#0A0A0A] mb-6" style={displayFont}>{title}</h2>
      
      {/* Evento solo para adultos */}
      <div className="space-y-4 sm:space-y-6">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] border-b border-[rgba(0,0,0,0.08)] pb-2">Evento Solo para Adultos</h3>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            id="adult-only-enabled"
            checked={adultOnlyData.enabled}
            onChange={(e) => onChange('adultOnlyEvent.enabled', e.target.checked)}
            className="h-4 w-4 accent-[#111111] border-[rgba(0,0,0,0.2)] rounded"
          />
          <label htmlFor="adult-only-enabled" className="ml-2 block text-sm font-semibold text-[#0A0A0A]">
            Este evento es solo para adultos
          </label>
        </div>

        {adultOnlyData.enabled && (
          <div className="space-y-4">
            {/* Mensaje en Español */}
            <div>
              <label className="block text-[13px] font-semibold text-[#27272A] mb-2">
                Mensaje para los invitados (Español)
              </label>
              <textarea
                rows={4}
                value={typeof adultOnlyData.message === 'object' ? adultOnlyData.message?.es || '' : adultOnlyData.message || ''}
                onChange={(e) => {
                  const currentMessage = typeof adultOnlyData.message === 'object' ? adultOnlyData.message : { es: adultOnlyData.message || '', en: '' };
                  onChange('adultOnlyEvent.message', { ...currentMessage, es: e.target.value });
                }}
                className="w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors"
                placeholder={isXv ? 'Aunque quiero mucho a los pequeños de la familia, decidí que mi celebración sea solo para adultos. Espero que puedan acompañarme en esta noche especial.' : 'Aunque adoramos a los pequeños de la familia, hemos decidido que nuestra celebración sea solo para adultos. Esperamos que puedan acompañarnos en esta noche especial.'}
              />
            </div>
            
            {/* Mensaje en Inglés */}
            <EnField
                rows={4}
                label="Mensaje para los invitados (English)"
                value={typeof adultOnlyData.message === 'object' ? adultOnlyData.message?.en || '' : ''}
                onChange={(v) => {
                  const currentMessage = typeof adultOnlyData.message === 'object' ? adultOnlyData.message : { es: adultOnlyData.message || '', en: '' };
                  onChange('adultOnlyEvent.message', { ...currentMessage, en: v });
                }}
                source={typeof adultOnlyData.message === 'object' ? adultOnlyData.message?.es || '' : adultOnlyData.message || ''}
                metaKey="adults|message"
                placeholder={isXv ? 'Although I love the little ones in my family, I decided my celebration will be adults only. I hope you can join me for this special night.' : 'Although we adore the little ones in our family, we have decided that our celebration will be adults only. We hope you can join us for this special night.'}
              />
            
            <p className="text-sm text-[#71717A]">
              Este mensaje aparecerá en la invitación para informar a los invitados sobre la política de solo adultos
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Spec 27 — pestaña "Aparta la fecha". El interruptor se publica con "Guardar cambios", como el
// resto del Editor. Diseño: canvas https://claude.ai/artifact/LiEhf11s8WD9GUVYbMsM2M (página Panel).
function SaveTheDateSection({
  data,
  weddingId,
  locale,
  onChange,
  goToTab,
  namesTab = { id: 'couple', label: 'Pareja' },
}: {
  data: WeddingData | null;
  weddingId: string;
  locale: string;
  onChange: (field: string, value: string | boolean | object) => void;
  goToTab: (tab: string) => void;
  namesTab?: { id: string; label: string };
}) {
  // Spec 39 — en XV los ejemplos hablan en primera persona.
  const xv = namesTab.id === 'honoree';
  const std = data?.saveTheDate;
  const enabled = !!std?.enabled;
  const place = std?.place || '';
  const message =
    std?.message && typeof std.message === 'object'
      ? std.message
      : { es: typeof std?.message === 'string' ? std.message : '', en: '' };
  const update = (patch: Partial<{ enabled: boolean; place: string; message: { es: string; en: string } }>) =>
    onChange('saveTheDate', { enabled, place, message, ...patch });

  const ai = useEditorAi();
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);
  const [msgByAi, setMsgByAi] = useState(false);
  const msgLimitReached = ai.remaining('saveTheDateMessage') <= 0;
  const handleSuggestMessage = async () => {
    setMsgLoading(true);
    setMsgError(null);
    const result = await requestDraft(ai, '/api/ai/save-the-date-message', {
      weddingId: ai.weddingId,
      bride: data?.couple?.bride?.name || '',
      groom: data?.couple?.groom?.name || '',
      date: data?.event?.date || '',
      place,
      current: message.es,
      withEnglish: ai.hasEnglish,
    });
    if (result.ok) {
      track('ai_used', { feature: 'save_the_date_message' });
      update({ message: { es: result.es, en: ai.hasEnglish && result.en ? result.en : message.en } });
      if (ai.hasEnglish && result.en) ai.setMeta('saveTheDate|message', result.es);
      setMsgByAi(true);
    } else {
      setMsgError(result.limit ? AI_TEXT.LIMIT_TEXT : AI_TEXT.ERROR_TEXT);
    }
    setMsgLoading(false);
  };
  const publicUrl = eventPath({ eventType: data?.eventType, id: weddingId, locale });
  const card = (active: boolean) =>
    `flex-1 basis-[260px] flex flex-col gap-2 rounded-xl p-4 ${
      active ? 'border-[1.5px] border-[#AE5730] bg-[rgba(198,102,60,0.05)]' : 'border border-[rgba(0,0,0,0.1)] bg-[#FAFAFA]'
    }`;
  const inputCls =
    'w-full px-4 py-3 border border-[rgba(0,0,0,0.14)] rounded-lg text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111] transition-colors';

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-[26px] text-[#0A0A0A]" style={displayFont}>Aparta la fecha</h2>
        <p className="text-sm leading-relaxed text-[#3F3F46] max-w-[640px]">
          Mándalo meses antes para que tus invitados guarden el día. Cuando tu invitación esté lista, apágalo: el mismo link mostrará la invitación completa.
        </p>
      </div>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-3.5">
        <div className="flex items-start gap-4">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Mostrar Aparta la fecha en lugar de la invitación"
            onClick={() => update({ enabled: !enabled })}
            className={`relative flex-shrink-0 mt-0.5 h-7 w-12 rounded-full transition-colors ${enabled ? 'bg-[#AE5730]' : 'bg-[#D4D4D8]'}`}
          >
            <span className={`absolute top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all ${enabled ? 'left-[23px]' : 'left-[3px]'}`} />
          </button>
          <div className="flex-1 flex flex-col gap-1">
            <span className="text-[15px] font-semibold text-[#0A0A0A]">Mostrar “Aparta la fecha” en lugar de la invitación</span>
            <span className="text-[13px] leading-relaxed text-[#71717A]">
              {enabled
                ? 'Tus invitados ven la pantalla “Aparta la fecha” en el mismo link de su invitación.'
                : 'Tus invitados ven la invitación completa, con confirmación de asistencia.'}
            </span>
          </div>
          <span
            className={`hidden sm:inline-flex flex-shrink-0 h-[26px] items-center px-2.5 rounded-full text-xs font-semibold ${
              enabled ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#F4F4F5] text-[#52525B]'
            }`}
          >
            {enabled ? 'Encendido' : 'Apagado'}
          </span>
        </div>
        <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-2.5 text-[13px] leading-normal text-[#3F3F46]">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            Tus invitados no verán el cambio hasta que pulses <strong className="font-semibold">Guardar cambios</strong>.
          </span>
        </div>
      </section>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-[18px]">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Lo que se muestra</h3>
        <div className="space-y-1.5">
          <label htmlFor="std-place" className="block text-[13px] font-semibold text-[#27272A]">Ciudad o lugar</label>
          <input
            id="std-place"
            type="text"
            value={place}
            onChange={(e) => update({ place: e.target.value })}
            className={inputCls}
            placeholder="Guadalajara, Jalisco"
          />
          <p className="text-xs text-[#71717A]">Ej. Guadalajara, Jalisco. No pongas la dirección exacta del salón. Si lo dejas vacío, no se muestra.</p>
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <label htmlFor="std-message" className="block text-[13px] font-semibold text-[#27272A]">Mensaje (opcional)</label>
              {msgByAi && <AiBadge>Generado con IA</AiBadge>}
            </div>
            <AiButton onClick={handleSuggestMessage} disabled={msgLoading || msgLimitReached}>
              <Sparkles className="h-3.5 w-3.5" />
              {msgLoading
                ? 'Redactando...'
                : msgLimitReached
                  ? 'Ya usaste tus 5 propuestas para esto'
                  : `Proponer con IA${usageHint(ai, 'saveTheDateMessage')}`}
            </AiButton>
          </div>
          <textarea
            id="std-message"
            rows={3}
            value={message.es}
            onChange={(e) => {
              update({ message: { ...message, es: e.target.value } });
              setMsgByAi(false);
            }}
            readOnly={msgLoading}
            className={`${inputCls} ${msgLoading ? 'ai-field-loading' : ''}`}
            placeholder={xv ? 'Me encantaría contar con tu presencia en este día tan especial. Guarda la fecha, muy pronto te compartiré todos los detalles.' : 'Nos encantaría contar con tu presencia en este día tan especial. Guarda la fecha, muy pronto te compartiremos todos los detalles.'}
          />
          {msgError && <p className="text-[12px] font-semibold text-[#B91C1C]">{msgError}</p>}
        </div>
        <EnField
          rows={3}
          label="Mensaje (English)"
          value={message.en}
          onChange={(v) => update({ message: { ...message, en: v } })}
          source={message.es}
          metaKey="saveTheDate|message"
          placeholder={xv ? 'I would love to have you with me on this very special day. Save the date, I will share all the details very soon.' : 'We would love to have you with us on this very special day. Save the date, we will share all the details very soon.'}
        />
        <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#3F3F46]">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            La foto, los nombres y la fecha se toman de las pestañas{' '}
            <button type="button" onClick={() => goToTab(namesTab.id)} className="font-semibold text-[#AE5730] underline">
              {namesTab.label}
            </button>{' '}
            y{' '}
            <button type="button" onClick={() => goToTab('event')} className="font-semibold text-[#AE5730] underline">
              Evento
            </button>
            . El diseño es el mismo que eligieron para su invitación.
          </span>
        </div>
      </section>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-3.5">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Qué ven tus invitados en su link</h3>
        <div className="flex flex-wrap gap-3.5">
          <div className={card(enabled)}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0A0A0A]">Encendido</span>
              {enabled && <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#AE5730]">Ahora</span>}
            </div>
            <p className="text-[13px] leading-relaxed text-[#3F3F46]">
              Una sola pantalla: foto, nombres, fecha, ciudad, cuenta regresiva, botón para agregar al calendario e “Invitación formal próximamente”. Sin confirmación de asistencia ni el resto de las secciones.
            </p>
          </div>
          <div className={card(!enabled)}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0A0A0A]">Apagado</span>
              {!enabled && <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#AE5730]">Ahora</span>}
            </div>
            <p className="text-[13px] leading-relaxed text-[#3F3F46]">
              La invitación completa, con confirmación de asistencia, ubicación, itinerario y regalos. Es el mismo link: no tienes que mandar uno nuevo.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-3">
        <div className="space-y-1">
          <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Revisa cómo se ve</h3>
          <p className="text-[13px] leading-relaxed text-[#71717A]">
            Ambas vistas muestran lo último que guardaste, aunque el interruptor esté apagado, para que compares las dos antes de mandarlas. Tus invitados solo ven “Aparta la fecha” cuando está encendido y guardado.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
          <a
            href={`${publicUrl}/aparta-la-fecha`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 px-4 rounded-[10px] bg-[#111111] text-white text-sm font-semibold no-underline hover:bg-black"
          >
            Ver save the date
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={`${publicUrl}?preview=full`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 px-4 rounded-[10px] bg-white text-[#0A0A0A] border border-[rgba(0,0,0,0.14)] text-sm font-semibold no-underline hover:bg-[#FAFAFA]"
          >
            Ver invitación completa
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}

// Spec 32 — pestaña "Día del evento". Se publica con "Guardar cambios", como el resto del Editor.
// Diseño: canvas https://claude.ai/artifact/Nw2hnnHYqKFG3qiHiJ4962 (Editor · pestaña Día del evento).
function EventDaySection({
  data,
  weddingId,
  locale,
  onChange,
  goToTab,
  eventDayLabel = 'día de la boda',
}: {
  data: WeddingData | null;
  weddingId: string;
  locale: string;
  onChange: (field: string, value: string | boolean | object) => void;
  goToTab: (tab: string) => void;
  eventDayLabel?: string;
}) {
  const { guests } = usePanelData();
  const config = { ...DEFAULT_EVENT_DAY, ...(data?.eventDay ?? {}) };
  const update = (patch: Partial<typeof config>) => onChange('eventDay', { ...config, ...patch });
  const albumOn = data ? isAlbumEnabled(data) : false;
  const saveTheDateOn = !!data?.saveTheDate?.enabled;
  const checkInOn = data?.checkIn?.enabled === true;

  const starts = data ? eventDayStartsAt(data) : null;
  const ends = data ? eventDayEndsAt(data) : null;
  const dayLabel = starts
    ? starts.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: ALBUM_TIME_ZONE })
    : '';

  // Personas confirmadas sin mesa: mismos datos que Mesas, solo lectura (no crea asientos).
  const [seats, setSeats] = useState<FirebaseTableSeat[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    seatService
      .getWeddingSeats(weddingId)
      .then((list) => {
        if (!cancelled) setSeats(list);
      })
      .catch(() => {
        if (!cancelled) setSeats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [weddingId]);
  const unseated =
    seats === null
      ? null
      : guests
          .filter((g) => resolveGuestAttendance(g) === 'confirmed')
          .reduce((sum, g) => {
            const count = getSeatedGuestCount(g);
            const own = seats.filter((s) => s.guestId === g.id);
            if (own.length === 0) return sum + (g.tableId ? 0 : count);
            let missing = 0;
            for (let i = 0; i < count; i += 1) if (!own.find((s) => s.seatIndex === i)?.tableId) missing += 1;
            return sum + missing;
          }, 0);

  const previewGuests = guests
    .filter((g) => !!g.guestId && resolveGuestAttendance(g) !== 'declined')
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const [previewGuestId, setPreviewGuestId] = useState('');
  const selected = previewGuests.find((g) => g.id === previewGuestId) || previewGuests[0];
  const previewUrl = selected
    ? eventPath({ eventType: data?.eventType, id: weddingId, locale: selected.language || locale, guestId: selected.guestId as string, query: { preview: 'event-day' } })
    : '';

  const toggle = (on: boolean, label: string, onClick: () => void, size: 'lg' | 'sm' = 'sm', disabled = false) => (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative flex-shrink-0 mt-0.5 rounded-full transition-colors disabled:cursor-not-allowed ${size === 'lg' ? 'h-7 w-12' : 'h-[26px] w-11'} ${on ? 'bg-[#AE5730]' : 'bg-[#D4D4D8]'}`}
    >
      <span
        className={`absolute top-[3px] rounded-full bg-white shadow transition-all ${size === 'lg' ? 'h-[22px] w-[22px]' : 'h-5 w-5'} ${
          on ? (size === 'lg' ? 'left-[23px]' : 'left-[21px]') : 'left-[3px]'
        }`}
      />
    </button>
  );
  const linkBtn = (tab: string, label: string) => (
    <button type="button" onClick={() => goToTab(tab)} className="font-semibold text-[#AE5730] underline">
      {label}
    </button>
  );
  const option = (key: 'showTable' | 'showFloorPlan' | 'showAlbum', title: string, help: string, disabled = false) => (
    <div className={`flex items-start gap-3.5 py-3.5 border-t border-[rgba(0,0,0,0.06)] ${disabled ? 'opacity-60' : ''}`}>
      {toggle(!disabled && config[key], title, () => update({ [key]: !config[key] }), 'sm', disabled)}
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-[#0A0A0A]">{title}</span>
        <span className="text-[13px] leading-relaxed text-[#71717A]">{help}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-[26px] text-[#0A0A0A]" style={displayFont}>Día del evento</h2>
        <p className="text-sm leading-relaxed text-[#3F3F46] max-w-[640px]">
          El {eventDayLabel}, el link de cada invitado abre primero un pase con su mesa, el plano del salón y el botón de fotos. La invitación completa queda abajo.
        </p>
      </div>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-3.5">
        <div className="flex items-start gap-4">
          {toggle(config.enabled, 'Habilitar el modo Día del evento', () => update({ enabled: !config.enabled }), 'lg')}
          <div className="flex-1 flex flex-col gap-1">
            <span className="text-[15px] font-semibold text-[#0A0A0A]">Habilitar el modo Día del evento</span>
            <span className="text-[13px] leading-relaxed text-[#71717A]">
              Se activa solo el {eventDayLabel}. Antes y después, tus invitados ven la invitación como siempre.
            </span>
          </div>
          <span
            className={`hidden sm:inline-flex flex-shrink-0 h-[26px] items-center px-2.5 rounded-full text-xs font-semibold ${
              config.enabled ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#F4F4F5] text-[#52525B]'
            }`}
          >
            {config.enabled ? 'Habilitado' : 'Apagado'}
          </span>
        </div>
        {starts && ends ? (
          <div className="flex gap-2.5 items-start rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#3F3F46] bg-[rgba(198,102,60,0.06)] border border-[rgba(174,87,48,0.25)]">
            <Clock className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#AE5730]" />
            <span>
              Se activa el <span className="font-semibold">{dayLabel}, de 00:00 a 06:00 del día siguiente</span> (hora de Ciudad de México). La fecha sale de la pestaña {linkBtn('event', 'Evento')}.
            </span>
          </div>
        ) : (
          <div className="flex gap-2.5 items-start bg-[#FFFBEB] border border-[#FDE68A] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#78350F]">
            <TriangleAlert className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#B45309]" />
            <span>Agrega la fecha en {linkBtn('event', 'Evento')} para que el modo se active.</span>
          </div>
        )}
        {saveTheDateOn && (
          <div className="flex gap-2.5 items-start bg-[#FFFBEB] border border-[#FDE68A] rounded-[10px] px-3.5 py-3 text-[13px] leading-normal text-[#78350F]">
            <TriangleAlert className="h-4 w-4 flex-shrink-0 mt-0.5 text-[#B45309]" />
            <span>
              {linkBtn('saveTheDate', 'Aparta la fecha')} está encendido. El save the date tiene prioridad: tus invitados no verán el pase mientras esté activo. Tú sí puedes revisarlo con “Ver pase”.
            </span>
          </div>
        )}
        <div className="flex gap-2.5 items-start bg-[#F4F4F5] rounded-[10px] px-3.5 py-2.5 text-[13px] leading-normal text-[#3F3F46]">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            Tus invitados no verán el cambio hasta que pulses <span className="font-semibold">Guardar cambios</span>.
          </span>
        </div>
      </section>

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5">
        <h3 className="text-[15px] font-semibold text-[#0A0A0A] mb-2">Qué ve cada invitado en su pase</h3>
        {option('showTable', 'Mostrar su mesa', 'El nombre de la mesa de cada persona de la invitación. Quien no tenga mesa verá “Tu lugar te lo indicarán a tu llegada”.')}
        {option('showFloorPlan', 'Mostrar el plano del salón', 'Con su mesa resaltada. Solo aparece si su mesa ya está colocada en el Plano de Mesas.')}
        {option(
          'showAlbum',
          'Mostrar el botón de fotos',
          albumOn ? `“Comparte tus fotos”, el mismo que ya aparece en la invitación el ${eventDayLabel}.` : 'Activa el álbum en Fotos para mostrar este botón.',
          !albumOn
        )}
        {/* Spec 33 — el QR de entrada no tiene interruptor aquí: depende solo del check-in. */}
        <div className={`flex items-start gap-3.5 py-3.5 border-t border-[rgba(0,0,0,0.06)] ${checkInOn ? '' : 'opacity-70'}`}>
          <span className="flex-shrink-0 mt-0.5 h-[26px] w-11 rounded-full bg-[#F4F4F5] flex items-center justify-center">
            <QrCode className="h-4 w-4 text-[#71717A]" />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0A0A0A]">
              QR de entrada
              {checkInOn && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D]">Por el check-in</span>}
            </span>
            <span className="text-[13px] leading-relaxed text-[#71717A]">
              {checkInOn ? 'Aparece en el pase porque el check-in está activo. Se controla desde ' : 'Activa el '}
              <a href={`/${locale}/admin/panel/${weddingId}/checkin`} className="font-semibold text-[#AE5730] underline">Check-in</a>
              {checkInOn ? '.' : ' para que cada invitado tenga un QR para la recepción.'}
            </span>
          </div>
        </div>
      </section>

      {unseated !== null && unseated > 0 && (
        <section className="flex flex-wrap gap-3.5 items-start bg-[#FFFBEB] border border-[#FDE68A] rounded-[14px] px-4 sm:px-5 py-4">
          <TriangleAlert className="h-5 w-5 flex-shrink-0 mt-px text-[#B45309]" />
          <div className="flex-1 min-w-[200px] flex flex-col gap-1">
            <span className="text-sm font-semibold text-[#78350F]">
              {unseated === 1 ? '1 persona confirmada aún no tiene mesa' : `${unseated} personas confirmadas aún no tienen mesa`}
            </span>
            <span className="text-[13px] leading-relaxed text-[#92400E]">En su pase verán “Tu lugar te lo indicarán a tu llegada”.</span>
          </div>
          <a
            href={`/${locale}/admin/panel/${weddingId}/tables`}
            className="flex-shrink-0 inline-flex min-h-[36px] items-center px-3.5 rounded-lg border border-[#F59E0B] bg-white text-[13px] font-semibold text-[#78350F] no-underline"
          >
            Ir a Mesas
          </a>
        </section>
      )}

      <section className="bg-white border border-[rgba(0,0,0,0.1)] rounded-[14px] px-4 sm:px-[22px] py-5 space-y-3.5">
        <div className="space-y-1">
          <h3 className="text-[15px] font-semibold text-[#0A0A0A]">Revisa cómo se ve</h3>
          <p className="text-[13px] leading-relaxed text-[#71717A]">
            Elige un invitado y abre su pase como si fuera el {eventDayLabel}. Muestra lo último que guardaste. Solo tú lo ves así; tus invitados lo verán en la fecha.
          </p>
        </div>
        {previewGuests.length > 0 ? (
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="flex-[1_1_320px] flex flex-col gap-1.5">
              <label htmlFor="ed-guest" className="text-[13px] font-semibold text-[#27272A]">Invitado</label>
              <div className="relative">
              {/* Flecha propia: la nativa queda pegada al borde y descentrada según el navegador. */}
              <select
                id="ed-guest"
                value={selected?.id || ''}
                onChange={(e) => setPreviewGuestId(e.target.value)}
                className="w-full h-[46px] appearance-none pl-3.5 pr-11 border border-[rgba(0,0,0,0.14)] rounded-lg bg-white text-sm text-[#0A0A0A] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[rgba(0,0,0,0.08)] focus:border-[#111111]"
              >
                {previewGuests.map((g) => {
                  const count = getSeatedGuestCount(g);
                  return (
                    <option key={g.id} value={g.id}>
                      {g.name} · {count === 1 ? '1 persona' : `${count} personas`}
                    </option>
                  );
                })}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              </div>
            </div>
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[46px] items-center justify-center gap-2 px-[18px] rounded-[10px] bg-[#111111] text-white text-sm font-semibold no-underline hover:bg-black"
            >
              Ver pase
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <p className="text-[13px] text-[#71717A]">Agrega invitados para ver cómo se ve su pase.</p>
        )}
      </section>
    </div>
  );
}

export default function WeddingEditorPage() {
  return <WeddingEditorContent />;
}
