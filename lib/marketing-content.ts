// Fuente única de contenido de marketing (spec 10): la landing, las páginas nuevas
// y los datos estructurados leen de aquí, así precios, textos y schema no divergen.
// Voz y hechos: docs/BRAND-FOUNDATIONS.md. Solo se afirma lo que el producto hace hoy.

// ---------- Eventos (spec 41) ----------

// Los tres tipos de evento que vende el sitio. `bodas` es el de siempre; `eventos` agrupa los
// eventos generales y corporativos (plantillas de empresa del spec 40).
export type MarketingEvent = 'bodas' | 'xv' | 'eventos';

export const EVENT_LABEL: Record<MarketingEvent, string> = {
  bodas: 'Bodas',
  xv: 'XV años',
  eventos: 'Eventos',
};

// Página de venta de cada evento.
export const EVENT_PATH: Record<MarketingEvent, string> = {
  bodas: '/bodas',
  xv: '/xv-anos',
  eventos: '/eventos',
};

// ---------- Diseños ----------

export interface DesignContent {
  slug: string; // 'moderno', 'maison', 'grabado'…
  event: MarketingEvent;
  templateId: string; // 'template-02', 'xv-maison', 'corporate-grabado'
  name: string;
  crumb: string; // texto de la miga de pan
  h1: string;
  tagline: string; // descripción corta por tipo de boda (galería de la landing y "otros diseños")
  audience: string; // para qué boda es, sobre el nombre en la galería (spec 26)
  badge: string; // etiqueta sobre la imagen en la galería (spec 26)
  lead: string; // párrafo bajo el h1
  metaDescription: string; // ≤ 155 caracteres
  signature: { title: string; text: string }; // lo que distingue a este diseño
  fit: string; // "¿Para qué tipo de boda es?"
  demoHref: string; // sin prefijo de idioma: evita la redirección 307
  image: string;
  imageAlt: string;
}

export const DESIGNS: DesignContent[] = [
  {
    slug: 'clasico',
    event: 'bodas',
    templateId: 'template-01',
    name: 'Clásico',
    crumb: 'Diseño clásico',
    h1: 'Invitación digital de boda clásica',
    tagline: 'Sereno y formal, con monograma y detalles dorados. Para bodas tradicionales.',
    audience: 'Ceremonias formales',
    badge: 'Monograma',
    lead: 'Un diseño formal y sereno, pensado para bodas tradicionales. Tus invitados lo abren desde el celular con un enlace único.',
    metaDescription:
      'Invitación digital de boda clásica: serif elegante, monograma en sello y detalles botánicos. Enlace único por invitado y confirmación en tiempo real.',
    signature: {
      title: 'Serif y monograma en sello',
      text: 'Tipografía serif elegante con las iniciales de la pareja en un sello.',
    },
    fit: 'La tipografía serif y el monograma en sello le dan un tono formal. Es una buena elección para ceremonias tradicionales y celebraciones de estilo clásico.',
    demoHref: '/wedding/template-01-demo',
    image: '/assets/landing/design-template-01.png',
    imageAlt: 'Vista previa en el celular de la invitación de boda con el diseño Clásico',
  },
  {
    slug: 'moderno',
    event: 'bodas',
    templateId: 'template-02',
    name: 'Moderno',
    crumb: 'Diseño moderno',
    h1: 'Invitación digital de boda moderna',
    tagline: 'Limpio y actual, para parejas que prefieren menos adorno y más aire.',
    audience: 'Bodas contemporáneas',
    badge: 'Minimalista',
    lead: 'Un diseño limpio y contemporáneo, con tipografía geométrica y acentos de línea botánica. Se comparte por WhatsApp como cualquier mensaje.',
    metaDescription:
      'Invitación digital de boda moderna: tipografía geométrica, anillos concéntricos y acentos de línea botánica. Con confirmación de asistencia en tiempo real.',
    signature: {
      title: 'Anillos concéntricos',
      text: 'Tipografía sans-serif geométrica con anillos concéntricos y acentos de línea botánica.',
    },
    fit: 'La tipografía geométrica y los anillos concéntricos le dan un aire contemporáneo. Encaja con parejas que prefieren una invitación limpia y actual.',
    demoHref: '/wedding/template-02-demo',
    image: '/assets/landing/design-template-02.png',
    imageAlt: 'Vista previa en el celular de la invitación de boda con el diseño Moderno',
  },
  {
    slug: 'botanica-editorial',
    event: 'bodas',
    templateId: 'template-03',
    name: 'Botánica Editorial',
    crumb: 'Diseño botánica editorial',
    h1: 'Invitación digital de boda botánica editorial',
    tagline: 'Tu fotografía en arco, flores dibujadas a mano y cuenta regresiva en vivo.',
    audience: 'Si tus fotos son lo principal',
    badge: 'Tus fotos al centro',
    lead: 'Un diseño editorial que pone la fotografía de la pareja al centro, con motivos botánicos dibujados a mano y cuenta regresiva en vivo.',
    metaDescription:
      'Invitación digital de boda botánica editorial: fotografía en arco, motivos dibujados a mano y cuenta regresiva en vivo. Confirmación en tiempo real.',
    signature: {
      title: 'Fotografía en arco',
      text: 'Fotografía de la pareja en arco, motivos botánicos dibujados a mano y cuenta regresiva en vivo.',
    },
    fit: 'La fotografía en arco y los motivos botánicos dibujados a mano le dan un carácter editorial y cálido. Es ideal para parejas que quieren que sus fotos sean las protagonistas.',
    demoHref: '/wedding/valentina-mateo-2026',
    image: '/assets/landing/design-template-03.png',
    imageAlt: 'Vista previa en el celular de la invitación de boda con el diseño Botánica Editorial',
  },
  {
    slug: 'jardin-editorial',
    event: 'bodas',
    templateId: 'template-04',
    name: 'Jardín Editorial',
    crumb: 'Diseño jardín editorial',
    h1: 'Invitación digital de boda jardín editorial',
    tagline: 'Verde oliva y papel crema, con un tono elegante y sereno, como una revista de bodas.',
    audience: 'Jardín y hacienda',
    badge: 'Fotos en arco',
    lead: 'Un diseño editorial con fondo verde oliva oscuro y papel crema, numerales romanos como guía de cada sección y fotografías con marco en arco.',
    metaDescription:
      'Invitación digital de boda jardín editorial: verde oliva oscuro, papel crema, fotos en arco y numerales romanos. Confirmación en tiempo real.',
    signature: {
      title: 'Verde oliva y numerales romanos',
      text: 'Fondo verde oliva oscuro y papel crema, con numerales romanos que guían cada sección de la invitación.',
    },
    fit: 'El verde oliva oscuro y los numerales romanos le dan un carácter editorial y sereno. Es una buena elección para parejas que buscan un tono elegante y con estructura de revista.',
    demoHref: '/wedding/template-04-demo',
    image: '/assets/landing/design-template-04.png',
    imageAlt: 'Vista previa en el celular de la invitación de boda con el diseño Jardín Editorial',
  },
];

// Spec 41 — diseños de XV (spec 37 y 38) y de eventos (spec 40). Capturas reales de cada demo,
// en proporción de celular (640 × 1385). Descripciones de XV_TEMPLATE_OPTIONS y CORPORATE_TEMPLATE_OPTIONS.
DESIGNS.push(
  {
    slug: 'maison',
    event: 'xv',
    templateId: 'xv-maison',
    name: 'Maison',
    crumb: 'Diseño Maison',
    h1: 'Invitación digital de XV años Maison',
    tagline: 'Blanco y negro editorial, Bodoni y foto a sangre.',
    audience: 'Clásico y luminoso',
    badge: 'Foto a sangre',
    lead: 'Un diseño editorial en blanco y negro, con tipografía Bodoni y tus fotos a sangre. Tus invitados lo abren desde el celular y confirman ahí mismo.',
    metaDescription:
      'Invitación digital de XV años Maison: blanco y negro editorial, Bodoni y foto a sangre. Confirmación, pase con QR y aparta la fecha en el mismo link.',
    signature: { title: 'Editorial en blanco y negro', text: 'Tipografía Bodoni y tus fotos a sangre, como la portada de una revista.' },
    fit: 'El blanco y negro y la foto a sangre le dan un aire de revista. Es ideal si tu sesión de fotos es la protagonista.',
    demoHref: '/xv/xv-maison-demo',
    image: '/assets/landing/xv-maison.jpg',
    imageAlt: 'Vista previa en el celular de la invitación de XV años con el diseño Maison',
  },
  {
    slug: 'gala',
    event: 'xv',
    templateId: 'xv-gala',
    name: 'Gala',
    crumb: 'Diseño Gala',
    h1: 'Invitación digital de XV años Gala',
    tagline: 'Esmeralda y oro, arcos y puertas que se abren.',
    audience: 'Noche de gala',
    badge: 'Esmeralda y oro',
    lead: 'Un diseño de noche de gala en esmeralda y oro, con arcos y puertas que se abren. Cada invitado recibe un pase con los lugares de su familia.',
    metaDescription:
      'Invitación digital de XV años Gala: esmeralda y oro, arcos y puertas que se abren. Pase con QR por familia y confirmación en tiempo real.',
    signature: { title: 'Arcos y puertas que se abren', text: 'Esmeralda y dorado mate en una composición simétrica, como una noche de gala.' },
    fit: 'El esmeralda y el oro le dan un tono formal y de noche. Es una buena elección para XV en salón y con vals.',
    demoHref: '/xv/xv-gala-demo',
    image: '/assets/landing/xv-gala.jpg',
    imageAlt: 'Vista previa en el celular de la invitación de XV años con el diseño Gala',
  },
  {
    slug: 'romance',
    event: 'xv',
    templateId: 'xv-romance',
    name: 'Romance',
    crumb: 'Diseño Romance',
    h1: 'Invitación digital de XV años Romance',
    tagline: 'Crema y vino, caligrafía y sello de lacre.',
    audience: 'Romántico',
    badge: 'Sello de lacre',
    lead: 'Un diseño romántico en crema y vino, con letra caligráfica y un sello de lacre. Tus fotos acompañan cada sección.',
    metaDescription:
      'Invitación digital de XV años Romance: crema y vino, caligrafía y sello de lacre. Confirmación, pase con QR y aparta la fecha en el mismo link.',
    signature: { title: 'Caligrafía y sello de lacre', text: 'Papelería crema, tonos vino y letra caligráfica, con un sello de lacre.' },
    fit: 'La caligrafía y el sello de lacre le dan un tono romántico y delicado. Es ideal para XV de jardín o de tarde.',
    demoHref: '/xv/xv-romance-demo',
    image: '/assets/landing/xv-romance.jpg',
    imageAlt: 'Vista previa en el celular de la invitación de XV años con el diseño Romance',
  },
  {
    slug: 'celestial',
    event: 'xv',
    templateId: 'xv-celestial',
    name: 'Celestial',
    crumb: 'Diseño Celestial',
    h1: 'Invitación digital de XV años Celestial',
    tagline: 'Medianoche y perla, estrellas y luna.',
    audience: 'Noche de estrellas',
    badge: 'Estrellas y luna',
    lead: 'Un diseño en azul medianoche y perla, con campo de estrellas y fases de la luna. Tipografía monumental para una noche que se recuerda.',
    metaDescription:
      'Invitación digital de XV años Celestial: medianoche y perla, estrellas y luna. Confirmación, pase con QR y aparta la fecha en el mismo link.',
    signature: { title: 'Estrellas y fases de la luna', text: 'Azul medianoche con campo de estrellas, tipografía monumental y la luna como guía.' },
    fit: 'El azul medianoche y las estrellas le dan un aire de noche especial. Es ideal para XV de noche o con temática celestial.',
    demoHref: '/xv/xv-celestial-demo',
    image: '/assets/landing/xv-celestial.jpg',
    imageAlt: 'Vista previa en el celular de la invitación de XV años con el diseño Celestial',
  },
  {
    slug: 'pase-de-acceso',
    event: 'eventos',
    templateId: 'corporate-pase',
    name: 'Pase de acceso',
    crumb: 'Diseño Pase de acceso',
    h1: 'Invitación digital para eventos Pase de acceso',
    tagline: 'Boleto con talón perforado, folio y sello.',
    audience: 'Lanzamientos y convenciones',
    badge: 'Boleto',
    lead: 'Un diseño tipo boleto, con talón perforado, folio y sello. Un solo link para todos tus invitados y la lista de confirmados en Excel.',
    metaDescription:
      'Invitación digital para eventos Pase de acceso: boleto con talón perforado, folio y sello. Un link para todos y la lista en Excel.',
    signature: { title: 'Boleto con talón perforado', text: 'La portada es un pase de acceso con folio y sello, listo para el registro en la puerta.' },
    fit: 'El formato de boleto funciona muy bien en lanzamientos, convenciones y eventos con registro en la entrada.',
    demoHref: '/evento/corporate-pase-demo',
    image: '/assets/landing/eventos-pase-de-acceso.jpg',
    imageAlt: 'Vista previa en el celular de la invitación para eventos con el diseño Pase de acceso',
  },
  {
    slug: 'grabado',
    event: 'eventos',
    templateId: 'corporate-grabado',
    name: 'Grabado',
    crumb: 'Diseño Grabado',
    h1: 'Invitación digital para eventos Grabado',
    tagline: 'Papelería fina, marco doble y la fecha como protagonista.',
    audience: 'Cenas y aniversarios',
    badge: 'Marco doble',
    lead: 'Un diseño de papelería fina, con marco doble y la fecha como protagonista. Se adapta a tu logo y a los colores de tu marca.',
    metaDescription:
      'Invitación digital para eventos Grabado: papelería fina, marco doble y la fecha como protagonista. Confirmación con datos y lista en Excel.',
    signature: { title: 'La fecha como protagonista', text: 'Papelería clara con marco doble y la fecha en grande, como una invitación grabada.' },
    fit: 'Su tono sobrio y elegante va bien con cenas de fin de año, aniversarios y cenas de gala.',
    demoHref: '/evento/corporate-grabado-demo',
    image: '/assets/landing/eventos-grabado.jpg',
    imageAlt: 'Vista previa en el celular de la invitación para eventos con el diseño Grabado',
  },
  {
    slug: 'editorial',
    event: 'eventos',
    templateId: 'corporate-editorial',
    name: 'Editorial',
    crumb: 'Diseño Editorial',
    h1: 'Invitación digital para eventos Editorial',
    tagline: 'Verde bosque, tipografía gigante, como informe anual.',
    audience: 'Fin de año y reconocimientos',
    badge: 'Informe anual',
    lead: 'Un diseño editorial en verde bosque, con tipografía gigante, como un informe anual. Ideal para cerrar el año con tu equipo.',
    metaDescription:
      'Invitación digital para eventos Editorial: verde bosque y tipografía gigante, como informe anual. Un link para todos y la lista en Excel.',
    signature: { title: 'Como un informe anual', text: 'Verde bosque, títulos gigantes y datos claros, con el tono de una publicación de empresa.' },
    fit: 'Funciona muy bien en comidas de fin de año, reconocimientos e informes con tu equipo.',
    demoHref: '/evento/corporate-editorial-demo',
    image: '/assets/landing/eventos-editorial.jpg',
    imageAlt: 'Vista previa en el celular de la invitación para eventos con el diseño Editorial',
  },
  {
    slug: 'escritura',
    event: 'eventos',
    templateId: 'corporate-escritura',
    name: 'Escritura',
    crumb: 'Diseño Escritura',
    h1: 'Invitación digital para eventos Escritura',
    tagline: 'Hoja clara con margen de protocolo, cláusulas y sello.',
    audience: 'Despachos y notarías',
    badge: 'Cláusulas y sello',
    lead: 'Un diseño sobrio, como una escritura: hoja clara con margen de protocolo, cláusulas numeradas y sello con tu logo.',
    metaDescription:
      'Invitación digital para eventos Escritura: hoja clara con margen de protocolo, cláusulas y sello con tu logo. Confirmación y lista en Excel.',
    signature: { title: 'Cláusulas y sello', text: 'Hoja clara con margen de protocolo, secciones como cláusulas y un sello con tu logo.' },
    fit: 'Su formato de escritura encaja con despachos, notarías y eventos formales de empresa.',
    demoHref: '/evento/corporate-escritura-demo',
    image: '/assets/landing/eventos-escritura.jpg',
    imageAlt: 'Vista previa en el celular de la invitación para eventos con el diseño Escritura',
  },
);

export const getDesign = (slug: string) => DESIGNS.find((d) => d.slug === slug);

// Orden de los diseños en toda la UI (spec 41). Bodas: Moderno, Botánica Editorial, Jardín Editorial, Clásico.
export const DESIGN_ORDER: Record<MarketingEvent, string[]> = {
  bodas: ['moderno', 'botanica-editorial', 'jardin-editorial', 'clasico'],
  xv: ['maison', 'gala', 'romance', 'celestial'],
  eventos: ['pase-de-acceso', 'grabado', 'editorial', 'escritura'],
};

export const designsFor = (event: MarketingEvent): DesignContent[] => DESIGN_ORDER[event].map((slug) => getDesign(slug)!);

// Diseños de boda en el orden de la UI (pie de página y selectores).
export const LANDING_DESIGNS: DesignContent[] = designsFor('bodas');

// ---------- Paquetes ----------

export interface PackageContent {
  id: 'basico' | 'personalizado';
  name: string; // "Paquete Básico"
  price: 1100 | 1400; // fuente única del precio: landing, /paquetes y schema
  currency: 'MXN';
  forWho: string; // descripción del Offer en el JSON-LD (lib/seo-schema.ts)
  tagline: string; // frase corta bajo el precio en la comparativa (spec 26)
}

// Qué incluye cada paquete vive en PACKAGE_COMPARISON (más abajo), compartido por la landing y /paquetes.
export const PACKAGES: PackageContent[] = [
  {
    id: 'basico',
    name: 'Paquete Básico',
    price: 1100,
    currency: 'MXN',
    forWho: 'Invyta arma tu invitación y hace los cambios por ti.',
    tagline: 'Nosotros hacemos todo',
  },
  {
    id: 'personalizado',
    name: 'Paquete Personalizado',
    price: 1400,
    currency: 'MXN',
    forWho: 'Tu invitación con panel para editar, una invitación por invitado y asistente con IA.',
    tagline: 'Tú tienes el control',
  },
];

export const getPackage = (id: PackageContent['id']) => PACKAGES.find((p) => p.id === id)!;

// "$1,100" — sin depender de la configuración regional del servidor o del navegador.
export const formatPrice = (price: number) => `$${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

// ---------- Paquetes por evento (spec 41) ----------

// PACKAGES (bodas) se queda igual porque lo usan PACKAGE_COMPARISON, getPackage y el JSON-LD.
// EVENT_PACKAGES suma los de XV y eventos y repite los de boda con su lista de lo que incluye.
export type PackageId = 'basico' | 'personalizado' | 'xv-esencial' | 'xv-album' | 'eventos';

export interface EventPackage {
  id: PackageId;
  event: MarketingEvent;
  name: string; // 'Esencial', 'Con álbum', 'Invitación para eventos'
  price: number;
  currency: 'MXN';
  tagline: string;
  includes: string[];
  forWho: string; // descripción del Offer en JSON-LD
  recommended?: boolean;
}

export const EVENT_PACKAGES: EventPackage[] = [
  {
    id: 'basico',
    event: 'bodas',
    name: 'Básico',
    price: PACKAGES[0].price,
    currency: 'MXN',
    tagline: 'Nosotros hacemos todo.',
    includes: [
      'Uno de los 4 diseños de boda',
      'Historia, galería, cronograma y mapa',
      'Regalos, hospedaje y vestimenta',
      'Confirmación y lista de confirmados',
      'Los cambios de datos los hacemos por ti',
    ],
    forWho: PACKAGES[0].forWho,
  },
  {
    id: 'personalizado',
    event: 'bodas',
    name: 'Personalizado',
    price: PACKAGES[1].price,
    currency: 'MXN',
    tagline: 'Tú tienes el control.',
    includes: [
      'Todo lo de Básico',
      'Tu panel para editar los datos',
      'Enlace con el nombre de cada invitado',
      'Lugares por invitado, inglés y canción',
      'Asistente con IA para textos',
    ],
    forWho: PACKAGES[1].forWho,
    recommended: true,
  },
  {
    id: 'xv-esencial',
    event: 'xv',
    name: 'Esencial',
    price: 1100,
    currency: 'MXN',
    tagline: 'Todo lo de tus XV en un link.',
    includes: [
      'Todas las secciones: misa, recepción, padrinos, corte, itinerario y más',
      'Link con el nombre de cada invitado',
      'Confirmación dentro de la invitación',
      'Panel con lista, mesas y Excel',
      'Aparta la fecha en el mismo link',
      'Pase con QR y check-in en la puerta',
    ],
    forWho: 'Invitación de XV años con todas las secciones, confirmación, panel con mesas, aparta la fecha y pase con QR.',
  },
  {
    id: 'xv-album',
    event: 'xv',
    name: 'Con álbum',
    price: 1400,
    currency: 'MXN',
    tagline: 'Y las fotos de tus invitados.',
    includes: [
      'Todo lo de Esencial',
      'Álbum de fotos de la noche',
      'Tus invitados suben sus fotos desde el celular',
      'Descargas todas las fotos al terminar',
    ],
    forWho: 'Todo lo del paquete Esencial más el álbum de fotos de la noche, donde tus invitados suben sus fotos.',
    recommended: true,
  },
  {
    id: 'eventos',
    event: 'eventos',
    name: 'Invitación para eventos',
    price: 950,
    currency: 'MXN',
    tagline: 'Para saber quién va, sin complicarse.',
    includes: [
      'Una de las 4 plantillas con tu logo y color',
      'Un link para todos tus invitados',
      'Confirmación con nombre, área y restricciones',
      'Panel con dashboard, confirmaciones, lista y Excel',
      'Acomodo de mesas',
      'Pase con QR y check-in en la puerta',
      'Programa, lugar y vestimenta',
      'Versión en inglés',
    ],
    forWho: 'Invitación para eventos generales y de empresa con un link para todos, confirmación con datos, lista en Excel y pase con QR.',
    recommended: true,
  },
];

export const getEventPackage = (id: PackageId) => EVENT_PACKAGES.find((p) => p.id === id)!;

export const packagesFor = (event: MarketingEvent): EventPackage[] => EVENT_PACKAGES.filter((p) => p.event === event);

// Precio "desde" de cada evento: 1,100 (bodas), 1,100 (XV) y 950 (eventos).
export const fromPrice = (event: MarketingEvent): number => Math.min(...packagesFor(event).map((p) => p.price));

// ---------- Forma de pago y tiempo de respuesta (spec 26) ----------

// Forma de pago (fuente única: hero, TrustSection, PaymentAndProcess, FAQ, StickyCtaBar).
export const PAYMENT = {
  depositMxn: 500, // anticipo para apartar fecha y empezar
  method: 'transferencia',
  balanceOn: 'entrega', // el resto se paga al recibir la invitación terminada
  invoice: false, // hoy no se emite factura
} as const;

// "$500": el anticipo listo para usarse en frases.
export const depositLabel = formatPrice(PAYMENT.depositMxn);

// Promesa de respuesta por WhatsApp (texto, no número, para usarlo en frases).
export const RESPONSE_TIME = 'menos de una hora';

// ---------- Comparativa de paquetes (landing y /paquetes) ----------

// `text` solo en filas donde cada paquete tiene un valor propio en lugar de sí/no.
export interface ComparisonRow {
  label: string;
  basico: boolean;
  personalizado: boolean;
  text?: { basico: string; personalizado: string };
}

export interface ComparisonGroup {
  title: string;
  rows: ComparisonRow[];
}

export const PACKAGE_COMPARISON: ComparisonGroup[] = [
  {
    title: 'Tu invitación',
    rows: [
      { label: 'Uno de los 4 diseños, lista en 7 días hábiles', basico: true, personalizado: true },
      { label: 'Historia, galería, cuenta regresiva, cronograma y mapa', basico: true, personalizado: true },
      { label: 'Regalos, hospedaje, vestimenta y sección solo adultos', basico: true, personalizado: true },
      { label: 'Confirmación de asistencia y lista de confirmados', basico: true, personalizado: true },
      { label: 'Revisiones ilimitadas antes de la entrega', basico: true, personalizado: true },
    ],
  },
  {
    title: 'Después de publicar',
    rows: [
      {
        label: 'Cambios de datos',
        basico: true,
        personalizado: true,
        text: { basico: 'Los hacemos por ti', personalizado: 'Tú, desde tu panel' },
      },
      { label: 'Enlace y bienvenida con el nombre de cada invitado', basico: false, personalizado: true },
      { label: 'Lugares por invitado, idioma ES/EN y canción', basico: false, personalizado: true },
      { label: 'Asistente con IA para textos y traducción', basico: false, personalizado: true },
      { label: 'Soporte extendido la semana de tu boda', basico: false, personalizado: true },
    ],
  },
];

// ---------- Preguntas frecuentes ----------

export interface FaqItem {
  question: string;
  answer: string;
  group: string;
  // Spec 41: a qué evento aplica. 'todos' = cualquier evento. Sin valor = bodas (las preguntas de siempre).
  event?: MarketingEvent | 'todos';
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Tengo que diseñar mi invitación?',
    answer: 'No. Tú eliges un diseño, completamos juntos la información de tu boda, y nosotros la preparamos.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Mis invitados necesitan descargar una aplicación?',
    answer: 'No. La invitación funciona directo desde el navegador del celular.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Cómo reciben la invitación mis invitados?',
    answer: 'Por WhatsApp, mensaje, correo o el medio que prefieras — es un enlace único.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Puedo saber quién confirmó?',
    answer: 'Sí. Las confirmaciones aparecen en tu panel en tiempo real.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Puedo limitar cuántos invitados puede llevar cada persona?',
    answer:
      'Sí, en el Paquete Personalizado, que incluye invitaciones individuales con número de lugares por invitado.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Puedo cambiar la información después de publicar?',
    answer:
      'Sí. Con el Personalizado ajustas tus datos tú desde tu panel, y si quieres un cambio visual nos escribes; con el Básico, Invyta hace los cambios por ti.',
    group: 'Cambios, idioma y duración',
  },
  {
    question: '¿Cuánto tarda la entrega?',
    answer: '7 días hábiles desde que tenemos tu información y tus fotos.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Puedo tener mi invitación en otro idioma?',
    answer:
      'Sí, en el Paquete Personalizado puedes personalizar el idioma de tu invitación, eligiendo entre español e inglés para cada uno de tus invitados.',
    group: 'Cambios, idioma y duración',
  },
  {
    question: '¿La IA publica cosas en mi invitación sin que yo lo sepa?',
    answer:
      'Nunca. Todo lo que genera aparece como borrador en tu editor y solo se publica cuando tú das clic en Guardar.',
    group: 'Asistente con IA',
  },
  {
    question: '¿La IA viene en el Paquete Básico?',
    answer:
      'No, es parte del Paquete Personalizado, junto con el panel de edición y las invitaciones individuales por invitado.',
    group: 'Asistente con IA',
  },
  {
    // Spec 16: organizar invitados y mesas sin plantilla ya es gratis, con cuenta propia (sin
    // pasar por ningún paquete); el Paquete Personalizado sigue siendo lo que suma diseño,
    // panel de edición e IA sobre esa misma boda.
    question: '¿La gestión de mesas viene en el Paquete Básico?',
    answer:
      'Organizar invitados y mesas ya es gratis, sin necesidad de contratar ningún paquete: crea tu cuenta y úsalo de inmediato. Si además quieres tu invitación con diseño, panel de edición e IA, eso es el Paquete Personalizado.',
    group: 'Gestión de mesas',
  },
];

// Más preguntas para /preguntas-frecuentes, que muestra todas. Cuáles y en qué orden va la
// landing lo define LANDING_FAQ_QUESTIONS (más abajo).
// Respuestas tomadas de docs/BRAND-FOUNDATIONS.md y de components/landing (Packages).
FAQ_ITEMS.push(
  {
    question: '¿Cuánto cuesta una invitación digital de boda con Invyta?',
    answer: `Organizar tus invitados y mesas es gratis, sin comprar ningún paquete: crea tu cuenta y úsalo de inmediato. Si además quieres tu invitación con diseño, el Paquete Básico cuesta ${formatPrice(PACKAGES[0].price)} MXN y el Personalizado ${formatPrice(PACKAGES[1].price)} MXN. No hay costo extra por cada invitación que envíes.`,
    group: 'Antes de empezar',
  },
  {
    // Spec 26: la respuesta sale de PAYMENT para que el anticipo viva en un solo lugar.
    question: '¿Cómo se paga?',
    answer: `Por ${PAYMENT.method}. Empiezas con ${depositLabel} MXN de anticipo y pagas el resto cuando recibes tu invitación terminada.${
      PAYMENT.invoice ? '' : ' Por ahora no emitimos factura.'
    }`,
    group: 'Antes de empezar',
  },
  {
    question: '¿Por qué no mandar un PDF o una imagen?',
    answer:
      'Un PDF no te dice quién confirmó. Con Invyta cada respuesta llega a tu lista, tus invitados tienen mapa, horarios y regalos en un solo lugar, y si cambia un dato no tienes que reenviar nada.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Cuándo conviene enviarla?',
    answer:
      'Lo ideal es enviarla de 2 a 3 meses antes. Si tu boda es en menos de un mes, escríbenos hoy: con 7 días hábiles de entrega todavía llegas.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Cuál es la diferencia entre el Paquete Básico y el Personalizado?',
    answer:
      'En el Básico, Invyta gestiona los cambios de contenido de tu invitación. El Personalizado suma un panel para que edites tú y gestiones a tus invitados, un asistente con IA, personalización por invitado y soporte extendido durante los 7 días previos al evento.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Puedo ver cómo se ve antes de contratar?',
    answer: 'Sí, hay cuatro demos reales que puedes abrir desde el celular.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Qué diseños puedo elegir?',
    answer: 'Cuatro: Clásico, Moderno, Botánica Editorial y Jardín Editorial. Puedes abrir una demo real de cada uno desde tu celular.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Qué información necesito para empezar?',
    answer:
      'Fecha y hora de tu boda, lugar y ubicación, lista de invitados, fotos para tu galería y código de vestimenta.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Puedo contratar Invyta si soy wedding planner?',
    answer:
      'Sí. Cada boda tiene su propia invitación y su propio panel, y ves todas las bodas de tus clientes desde una sola cuenta, con un solo inicio de sesión. Cuéntanos cuántas bodas manejas y te explicamos cómo lo organizamos.',
    group: 'Antes de empezar',
  },
  {
    question: '¿Cuántas invitaciones puedo enviar?',
    answer: 'Todas las que necesites, sin costo extra por invitado.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Mis invitados mayores sabrán usarla?',
    answer:
      'Se comparte por WhatsApp como cualquier mensaje: un enlace, un toque y se abre. Para confirmar solo eligen “Sí, ahí estaré”.',
    group: 'Invitados y confirmaciones',
  },
  {
    question: '¿Cuánto tiempo estará activa mi invitación?',
    answer: 'Está en línea hasta 15 días después de tu boda.',
    group: 'Cambios, idioma y duración',
  },
  {
    question: '¿Qué hace el asistente con IA?',
    answer:
      'Redacta tu historia y tu código de vestimenta, traduce a inglés y sugiere itinerario, hoteles y lugares. Es parte del Paquete Personalizado.',
    group: 'Asistente con IA',
  },
  {
    question: '¿Qué es la gestión de mesas?',
    answer:
      'Organiza a tus invitados confirmados en mesas desde una vista de cuadrícula o un plano visual de tu salón, con arrastrar y soltar. Es gratis con cualquier cuenta, sin contratar ningún paquete.',
    group: 'Gestión de mesas',
  },
);

// Spec 41 — preguntas que aplican a cualquier evento (pago, entrega, cómo la reciben los invitados).
const FAQ_FOR_ALL = new Set([
  '¿Tengo que diseñar mi invitación?',
  '¿Mis invitados necesitan descargar una aplicación?',
  '¿Cómo reciben la invitación mis invitados?',
  '¿Puedo saber quién confirmó?',
  '¿Cuánto tarda la entrega?',
  '¿Cómo se paga?',
  '¿Por qué no mandar un PDF o una imagen?',
  '¿Cuántas invitaciones puedo enviar?',
  '¿Mis invitados mayores sabrán usarla?',
]);
for (const item of FAQ_ITEMS) item.event = FAQ_FOR_ALL.has(item.question) ? 'todos' : 'bodas';

// Spec 41 — preguntas de XV años y de eventos. Solo hechos del producto (specs 37–40).
FAQ_ITEMS.push(
  {
    question: '¿Hacen invitaciones para bautizos o graduaciones?',
    answer: 'Hoy diseñamos bodas, XV años y eventos generales y de empresa. Escríbenos con tu fecha y te decimos qué diseño podemos adaptar.',
    group: 'Antes de empezar',
    event: 'todos',
  },
  {
    question: '¿Cuánto cuesta una invitación digital de XV años?',
    answer: `El paquete Esencial cuesta ${formatPrice(getEventPackage('xv-esencial').price)} MXN e incluye todas las secciones, confirmación, panel con mesas, aparta la fecha y pase con QR. Con álbum de fotos de la noche son ${formatPrice(getEventPackage('xv-album').price)} MXN.`,
    group: 'XV años',
    event: 'xv',
  },
  {
    question: '¿Puedo poner a todos mis padrinos?',
    answer: 'Sí. Cada padrino aparece con su nombre y lo que apadrina, y la corte de honor tiene su propia sección.',
    group: 'XV años',
    event: 'xv',
  },
  {
    question: '¿Puedo usar las fotos de mi sesión?',
    answer: 'Sí. Nos las mandas por WhatsApp y las acomodamos en la portada, la galería y el cierre de tu invitación.',
    group: 'XV años',
    event: 'xv',
  },
  {
    question: '¿Mis invitados reciben un pase para la entrada?',
    answer: 'Sí. Quien confirma recibe un pase con QR y en la puerta se registra su llegada desde el celular.',
    group: 'XV años',
    event: 'xv',
  },
  {
    question: '¿Cuánto cuesta una invitación para un evento?',
    answer: `${formatPrice(getEventPackage('eventos').price)} MXN por evento, sin costo por invitado. Incluye la plantilla con tu logo, un link para todos, confirmación con datos, panel con la lista en Excel, mesas y pase con QR.`,
    group: 'Eventos',
    event: 'eventos',
  },
  {
    question: '¿Cada invitado necesita su propio link?',
    answer: 'No. Compartes un solo link con todos y cada persona confirma con su nombre, sus datos y sus restricciones alimenticias.',
    group: 'Eventos',
    event: 'eventos',
  },
  {
    question: '¿Puedo descargar la lista de asistentes?',
    answer: 'Sí. Ves las confirmaciones al momento en tu panel y las descargas en Excel cuando quieras.',
    group: 'Eventos',
    event: 'eventos',
  },
  {
    question: '¿Puedo poner el logo y los colores de mi empresa?',
    answer: 'Sí. Las cuatro plantillas toman tu logo y el color de tu marca.',
    group: 'Eventos',
    event: 'eventos',
  },
);

// Preguntas de un evento: las suyas más las que aplican a todos.
export const faqFor = (event: MarketingEvent): FaqItem[] =>
  FAQ_ITEMS.filter((item) => item.event === event || item.event === 'todos');

export const getFaq = (question: string) => FAQ_ITEMS.find((item) => item.question === question)!;

// Preguntas de la landing, en el orden en que se muestran (spec 26). Son textos exactos de
// FAQ_ITEMS: no se renombran porque /paquetes, /wedding-planners y /disenos las buscan con getFaq.
export const LANDING_FAQ_QUESTIONS = [
  '¿Cómo se paga?',
  '¿Mis invitados necesitan descargar una aplicación?',
  '¿Mis invitados mayores sabrán usarla?',
  '¿Por qué no mandar un PDF o una imagen?',
  '¿Cuánto tarda la entrega?',
  '¿Puedo cambiar la información después de publicar?',
  '¿Cuánto tiempo estará activa mi invitación?',
  '¿Cuándo conviene enviarla?',
];

// Agrupa por tema respetando el orden de primera aparición.
export function groupFaq(items: FaqItem[]): { group: string; items: FaqItem[] }[] {
  const groups: { group: string; items: FaqItem[] }[] = [];
  for (const item of items) {
    let entry = groups.find((g) => g.group === item.group);
    if (!entry) {
      entry = { group: item.group, items: [] };
      groups.push(entry);
    }
    entry.items.push(item);
  }
  return groups;
}

// Spec 29 — preguntas frecuentes del álbum de fotos de los invitados. Las 8 se muestran en
// /album-de-fotos (con su JSON-LD); la página de venta del panel usa las 4 primeras más
// "¿Cuándo me conviene activarlo?".
const ALBUM_GROUP = 'Álbum de fotos';

// Spec 30 — precio del álbum de fotos. El público es `standalone` ($499); a un evento con invitación
// de Invyta se le muestra tachado y se le cobra `withInvitation`. Spec 41: $300 con cualquier invitación.
export const ALBUM_PRICE = { withInvitation: 300, standalone: 499 } as const;

export const ALBUM_FAQ: FaqItem[] = [
  {
    question: '¿Mis invitados tienen que descargar una app?',
    answer: 'No. Suben las fotos desde el navegador de su celular: abren su invitación o escanean el QR de las mesas.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Quién puede ver las fotos?',
    answer: 'Solo quien tenga el link de tu boda o el QR de las mesas. Tú puedes ocultar o borrar cualquier foto desde tu panel.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Cuándo se pueden subir fotos?',
    answer: 'A partir del día de tu boda y durante las 3 semanas siguientes.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Se pierde calidad?',
    answer: 'Las fotos se guardan a 2048 px, suficiente para verlas en pantalla completa o imprimirlas en tamaño postal.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Necesitan crear una cuenta?',
    answer: 'No. Con su link personal las fotos quedan con su nombre; con el QR de las mesas pueden escribirlo si quieren.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Cuántas fotos puede subir cada invitado?',
    answer: 'Hasta 30 por invitación, o por teléfono si entran con el QR de las mesas.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Cuánto tiempo se guardan?',
    answer: '1 año desde la fecha de tu boda. Las descargas todas juntas en tu dispositivo cuando quieras.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Puedo contratar el álbum sin invitación?',
    answer: `Sí. Crea tu cuenta gratis, entra a la sección Fotos y escríbenos por WhatsApp para activarlo. Cuesta $${ALBUM_PRICE.standalone} MXN, pago único.`,
    group: ALBUM_GROUP,
  },
  {
    question: '¿Puedo agregarlo si ya tengo mi invitación?',
    answer: 'Sí. Se agrega a cualquier invitación con diseño de Invyta: nos escribes por WhatsApp y lo activamos ese mismo día.',
    group: ALBUM_GROUP,
  },
];

export const ALBUM_PANEL_FAQ: FaqItem[] = [
  ...ALBUM_FAQ.slice(0, 4),
  {
    question: '¿Cuándo me conviene activarlo?',
    answer: 'Antes de la boda, para imprimir el QR con tus centros de mesa y avisar a tus invitados desde el principio.',
    group: ALBUM_GROUP,
  },
];

// Spec 30 — preguntas de la venta en una boda gratis (álbum sin invitación).
export const ALBUM_STANDALONE_PANEL_FAQ: FaqItem[] = [
  {
    question: '¿Necesito tener mi invitación con Invyta?',
    answer: 'No. El álbum funciona solo, con tu lista de invitados gratis. Si después contratas tu invitación, el álbum y sus fotos se quedan y toman su diseño.',
    group: ALBUM_GROUP,
  },
  {
    question: '¿Mis invitados tienen que descargar una app?',
    answer: 'No. Suben las fotos desde el navegador de su celular: con el QR de las mesas o con el link que les mandes por WhatsApp.',
    group: ALBUM_GROUP,
  },
  ...ALBUM_FAQ.slice(2, 4),
];
