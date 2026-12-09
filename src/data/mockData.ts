import { SAVE_THE_DATE_DEMOS } from '../../lib/save-the-date-demos';
import { mockXvMaisonDemo } from './xvMaisonDemo';
import { mockXvGalaDemo } from './xvGalaDemo';
import { mockXvRomanceDemo } from './xvRomanceDemo';
import { mockXvCelestialDemo } from './xvCelestialDemo';
import { mockCorporateGrabadoDemo } from './corporateGrabadoDemo';
import { mockCorporatePaseDemo } from './corporatePaseDemo';
import { mockCorporateEditorialDemo } from './corporateEditorialDemo';
import { mockCorporateEscrituraDemo } from './corporateEscrituraDemo';
import { WeddingData } from '../types/wedding';

// Datos de prueba para María & Carlos

// Mock data para María & Carlos (ID: maria-carlos-2025)
export const mockWeddingMariaCarlos: WeddingData = {
  id: 'maria-carlos-2025',
  couple: {
    bride: {
      name: 'Maria',
      fullName: 'María Elena González',
      phone: '+52 55 1234-5678',
      email: 'maria@email.com',
      instagram: '@maria_gonzalez',
      facebook: 'maria.gonzalez'
    },
    groom: {
      name: 'Juan',
      fullName: 'Carlos Antonio Rodríguez',
      phone: '+52 55 8765-4321',
      email: 'carlos@email.com',
      instagram: '@carlos_rodriguez',
      facebook: 'carlos.rodriguez'
    },
    coupleEmail: 'maria.carlos@email.com',
    hashtag: '#María&Juan2025',
    story: {
      es: 'Hace más de 6 años, el destino nos unió en una cafetería de la ciudad. Lo que comenzó como una conversación casual se convirtió en risas compartidas, sueños entrelazados y un amor que creció día a día. Hoy, queremos celebrar este momento único rodeados de las personas que más queremos.',
      en: 'More than 6 years ago, destiny brought us together in a city café. What began as a casual conversation turned into shared laughter, intertwined dreams, and a love that grew day by day. Today, we want to celebrate this unique moment surrounded by the people we love most.'
    },
    quote: {
      es: 'El amor no es solo mirarse el uno al otro, sino mirar juntos en la misma dirección.',
      en: 'Love is not just looking at each other, but looking together in the same direction.'
    }
  },
  event: {
    weddingId: 'maria-carlos-2025',
    date: '2026-11-21T16:00:00.000Z',
    time: '16:00',
    ceremony: {
      time: '16:00',
      duration: 45
    },
    reception: {
      time: '19:30',
      duration: 360
    },
    ceremonyVenue: {
      name: {
        es: 'Iglesia del Sagrado Corazón',
        en: 'Sacred Heart Church'
      },
      address: 'Calle de los Santos 456, Ciudad, Estado 12345',
      coordinates: {
        lat: 19.4290,
        lng: -99.1285
      },
      description: 'Hermosa iglesia con arquitectura colonial donde celebraremos nuestra ceremonia religiosa'
    },
    receptionVenue: {
      name: {
        es: 'Jardines del Edén',
        en: 'Eden Gardens'
      },
      address: 'Av. Principal 123, Ciudad, Estado 12345',
      coordinates: {
        lat: 19.4326,
        lng: -99.1332
      },
      description: 'Un hermoso lugar rodeado de naturaleza, perfecto para celebrar nuestro amor. Con amplios jardines, salones elegantes y vistas espectaculares.',
      features: [
        'Jardines exteriores para cóctel',
        'Salón principal climatizado',
        'Estacionamiento amplio y seguro',
        'Área de fotos panorámicas',
        'Coctelera al aire libre',
        'Música y sonido profesional'
      ]
    },
    dressCode: {
      style: {
        es: 'Formal / Cocktail',
        en: 'Formal / Cocktail'
      },
      description: {
        es: 'Queremos que te sientas elegante y cómodo en nuestra celebración',
        en: 'We want you to feel elegant and comfortable at our celebration'
      },
      recommendations: {
        ladies: [
          'Vestidos midi o largos elegantes',
          'Conjuntos de falda y blusa sofisticados',
          'Pantalones de vestir con blusa elegante',
          'Vestidos cóctel o de fiesta'
        ],
        gentlemen: [
          'Traje completo (saco y pantalón)',
          'Pantalón de vestir con camisa y saco',
          'Camisa de vestir (corbata opcional)',
          'Zapatos de vestir formales'
        ]
      },
      colors: {
        recommended: ['#8b7355', '#a67c5a', '#d4af8c', '#2c3e50', '#8e44ad', '#27ae60'],
        avoid: ['#ffffff', '#f8f8ff', '#ff0000', '#00ff00']
      }
    },
    rsvpDeadline: '2025-10-15T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'arrival',
      time: '15:30',
      title: {
        es: 'Llegada de Invitados',
        en: 'Guest Arrival'
      },
      description: {
        es: 'Recepción y bienvenida en los jardines',
        en: 'Reception and welcome in the gardens'
      },
      icon: 'MapPin'
    },
    {
      id: 'ceremony',
      time: '16:00',
      title: {
        es: 'Ceremonia Civil',
        en: 'Civil Ceremony'
      },
      description: {
        es: '¡El momento más esperado! Intercambio de votos',
        en: 'The most awaited moment! Exchange of vows'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'cocktail',
      time: '18:00',
      title: {
        es: 'Cóctel de Celebración',
        en: 'Celebration Cocktail'
      },
      description: {
        es: 'Aperitivos y bebidas mientras preparamos la recepción',
        en: 'Appetizers and drinks while we prepare the reception'
      },
      icon: 'Utensils'
    },
    {
      id: 'reception',
      time: '19:30',
      title: {
        es: 'Cena y Brindis',
        en: 'Dinner and Toast'
      },
      description: {
        es: 'Cena especial con nuestros seres queridos',
        en: 'Special dinner with our loved ones'
      },
      icon: 'Utensils'
    },
    {
      id: 'party',
      time: '21:00',
      title: {
        es: '¡A Bailar!',
        en: 'Let\'s Dance!'
      },
      description: {
        es: 'Música, baile y diversión hasta altas horas',
        en: 'Music, dancing and fun until late hours'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'photo1',
      url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3',
      alt: 'María y Carlos en la playa',
      cols: 2,
      rows: 2
    },
    {
      id: 'photo2',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3',
      alt: 'Momento romántico',
      cols: 1,
      rows: 1
    },
    {
      id: 'photo3',
      url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3',
      alt: 'Caminando juntos',
      cols: 1,
      rows: 1
    },
    {
      id: 'photo4',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3',
      alt: 'Atardecer romántico',
      cols: 1,
      rows: 2
    },
    {
      id: 'photo5',
      url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3',
      alt: 'Sonrisas de amor',
      cols: 1,
      rows: 1
    },
    {
      id: 'photo6',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3',
      alt: 'Momentos especiales',
      cols: 1,
      rows: 1
    }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'María y Carlos - Imagen principal de boda'
  },
  specialMoments: [
    {
      year: '2018',
      title: 'Primer Encuentro',
      description: 'Nos conocimos en una cafetería del centro'
    },
    {
      year: '2021',
      title: 'Nuestra Primera Casa',
      description: 'Comenzamos a vivir juntos'
    },
    {
      year: '2024',
      title: 'La Propuesta',
      description: 'Carlos le pidió matrimonio a María en la playa'
    }
  ],
  relationshipStats: {
    yearsTogther: 6,
    adventures: 47,
    memories: 1250,
    dreams: 8
  },
  accommodation: {
    hotels: [
    {
      name: 'Hotel Boutique Central',
      distance: '5 min del lugar',
      price: 'Desde $120/noche',
      phone: '+52 55 1111-2222',
      website: 'www.hotelboutiquecentral.com',
      amenities: ['WiFi gratuito', 'Desayuno incluido', 'Estacionamiento']
    },
    {
      name: 'Gran Hotel Plaza',
      distance: '10 min del lugar',
      price: 'Desde $80/noche',
      phone: '+52 55 3333-4444',
      website: 'www.granhotelplaza.com',
      amenities: ['WiFi gratuito', 'Gimnasio', 'Piscina']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Hotel Boutique Central', 'Gran Hotel Plaza'],
      schedule: ['15:00', '15:15', '15:30']
    },
    publicTransport: 'Estación de metro a 2 cuadras',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: 'Tu presencia es nuestro regalo más valioso, pero si deseas hacernos un obsequio, hemos preparado algunas opciones:',
    registries: [
      {
        id: 'liverpool',
        name: 'Liverpool',
        url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/123456789',
        description: 'Mesa de regalos en Liverpool con todo lo que necesitamos para nuestro hogar'
      },
      {
        id: 'amazon',
        name: 'Amazon',
        url: 'https://www.amazon.com.mx/hz/wishlist/ls/2ABCDEFGHIJKL',
        description: 'Lista de deseos en Amazon con productos prácticos para nuestra nueva vida juntos'
      },
      {
        id: 'palacio',
        name: 'El Palacio de Hierro',
        url: 'https://www.elpalaciodehierro.com/mesa-de-regalos/maria-carlos-2025',
        description: 'Mesa de regalos con artículos elegantes y de calidad'
      }
    ],
    bankAccount: {
      bankName: 'Banco BBVA',
      accountName: 'María Elena González',
      accountNumber: '1234567890',
      clabe: '012345678901234567',
      description: 'También puedes contribuir directamente a nuestra cuenta bancaria'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: 'Aunque adoramos a los pequeños de la familia, hemos decidido que nuestra celebración sea solo para adultos. Esperamos que puedan acompañarnos en esta noche especial.'
  },
  rsvp: {
    enabled: true,
    deadline: '2025-10-01',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  theme: {
    id: 'classic'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock data para Ana & Luis (ID: ana-luis-2025) - Diferente estilo
export const mockWeddingAnaLuis: WeddingData = {
  id: 'ana-luis-2025',
  couple: {
    bride: {
      name: 'Ana',
      fullName: 'Ana Sofía Martínez',
      phone: '+52 55 9876-5432',
      email: 'ana@email.com',
      instagram: '@ana_martinez',
      facebook: 'ana.martinez'
    },
    groom: {
      name: 'Luis',
      fullName: 'Luis Fernando López',
      phone: '+52 55 2468-1357',
      email: 'luis@email.com',
      instagram: '@luis_lopez',
      facebook: 'luis.lopez'
    },
    coupleEmail: 'ana.luis@email.com',
    hashtag: '#AnaYLuis2025',
    story: {
      es: 'Nuestros caminos se cruzaron en la universidad hace 8 años. Entre estudios, café y largas conversaciones descubrimos que éramos almas gemelas. Hoy escribimos un nuevo capítulo de nuestra historia de amor.',
      en: 'Our paths crossed at university 8 years ago. Between studies, coffee and long conversations we discovered we were soulmates. Today we write a new chapter in our love story.'
    },
    quote: {
      es: 'El amor verdadero no tiene final, porque el verdadero amor nunca termina.',
      en: 'True love has no ending, because true love never ends.'
    }
  },
  event: {
    weddingId: 'ana-luis-2025',
    date: '2025-09-15T17:00:00.000Z',
    time: '17:00',
    ceremony: {
      time: '17:00',
      duration: 50
    },
    reception: {
      time: '20:00',
      duration: 300
    },
    ceremonyVenue: {
      name: {
        es: 'Capilla San Francisco',
        en: 'San Francisco Chapel'
      },
      address: 'Plaza Principal s/n, Pueblo Mágico, Estado 54321',
      coordinates: {
        lat: 20.5920,
        lng: -100.3850
      },
      description: 'Hermosa capilla colonial del siglo XVIII con arquitectura tradicional mexicana'
    },
    receptionVenue: {
      name: {
        es: 'Hacienda San Miguel',
        en: 'San Miguel Hacienda'
      },
      address: 'Carretera Nacional Km 25, Pueblo Mágico, Estado 54321',
      coordinates: {
        lat: 20.5937,
        lng: -100.3898
      },
      description: 'Una hermosa hacienda colonial con arquitectura tradicional mexicana, rodeada de viñedos y jardines botánicos.',
      features: [
        'Salón de baile con vigas de madera',
        'Jardines con fuente central',
        'Viñedos como backdrop',
        'Terraza panorámica',
        'Cava de vinos',
        'Área de cóctel al aire libre'
      ]
    },
    dressCode: {
      style: {
        es: 'Garden Party / Semi-Formal',
        en: 'Garden Party / Semi-Formal'
      },
      description: {
        es: 'Un estilo elegante pero relajado, perfecto para una celebración al aire libre',
        en: 'An elegant but relaxed style, perfect for an outdoor celebration'
      },
      recommendations: {
        ladies: [
          'Vestidos florales o de colores pasteles',
          'Faldas midi con blusas elegantes',
          'Jumpsuit elegante',
          'Zapatos cómodos (evitar tacones muy altos)'
        ],
        gentlemen: [
          'Guayabera o camisa elegante',
          'Pantalón de lino o algodón',
          'Saco sport opcional',
          'Zapatos cómodos de cuero'
        ]
      },
      colors: {
        recommended: ['#f4e4bc', '#dda15e', '#bc6c25', '#8b5a2b', '#6f4e37', '#3e8e41'],
        avoid: ['#ffffff', '#000000', '#ff0066']
      }
    },
    rsvpDeadline: '2025-08-15T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'welcome',
      time: '16:30',
      title: {
        es: 'Bienvenida',
        en: 'Welcome'
      },
      description: {
        es: 'Recibimiento con agua de sabores y canapés',
        en: 'Reception with flavored water and canapés'
      },
      icon: 'Users'
    },
    {
      id: 'ceremony',
      time: '17:00',
      title: {
        es: 'Ceremonia Religiosa',
        en: 'Religious Ceremony'
      },
      description: {
        es: 'Ceremonia en la capilla colonial',
        en: 'Ceremony at the colonial chapel'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'toast',
      time: '17:50',
      title: {
        es: 'Brindis de Bienvenida',
        en: 'Welcome Toast'
      },
      description: {
        es: 'Celebración con vino de la región',
        en: 'Celebration with regional wine'
      },
      icon: 'Wine'
    },
    {
      id: 'photos',
      time: '18:30',
      title: {
        es: 'Golden Hour',
        en: 'Golden Hour'
      },
      description: {
        es: 'Sesión de fotos en los viñedos',
        en: 'Photo session in the vineyards'
      },
      icon: 'Camera'
    },
    {
      id: 'dinner',
      time: '20:00',
      title: {
        es: 'Cena de Gala',
        en: 'Gala Dinner'
      },
      description: {
        es: 'Menú mexicano contemporáneo',
        en: 'Contemporary Mexican menu'
      },
      icon: 'Utensils'
    },
    {
      id: 'party',
      time: '22:00',
      title: {
        es: 'Fiesta',
        en: 'Party'
      },
      description: {
        es: 'Música en vivo y baile hasta el amanecer',
        en: 'Live music and dancing until dawn'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'engagement1',
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3',
      alt: 'Ana y Luis en el campo',
      cols: 2,
      rows: 1
    },
    {
      id: 'engagement2',
      url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?ixlib=rb-4.0.3',
      alt: 'Momento íntimo',
      cols: 1,
      rows: 2
    },
    {
      id: 'engagement3',
      url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3',
      alt: 'Sonrisas genuinas',
      cols: 1,
      rows: 1
    },
    {
      id: 'engagement4',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3',
      alt: 'Atardecer dorado',
      cols: 1,
      rows: 1
    }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Ana y Luis - Imagen principal de boda'
  },
  specialMoments: [
    {
      year: '2017',
      title: 'Universidad',
      description: 'Nos conocimos en la biblioteca de la facultad'
    },
    {
      year: '2020',
      title: 'Graduación',
      description: 'Celebramos juntos nuestro título profesional'
    },
    {
      year: '2023',
      title: 'La Propuesta',
      description: 'Luis propuso matrimonio en Tequila, Jalisco'
    }
  ],
  relationshipStats: {
    yearsTogther: 8,
    adventures: 62,
    memories: 2341,
    dreams: 12
  },
  accommodation: {
    hotels: [
    {
      name: 'Posada Colonial San Miguel',
      distance: '2 min del lugar',
      price: 'Desde $150/noche',
      phone: '+52 33 5555-7777',
      amenities: ['Arquitectura colonial', 'Spa', 'Restaurant gourmet']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: false,
    shuttleService: {
      available: true,
      pickupPoints: ['Centro del pueblo', 'Posada Colonial'],
      schedule: ['16:00', '16:30']
    },
    publicTransport: 'Autobús desde la ciudad cada hora',
    rideshare: false
  },
  giftRegistry: {
    enabled: true,
    message: 'Tu presencia es nuestro regalo más preciado, pero si deseas contribuir a nuestro futuro juntos:',
    registries: [
      {
        id: 'coppel',
        name: 'Coppel',
        url: 'https://www.coppel.com/mesa-de-regalos/ana-luis-2025',
        description: 'Mesa de regalos en Coppel con productos para el hogar'
      },
      {
        id: 'elektra',
        name: 'Elektra',
        url: 'https://www.elektra.com.mx/mesa-de-regalos/654321',
        description: 'Lista de electrodomésticos y productos tecnológicos'
      },
      {
        id: 'sears',
        name: 'Sears',
        url: 'https://www.sears.com.mx/mesa-de-regalos/ana-luis-2025',
        description: 'Mesa de regalos con artículos de hogar y decoración'
      }
    ],
    bankAccount: {
      bankName: 'Banco Santander',
      accountName: 'Ana Sofía Martínez',
      accountNumber: '0987654321',
      clabe: '987654321012345678',
      description: 'También puedes hacer tu aportación directamente a nuestra cuenta'
    }
  },
  adultOnlyEvent: {
    enabled: false
  },
  rsvp: {
    enabled: true,
    deadline: '2025-08-15',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  theme: {
    id: 'modern'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock wedding con tema Luxury Navy
export const mockWeddingLuxury: WeddingData = {
  id: 'isabella-alexander-2025',
  couple: {
    bride: {
      name: 'Isabella',
      fullName: 'Isabella Victoria Rossi',
      phone: '+52 646 100-2000',
      email: 'isabella@example.com'
    },
    groom: {
      name: 'Alexander',
      fullName: 'Alexander James Montgomery',
      phone: '+52 646 100-2001',
      email: 'alexander@example.com'
    },
    coupleEmail: 'isabella.alexander@example.com',
    hashtag: '#IsabellaAndAlexander2025',
    story: {
      es: 'Isabella y Alexander se conocieron en París durante un intercambio académico en la Sorbona. Cinco años después, con carreras consolidadas en diferentes continentes, decidieron que el amor no conoce fronteras. Su historia es de elegancia, sofisticación y una conexión que trasciende océanos.',
      en: 'Isabella and Alexander met in Paris during an academic exchange at the Sorbonne. Five years later, with established careers on different continents, they decided that love knows no borders. Their story is one of elegance, sophistication and a connection that transcends oceans.'
    },
    quote: {
      es: 'El amor no conoce fronteras',
      en: 'Love knows no borders'
    }
  },
  event: {
    weddingId: 'isabella-alexander-2025',
    date: '2025-09-20T18:00:00.000Z',
    time: '18:00',
    ceremony: {
      time: '18:00',
      duration: 45
    },
    reception: {
      time: '20:00',
      duration: 300
    },
    ceremonyVenue: {
      name: {
        es: 'Château de la Vigne - Capilla',
        en: 'Château de la Vigne - Chapel'
      },
      address: 'Carretera Valle de Guadalupe Km 95, Ensenada, Baja California 22750',
      coordinates: {
        lat: 32.1456,
        lng: -116.8765
      },
      description: 'Capilla gótica del Château con arquitectura francesa y elegancia contemporánea.'
    },
    receptionVenue: {
      name: {
        es: 'Château de la Vigne',
        en: 'Château de la Vigne'
      },
      address: 'Carretera Valle de Guadalupe Km 95, Ensenada, Baja California 22750',
      coordinates: {
        lat: 32.1456,
        lng: -116.8765
      },
      description: 'Un château privado con viñedos y vista al valle, arquitectura francesa y elegancia contemporánea.',
      features: ['Viñedos privados', 'Capilla gótica', 'Jardines franceses', 'Terraza panorámica', 'Bodega de vinos']
    },
    dressCode: {
      style: {
        es: 'Formal Elegance',
        en: 'Formal Elegance'
      },
      description: {
        es: 'Elegancia formal con toques de sofisticación europea. Paleta de azul marino, dorado y tonos neutros.',
        en: 'Formal elegance with touches of European sophistication. Navy blue, gold and neutral tone palette.'
      },
      recommendations: {
        ladies: [
          'Vestidos largos en tonos azul marino, dorado suave o champagne',
          'Cocktail dress elegante con accesorios dorados',
          'Evitar blanco, marfil y colores muy llamativos',
          'Zapatos elegantes, preferiblemente con suela blanda para los jardines'
        ],
        gentlemen: [
          'Smoking o traje formal en azul marino o negro',
          'Corbata o corbatín en tonos dorados o azul',
          'Camisa blanca de vestir',
          'Zapatos de vestir en cuero negro o marrón'
        ]
      },
      colors: {
        recommended: ['#1e3a8a', '#3b82f6', '#f59e0b', '#fbbf24', '#f8fafc', '#334155'],
        avoid: ['#ffffff', '#f8f8ff', '#ff69b4', '#00ff00']
      }
    },
    rsvpDeadline: '2025-08-15T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'arrival',
      time: '17:30',
      title: {
        es: 'Llegada y Recepción',
        en: 'Arrival and Reception'
      },
      description: {
        es: 'Recibimiento con champagne y vista a los viñedos',
        en: 'Reception with champagne and vineyard views'
      },
      icon: 'Users'
    },
    {
      id: 'ceremony',
      time: '18:00',
      title: {
        es: 'Ceremonia Civil',
        en: 'Civil Ceremony'
      },
      description: {
        es: 'Unión en la capilla gótica del Château',
        en: 'Union in the Gothic chapel of the Château'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'cocktail',
      time: '18:30',
      title: {
        es: 'Cocktail Hour',
        en: 'Cocktail Hour'
      },
      description: {
        es: 'Canapés gourmet y cata de vinos en la terraza',
        en: 'Gourmet canapés and wine tasting on the terrace'
      },
      icon: 'Wine'
    },
    {
      id: 'dinner',
      time: '20:00',
      title: {
        es: 'Cena de Gala',
        en: 'Gala Dinner'
      },
      description: {
        es: 'Menú degustación francés-mexicano de 7 tiempos',
        en: '7-course French-Mexican tasting menu'
      },
      icon: 'Utensils'
    },
    {
      id: 'speeches',
      time: '21:30',
      title: {
        es: 'Brindis y Palabras',
        en: 'Toasts and Words'
      },
      description: {
        es: 'Momento íntimo con familia y amigos',
        en: 'Intimate moment with family and friends'
      },
      icon: 'MessageCircle'
    },
    {
      id: 'party',
      time: '22:30',
      title: {
        es: 'Celebración',
        en: 'Celebration'
      },
      description: {
        es: 'Baile con orquesta y DJ hasta el amanecer',
        en: 'Dancing with orchestra and DJ until dawn'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'engagement1',
      url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Isabella y Alexander en París',
      cols: 2,
      rows: 1
    },
    {
      id: 'engagement2',
      url: 'https://images.unsplash.com/photo-1504473220234-f8c7e2bd2d30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Momento elegante',
      cols: 1,
      rows: 2
    },
    {
      id: 'engagement3',
      url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Sofisticación natural',
      cols: 1,
      rows: 1
    },
    {
      id: 'engagement4',
      url: 'https://images.unsplash.com/photo-1475968098848-1b9c4e8c2c1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Elegancia europea',
      cols: 1,
      rows: 1
    },
    {
      id: 'engagement5',
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Momento íntimo',
      cols: 1,
      rows: 1
    },
    {
      id: 'engagement6',
      url: 'https://images.unsplash.com/photo-1464691110742-1353c4b1cda8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Caminando juntos',
      cols: 1,
      rows: 1
    }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Isabella y Alexander - Una historia de elegancia'
  },
  specialMoments: [
    {
      year: '2019',
      title: 'París, La Sorbona',
      description: 'Primer encuentro durante el intercambio académico'
    },
    {
      year: '2021',
      title: 'Graduación Conjunta',
      description: 'Maestría en Arte y Negocios Internacionales'
    },
    {
      year: '2023',
      title: 'Versailles',
      description: 'Alexander propuso en los jardines del palacio'
    },
    {
      year: '2024',
      title: 'Proyecto Conjunto',
      description: 'Fundación de la ONG educativa "Bridges of Knowledge"'
    }
  ],
  relationshipStats: {
    yearsTogther: 6,
    adventures: 89,
    memories: 3247,
    dreams: 25
  },
  accommodation: {
    hotels: [
    {
      name: 'Château de la Vigne - Suites',
      distance: 'En el mismo lugar',
      price: 'Desde $400/noche',
      phone: '+52 646 123-4567',
      amenities: ['Suites de lujo', 'Spa privado', 'Servicio de conserjería', 'Desayuno gourmet']
    },
    {
      name: 'Hotel Boutique Valle',
      distance: '15 min del lugar',
      price: 'Desde $250/noche',
      phone: '+52 646 234-5678',
      amenities: ['Vista a viñedos', 'Piscina', 'Restaurant premiado']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Aeropuerto de Tijuana', 'Hotel Boutique Valle', 'Centro de Ensenada'],
      schedule: ['16:00', '16:30', '17:00']
    },
    publicTransport: 'Servicio de transporte privado disponible',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: 'Vuestra presencia es el regalo más valioso. Si deseáis contribuir a nuestro futuro juntos:',
    registries: [
      {
        id: 'palacio',
        name: 'El Palacio de Hierro',
        url: 'https://www.elpalaciodehierro.com/mesa-de-regalos/isabella-alexander-2025',
        description: 'Mesa de regalos premium con artículos de lujo para el hogar'
      },
      {
        id: 'liverpool',
        name: 'Liverpool',
        url: 'https://www.liverpool.com.mx/mesa-de-regalos/luxury-2025',
        description: 'Selección curada de productos de alta gama'
      }
    ],
    bankAccount: {
      bankName: 'Banco Santander Private Banking',
      accountName: 'Isabella V. Rossi',
      accountNumber: '1234567890',
      clabe: '123456789012345678',
      description: 'También podéis hacer vuestra aportación directamente'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: 'Para mantener la elegancia y sofisticación de la velada, hemos decidido que sea un evento solo para adultos. Agradecemos vuestra comprensión.'
  },
  rsvp: {
    enabled: true,
    deadline: '2025-08-20',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  theme: {
    id: 'luxury'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock data para Valentina & Sebastián (ID: valentina-sebastian-2025) - Tema Premium
export const mockWeddingPremium: WeddingData = {
  id: 'valentina-sebastian-2025',
  couple: {
    bride: {
      name: 'Valentina',
      fullName: 'Valentina Sofia Mendoza',
      phone: '+52 55 2345-6789',
      email: 'valentina@email.com',
      instagram: '@valentina_mendoza',
      facebook: 'valentina.mendoza'
    },
    groom: {
      name: 'Sebastián',
      fullName: 'Sebastián Alejandro Herrera',
      phone: '+52 55 9876-5432',
      email: 'sebastian@email.com',
      instagram: '@sebastian_herrera',
      facebook: 'sebastian.herrera'
    },
    coupleEmail: 'vale.seb@email.com',
    hashtag: '#ValentinaySebastian2025',
    story: {
      es: 'Nuestro amor floreció como una rosa dorada en el jardín de la vida. Desde aquella primera mirada en la galería de arte hasta hoy, hemos tejido una historia de pasión, arte y sueños compartidos. En cada atardecer, en cada risa, en cada momento de silencio, hemos construido un amor que trasciende el tiempo.',
      en: 'Our love blossomed like a golden rose in the garden of life. From that first glance in the art gallery until today, we have woven a story of passion, art and shared dreams. In every sunset, in every laugh, in every moment of silence, we have built a love that transcends time.'
    },
    quote: {
      es: 'En el arte del amor, cada día pintamos juntos un lienzo de eternidad.',
      en: 'In the art of love, every day we paint together a canvas of eternity.'
    }
  },
  event: {
    weddingId: 'valentina-sebastian-2025',
    date: '2025-12-14T17:00:00.000Z',
    time: '17:00',
    ceremony: {
      time: '17:00',
      duration: 50
    },
    reception: {
      time: '20:00',
      duration: 420
    },
    ceremonyVenue: {
      name: {
        es: 'Jardín Botánico de Chapultepec',
        en: 'Chapultepec Botanical Garden'
      },
      address: 'Av. Paseo de la Reforma S/N, Chapultepec, Ciudad de México',
      coordinates: {
        lat: 19.4194,
        lng: -99.1832
      },
      description: 'Un santuario natural en el corazón de la ciudad, donde la naturaleza y el arte se fusionan en perfecta armonía'
    },
    receptionVenue: {
      name: {
        es: 'Hacienda San Angel',
        en: 'Hacienda San Angel'
      },
      address: 'Calz. Desierto de los Leones 4620, Alcantarilla, Ciudad de México',
      coordinates: {
        lat: 19.3611,
        lng: -99.2594
      },
      description: 'Una hacienda colonial del siglo XVIII restaurada con elegancia contemporánea, rodeada de jardines de rosas y fuentes de cantera.',
      features: [
        'Jardines de rosas premium',
        'Salón de cristal con vista panorámica',
        'Capilla privada',
        'Terraza con fuentes artesanales',
        'Sala de cata privada',
        'Servicio de sommeliers'
      ]
    },
    dressCode: {
      style: {
        es: 'Gala / Black Tie Opcional',
        en: 'Gala / Black Tie Optional'
      },
      description: {
        es: 'Una celebración de elegancia y sofisticación, donde cada detalle refleja la belleza del momento',
        en: 'A celebration of elegance and sophistication, where every detail reflects the beauty of the moment'
      },
      recommendations: {
        ladies: [
          'Vestidos largos de gala',
          'Vestidos cocktail elegantes',
          'Tonos burgundy, rose gold y champagne son bienvenidos',
          'Complementos dorados y joyería fina'
        ],
        gentlemen: [
          'Esmoquin negro o azul marino',
          'Traje oscuro con corbata de seda',
          'Gemelos y accesorios elegantes',
          'Zapatos de charol o cuero fino'
        ]
      },
      colors: {
        recommended: ['#a08060', '#c9b49a', '#b8a687', '#2c3e50', '#8e44ad', '#c0392b'],
        avoid: ['#ffffff', '#f8f8ff', '#ff0000', '#00ff00']
      }
    },
    rsvpDeadline: '2025-11-01T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'arrival',
      time: '16:30',
      title: {
        es: 'Recepción de Invitados',
        en: 'Guest Reception'
      },
      description: {
        es: 'Bienvenida con copa de champagne rosé',
        en: 'Welcome with rosé champagne'
      },
      icon: 'MapPin'
    },
    {
      id: 'ceremony',
      time: '17:00',
      title: {
        es: 'Ceremonia Sacred',
        en: 'Sacred Ceremony'
      },
      description: {
        es: 'Unión de almas bajo el rosal dorado',
        en: 'Union of souls under the golden rose bush'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'photos',
      time: '17:50',
      title: {
        es: 'Sesión Artística',
        en: 'Artistic Session'
      },
      description: {
        es: 'Retratos en los jardines de rosas',
        en: 'Portraits in the rose gardens'
      },
      icon: 'Camera'
    },
    {
      id: 'cocktail',
      time: '19:00',
      title: {
        es: 'Cocktail Premium',
        en: 'Premium Cocktail'
      },
      description: {
        es: 'Canapés gourmet y mixología de autor',
        en: 'Gourmet canapés and signature mixology'
      },
      icon: 'Wine'
    },
    {
      id: 'reception',
      time: '20:00',
      title: {
        es: 'Cena de Degustación',
        en: 'Tasting Dinner'
      },
      description: {
        es: 'Menú de 6 tiempos con maridaje de vinos',
        en: '6-course menu with wine pairing'
      },
      icon: 'Utensils'
    },
    {
      id: 'speeches',
      time: '21:30',
      title: {
        es: 'Brindis de Amor',
        en: 'Toast of Love'
      },
      description: {
        es: 'Palabras del corazón y champagne Cristal',
        en: 'Words from the heart and Cristal champagne'
      },
      icon: 'MessageCircle'
    },
    {
      id: 'party',
      time: '22:30',
      title: {
        es: 'Celebración Dorada',
        en: 'Golden Celebration'
      },
      description: {
        es: 'Baile con orquesta sinfónica y DJ',
        en: 'Dancing with symphony orchestra and DJ'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'premium1',
      url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Valentina y Sebastián en la galería',
      cols: 2,
      rows: 1
    },
    {
      id: 'premium2',
      url: 'https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Momento artístico',
      cols: 1,
      rows: 2
    },
    {
      id: 'premium3',
      url: 'https://images.unsplash.com/photo-1518568814500-bf0f8d125f46?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Atardecer dorado',
      cols: 1,
      rows: 1
    },
    {
      id: 'premium4',
      url: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Elegancia premium',
      cols: 1,
      rows: 1
    },
    {
      id: 'premium5',
      url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Sonrisas doradas',
      cols: 1,
      rows: 1
    },
    {
      id: 'premium6',
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Caminando hacia el futuro',
      cols: 1,
      rows: 1
    }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Valentina y Sebastián - Una historia de arte y amor'
  },
  specialMoments: [
    {
      year: '2020',
      title: 'Galería de Arte',
      description: 'Nos conocimos en una exposición de arte contemporáneo'
    },
    {
      year: '2022',
      title: 'Primera Exposición Juntos',
      description: 'Colaboramos en una muestra de arte digital'
    },
    {
      year: '2024',
      title: 'Propuesta Artística',
      description: 'Sebastián creó una instalación solo para pedirle matrimonio'
    },
    {
      year: '2025',
      title: 'Estudio Compartido',
      description: 'Abrimos nuestro atelier conjunto "Amor en Lienzo"'
    }
  ],
  relationshipStats: {
    yearsTogther: 5,
    adventures: 127,
    memories: 2847,
    dreams: 31
  },
  accommodation: {
    hotels: [
    {
      name: 'Hotel Presidente InterContinental',
      distance: '20 min del lugar',
      price: 'Desde $320/noche',
      phone: '+52 55 1234-5678',
      amenities: ['Spa de lujo', 'Restaurante premiado', 'Servicio de conserjería 24h', 'Valet parking']
    },
    {
      name: 'Four Seasons México DF',
      distance: '25 min del lugar',
      price: 'Desde $450/noche',
      phone: '+52 55 2345-6789',
      amenities: ['Suites premium', 'Spa world-class', 'Bar rooftop', 'Servicio de mayordomo']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Aeropuerto de la Ciudad de México', 'Hotel Presidente InterContinental', 'Four Seasons México DF'],
      schedule: ['16:00', '16:15', '16:30']
    },
    publicTransport: 'Servicio de transporte privado de lujo disponible',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: 'Vuestra presencia es el regalo más preciado. Para aquellos que deseen contribuir a nuestro futuro artístico:',
    registries: [
      {
        id: 'palacio',
        name: 'El Palacio de Hierro',
        url: 'https://www.elpalaciodehierro.com/mesa-de-regalos/valentina-sebastian-2025',
        description: 'Mesa de regalos con arte y decoración premium'
      },
      {
        id: 'crate',
        name: 'Crate & Barrel',
        url: 'https://www.crateandbarrel.com.mx/mesa-de-regalos/premium-2025',
        description: 'Selección curada de piezas de diseño contemporáneo'
      }
    ],
    bankAccount: {
      bankName: 'Banco Santander Private',
      accountName: 'Valentina S. Mendoza',
      accountNumber: '9876543210',
      clabe: '987654321098765432',
      description: 'También podéis hacer vuestra aportación directamente para nuestro estudio de arte'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: 'Para mantener la atmósfera íntima y sofisticada de nuestra celebración artística, hemos decidido que sea un evento solo para adultos. Agradecemos vuestra comprensión.'
  },
  rsvp: {
    enabled: true,
    deadline: '2025-11-14',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  theme: {
    id: 'premium'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock data para Friends Test (ID: friends-test) - Tema Classic (igual que María & Carlos)
export const mockWeddingFriendsTest: WeddingData = {
  id: 'friends-test',
  couple: {
    bride: {
      name: 'María',
      fullName: 'María Elena González',
      phone: '+52 55 1234-5678',
      email: 'maria@email.com',
      instagram: '@maria_gonzalez',
      facebook: 'maria.gonzalez'
    },
    groom: {
      name: 'Juan',
      fullName: 'Carlos Antonio Rodríguez',
      phone: '+52 55 8765-4321',
      email: 'carlos@email.com',
      instagram: '@carlos_rodriguez',
      facebook: 'carlos.rodriguez'
    },
    coupleEmail: 'maria.carlos@email.com',
    hashtag: '#MaríaYJuan2025',
    story: {
      es: 'Hace más de 6 años, el destino nos unió en una cafetería de la ciudad. Lo que comenzó como una conversación casual se convirtió en risas compartidas, sueños entrelazados y un amor que creció día a día. Hoy, queremos celebrar este momento único rodeados de las personas que más queremos.',
      en: 'More than 6 years ago, destiny brought us together in a city café. What began as a casual conversation turned into shared laughter, intertwined dreams, and a love that grew day by day. Today, we want to celebrate this unique moment surrounded by the people we love most.'
    },
    quote: {
      es: 'El amor no es solo mirarse el uno al otro, sino mirar juntos en la misma dirección.',
      en: 'Love is not just looking at each other, but looking together in the same direction.'
    },
    image: '/assets/friends/gallery-04.jpg' // Imagen específica para About
  },
  event: {
    weddingId: 'friends-test',
    date: '2026-11-21T16:00:00.000Z',
    time: '16:00',
    ceremony: {
      time: '16:00',
      duration: 45
    },
    reception: {
      time: '19:30',
      duration: 360
    },
    ceremonyVenue: {
      name: {
        es: 'Iglesia del Sagrado Corazón',
        en: 'Sacred Heart Church'
      },
      address: 'Calle de los Santos 456, Ciudad, Estado 12345',
      coordinates: {
        lat: 19.4290,
        lng: -99.1285
      },
      description: 'Hermosa iglesia con arquitectura colonial donde celebraremos nuestra ceremonia religiosa'
    },
    receptionVenue: {
      name: {
        es: 'Jardines del Edén',
        en: 'Eden Gardens'
      },
      address: 'Av. Principal 123, Ciudad, Estado 12345',
      coordinates: {
        lat: 19.4326,
        lng: -99.1332
      },
      description: 'Un hermoso lugar rodeado de naturaleza, perfecto para celebrar nuestro amor. Con amplios jardines, salones elegantes y vistas espectaculares.',
      features: [
        'Jardines exteriores para cóctel',
        'Salón principal climatizado',
        'Estacionamiento amplio y seguro',
        'Área de fotos panorámicas',
        'Coctelera al aire libre',
        'Música y sonido profesional'
      ]
    },
    dressCode: {
      style: {
        es: 'Formal / Cocktail',
        en: 'Formal / Cocktail'
      },
      description: {
        es: 'Queremos que te sientas elegante y cómodo en nuestra celebración',
        en: 'We want you to feel elegant and comfortable at our celebration'
      },
      recommendations: {
        ladies: [
          'Vestidos midi o largos elegantes',
          'Conjuntos de falda y blusa sofisticados',
          'Pantalones de vestir con blusa elegante',
          'Vestidos cóctel o de fiesta'
        ],
        gentlemen: [
          'Traje completo (saco y pantalón)',
          'Pantalón de vestir con camisa y saco',
          'Camisa de vestir (corbata opcional)',
          'Zapatos de vestir formales'
        ]
      },
      colors: {
        recommended: ['#8b7355', '#a67c5a', '#d4af8c', '#2c3e50', '#8e44ad', '#27ae60'],
        avoid: ['#ffffff', '#f8f8ff', '#ff0000', '#00ff00']
      }
    },
    rsvpDeadline: '2025-10-15T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'arrival',
      time: '15:30',
      title: {
        es: 'Llegada de Invitados',
        en: 'Guest Arrival'
      },
      description: {
        es: 'Recepción y bienvenida en los jardines',
        en: 'Reception and welcome in the gardens'
      },
      icon: 'MapPin'
    },
    {
      id: 'ceremony',
      time: '16:00',
      title: {
        es: 'Ceremonia Civil',
        en: 'Civil Ceremony'
      },
      description: {
        es: '¡El momento más esperado! Intercambio de votos',
        en: 'The most awaited moment! Exchange of vows'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'cocktail',
      time: '18:00',
      title: {
        es: 'Cóctel de Celebración',
        en: 'Celebration Cocktail'
      },
      description: {
        es: 'Aperitivos y bebidas mientras preparamos la recepción',
        en: 'Appetizers and drinks while we prepare the reception'
      },
      icon: 'Utensils'
    },
    {
      id: 'reception',
      time: '19:30',
      title: {
        es: 'Cena y Brindis',
        en: 'Dinner and Toast'
      },
      description: {
        es: 'Cena especial con nuestros seres queridos',
        en: 'Special dinner with our loved ones'
      },
      icon: 'Utensils'
    },
    {
      id: 'party',
      time: '21:00',
      title: {
        es: '¡A Bailar!',
        en: 'Let\'s Dance!'
      },
      description: {
        es: 'Música, baile y diversión hasta altas horas',
        en: 'Music, dancing and fun until late hours'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'friends2',
      url: '/assets/friends/gallery-03.jpg',
      alt: 'Celebración con amigos',
      cols: 1,
      rows: 1
    },
    {
      id: 'friends1',
      url: '/assets/friends/20.jpeg',
      alt: 'María y Carlos - Momento especial con amigos',
      cols: 2,
      rows: 2
    },
    {
      id: 'friends4',
      url: '/assets/friends/gallery-02.jpg',
      alt: 'Risas compartidas',
      cols: 1,
      rows: 2
    },
    {
      id: 'friends6',
      url: '/assets/friends/06.jpeg',
      alt: 'Recuerdos inolvidables',
      cols: 1,
      rows: 1
    },
    {
      id: 'friends7',
      url: '/assets/friends/07.jpeg',
      alt: 'Momentos de felicidad',
      cols: 2,
      rows: 1
    },
    {
      id: 'friends8',
      url: '/assets/friends/gallery-01.jpg',
      alt: 'Diversión con amigos',
      cols: 1,
      rows: 1
    },
    {
      id: 'friends9',
      url: '/assets/friends/13.jpeg',
      alt: 'Sonrisas sinceras',
      cols: 1,
      rows: 2
    },
  ],
  heroImage: {
    url: '/assets/friends/hero01.jpg',
    alt: 'María y Carlos - Friends Test - Imagen principal de boda'
  },
  specialMoments: [
    {
      year: '2018',
      title: 'Primer Encuentro',
      description: 'Nos conocimos en una cafetería del centro'
    },
    {
      year: '2021',
      title: 'Nuestra Primera Casa',
      description: 'Comenzamos a vivir juntos'
    },
    {
      year: '2024',
      title: 'La Propuesta',
      description: 'Carlos le pidió matrimonio a María en la playa'
    }
  ],
  relationshipStats: {
    yearsTogther: 6,
    adventures: 47,
    memories: 1250,
    dreams: 8
  },
  accommodation: {
    hotels: [
    {
      name: 'Hotel Boutique Central',
      distance: '5 min del lugar',
      price: 'Desde $120/noche',
      phone: '+52 55 1111-2222',
      website: 'www.hotelboutiquecentral.com',
      amenities: ['WiFi gratuito', 'Desayuno incluido', 'Estacionamiento']
    },
    {
      name: 'Gran Hotel Plaza',
      distance: '10 min del lugar',
      price: 'Desde $80/noche',
      phone: '+52 55 3333-4444',
      website: 'www.granhotelplaza.com',
      amenities: ['WiFi gratuito', 'Gimnasio', 'Piscina']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Hotel Boutique Central', 'Gran Hotel Plaza'],
      schedule: ['15:00', '15:15', '15:30']
    },
    publicTransport: 'Estación de metro a 2 cuadras',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: 'Tu presencia es nuestro regalo más valioso, pero si deseas hacernos un obsequio, hemos preparado algunas opciones:',
    registries: [
      {
        id: 'liverpool',
        name: 'Liverpool',
        url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/123456789',
        description: 'Mesa de regalos en Liverpool con todo lo que necesitamos para nuestro hogar'
      },
      {
        id: 'amazon',
        name: 'Amazon',
        url: 'https://www.amazon.com.mx/hz/wishlist/ls/2ABCDEFGHIJKL',
        description: 'Lista de deseos en Amazon con productos prácticos para nuestra nueva vida juntos'
      },
      {
        id: 'palacio',
        name: 'El Palacio de Hierro',
        url: 'https://www.elpalaciodehierro.com/mesa-de-regalos/maria-carlos-2025',
        description: 'Mesa de regalos con artículos elegantes y de calidad'
      }
    ],
    bankAccount: {
      bankName: 'Banco BBVA',
      accountName: 'María Elena González',
      accountNumber: '1234567890',
      clabe: '012345678901234567',
      description: 'También puedes contribuir directamente a nuestra cuenta bancaria'
    }
  },
  template: {
    id: 'template-02'
  },
  adultOnlyEvent: {
    enabled: true,
    message: 'Aunque adoramos a los pequeños de la familia, hemos decidido que nuestra celebración sea solo para adultos. Esperamos que puedan acompañarnos en esta noche especial.'
  },
  music: {
    enabled: true,
    fileName: 'friends-test.mp3', // Archivo MP3 local en /assets/music/
    spotifyTrackId: '0tgVpDi06FyKpA1z0VMD4v', // "Perfect"n by Ed Sheeran
    title: 'Perfect',
    artist: 'Ed Sheeran',
    autoplay: true,
    volume: 0.3,
    showControls: false,
    startTime: 0,
    useRealSpotify: false // false = usa archivo local, true = intenta preview real
  },
  recommendedPlaces: {
    enabled: true,
    title: 'Lugares Recomendados',
    subtitle: 'Guía especial de lugares para nuestros invitados',
    places: [
      // Hospedaje
      {
        id: 'hotel-boutique-colonial',
        name: 'Hotel Boutique Casa Colonial',
        category: 'hospedaje',
        description: 'Hotel elegante en el centro histórico, perfecto para una estancia romántica',
        address: 'Av. Principal 456, Centro Histórico, Ciudad de México',
        distance: '2.5 km del evento',
        priceRange: '$$$',
        phone: '+52 55 1234-5678',
        website: 'www.casacolonial.com',
        coordinates: { lat: 19.4326, lng: -99.1332 }
      },
      // Restaurantes
      {
        id: 'cafe-colonial',
        name: 'Café Colonial',
        category: 'restaurante',
        description: 'Perfecto para desayunos y comidas ligeras con café de especialidad',
        address: 'Av. Reforma 234, Juárez, Ciudad de México',
        distance: '2.1 km del evento',
        priceRange: '$',
        phone: '+52 55 4567-8901',
        coordinates: { lat: 19.4338, lng: -99.1398 }
      },
      // Atracciones
      {
        id: 'museo-arte-colonial',
        name: 'Museo de Arte Colonial',
        category: 'atraccion',
        description: 'Impresionante colección de arte colonial mexicano en edificio histórico',
        address: 'Plaza de la Cultura 567, Centro Histórico, Ciudad de México',
        distance: '1.8 km del evento',
        phone: '+52 55 5678-9012',
        website: 'www.museoartecolonial.mx',
        coordinates: { lat: 19.4351, lng: -99.1311 }
      },
    ]
  },
  rsvp: {
    enabled: true,
    deadline: '2025-10-15',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  selectedGuestTickets: true, // Los invitados pueden seleccionar su número de boletos
  hasDiet: true, // Se muestra campo de restricción dietética
  theme: 'special-custom-two',
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock data para Roberto & Patricia (ID: roberto-patricia-2025) - Tema Corporate
export const mockWeddingCorporate: WeddingData = {
  id: 'roberto-patricia-2025',
  couple: {
    bride: {
      name: 'Patricia',
      fullName: 'Patricia Elena Morrison',
      phone: '+52 55 3456-7890',
      email: 'patricia@email.com',
      instagram: '@patricia_morrison',
      facebook: 'patricia.morrison'
    },
    groom: {
      name: 'Roberto',
      fullName: 'Roberto Alejandro Ruiz',
      phone: '+52 55 0987-6543',
      email: 'roberto@email.com',
      instagram: '@roberto_ruiz',
      facebook: 'roberto.ruiz'
    },
    coupleEmail: 'patricia.roberto@email.com',
    hashtag: '#PatriciaYRoberto2025',
    story: {
      es: 'Nuestra historia comenzó en el mundo corporativo, donde la excelencia y la dedicación nos unieron. Durante cinco años trabajando en proyectos desafiantes, descubrimos que nuestras metas profesionales compartían el mismo valor: construir algo duradero juntos. Hoy, queremos celebrar no solo nuestro amor, sino también el compromiso mutuo hacia un futuro próspero.',
      en: 'Our story began in the corporate world, where excellence and dedication brought us together. During five years working on challenging projects, we discovered that our professional goals shared the same value: building something lasting together. Today, we want to celebrate not only our love, but also our mutual commitment to a prosperous future.'
    },
    quote: {
      es: 'El éxito se mide no solo en logros, sino en las personas con quienes compartes el camino.',
      en: 'Success is measured not only in achievements, but in the people with whom you share the journey.'
    }
  },
  event: {
    weddingId: 'roberto-patricia-2025',
    date: '2025-10-18T18:00:00.000Z',
    time: '18:00',
    ceremony: {
      time: '18:00',
      duration: 45
    },
    reception: {
      time: '20:30',
      duration: 360
    },
    ceremonyVenue: {
      name: {
        es: 'Torre Corporativa Milenio - Salón Ejecutivo',
        en: 'Milenio Corporate Tower - Executive Hall'
      },
      address: 'Av. Paseo de la Reforma 350, Juárez, Ciudad de México',
      coordinates: {
        lat: 19.4326,
        lng: -99.1332
      },
      description: 'Un espacio de vanguardia con vista panorámica de la ciudad, donde la elegancia corporativa se encuentra con la celebración personal'
    },
    receptionVenue: {
      name: {
        es: 'Club Empresarial Metropolitan',
        en: 'Metropolitan Business Club'
      },
      address: 'Av. Presidente Masaryk 201, Polanco, Ciudad de México',
      coordinates: {
        lat: 19.4284,
        lng: -99.1901
      },
      description: 'Un exclusivo club empresarial con ambientes sofisticados, jardines urbanos y servicios de primera clase para una celebración memorable.',
      features: [
        'Salón ejecutivo con vista panorámica',
        'Terraza corporativa al aire libre',
        'Servicio de valet parking',
        'Área de networking VIP',
        'Sistema de sonido profesional',
        'Servicio de catering gourmet'
      ]
    },
    dressCode: {
      style: {
        es: 'Business Formal / Cocktail Elegante',
        en: 'Business Formal / Elegant Cocktail'
      },
      description: {
        es: 'Una celebración donde la elegancia profesional se encuentra con la sofisticación personal',
        en: 'A celebration where professional elegance meets personal sophistication'
      },
      recommendations: {
        ladies: [
          'Vestidos cocktail elegantes',
          'Trajes ejecutivos sofisticados',
          'Conjuntos de blazer y falda/pantalón',
          'Tonos corporativos: grises, azul marino, negro'
        ],
        gentlemen: [
          'Traje completo business',
          'Camisa de vestir con corbata',
          'Blazer con pantalón de vestir',
          'Zapatos de cuero ejecutivos'
        ]
      },
      colors: {
        recommended: ['#4a5568', '#718096', '#2d3748', '#1a202c', '#38a169', '#2b6cb0'],
        avoid: ['#ffffff', '#f8f8ff', '#ff0000', '#00ff00']
      }
    },
    rsvpDeadline: '2025-09-15T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'arrival',
      time: '17:30',
      title: {
        es: 'Recepción Ejecutiva',
        en: 'Executive Reception'
      },
      description: {
        es: 'Bienvenida con cóctel de networking',
        en: 'Welcome with networking cocktail'
      },
      icon: 'MapPin'
    },
    {
      id: 'ceremony',
      time: '18:00',
      title: {
        es: 'Ceremonia Corporativa',
        en: 'Corporate Ceremony'
      },
      description: {
        es: 'Unión en el salón ejecutivo con vista a la ciudad',
        en: 'Union in the executive hall with city views'
      },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'photos',
      time: '18:45',
      title: {
        es: 'Sesión Profesional',
        en: 'Professional Session'
      },
      description: {
        es: 'Fotografías en la terraza panorámica',
        en: 'Photography on the panoramic terrace'
      },
      icon: 'Camera'
    },
    {
      id: 'cocktail',
      time: '19:30',
      title: {
        es: 'Cocktail Premium',
        en: 'Premium Cocktail'
      },
      description: {
        es: 'Networking y aperitivos gourmet',
        en: 'Networking and gourmet appetizers'
      },
      icon: 'Wine'
    },
    {
      id: 'reception',
      time: '20:30',
      title: {
        es: 'Cena Ejecutiva',
        en: 'Executive Dinner'
      },
      description: {
        es: 'Menú degustación de 5 tiempos',
        en: '5-course tasting menu'
      },
      icon: 'Utensils'
    },
    {
      id: 'speeches',
      time: '22:00',
      title: {
        es: 'Brindis Corporativo',
        en: 'Corporate Toast'
      },
      description: {
        es: 'Palabras de éxito y champagne premium',
        en: 'Words of success and premium champagne'
      },
      icon: 'MessageCircle'
    },
    {
      id: 'party',
      time: '23:00',
      title: {
        es: 'Celebración de Logros',
        en: 'Achievement Celebration'
      },
      description: {
        es: 'Música selecta y ambiente sofisticado',
        en: 'Select music and sophisticated atmosphere'
      },
      icon: 'Music'
    }
  ],
  gallery: [
    {
      id: 'corporate1',
      url: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Patricia y Roberto en el distrito financiero',
      cols: 2,
      rows: 1
    },
    {
      id: 'corporate2',
      url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Momento ejecutivo',
      cols: 1,
      rows: 2
    },
    {
      id: 'corporate3',
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Profesionalismo y elegancia',
      cols: 1,
      rows: 1
    },
    {
      id: 'corporate4',
      url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Caminando hacia el futuro',
      cols: 1,
      rows: 1
    },
    {
      id: 'corporate5',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Sonrisas de éxito',
      cols: 1,
      rows: 1
    },
    {
      id: 'corporate6',
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      alt: 'Momento de conexión',
      cols: 1,
      rows: 1
    }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Patricia y Roberto - Una historia de éxito profesional y personal'
  },
  specialMoments: [
    {
      year: '2020',
      title: 'Primer Proyecto Conjunto',
      description: 'Colaboramos en una estrategia corporativa innovadora'
    },
    {
      year: '2022',
      title: 'Promoción Simultánea',
      description: 'Ambos ascendimos a posiciones ejecutivas'
    },
    {
      year: '2024',
      title: 'Propuesta Ejecutiva',
      description: 'Roberto propuso en la terraza de la oficina durante sunset'
    },
    {
      year: '2025',
      title: 'Fusión Empresarial',
      description: 'Decidimos fusionar nuestras vidas como nuestros objetivos'
    }
  ],
  relationshipStats: {
    yearsTogther: 5,
    adventures: 67,
    memories: 1852,
    dreams: 15
  },
  accommodation: {
    hotels: [
    {
      name: 'Hotel Presidente InterContinental',
      distance: '5 min del lugar',
      price: 'Desde $350/noche',
      phone: '+52 55 1234-5678',
      amenities: ['Centro de negocios 24h', 'Spa ejecutivo', 'Gimnasio premium', 'Servicio de conserjería']
    },
    {
      name: 'JW Marriott México City',
      distance: '10 min del lugar',
      price: 'Desde $420/noche',
      phone: '+52 55 2345-6789',
      amenities: ['Club ejecutivo', 'Spa de lujo', 'Restaurante gourmet', 'Servicio de limusina']
    }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Aeropuerto de la Ciudad de México', 'Hotel Presidente InterContinental', 'JW Marriott México City'],
      schedule: ['17:00', '17:15', '17:30']
    },
    publicTransport: 'Servicio de transporte ejecutivo disponible',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: 'Vuestra presencia es nuestro mayor logro. Para aquellos que deseen contribuir a nuestro futuro empresarial:',
    registries: [
      {
        id: 'palacio',
        name: 'El Palacio de Hierro',
        url: 'https://www.elpalaciodehierro.com/mesa-de-regalos/patricia-roberto-2025',
        description: 'Mesa de regalos ejecutiva con artículos premium para el hogar'
      },
      {
        id: 'williams',
        name: 'Williams Sonoma',
        url: 'https://www.williams-sonoma.com.mx/mesa-de-regalos/corporate-2025',
        description: 'Selección de productos gourmet y utensilios profesionales'
      }
    ],
    bankAccount: {
      bankName: 'BBVA Bancomer Private Banking',
      accountName: 'Patricia E. Morrison',
      accountNumber: '5432109876',
      clabe: '543210987654321098',
      description: 'También podéis hacer vuestra aportación directamente para nuestros proyectos futuros'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: 'Para mantener el ambiente profesional y sofisticado de nuestra celebración corporativa, hemos decidido que sea un evento solo para adultos. Agradecemos vuestra comprensión.'
  },
  rsvp: {
    enabled: true,
    deadline: '2025-09-18',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  theme: {
    id: 'corporate'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z'
};

// Mock data para Valentina & Mateo (ID: valentina-mateo-2026) - Template03 "Botánica Editorial"
export const mockWeddingValentinaMateo: WeddingData = {
  id: 'valentina-mateo-2026',
  couple: {
    bride: {
      name: 'Valentina',
      fullName: 'Valentina Ríos Salazar',
      phone: '+51 984 111-222',
      email: 'valentina@email.com',
      instagram: '@valentina.rios',
      facebook: 'valentina.rios'
    },
    groom: {
      name: 'Mateo',
      fullName: 'Mateo Cárdenas Prado',
      phone: '+51 984 333-444',
      email: 'mateo@email.com',
      instagram: '@mateo.cardenas',
      facebook: 'mateo.cardenas'
    },
    coupleEmail: 'valentina.mateo@email.com',
    hashtag: '#ValentinaYMateo2027',
    story: {
      es: 'Nos conocimos una tarde de otoño en la que ninguno de los dos esperaba encontrar nada especial. Entre amigos en común y coincidencias que hoy parecen destino, empezamos una historia que no ha dejado de crecer desde entonces. Hoy, después de tantos caminos recorridos juntos, queremos compartir contigo el día en que decidimos decir que sí para siempre.',
      en: 'We met one autumn afternoon when neither of us expected to find anything special. Between mutual friends and coincidences that now feel like destiny, we began a story that has kept growing ever since. Today, after so many roads traveled together, we want to share with you the day we decided to say yes forever.'
    },
    quote: {
      es: 'El amor no es solo mirarse el uno al otro, sino mirar juntos en la misma dirección.',
      en: 'Love is not just looking at each other, but looking together in the same direction.'
    }
  },
  event: {
    weddingId: 'valentina-mateo-2026',
    date: '2027-10-09T16:00:00.000Z',
    time: '16:00',
    ceremony: {
      time: '16:00',
      duration: 45
    },
    reception: {
      time: '19:00',
      duration: 360
    },
    ceremonyVenue: {
      name: {
        es: 'Hacienda San Rafael - Capilla',
        en: 'Hacienda San Rafael - Chapel'
      },
      address: 'Camino a la Hacienda San Rafael s/n, Cusco',
      coordinates: {
        lat: -13.5320,
        lng: -71.9675
      },
      description: 'Capilla de piedra rodeada de jardines, a los pies de las montañas de Cusco.',
      mapsUrl: 'https://maps.google.com/maps?q=Hacienda+San+Rafael+Cusco'
    },
    receptionVenue: {
      name: {
        es: 'Hacienda San Rafael',
        en: 'Hacienda San Rafael'
      },
      address: 'Camino a la Hacienda San Rafael s/n, Cusco',
      coordinates: {
        lat: -13.5320,
        lng: -71.9675
      },
      description: 'Una hacienda andina restaurada, con jardines botánicos, salón de piedra y vista a las montañas.',
      mapsUrl: 'https://maps.google.com/maps?q=Hacienda+San+Rafael+Cusco',
      features: [
        'Jardines botánicos para el cóctel',
        'Salón de piedra climatizado',
        'Vista panorámica a las montañas',
        'Capilla privada',
        'Estacionamiento amplio',
        'Música y sonido profesional'
      ]
    },
    dressCode: {
      style: {
        es: 'Formal elegante',
        en: 'Elegant formal'
      },
      description: {
        es: 'Una celebración editorial y cálida: tonos tierra, terracota y salvia son bienvenidos.',
        en: 'A warm, editorial celebration: earth tones, terracotta and sage are welcome.'
      },
      recommendations: {
        ladies: [
          'Vestidos midi o largos en tonos tierra',
          'Conjuntos elegantes en paleta cálida',
          'Zapatos cómodos para jardín'
        ],
        gentlemen: [
          'Traje completo en tonos neutros',
          'Camisa de vestir, corbata opcional',
          'Zapatos de vestir formales'
        ]
      },
      colors: {
        recommended: ['#B5643A', '#85906E', '#E7DECD', '#8C8172'],
        avoid: ['#ffffff', '#f8f8ff']
      }
    },
    rsvpDeadline: '2027-09-09T23:59:59.000Z'
  },
  timeline: [
    {
      id: 'ceremony',
      time: '16:00',
      title: { es: 'Ceremonia religiosa', en: 'Religious ceremony' },
      description: { es: 'Capilla San Rafael', en: 'San Rafael Chapel' },
      icon: 'Heart',
      isHighlight: true
    },
    {
      id: 'cocktail',
      time: '17:30',
      title: { es: 'Cóctel de bienvenida', en: 'Welcome cocktail' },
      description: { es: 'Jardín principal', en: 'Main garden' },
      icon: 'Wine'
    },
    {
      id: 'reception',
      time: '19:00',
      title: { es: 'Recepción y cena', en: 'Reception and dinner' },
      description: { es: 'Salón Hacienda', en: 'Hacienda hall' },
      icon: 'Utensils'
    },
    {
      id: 'party',
      time: '21:30',
      title: { es: 'Fiesta', en: 'Party' },
      description: { es: 'Hasta que el cuerpo aguante', en: 'Until we drop' },
      icon: 'Music'
    }
  ],
  gallery: [
    { id: 'vm1', url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Valentina y Mateo', cols: 2, rows: 2 },
    { id: 'vm2', url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Momento romántico', cols: 1, rows: 1 },
    { id: 'vm3', url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Caminando juntos', cols: 1, rows: 1 },
    { id: 'vm4', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'En el campo', cols: 1, rows: 2 },
    { id: 'vm5', url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Momento íntimo', cols: 1, rows: 1 },
    { id: 'vm6', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Sonrisas compartidas', cols: 1, rows: 1 }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Valentina y Mateo - Imagen principal de boda'
  },
  specialMoments: [
    { year: '2021', title: 'Primer encuentro', description: 'Nos conocimos entre amigos en común' },
    { year: '2023', title: 'Primer viaje juntos', description: 'Descubrimos que queríamos ver el mundo juntos' },
    { year: '2025', title: 'La propuesta', description: 'Mateo le propuso matrimonio a Valentina en Cusco' }
  ],
  relationshipStats: {
    yearsTogther: 5,
    adventures: 38,
    memories: 980,
    dreams: 14
  },
  accommodation: {
    hotels: [
      {
        name: 'Hotel Boutique San Rafael',
        distance: '5 min del lugar',
        price: 'Desde $110/noche',
        phone: '+51 984 555-666',
        amenities: ['WiFi gratuito', 'Desayuno incluido', 'Vista a las montañas']
      },
      {
        name: 'Hotel Sonesta Cusco',
        distance: '20 min del lugar',
        price: 'Desde $150/noche',
        phone: '+51 984 777-888',
        amenities: ['Spa', 'Restaurante', 'Estacionamiento']
      }
    ],
    recommendedPlaces: []
  },
  transport: {
    parking: true,
    valetParking: true,
    shuttleService: {
      available: true,
      pickupPoints: ['Hotel Boutique San Rafael', 'Centro de Cusco'],
      schedule: ['15:00', '15:15', '15:30']
    },
    publicTransport: 'Servicio de transporte privado disponible',
    rideshare: true
  },
  giftRegistry: {
    enabled: true,
    message: {
      es: 'Tu presencia es nuestro regalo más valioso, pero si deseas hacernos un obsequio, hemos preparado algunas opciones:',
      en: 'Your presence is our most valuable gift, but if you would like to give us something, here are a few options:'
    },
    registries: [
      {
        id: 'liverpool',
        name: 'Liverpool',
        url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/valentina-mateo',
        description: 'Mesa de regalos con artículos para nuestro nuevo hogar'
      },
      {
        id: 'amazon',
        name: 'Amazon',
        url: 'https://www.amazon.com/wedding/valentina-mateo',
        description: 'Lista de deseos con productos prácticos'
      }
    ],
    bankAccount: {
      bankName: 'Banco BCP',
      accountName: 'Valentina Ríos Salazar',
      accountNumber: '1234567890',
      clabe: '00212345678901234567',
      description: 'También puedes contribuir directamente a nuestra cuenta bancaria'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: {
      es: 'Aunque adoramos a los pequeños de la familia, hemos decidido que nuestra celebración sea solo para adultos. Esperamos que puedan acompañarnos en esta noche especial.',
      en: 'Although we adore the little ones in the family, we have decided that our celebration will be adults-only. We hope you can join us on this special night.'
    }
  },
  music: {
    enabled: true,
    fileName: 'default.mp3', // Música por defecto del repo (/assets/music/default.mp3)
    title: 'Música de la boda',
    artist: '',
    autoplay: true,
    volume: 0.3,
    showControls: true,
    startTime: 0,
    useRealSpotify: false
  },
  recommendedPlaces: {
    enabled: true,
    title: 'Lugares recomendados',
    subtitle: 'Guía especial de lugares para nuestros invitados',
    places: [
      {
        id: 'cafe-cusco',
        name: 'Café San Blas',
        category: 'restaurante',
        description: 'Café de especialidad con vista al barrio de San Blas',
        address: 'Carmen Alto 200, San Blas, Cusco',
        distance: '3 km del evento',
        priceRange: '$',
        coordinates: { lat: -13.5183, lng: -71.9793 }
      },
      {
        id: 'museo-inca',
        name: 'Museo Inca',
        category: 'atraccion',
        description: 'Colección de arte y arqueología incaica en el centro de Cusco',
        address: 'Cuesta del Almirante 103, Cusco',
        distance: '5 km del evento',
        coordinates: { lat: -13.5164, lng: -71.9788 }
      }
    ]
  },
  rsvp: {
    enabled: true,
    deadline: '2027-09-09',
    maxGuests: 2,
    dietaryOptions: true,
    customQuestions: []
  },
  selectedGuestTickets: true,
  hasDiet: true,
  showConfirmCta: true,
  showRecommendedPlaces: true,
  theme: {
    id: 'classic'
  },
  template: {
    id: 'template-03'
  },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2026-09-22T00:00:00.000Z',
  updatedAt: '2026-09-22T00:00:00.000Z'
};

// Mock data de demostración para Template01 (ID: template-01-demo)
export const mockWeddingTemplate01Demo: WeddingData = {
  id: 'template-01-demo',
  couple: {
    bride: {
      name: 'Sofía',
      fullName: 'Sofía Herrera Campos',
      phone: '+52 55 4321-0000',
      email: 'sofia@email.com',
      instagram: '@sofia.herrera',
      facebook: 'sofia.herrera'
    },
    groom: {
      name: 'Diego',
      fullName: 'Diego Fuentes Ramos',
      phone: '+52 55 4321-0001',
      email: 'diego@email.com',
      instagram: '@diego.fuentes',
      facebook: 'diego.fuentes'
    },
    coupleEmail: 'sofia.diego@email.com',
    hashtag: '#SofiaYDiego2027',
    story: {
      es: 'Nos conocimos en un viaje con amigos y desde ese momento no nos volvimos a separar. Después de varios años construyendo una vida juntos, llegó el momento de dar el siguiente paso y decir que sí para siempre.',
      en: 'We met on a trip with friends and never parted ways since. After several years building a life together, the time has come to take the next step and say yes forever.'
    },
    quote: {
      es: 'El amor no es solo mirarse el uno al otro, sino mirar juntos en la misma dirección.',
      en: 'Love is not just looking at each other, but looking together in the same direction.'
    }
  },
  event: {
    weddingId: 'template-01-demo',
    date: '2027-10-09T17:00:00.000Z',
    time: '17:00',
    ceremony: { time: '17:00', duration: 45 },
    reception: { time: '19:30', duration: 300 },
    ceremonyVenue: {
      name: { es: 'Parroquia de San Miguel', en: 'San Miguel Parish' },
      address: 'Av. de los Santos 200, Ciudad de México',
      coordinates: { lat: 19.4260, lng: -99.1670 },
      description: 'Templo colonial en el corazón de la ciudad'
    },
    receptionVenue: {
      name: { es: 'Villa Toscana', en: 'Villa Toscana' },
      address: 'Camino a los Viñedos 88, Ciudad de México',
      coordinates: { lat: 19.4185, lng: -99.1750 },
      description: 'Una villa de estilo italiano rodeada de jardines y olivos, ideal para una celebración clásica.',
      features: ['Jardines exteriores', 'Salón principal climatizado', 'Estacionamiento amplio', 'Terraza con vista panorámica']
    },
    dressCode: {
      style: { es: 'Formal / Cocktail', en: 'Formal / Cocktail' },
      description: { es: 'Queremos que te sientas elegante y cómodo en nuestra celebración', en: 'We want you to feel elegant and comfortable at our celebration' },
      recommendations: {
        ladies: ['Vestidos midi o largos elegantes', 'Vestidos cóctel o de fiesta'],
        gentlemen: ['Traje completo (saco y pantalón)', 'Camisa de vestir, corbata opcional']
      },
      colors: { recommended: ['#8b7355', '#a67c5a', '#d4af8c'], avoid: ['#ffffff', '#f8f8ff'] }
    },
    rsvpDeadline: '2027-09-09T23:59:59.000Z'
  },
  timeline: [
    { id: 'ceremony', time: '17:00', title: { es: 'Ceremonia religiosa', en: 'Religious ceremony' }, description: { es: 'Parroquia de San Miguel', en: 'San Miguel Parish' }, icon: 'Heart', isHighlight: true },
    { id: 'cocktail', time: '18:30', title: { es: 'Cóctel de bienvenida', en: 'Welcome cocktail' }, description: { es: 'Jardines de Villa Toscana', en: 'Villa Toscana gardens' }, icon: 'Wine' },
    { id: 'reception', time: '19:30', title: { es: 'Cena y baile', en: 'Dinner and dance' }, description: { es: 'Salón principal', en: 'Main hall' }, icon: 'Utensils' }
  ],
  gallery: [
    { id: 't1d1', url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Sofía y Diego', cols: 2, rows: 2 },
    { id: 't1d2', url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Momento especial', cols: 1, rows: 1 },
    { id: 't1d3', url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Sonrisas compartidas', cols: 1, rows: 1 }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Sofía y Diego - Imagen principal de boda'
  },
  specialMoments: [
    { year: '2020', title: 'Primer encuentro', description: 'Nos conocimos en un viaje con amigos' },
    { year: '2024', title: 'La propuesta', description: 'Diego le propuso matrimonio a Sofía' }
  ],
  relationshipStats: { yearsTogther: 6, adventures: 40, memories: 1100, dreams: 10 },
  accommodation: {
    hotels: [
      { name: 'Hotel Boutique Central', distance: '5 min del lugar', price: 'Desde $120/noche', phone: '+52 55 1111-2222', amenities: ['WiFi gratuito', 'Desayuno incluido'] }
    ],
    recommendedPlaces: []
  },
  transport: { parking: true, valetParking: true, rideshare: true },
  giftRegistry: {
    enabled: true,
    message: 'Tu presencia es nuestro regalo más valioso, pero si deseas hacernos un obsequio, hemos preparado algunas opciones:',
    registries: [
      { id: 'liverpool', name: 'Liverpool', url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/sofia-diego', description: 'Mesa de regalos para nuestro nuevo hogar' }
    ]
  },
  adultOnlyEvent: { enabled: false },
  music: {
    enabled: true,
    fileName: 'default.mp3', // Música por defecto del repo (/assets/music/default.mp3)
    title: 'Música de la boda',
    artist: '',
    autoplay: true,
    volume: 0.3,
    showControls: true,
    startTime: 0,
    useRealSpotify: false
  },
  rsvp: { enabled: true, deadline: '2027-09-09', maxGuests: 2, dietaryOptions: true, customQuestions: [] },
  theme: { id: 'classic' },
  template: { id: 'template-01' },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2026-09-22T00:00:00.000Z',
  updatedAt: '2026-09-22T00:00:00.000Z'
};

// Mock data de demostración para Template02 (ID: template-02-demo)
export const mockWeddingTemplate02Demo: WeddingData = {
  id: 'template-02-demo',
  couple: {
    bride: {
      name: 'Camila',
      fullName: 'Camila Ortiz Reyes',
      phone: '+52 55 5678-0000',
      email: 'camila@email.com',
      instagram: '@camila.ortiz',
      facebook: 'camila.ortiz'
    },
    groom: {
      name: 'Andrés',
      fullName: 'Andrés Molina Vera',
      phone: '+52 55 5678-0001',
      email: 'andres@email.com',
      instagram: '@andres.molina',
      facebook: 'andres.molina'
    },
    coupleEmail: 'camila.andres@email.com',
    hashtag: '#CamilaYAndres2027',
    story: {
      es: 'Lo nuestro empezó como una amistad que poco a poco se transformó en algo más grande. Hoy, después de compartir tantos momentos juntos, queremos celebrar el inicio de esta nueva etapa rodeados de las personas que más queremos.',
      en: 'Ours started as a friendship that slowly grew into something bigger. Today, after sharing so many moments together, we want to celebrate the start of this new chapter surrounded by the people we love most.'
    },
    quote: {
      es: 'El amor verdadero no tiene final, porque el verdadero amor nunca termina.',
      en: 'True love has no ending, because true love never ends.'
    }
  },
  event: {
    weddingId: 'template-02-demo',
    date: '2027-10-09T18:00:00.000Z',
    time: '18:00',
    ceremony: { time: '18:00', duration: 45 },
    reception: { time: '20:00', duration: 300 },
    // Spec 25: solo name/address/mapsUrl, los únicos campos de sede que edita el dashboard
    // (pestaña "Lugares"); description/features se quedan vacíos porque el tipo los exige.
    ceremonyVenue: {
      name: { es: 'Capilla Jardines del Bosque', en: 'Jardines del Bosque Chapel' },
      address: 'Camino al Bosque 45, Guadalajara',
      mapsUrl: 'https://maps.google.com/maps?q=Capilla%20Jardines%20del%20Bosque%20Guadalajara'
    },
    receptionVenue: {
      name: { es: 'Jardines del Bosque', en: 'Jardines del Bosque' },
      address: 'Camino al Bosque 45, Guadalajara',
      description: '',
      features: [],
      mapsUrl: 'https://maps.google.com/maps?q=Jardines%20del%20Bosque%20Guadalajara'
    },
    // Solo style/description: la pestaña "Evento" no edita recommendations ni colors.
    dressCode: {
      style: { es: 'Semi-formal / Garden Party', en: 'Semi-formal / Garden Party' },
      description: { es: 'Un estilo elegante pero relajado, perfecto para una celebración al aire libre', en: 'An elegant but relaxed style, perfect for an outdoor celebration' },
      recommendations: { ladies: [], gentlemen: [] },
      colors: { recommended: [], avoid: [] }
    },
    rsvpDeadline: '2027-09-09T23:59:59.000Z'
  },
  timeline: [
    { id: 'ceremony', time: '18:00', title: { es: 'Ceremonia civil', en: 'Civil ceremony' }, description: { es: 'Capilla de cristal', en: 'Glass chapel' }, icon: 'Heart', isHighlight: true },
    { id: 'cocktail', time: '19:00', title: { es: 'Cóctel', en: 'Cocktail' }, description: { es: 'Jardines iluminados', en: 'Illuminated gardens' }, icon: 'Wine' },
    { id: 'party', time: '21:00', title: { es: 'Fiesta', en: 'Party' }, description: { es: 'Música y baile', en: 'Music and dancing' }, icon: 'Music' }
  ],
  gallery: [
    { id: 't2d1', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Camila y Andrés', cols: 2, rows: 1 },
    { id: 't2d2', url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Momento íntimo', cols: 1, rows: 2 },
    { id: 't2d3', url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80', alt: 'Sonrisas genuinas', cols: 1, rows: 1 }
  ],
  heroImage: {
    url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    alt: 'Camila y Andrés - Imagen principal de boda'
  },
  specialMoments: [
    { year: '2021', title: 'Primer encuentro', description: 'Empezamos como amigos en la universidad' },
    { year: '2025', title: 'La propuesta', description: 'Andrés le propuso matrimonio a Camila' }
  ],
  relationshipStats: { yearsTogther: 5, adventures: 55, memories: 1800, dreams: 15 },
  accommodation: {
    // Solo name/description/mapsUrl por hotel (pestaña "Hoteles Recomendados" del dashboard).
    hotels: [
      { name: 'Hotel Boutique Bosque', description: { es: 'A unos minutos del jardín, con desayuno incluido.', en: 'A few minutes from the garden, breakfast included.' }, mapsUrl: 'https://maps.google.com/maps?q=Hotel%20Boutique%20Bosque%20Guadalajara' },
      { name: 'Posada del Lago', description: { es: 'Con vista al lago y restaurante propio.', en: 'Lake views and its own restaurant.' }, mapsUrl: 'https://maps.google.com/maps?q=Posada%20del%20Lago%20Guadalajara' }
    ],
    recommendedPlaces: []
  },
  transport: { parking: true, valetParking: true, rideshare: true },
  giftRegistry: {
    enabled: true,
    message: {
      es: 'Tu presencia es nuestro regalo más preciado, pero si deseas contribuir a nuestro futuro juntos:',
      en: 'Your presence is our most precious gift, but if you would like to contribute to our future together:'
    },
    registries: [
      { id: 'amazon', name: 'Amazon', url: 'https://www.amazon.com.mx/wedding/camila-andres', description: { es: 'Lista de deseos con productos prácticos', en: 'Wish list with practical items' } },
      { id: 'liverpool', name: 'Liverpool', url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/camila-andres', description: { es: 'Mesa de regalos para nuestro nuevo hogar', en: 'Gift registry for our new home' } }
    ],
    bankAccount: {
      bankName: 'BBVA',
      accountName: 'Camila Ortiz Reyes',
      accountNumber: '0123456789',
      clabe: '012345678901234567',
      description: {
        es: 'También puedes contribuir directamente a nuestra cuenta bancaria.',
        en: 'You can also contribute directly to our bank account.'
      }
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: {
      es: 'Con amor, hemos decidido que sea una celebración solo para adultos.',
      en: 'With love, we have decided this will be an adults-only celebration.'
    }
  },
  // Solo name/description/mapsUrl por lugar (pestaña "Lugares Recomendados"); `category` solo
  // porque el tipo lo exige.
  recommendedPlaces: {
    enabled: true,
    places: [
      { id: 'mercado-san-juan', name: 'Mercado San Juan de Dios', category: 'atraccion', description: { es: 'Comida típica y artesanías', en: 'Local food and crafts' }, mapsUrl: 'https://maps.google.com/maps?q=Mercado%20San%20Juan%20de%20Dios%20Guadalajara' },
      { id: 'hospicio-cabanas', name: 'Hospicio Cabañas', category: 'atraccion', description: { es: 'Murales de Orozco en el centro histórico', en: 'Orozco murals in the historic center' }, mapsUrl: 'https://maps.google.com/maps?q=Hospicio%20Caba%C3%B1as%20Guadalajara' },
      { id: 'tlaquepaque', name: 'Tlaquepaque', category: 'atraccion', description: { es: 'Galerías y cafés para la mañana siguiente', en: 'Galleries and cafés for the morning after' }, mapsUrl: 'https://maps.google.com/maps?q=Tlaquepaque%20Jalisco' }
    ]
  },
  selectedGuestTickets: true,
  hasDiet: true,
  showConfirmCta: true,
  showRecommendedPlaces: true,
  music: {
    enabled: true,
    fileName: 'default.mp3', // Música por defecto del repo (/assets/music/default.mp3)
    title: 'Música de la boda',
    artist: '',
    autoplay: true,
    volume: 0.3,
    showControls: true,
    startTime: 0,
    useRealSpotify: false
  },
  rsvp: { enabled: true, deadline: '2027-09-09', maxGuests: 2, dietaryOptions: true, customQuestions: [] },
  theme: { id: 'modern' },
  template: { id: 'template-02' },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2026-09-22T00:00:00.000Z',
  updatedAt: '2026-09-22T00:00:00.000Z'
};

// Mock data de demostración para Template04 (ID: template-04-demo) — "Jardín Editorial" (spec 19)
export const mockWeddingTemplate04Demo: WeddingData = {
  id: 'template-04-demo',
  couple: {
    bride: {
      name: 'Renata',
      fullName: 'Renata Ibarra Solís',
      phone: '+52 55 8765-0000',
      email: 'renata@email.com',
      instagram: '@renata.ibarra',
      facebook: 'renata.ibarra'
    },
    groom: {
      name: 'Joaquín',
      fullName: 'Joaquín Medina Paredes',
      phone: '+52 55 8765-0001',
      email: 'joaquin@email.com',
      instagram: '@joaquin.medina',
      facebook: 'joaquin.medina'
    },
    coupleEmail: 'renata.joaquin@email.com',
    hashtag: '#RenataYJoaquin2027',
    story: {
      es: 'Un nuevo comienzo, lejos de prisas pero cerca de quienes amamos. Nos conocimos una tarde de octubre y desde entonces no hemos dejado de construir juntos, hasta llegar a este día que soñamos celebrar rodeados de ustedes.',
      en: 'A new beginning, far from rushing but close to those we love. We met one October afternoon and have kept building together ever since, until reaching this day we dreamed of celebrating surrounded by you.'
    },
    quote: {
      es: 'Un nuevo comienzo, lejos de prisas pero cerca de quienes amamos.',
      en: 'A new beginning, far from rushing but close to those we love.'
    }
  },
  event: {
    weddingId: 'template-04-demo',
    date: '2027-10-09T17:00:00.000Z',
    time: '17:00',
    ceremony: { time: '17:00', duration: 45 },
    reception: { time: '19:30', duration: 300 },
    // Solo name/address/mapsUrl: son los únicos campos de venue que el dashboard edita (pestaña
    // "Lugares"); no se agrega coordinates/description/features porque no hay UI para escribirlos.
    ceremonyVenue: {
      name: { es: 'Jardín Casa Fresno', en: 'Casa Fresno Garden' },
      address: 'Camino a San Gaspar 45, Valle de Bravo, Edo. México',
      mapsUrl: 'https://maps.google.com/maps?q=Jard%C3%ADn+Casa+Fresno+Valle+de+Bravo'
    },
    receptionVenue: {
      name: { es: 'Jardín Casa Fresno', en: 'Casa Fresno Garden' },
      address: 'Camino a San Gaspar 45, Valle de Bravo, Edo. México',
      description: '', // el tipo lo exige, pero el dashboard no lo edita; LocationV4 no lo usa
      features: [],
      mapsUrl: 'https://maps.google.com/maps?q=Jard%C3%ADn+Casa+Fresno+Valle+de+Bravo'
    },
    // Solo style/description: la pestaña "Evento" del dashboard no tiene campos para
    // recommendations (para damas/caballeros) ni colors (sugeridos/a evitar).
    dressCode: {
      style: { es: 'Formal de jardín', en: 'Garden formal' },
      description: { es: 'Vestimenta elegante y cómoda para caminar sobre pasto. El clima refresca al caer la noche.', en: 'Elegant, comfortable attire for walking on grass. The weather cools down after sunset.' },
      recommendations: { ladies: [], gentlemen: [] },
      colors: { recommended: [], avoid: [] }
    },
    rsvpDeadline: '2027-09-09T23:59:59.000Z'
  },
  timeline: [
    { id: 'ceremony', time: '17:00', title: { es: 'Ceremonia', en: 'Ceremony' }, description: { es: 'Intercambio de votos en el jardín de rosas', en: 'Exchange of vows in the rose garden' }, icon: 'Heart', isHighlight: true },
    { id: 'cocktail', time: '18:00', title: { es: 'Cóctel', en: 'Cocktail' }, description: { es: 'Bebidas y bocadillos en la terraza', en: 'Drinks and appetizers on the terrace' }, icon: 'Wine' },
    { id: 'reception', time: '19:30', title: { es: 'Recepción', en: 'Reception' }, description: { es: 'Cena y brindis bajo las estrellas', en: 'Dinner and toast under the stars' }, icon: 'Utensils' },
    { id: 'party', time: '21:00', title: { es: 'Fiesta', en: 'Party' }, description: { es: 'Música en vivo y pista hasta la madrugada', en: 'Live music and dancing until dawn' }, icon: 'Music' }
  ],
  // No se hardcodea contenido de galería aquí: igual que una boda real (el dashboard no gestiona
  // este campo, ver spec 19), queda vacío y GalleryV4 resuelve las fotos vía useWeddingImages()
  // — misma carpeta de archivos / mismo fallback de stock que usan el resto de los templates.
  gallery: [],
  heroImage: {
    url: '/assets/wedding-images/template-04-demo/hero.jpg',
    alt: 'Renata y Joaquín - Imagen principal de boda'
  },
  specialMoments: [
    { year: '2022', title: 'Primer encuentro', description: 'Nos conocimos una tarde de octubre' },
    { year: '2025', title: 'La propuesta', description: 'Joaquín le propuso matrimonio a Renata en Valle de Bravo' }
  ],
  relationshipStats: { yearsTogther: 4, adventures: 30, memories: 860, dreams: 12 },
  // Solo name/description/mapsUrl por hotel: son los únicos campos que edita la pestaña
  // "Hoteles Recomendados" del dashboard (sin distance/price/phone/amenities).
  accommodation: {
    hotels: [
      { name: 'Hotel Casa Vieja', description: 'A unos minutos del jardín, con desayuno incluido.', mapsUrl: 'https://maps.google.com/maps?q=Hotel%20Casa%20Vieja%20Valle%20de%20Bravo' },
      { name: 'Posada del Lago', description: 'Con vista al lago y restaurante propio.', mapsUrl: 'https://maps.google.com/maps?q=Posada%20del%20Lago%20Valle%20de%20Bravo' }
    ],
    recommendedPlaces: []
  },
  transport: { parking: true, valetParking: false, rideshare: true },
  giftRegistry: {
    enabled: true,
    message: {
      es: 'Tu presencia es nuestro regalo más grande. Si además deseas obsequiarnos algo, aquí compartimos algunas opciones.',
      en: 'Your presence is our greatest gift. If you would also like to give us something, here are a few options.'
    },
    registries: [
      { id: 'liverpool', name: 'Liverpool', url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/renata-joaquin', description: 'Mesa de regalos para nuestro nuevo hogar' },
      { id: 'amazon', name: 'Amazon', url: 'https://www.amazon.com.mx/wedding/renata-joaquin', description: 'Lista de deseos con productos prácticos' }
    ],
    bankAccount: {
      bankName: 'BBVA',
      accountName: 'Renata Ibarra Solís',
      accountNumber: '0123456789',
      clabe: '012345678901234567',
      description: 'También puedes contribuir directamente a nuestra cuenta bancaria'
    }
  },
  adultOnlyEvent: {
    enabled: true,
    message: {
      es: 'Con amor, hemos decidido que sea una celebración solo para adultos.',
      en: 'With love, we have decided this will be an adults-only celebration.'
    }
  },
  music: {
    enabled: true,
    fileName: 'default.mp3', // Música por defecto del repo (/assets/music/default.mp3)
    title: 'Música de la boda',
    artist: '',
    autoplay: true,
    volume: 0.3,
    showControls: true,
    startTime: 0,
    useRealSpotify: false
  },
  // Solo name/description/mapsUrl por lugar: son los únicos campos que edita la pestaña
  // "Lugares Recomendados" del dashboard (sin category/priceRange/distance/coordinates;
  // "category" se mantiene con un valor fijo solo porque el tipo lo exige, RecommendedPlacesV4
  // ya no lo usa para agrupar).
  recommendedPlaces: {
    enabled: true,
    title: 'Lugares recomendados',
    subtitle: 'Guía especial de lugares para nuestros invitados',
    places: [
      { id: 'michoacana-bravo', name: 'La Michoacana de Bravo', category: 'restaurante', description: 'Nieves artesanales a unos pasos del jardín', mapsUrl: 'https://maps.google.com/maps?q=Valle%20de%20Bravo' },
      { id: 'mirador-valle', name: 'Mirador del Valle', category: 'atraccion', description: 'Vista panorámica del lago y el pueblo', mapsUrl: 'https://maps.google.com/maps?q=Mirador%20del%20Valle%20Valle%20de%20Bravo' },
      { id: 'taxis-valle', name: 'Taxis Valle de Bravo', category: 'transporte', description: 'Servicio de taxi disponible en el pueblo', mapsUrl: 'https://maps.google.com/maps?q=Valle%20de%20Bravo' }
    ]
  },
  rsvp: { enabled: true, deadline: '2027-09-09', maxGuests: 2, dietaryOptions: true, customQuestions: [] },
  selectedGuestTickets: true,
  hasDiet: true,
  showConfirmCta: true,
  showRecommendedPlaces: true,
  theme: { id: 'classic' },
  template: { id: 'template-04' },
  status: 'draft',
  languages: ['es', 'en'],
  defaultLanguage: 'es',
  isActive: true,
  createdAt: '2026-09-30T00:00:00.000Z',
  updatedAt: '2026-09-30T00:00:00.000Z'
};

// Spec 27 — demos de "Aparta la fecha": la demo de cada diseño con fecha futura y el save the date
// activo. Sábado 9 de octubre de 2027, 5:00 p. m. en el centro de México (la misma fecha de las demos de boda y XV).
const SAVE_THE_DATE_DEMO_DATE = '2027-10-09T23:00:00.000Z';
const saveTheDateDemo = (base: WeddingData, id: string): WeddingData => ({
  ...base,
  id,
  event: { ...base.event, weddingId: id, date: SAVE_THE_DATE_DEMO_DATE, rsvpDeadline: '2027-09-09T23:00:00.000Z' },
  saveTheDate: {
    enabled: true,
    place: 'San Miguel de Allende, Guanajuato',
    message: {
      es: 'Nos encantaría contar con tu presencia en este día tan especial. Guarda la fecha, muy pronto te compartiremos todos los detalles.',
      en: 'We would love to have you with us on this very special day. Save the date, we will share all the details very soon.',
    },
  },
});

const saveTheDateDemoBases: Record<(typeof SAVE_THE_DATE_DEMOS)[number]['baseId'], WeddingData> = {
  'template-01-demo': mockWeddingTemplate01Demo,
  'template-02-demo': mockWeddingTemplate02Demo,
  'valentina-mateo-2026': mockWeddingValentinaMateo,
  'template-04-demo': mockWeddingTemplate04Demo,
};

const saveTheDateDemoWeddings: Record<string, WeddingData> = Object.fromEntries(
  SAVE_THE_DATE_DEMOS.map(({ id, baseId }) => [id, saveTheDateDemo(saveTheDateDemoBases[baseId], id)])
);

// Mapa de bodas disponibles para desarrollo
export const mockWeddings: Record<string, WeddingData> = {
  ...saveTheDateDemoWeddings,
  'maria-carlos-2025': mockWeddingMariaCarlos,
  'ana-luis-2025': mockWeddingAnaLuis,
  'isabella-alexander-2025': mockWeddingLuxury,
  'valentina-sebastian-2025': mockWeddingPremium,
  'roberto-patricia-2025': mockWeddingCorporate,
  'template-01-demo': mockWeddingTemplate01Demo,
  'template-02-demo': mockWeddingTemplate02Demo,
  'template-04-demo': mockWeddingTemplate04Demo,
  'xv-maison-demo': mockXvMaisonDemo, // Spec 37
  'xv-gala-demo': mockXvGalaDemo, // Spec 38
  'xv-romance-demo': mockXvRomanceDemo, // Spec 38
  'xv-celestial-demo': mockXvCelestialDemo, // Spec 38
  'corporate-grabado-demo': mockCorporateGrabadoDemo, // Spec 40
  'corporate-pase-demo': mockCorporatePaseDemo, // Spec 40
  'corporate-editorial-demo': mockCorporateEditorialDemo, // Spec 40
  'corporate-escritura-demo': mockCorporateEscrituraDemo, // Spec 40
  'friends-test': mockWeddingFriendsTest,
  'valentina-mateo-2026': mockWeddingValentinaMateo
};

// Función para obtener datos mock
export const getMockWeddingData = (id: string): WeddingData | null => {
  return mockWeddings[id] || null;
};

// Lista de IDs disponibles para desarrollo
export const availableWeddingIds = Object.keys(mockWeddings); 