import type { WeddingData } from '../types/wedding';
import { createInitialEventData } from '../../lib/wedding-defaults';

// Spec 40 — demo pública de la plantilla de empresa "Pase de acceso" (ID: corporate-pase-demo). Datos
// ficticios del diseño aprobado: Grupo Altavista, comida de fin de año en Casa Olmo (Polanco). Todas las
// secciones encendidas y bilingüe.
const base = createInitialEventData('corporate-pase-demo', 'corporate');

export const mockCorporatePaseDemo: WeddingData = {
  ...base,
  id: 'corporate-pase-demo',
  honorees: [{ name: 'Grupo Altavista' }],
  hasEnglish: true,
  isActive: true,
  corporate: {
    eventName: { es: 'Comida de fin de año', en: 'Year-end lunch' },
    headline: { es: 'Cerramos *el año* juntos', en: 'Closing *the year* together' },
    message: {
      quote: { es: 'Este año lo construimos *entre todos*, y queremos cerrarlo igual.', en: 'We built this year *together*, and we want to close it the same way.' },
      paragraphs: {
        es: 'Gracias por cada proyecto entregado, por las horas extra en el cierre de trimestre y por la forma en que se cuidaron como equipo. Los esperamos a la mesa para celebrar lo que logramos y brindar por lo que viene en 2028.',
        en: 'Thank you for every project delivered, for the extra hours at quarter close and for the way you looked after each other as a team. Join us at the table to celebrate what we achieved and toast to what comes in 2028.',
      },
      signature: 'Mariana Ortiz',
      signatureRole: { es: 'Directora general', en: 'Chief Executive Officer' },
    },
    arrival: {
      address: 'Av. Emilio Castelar 135, Polanco, Miguel Hidalgo',
      parking: { es: 'Valet sin costo en la entrada principal, de 13:30 a 20:00 h.', en: 'Complimentary valet at the main entrance, from 1:30 to 8:00 pm.' },
      notes: {
        es: 'Entrada por el jardín: muestra tu pase con QR en recepción. Habrá taxis de sitio a partir de las 18:00 h.',
        en: 'Enter through the garden and show your QR pass at reception. Licensed taxis will be available from 6:00 pm.',
      },
    },
    awards: {
      enabled: true,
      categories: [
        { name: { es: 'Colaborador del año', en: 'Employee of the year' }, description: { es: 'Para quien hizo la diferencia en el día a día.', en: 'For the person who made a difference every day.' } },
        { name: { es: 'Equipo del año', en: 'Team of the year' }, description: { es: 'El área que llevó más lejos sus metas de 2027.', en: 'The team that went furthest with its 2027 goals.' } },
        { name: { es: 'Trayectoria', en: 'Career' }, description: { es: 'Diez años o más construyendo Altavista.', en: 'Ten years or more building Altavista.' } },
      ],
      raffle: { es: 'Al final, una rifa entre todas las personas asistentes.', en: 'To close, a raffle among everyone who attends.' },
    },
    menu: {
      enabled: true,
      courses: [
        { name: { es: 'Entrada', en: 'Starter' }, description: { es: 'Crema de elote y poblano', en: 'Corn and poblano soup' } },
        { name: { es: 'Plato fuerte', en: 'Main course' }, description: { es: 'Filete en salsa de tres chiles', en: 'Beef tenderloin in three-chile sauce' } },
        { name: { es: 'Postre', en: 'Dessert' }, description: { es: 'Tarta de guayaba y queso', en: 'Guava and cheese tart' } },
      ],
    },
    transport: {
      enabled: true,
      items: [
        { label: { es: 'Ida', en: 'Departure' }, time: '13:15', place: { es: 'Torre Altavista, Av. Reforma 250 · lobby principal', en: 'Altavista Tower, 250 Reforma Ave. · main lobby' } },
        { label: { es: 'Regreso', en: 'Return' }, time: '19:15', place: { es: 'Entrada de Casa Olmo · llega a Torre Altavista', en: 'Casa Olmo entrance · back to Altavista Tower' } },
      ],
    },
    contact: { enabled: true, name: 'Lucía Méndez', role: { es: 'Recursos Humanos', en: 'Human Resources' }, phone: '55 4128 9037' },
    rsvp: { deadline: '2027-12-03', askArea: true },
  },
  event: {
    ...base.event,
    weddingId: 'corporate-pase-demo',
    date: '2027-12-10T20:00:00.000Z',
    time: '14:00',
    receptionVenue: {
      name: { es: 'Casa Olmo', en: 'Casa Olmo' },
      address: 'Av. Emilio Castelar 135, Polanco, Ciudad de México',
      description: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Av.+Emilio+Castelar+135+Polanco+Ciudad+de+Mexico',
      features: [],
    },
    dressCode: {
      ...base.event.dressCode,
      style: { es: 'Formal de día', en: 'Daytime formal' },
      description: {
        es: 'Traje sin corbata o vestido de cóctel. La comida es en jardín: considera calzado cómodo para pasto.',
        en: 'Suit without a tie or cocktail dress. Lunch is in a garden: consider comfortable shoes for grass.',
      },
      colors: { recommended: ['#16302A', '#2B2F36', '#C9B48F', '#EFE9DD'], avoid: [] },
    },
  },
  timeline: [
    { id: 't1', time: '14:00', title: { es: 'Bienvenida', en: 'Welcome' }, description: { es: 'Coctel en el jardín', en: 'Cocktails in the garden' }, icon: 'cocktail', location: 'Terraza' },
    { id: 't2', time: '15:00', title: { es: 'Comida', en: 'Lunch' }, description: { es: 'Menú de tres tiempos', en: 'Three-course menu' }, icon: 'dinner', location: 'Salón' },
    { id: 't3', time: '16:30', title: { es: 'Palabras de la dirección', en: 'Words from the leadership' }, description: { es: '', en: '' }, icon: 'speech', location: 'Salón' },
    { id: 't4', time: '17:00', title: { es: 'Reconocimientos y rifa', en: 'Awards and raffle' }, description: { es: '', en: '' }, icon: 'award', location: 'Salón' },
    { id: 't5', time: '18:00', title: { es: 'Brindis de cierre', en: 'Closing toast' }, description: { es: '', en: '' }, icon: 'toast', location: 'Terraza' },
  ],
  template: { id: 'corporate-pase' },
  // Álbum de fotos encendido para ver su pantalla en /evento/corporate-pase-demo/fotos.
  photoAlbum: { enabled: true, mode: 'open', activatedAt: '2026-11-30T00:00:00.000Z' },
};
