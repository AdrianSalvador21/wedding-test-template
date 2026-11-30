import type { WeddingData } from '../types/wedding';

// Spec 37 — demo pública del XV "Maison" (ID: xv-maison-demo). Mismo contenido que el prototipo
// aprobado. Las fotos con nombre viven en public/assets/wedding-images/xv-maison-demo/.
export const mockXvMaisonDemo: WeddingData = {
  id: 'xv-maison-demo',
  eventType: 'xv',
  honorees: [{ name: 'Valentina', fullName: 'Valentina Ríos Treviño' }],
  hosts: [
    { id: 'mama', name: 'Mariana Treviño', role: 'Mamá de la quinceañera', phone: '+52 33 1234-0000', email: 'mariana@email.com' },
    { id: 'papa', name: 'Alejandro Ríos Garza', role: 'Papá de la quinceañera', phone: '+52 33 1234-0001' },
  ],
  family: {
    enabled: true,
    parents: [
      { id: 'mama', label: 'Mi mamá', names: 'Mariana Treviño' },
      { id: 'papa', label: 'Mi papá', names: 'Alejandro Ríos Garza' },
    ],
    sponsors: [
      { id: 'velacion', role: 'Velación', names: 'Jorge y Lucía Treviño' },
      { id: 'tiara', role: 'Tiara', names: 'Ricardo y Paola Ríos' },
      { id: 'anillo', role: 'Anillo', names: 'Andrés y Sofía Garza' },
      { id: 'zapatillas', role: 'Zapatillas', names: 'Emilio y Renata Ochoa' },
      { id: 'ramo', role: 'Ramo', names: 'Daniela Ochoa' },
      { id: 'muneca', role: 'Última muñeca', names: 'Fernanda Treviño' },
    ],
    court: [
      { id: 'damas', group: 'Damas', names: ['Ximena Soto', 'Regina Lara', 'Camila Treviño', 'Natalia Robles', 'Valeria Mora'] },
      { id: 'chambelanes', group: 'Chambelanes', names: ['Diego Garza', 'Mateo Ochoa', 'Santiago Ríos', 'Emiliano Paz', 'Leonardo Cruz'] },
    ],
  },
  xv: {
    place: 'Guadalajara · Jalisco',
    message: {
      quote: {
        es: 'Quince años caben en una noche si la paso con quienes me hicieron ser yo.',
        en: 'Fifteen years fit into one night if I spend it with the people who made me who I am.',
      },
      paragraphs: [
        {
          es: 'Desde niña imaginé esta noche. Hoy sé que lo importante no es el vestido ni la fiesta, sino las personas que han estado conmigo en cada paso.',
          en: 'I have imagined this night since I was a little girl. Today I know that what matters is not the dress or the party, but the people who have been with me every step of the way.',
        },
        {
          es: 'Por eso quiero que estés ahí: para darte las gracias, bailar contigo y empezar juntos esta nueva etapa.',
          en: 'That is why I want you there: to thank you, to dance with you and to begin this new chapter together.',
        },
      ],
    },
    reservedColor: { name: { es: 'azul cielo', en: 'sky blue' }, hex: '#BFD7EA' },
    songRequest: true,
  },
  couple: {
    bride: { name: '', fullName: '', phone: '', email: '' },
    groom: { name: '', fullName: '', phone: '', email: '' },
    coupleEmail: '',
    hashtag: '#XVValentina',
    story: { es: '', en: '' },
    quote: { es: '', en: '' },
  },
  event: {
    weddingId: 'xv-maison-demo',
    date: '2027-03-13T23:00:00.000Z',
    time: '17:00',
    ceremony: { time: '17:00', duration: 60 },
    reception: { time: '20:30', duration: 360 },
    ceremonyVenue: {
      name: { es: 'Templo Expiatorio del Santísimo Sacramento', en: 'Expiatorio Temple of the Blessed Sacrament' },
      address: 'Calle Manuel López Cotilla 935, Col. Americana, Guadalajara',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Templo+Expiatorio+Guadalajara',
    },
    receptionVenue: {
      name: { es: 'Hacienda Los Arcos', en: 'Hacienda Los Arcos' },
      address: 'Camino a Santa Anita km 4, Tlajomulco de Zúñiga, Jalisco. Estacionamiento con valet.',
      description: '',
      features: [],
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tlajomulco+de+Zuniga+Jalisco',
    },
    dressCode: {
      style: { es: 'Etiqueta rigurosa', en: 'Black tie' },
      description: {
        es: 'Vestido largo para ellas; traje oscuro y corbata para ellos. Los tonos joya combinan con la noche.',
        en: 'Long dresses for her; dark suit and tie for him. Jewel tones suit the night.',
      },
      recommendations: { ladies: [], gentlemen: [] },
      colors: { recommended: ['#1F4A40', '#5B1F2C', '#D9C7A7', '#111111'], avoid: [] },
    },
    rsvpDeadline: '2027-02-13T23:59:59.000Z',
  },
  timeline: [
    { id: 'misa', time: '17:00', title: { es: 'Misa de acción de gracias', en: 'Thanksgiving mass' }, description: { es: 'Templo Expiatorio', en: 'Expiatorio Temple' }, icon: 'Church' },
    { id: 'recepcion', time: '20:30', title: { es: 'Recepción', en: 'Reception' }, description: { es: 'Hacienda Los Arcos', en: 'Hacienda Los Arcos' }, icon: 'Wine' },
    { id: 'vals', time: '21:30', title: { es: 'Vals', en: 'Waltz' }, description: { es: 'Con mi papá y mi corte de honor', en: 'With my dad and my court of honor' }, icon: 'Music', isHighlight: true },
    { id: 'zapatilla', time: '22:00', title: { es: 'Cambio de zapatilla y brindis', en: 'Shoe ceremony and toast' }, description: { es: 'Con mis padrinos', en: 'With my godparents' }, icon: 'Sparkles' },
    { id: 'cena', time: '22:30', title: { es: 'Cena', en: 'Dinner' }, description: { es: 'Menú de tres tiempos', en: 'Three-course menu' }, icon: 'Utensils' },
    { id: 'baile', time: '23:30', title: { es: 'Baile sorpresa', en: 'Surprise dance' }, description: { es: 'No te lo pierdas', en: 'Do not miss it' }, icon: 'Star', isHighlight: true },
    { id: 'after', time: '01:00', title: { es: 'After', en: 'After party' }, description: { es: 'La pista sigue abierta', en: 'The dance floor stays open' }, icon: 'Moon' },
  ],
  gallery: [],
  heroImage: { url: '', alt: 'Valentina con su vestido azul cielo' },
  specialMoments: [],
  relationshipStats: { yearsTogther: 0, adventures: 0, memories: 0, dreams: 0 },
  accommodation: {
    hotels: [
      {
        name: 'Hotel Casona de los Arcos',
        description: { es: 'A 8 minutos de la recepción · Desde $2,400 por noche', en: '8 minutes from the reception · From $2,400 per night' },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=hoteles+Tlajomulco',
      },
      {
        name: 'Hotel Américas Centro',
        description: { es: 'A 5 minutos del templo · Desde $1,850 por noche', en: '5 minutes from the church · From $1,850 per night' },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=hoteles+Colonia+Americana+Guadalajara',
      },
      {
        name: 'Casa Jardín Chapalita',
        description: { es: 'A 15 minutos de ambos lugares · Desde $1,600 por noche', en: '15 minutes from both venues · From $1,600 per night' },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=hoteles+Chapalita+Guadalajara',
      },
    ],
    recommendedPlaces: [],
  },
  transport: { parking: true, valetParking: true, rideshare: true },
  giftRegistry: {
    enabled: true,
    message: {
      es: 'Si además quieres tener un detalle conmigo, aquí van dos opciones.',
      en: 'If you would also like to give me something, here are two options.',
    },
    registries: [
      { id: 'liverpool', name: 'Liverpool', url: 'https://mesaderegalos.liverpool.com.mx/', description: { es: 'Número de evento 51234567', en: 'Event number 51234567' } },
    ],
    bankAccount: {
      bankName: 'BBVA',
      accountName: 'Valentina Ríos Treviño',
      accountNumber: '0123456789',
      clabe: '012320001234567890',
      description: { es: 'Transferencia o buzón en la recepción', en: 'Bank transfer or envelope box at the reception' },
    },
  },
  adultOnlyEvent: {
    enabled: true,
    message: {
      es: 'Queremos que esta noche la disfruten los adultos. Agradecemos que los niños se queden en casa.',
      en: 'We would like this night to be for adults. Thank you for letting the children stay home.',
    },
  },
  saveTheDate: { enabled: false, place: 'Guadalajara, Jalisco' },
  photoAlbum: { enabled: true, mode: 'open', activatedAt: '2026-11-30T00:00:00.000Z' },
  eventDay: { enabled: true, showTable: true, showFloorPlan: true, showAlbum: true },
  selectedGuestTickets: true,
  hasDiet: false,
  showConfirmCta: true,
  music: {
    enabled: true,
    fileName: 'default.mp3',
    title: 'Música de los XV',
    artist: '',
    autoplay: false,
    volume: 0.3,
    showControls: true,
    startTime: 0,
  },
  rsvp: { enabled: true, deadline: '2027-02-13', maxGuests: 4, dietaryOptions: true, customQuestions: [] },
  theme: { id: 'elegant' },
  template: { id: 'xv-maison' },
  status: 'draft',
  languages: ['es', 'en'],
  hasEnglish: true,
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2026-11-30T00:00:00.000Z',
  updatedAt: '2026-11-30T00:00:00.000Z',
};
