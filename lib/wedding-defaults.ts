import type { EventType, WeddingData } from '../src/types/wedding';
import { getEventProfile } from './event-types';
import { WEDDING_DEFAULT_SCHEDULE } from './event-types/weddingSchedule';

// Fuente única de la boda vacía y de la validación del ID (spec 08). La usan el editor,
// la gestión de invitados y la ruta de alta del operador; no depende del navegador.

// Datos iniciales para nueva boda - SOLO campos que se usan en el template
export const createInitialWeddingData = (weddingId: string): WeddingData => ({
  id: weddingId,
  couple: {
    bride: {
      name: '', // ✅ Usado en Hero, About
      fullName: '',
      phone: '',
      email: '',
      instagram: '',
      facebook: ''
    },
    groom: {
      name: '', // ✅ Usado en Hero, About
      fullName: '',
      phone: '',
      email: '',
      instagram: '',
      facebook: ''
    },
    coupleEmail: '',
    hashtag: '',
    story: { es: '', en: '' }, // ✅ Usado en About
    quote: { es: '', en: '' }  // ✅ Usado en About
  },
  event: {
    weddingId: weddingId,
    date: '',
    time: WEDDING_DEFAULT_SCHEDULE.ceremony.time,
    rsvpDeadline: '',
    ceremony: { ...WEDDING_DEFAULT_SCHEDULE.ceremony },
    reception: { ...WEDDING_DEFAULT_SCHEDULE.reception },
    ceremonyVenue: {
      name: { es: '', en: '' },
      address: '',
      coordinates: { lat: 0, lng: 0 },
      description: '',
      mapsUrl: ''
    },
    receptionVenue: {
      name: { es: '', en: '' },
      address: '',
      coordinates: { lat: 0, lng: 0 },
      description: '',
      mapsUrl: '',
      features: []
    },
    dressCode: {
      style: { es: '', en: '' },
      description: { es: '', en: '' },
      recommendations: {
        ladies: [],
        gentlemen: []
      },
      colors: {
        recommended: [],
        avoid: []
      }
    }
  },
  timeline: [],
  accommodation: {
    hotels: [],
    recommendedPlaces: []
  },
  giftRegistry: {
    enabled: false,
    message: { es: '', en: '' },
    registries: []
  },
  adultOnlyEvent: {
    enabled: false,
    message: { es: '', en: '' }
  },
  rsvp: {
    enabled: true,
    deadline: '',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  selectedGuestTickets: true, // Mantener funcionalidad de selección de boletos
  hasDiet: false, // Campo de restricción dietética
  hasInstagram: true, // Mostrar iconos de Instagram por defecto
  hasFacebook: true, // Mostrar iconos de Facebook por defecto
      showGuestsInput: true, // Mostrar campo de número de invitados por defecto
      showRecommendedPlaces: true, // Mostrar lugares recomendados por defecto
      showConfirmCta: true, // Mostrar botón de confirmación en Hero por defecto
  gallery: [],
  heroImage: {
    url: '',
    alt: ''
  },
  specialMoments: [],
  relationshipStats: {
    yearsTogther: 0,
    adventures: 0,
    memories: 0,
    dreams: 0
  },
  transport: {
    parking: false,
    valetParking: false,
    shuttleService: {
      available: false,
      pickupPoints: [],
      schedule: []
    },
    publicTransport: '',
    rideshare: false
  },
  music: {
    enabled: false,
    spotifyTrackId: '',
    spotifyPlaylistId: '',
    fileName: '',
    title: '',
    artist: '',
    autoplay: true,
    volume: 0.5,
    showControls: true,
    startTime: 0
  },
  recommendedPlaces: {
    enabled: false,
    title: '',
    subtitle: '',
    places: []
  },
  theme: { id: 'classic' },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});


const RESERVED_WEDDING_IDS = ['admin', 'api', 'auth', 'login', 'register', 'demo', 'test', 'null', 'undefined'];

// Validar si el ID de la boda es válido
export const isValidWeddingId = (id: string): boolean => {
  // Validaciones básicas del ID
  if (!id || id.length < 3 || id.length > 50) return false;
  if (!/^[a-zA-Z0-9\-_]+$/.test(id)) return false;

  // IDs reservados o no válidos
  if (RESERVED_WEDDING_IDS.includes(id.toLowerCase())) return false;

  return true;
};

// Propone un ID a partir de los nombres: sin acentos, en minúsculas, "persona 2 y persona 1".
export const slugifyWeddingNames = (bride: string, groom: string): string => {
  const slug = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return [slug(bride), slug(groom)].filter(Boolean).join('-y-');
};

// Spec 16 — genera automáticamente el ID de una boda gratuita (no se muestra como campo
// editable: no hay enlace público que dependa de él). Reutiliza `slugifyWeddingNames` y
// agrega un sufijo numérico si el slug ya existe. No importa `firebase-admin` directamente
// (este archivo lo usa el cliente): `exists` la provee quien llama, con el SDK que tenga
// a mano (admin en las rutas de servidor).
export async function generateFreeWeddingId(bride: string, groom: string, exists: (id: string) => Promise<boolean>): Promise<string> {
  const slug = slugifyWeddingNames(bride, groom).slice(0, 44);
  const base = isValidWeddingId(slug) ? slug : `boda-${Date.now().toString(36)}`;
  let candidate = base;
  for (let suffix = 2; suffix < 50; suffix += 1) {
    if (!(await exists(candidate))) return candidate;
    candidate = `${base}-${suffix}`;
  }
  // Extremadamente improbable con nombres reales; última salida para no colgar el alta.
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

// ---------------------------------------------------------------------------------------------
// Spec 34 — documento inicial e id por tipo de evento. Para 'wedding' todo delega en las
// funciones de arriba sin cambios: una boda nueva se crea exactamente igual que antes.

// Documento inicial de un evento. Los tipos que no son boda conservan un `couple` vacío por
// compatibilidad (varios componentes leen `couple.bride.name` sin `?.` hasta los specs 36-38).
export const createInitialEventData = (id: string, eventType: EventType = 'wedding'): WeddingData => {
  const base = createInitialWeddingData(id);
  if (eventType === 'wedding') return base;
  const { defaults } = getEventProfile(eventType);
  return {
    ...base,
    eventType,
    honorees: [],
    hosts: [],
    event: {
      ...base.event,
      time: defaults.ceremony.time,
      ceremony: { ...defaults.ceremony },
      reception: { ...defaults.reception },
    },
    // Spec 40 — evento de empresa: textos base de la portada y confirmación sin área.
    ...(eventType === 'corporate'
      ? {
          corporate: {
            eventName: { es: 'Comida de fin de año', en: 'Year-end lunch' },
            headline: { es: 'Cerramos el año juntos', en: 'Closing the year together' },
            rsvp: { askArea: false },
          },
        }
      : {}),
  };
};

// Mismo slug que `slugifyWeddingNames` (sin acentos, minúsculas, guiones) para un solo nombre.
const slugPart = (value: string) => slugifyWeddingNames(value, '');

// Propone el id de un evento. Boda: "karen-y-juan" (sin cambios). Otros tipos: primer nombre + año
// ("sofia-2027"); un baby shower sin nombre del bebé usa al primer anfitrión ("baby-shower-ana-2027").
export const slugifyEventId = (
  eventType: EventType,
  names: string[],
  date: string,
  fallbackHostName?: string
): string => {
  if (eventType === 'wedding') return slugifyWeddingNames(names[0] ?? '', names[1] ?? '');
  const year = /^(\d{4})/.exec(date)?.[1] ?? '';
  const first = slugPart(names.find((n) => n && n.trim()) ?? '');
  if (first) return [first, year].filter(Boolean).join('-');
  if (eventType === 'baby_shower' && fallbackHostName) {
    return ['baby-shower', slugPart(fallbackHostName), year].filter(Boolean).join('-');
  }
  return '';
};

// Genera un id libre para un evento. Boda: `generateFreeWeddingId` sin cambios. Otros tipos: mismo
// sufijo `-2`, `-3`… si choca, y `evento-<ts>` de respaldo.
export async function generateEventId(
  eventType: EventType,
  names: string[],
  date: string,
  exists: (id: string) => Promise<boolean>,
  fallbackHostName?: string
): Promise<string> {
  if (eventType === 'wedding') return generateFreeWeddingId(names[0] ?? '', names[1] ?? '', exists);
  const slug = slugifyEventId(eventType, names, date, fallbackHostName).slice(0, 44);
  const base = isValidWeddingId(slug) ? slug : `evento-${Date.now().toString(36)}`;
  let candidate = base;
  for (let suffix = 2; suffix < 50; suffix += 1) {
    if (!(await exists(candidate))) return candidate;
    candidate = `${base}-${suffix}`;
  }
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}
