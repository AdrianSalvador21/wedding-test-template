// Spec 41 — guías SEO de XV años (/guias/[slug]). Contenido en TypeScript, sin MDX.
// Voz de docs/BRAND-FOUNDATIONS.md: concreto, cálido y sin promesas que el producto no cumple.

export interface Guide {
  slug: string;
  title: string; // título de la página (≤ 60 caracteres con "| Invyta")
  description: string; // meta description (≤ 155)
  h1: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  relatedEvent: 'xv';
  lastModified: string; // YYYY-MM-DD
}

export const GUIDES: Guide[] = [
  {
    slug: 'que-lleva-una-invitacion-de-xv-anos',
    title: 'Qué lleva una invitación de XV años',
    description:
      'Qué datos lleva una invitación de XV años: misa, recepción, padres, padrinos, corte de honor, itinerario, vestimenta y confirmación de asistencia.',
    h1: 'Qué lleva una invitación de XV años',
    intro:
      'Una buena invitación de XV responde todo lo que tus invitados van a preguntar: a qué hora, dónde, qué ponerse y cómo confirmar. Esta es la lista completa, en el orden en que la leen.',
    sections: [
      {
        heading: 'Lo esencial: quién, cuándo y dónde',
        paragraphs: [
          'Tu nombre como protagonista, la fecha completa y la hora de cada momento. Si hay misa y recepción en lugares distintos, pon las dos direcciones por separado, con su hora.',
          'En una invitación digital cada dirección lleva su botón para abrir el mapa. Así nadie tiene que copiar la dirección ni preguntar cómo llegar.',
        ],
      },
      {
        heading: 'Tus papás y tus padrinos',
        paragraphs: [
          'Es tradición nombrar a tus papás junto a tu nombre, como anfitriones. Después van los padrinos, cada uno con lo que apadrina: velación, anillo, ramo, última muñeca, brindis.',
          'Si tienes muchos padrinos, agrúpalos en una sección propia para que la portada no se sature.',
        ],
      },
      {
        heading: 'Corte de honor e itinerario',
        paragraphs: [
          'La corte de honor (chambelanes y damas) suele ir en su propia sección, con sus nombres.',
          'El itinerario de la noche ayuda a que nadie se pierda los momentos importantes: entrada, vals, brindis, cena y baile. Basta con la hora y una línea por momento.',
        ],
      },
      {
        heading: 'Vestimenta y regalos',
        paragraphs: [
          'Di el código de vestimenta en dos o tres palabras ("Formal", "Etiqueta") y, si quieres, los colores que reservas para ti o para la corte.',
          'Si prefieres lluvia de sobres, explícalo con naturalidad en una línea. Si tienes mesa de regalos, pon el enlace o el número de evento.',
        ],
      },
      {
        heading: 'Confirmación de asistencia',
        paragraphs: [
          'Pide confirmar antes de una fecha límite y di cuántos lugares tiene cada invitación. Así sabes cuántas mesas armar y nadie llega con acompañantes que no esperabas.',
          'Con una invitación digital tus invitados confirman desde la misma invitación y tú ves la lista al momento, sin perseguir respuestas por WhatsApp.',
        ],
      },
      {
        heading: 'Un toque personal',
        paragraphs: [
          'Un mensaje corto tuyo o de tus papás y algunas fotos de tu sesión hacen que la invitación se sienta tuya. Con dos o tres fotos bien elegidas es suficiente.',
        ],
      },
    ],
    relatedEvent: 'xv',
    lastModified: '2026-12-08',
  },
  {
    slug: 'cuando-mandar-las-invitaciones-de-xv',
    title: 'Cuándo mandar las invitaciones de XV años',
    description:
      'Con cuánto tiempo mandar las invitaciones de XV años: aparta la fecha, invitación formal, fecha límite para confirmar y recordatorio.',
    h1: 'Cuándo mandar las invitaciones de XV años',
    intro:
      'Mandarlas muy pronto hace que se olviden; muy tarde, que tus invitados ya tengan otros planes. Estos son los tiempos que mejor funcionan, paso por paso.',
    sections: [
      {
        heading: 'Aparta la fecha: de 3 a 4 meses antes',
        paragraphs: [
          'Si tienes invitados que viajan o tu fiesta cae en temporada alta, avisa primero con un "aparta la fecha": solo la fecha, la ciudad y tu nombre.',
          'En una invitación digital, el aparta la fecha y la invitación completa pueden vivir en el mismo link: primero se ve la fecha y después se abre todo lo demás.',
        ],
      },
      {
        heading: 'La invitación completa: de 6 a 8 semanas antes',
        paragraphs: [
          'Es el tiempo más común para mandar la invitación formal. Da margen para organizarse, comprar el vestido o el traje y reservar hotel si hace falta.',
          'Si tu fiesta es en menos tiempo, no te preocupes: una invitación digital llega en el momento en que la mandas.',
        ],
      },
      {
        heading: 'Fecha límite para confirmar: de 2 a 3 semanas antes',
        paragraphs: [
          'Pon una fecha límite clara. Es la que usarás para cerrar número de invitados con el salón y el banquete, y para acomodar las mesas.',
        ],
      },
      {
        heading: 'Recordatorio: la semana de tu fiesta',
        paragraphs: [
          'Un mensaje corto unos días antes ayuda a que nadie se pierda la hora de la misa. Si tus invitados tienen pase con QR, recuérdales tenerlo a la mano para la entrada.',
        ],
      },
    ],
    relatedEvent: 'xv',
    lastModified: '2026-12-08',
  },
  {
    slug: 'invitacion-digital-o-impresa-para-xv',
    title: 'Invitación digital o impresa para XV años',
    description:
      'Invitación de XV años digital o impresa: qué ofrece cada una, cuánto tiempo toma y cuándo conviene combinarlas.',
    h1: 'Invitación digital o impresa para tus XV',
    intro:
      'No hay una respuesta única: depende de tus invitados, de tu fecha y de cuánto quieres organizar. Esto es lo que ofrece cada opción.',
    sections: [
      {
        heading: 'Lo que ofrece la invitación digital',
        paragraphs: [
          'Llega por WhatsApp en segundos, se abre desde el celular sin descargar nada y lleva mapa, itinerario, padrinos y fotos en un solo lugar.',
          'La mayor ventaja es la confirmación: cada invitado responde ahí mismo y tú ves quién viene al momento. Si cambia un dato, se actualiza sin volver a mandar nada.',
        ],
      },
      {
        heading: 'Lo que ofrece la invitación impresa',
        paragraphs: [
          'Es un recuerdo que se puede tocar y guardar. Muchas familias la prefieren para los abuelos y para los padrinos.',
          'A cambio, hay que imprimir, repartir y llevar la cuenta de las confirmaciones por otro lado, y pide más tiempo antes de la fiesta.',
        ],
      },
      {
        heading: 'Combinar las dos',
        paragraphs: [
          'Una opción muy común es mandar la invitación digital a todos y entregar unas cuantas impresas a las personas más cercanas.',
          'Así tienes el recuerdo en papel y, al mismo tiempo, la lista de confirmados en un solo lugar.',
        ],
      },
      {
        heading: 'Cómo decidir',
        paragraphs: [
          'Si tu fecha está cerca o tienes muchos invitados, la digital te ahorra tiempo y te dice quién viene. Si para tu familia el papel es importante, combina las dos.',
        ],
      },
    ],
    relatedEvent: 'xv',
    lastModified: '2026-12-08',
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
