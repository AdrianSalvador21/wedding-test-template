// Spec 37 — textos fijos de Maison (invitación y pantallas), en la voz de la quinceañera. Los datos
// de la clienta (nombres, lugares, mensaje) vienen del evento. `{name}` = nombre de la quinceañera.
export type MaisonLang = 'es' | 'en';

const es = {
  nav: { message: 'Mensaje', family: 'Familia', itinerary: 'Itinerario', gallery: 'Galería', venues: 'Lugares', gifts: 'Regalos', confirm: 'Confirmar' },
  hero: { eyebrow: 'Mis XV años' },
  message: { eyebrow: 'Unas palabras de {name}' },
  countdown: { eyebrow: 'Faltan', days: 'Días', hours: 'Horas', minutes: 'Min', seconds: 'Seg', addToCalendar: 'Agregar al calendario', passed: 'Gracias por ser parte de esta noche.' },
  celebration: { eyebrow: 'La celebración', mass: 'Misa', reception: 'Recepción', dress: 'Vestimenta', reservedFor: 'El {color} está reservado para {name}', confirm: 'Confirmar asistencia', venues: 'Ver ubicaciones', caption: 'Sesión de XV' },
  family: { eyebrow: 'Familia y padrinos', title: 'Con la bendición de Dios y', titleEm: 'de mis padres' },
  itinerary: { eyebrow: 'Itinerario', title: 'Así será', titleEm: 'la noche', caption: 'La noche del {date}' },
  court: { eyebrow: 'Corte de honor', title: 'Quienes', titleEm: 'bailan conmigo' },
  gallery: { eyebrow: 'Galería', title: 'Antes de', titleEm: 'la gran noche' },
  venues: { eyebrow: 'Lugares', title: 'Te espero', titleEm: 'aquí', mass: 'Misa', reception: 'Recepción', maps: 'Google Maps', waze: 'Waze' },
  dress: { eyebrow: 'Código de vestimenta', colors: 'Colores sugeridos', reserved: 'El {color} es el color de {name} esa noche. Te pedimos elegir otro tono.' },
  stay: { eyebrow: 'Si vienes de fuera', title: 'Dónde', titleEm: 'hospedarte', map: 'Ver mapa' },
  note: { eyebrow: 'Una nota' },
  gifts: { eyebrow: 'Regalos', title: 'Tu compañía es', titleEm: 'mi regalo', envelopes: 'Lluvia de sobres', registry: 'Mesa de regalos', viewRegistry: 'Ver mesa de regalos', copy: 'Copiar', copied: 'CLABE copiada', selectHint: 'CLABE seleccionada: cópiala con tu teclado' },
  album: { eyebrow: 'Álbum de la noche', title: 'Comparte', titleEm: 'tus fotos', text: 'Esa noche, sube desde aquí las fotos y videos que tomes. Todas llegan a un solo álbum que {name} podrá guardar para siempre.', opensOn: 'Se abre el {date}', open: 'Subir fotos', view: 'Ver álbum' },
  rsvp: {
    eyebrow: 'Confirmación', title: '¿Me', titleEm: 'acompañas', deadline: 'Por favor confirma antes del {date}.', invitationFor: 'Invitación para', seats: '{n} lugares reservados', seat: '1 lugar reservado',
    attendance: 'Asistencia', yes: 'Ahí estaremos', no: 'No podremos ir', howMany: '¿Cuántos asisten?', diet: 'Alergias o restricciones', dietPlaceholder: 'Ninguna',
    song: 'Una canción que no puede faltar', songPlaceholder: 'Para la pista de baile', note: 'Mensaje para {name}', notePlaceholder: 'Opcional', send: 'Enviar confirmación', sending: 'Enviando…',
    thanksYes: '¡Nos vemos ahí!', thanksNo: 'Te vamos a extrañar', thanksYesText: 'Confirmaste {n} para el {date}.', thanksNoText: 'Gracias por avisarle a {name}.', onePlace: '1 lugar', places: '{n} lugares',
    demoNote: 'Es una vista de ejemplo: no se envió nada.', error: 'No pudimos enviar tu confirmación. Revisa tu conexión e inténtalo de nuevo.', noGuest: 'Abre tu invitación personal para confirmar.', edit: 'Cambiar mi respuesta', confirmed: 'Ya confirmaste',
  },
  closing: { eyebrow: 'Gracias por ser parte', poweredBy: 'Invitación por Invyta' },
  mbar: { confirm: 'Confirmar' },
  welcome: { eyebrow: 'Invitación personal', seats: '{n} lugares reservados', seat: '1 lugar reservado', open: 'Abrir invitación', demoGuest: 'Familia Hernández Soto' },
  std: { eyebrow: 'Aparta la fecha', eyebrowGuest: '{guest}, aparta la fecha', subtitle: 'Mis XV años', add: 'Agregar a mi calendario', daysLeft: 'Faltan {n} días', formal: 'Invitación formal próximamente', phone: 'Calendario del celular', phoneHint: 'iPhone, Android u Outlook', google: 'Google Calendar', googleHint: 'Se abre en tu cuenta de Google', cancel: 'Cancelar', sheetEyebrow: 'XV años de {name} · {date}', dow: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], monthAria: 'Calendario de {month} con el día {day} marcado' },
  albumPage: { eyebrow: 'Álbum de mis XV años', hello: 'Hola, {guest}. Comparte las fotos que tomaste hoy.', helloAnon: 'Comparte las fotos que tomaste hoy.', beforeTitle: 'El álbum se abre', beforeTitleEm: 'el día de mis XV años', beforeHint: 'Ese día podrás subir hasta 30 fotos desde aquí. Guarda este link: es el mismo que usarás esa noche.', days: 'Días', hours: 'Horas', minutes: 'Min', thanks: 'Gracias', closedQuote: 'Estos son los momentos de mis XV años, vistos a través de sus ojos. Gracias por compartirlos conmigo:', closedQuoteEm: 'los guardaré siempre.', signature: 'Con cariño, {name}', memories: 'Mis recuerdos', photos: '{n} fotos', all: 'Fotos de todos', mine: 'Tus fotos', emptyMine: 'Aún no subes fotos. Las que compartas aparecerán aquí.', emptyAll: 'Aún no hay fotos. Sé el primero en compartir.', privacy: 'Al subir fotos, {name} podrá verlas y descargarlas.' },
  pass: { eyebrow: 'Hoy es el gran día · XV años de {name}', hello: 'Hola,', table: 'Tu mesa', noTable: 'Tu lugar te lo indicarán a tu llegada', reception: 'Para la recepción', you: 'Tú', companion: 'Acompañante {n}', hint: 'Muestra tu QR en la recepción. Si no lo traes a la mano, te buscan por nombre.', plan: 'Así está el salón', tableN: 'Mesa {n}', view: 'Ver invitación', album: 'Ver álbum' },
  card: { eyebrow: 'Álbum de la noche', line: 'Comparte las fotos que tomes esta noche', steps: ['Escanea el código con tu cámara', 'Elige tus fotos y videos', 'Súbelas, sin descargar ninguna app'] },
};

type Copy = typeof es;

const en: Copy = {
  nav: { message: 'Message', family: 'Family', itinerary: 'Schedule', gallery: 'Gallery', venues: 'Venues', gifts: 'Gifts', confirm: 'RSVP' },
  hero: { eyebrow: 'My Quinceañera' },
  message: { eyebrow: 'A few words from {name}' },
  countdown: { eyebrow: 'Counting down', days: 'Days', hours: 'Hours', minutes: 'Min', seconds: 'Sec', addToCalendar: 'Add to calendar', passed: 'Thank you for being part of this night.' },
  celebration: { eyebrow: 'The celebration', mass: 'Mass', reception: 'Reception', dress: 'Dress code', reservedFor: '{color} is reserved for {name}', confirm: 'RSVP', venues: 'See venues', caption: 'Quinceañera session' },
  family: { eyebrow: 'Family and godparents', title: 'With the blessing of God and', titleEm: 'my parents' },
  itinerary: { eyebrow: 'Schedule', title: 'How', titleEm: 'the night goes', caption: 'The night of {date}' },
  court: { eyebrow: 'Court of honor', title: 'Those who', titleEm: 'dance with me' },
  gallery: { eyebrow: 'Gallery', title: 'Before', titleEm: 'the big night' },
  venues: { eyebrow: 'Venues', title: 'See you', titleEm: 'here', mass: 'Mass', reception: 'Reception', maps: 'Google Maps', waze: 'Waze' },
  dress: { eyebrow: 'Dress code', colors: 'Suggested colors', reserved: '{color} is {name}’s color that night. Please choose another shade.' },
  stay: { eyebrow: 'Coming from out of town', title: 'Where', titleEm: 'to stay', map: 'View map' },
  note: { eyebrow: 'A note' },
  gifts: { eyebrow: 'Gifts', title: 'Your company is', titleEm: 'my gift', envelopes: 'Envelope shower', registry: 'Gift registry', viewRegistry: 'View gift registry', copy: 'Copy', copied: 'CLABE copied', selectHint: 'CLABE selected: copy it with your keyboard' },
  album: { eyebrow: 'Album of the night', title: 'Share', titleEm: 'your photos', text: 'That night, upload the photos and videos you take right here. They all go to one album {name} can keep forever.', opensOn: 'Opens on {date}', open: 'Upload photos', view: 'View album' },
  rsvp: {
    eyebrow: 'RSVP', title: 'Will you', titleEm: 'join me', deadline: 'Please reply before {date}.', invitationFor: 'Invitation for', seats: '{n} seats reserved', seat: '1 seat reserved',
    attendance: 'Attendance', yes: 'We’ll be there', no: 'We can’t make it', howMany: 'How many are coming?', diet: 'Allergies or restrictions', dietPlaceholder: 'None',
    song: 'A song that can’t be missing', songPlaceholder: 'For the dance floor', note: 'Message for {name}', notePlaceholder: 'Optional', send: 'Send RSVP', sending: 'Sending…',
    thanksYes: 'See you there!', thanksNo: 'We’ll miss you', thanksYesText: 'You confirmed {n} for {date}.', thanksNoText: 'Thank you for letting {name} know.', onePlace: '1 seat', places: '{n} seats',
    demoNote: 'This is a sample view: nothing was sent.', error: 'We couldn’t send your RSVP. Check your connection and try again.', noGuest: 'Open your personal invitation to RSVP.', edit: 'Change my answer', confirmed: 'You already replied',
  },
  closing: { eyebrow: 'Thank you for being part of it', poweredBy: 'Invitation by Invyta' },
  mbar: { confirm: 'RSVP' },
  welcome: { eyebrow: 'Personal invitation', seats: '{n} seats reserved', seat: '1 seat reserved', open: 'Open invitation', demoGuest: 'The Hernández Soto Family' },
  std: { eyebrow: 'Save the date', eyebrowGuest: '{guest}, save the date', subtitle: 'My Quinceañera', add: 'Add to my calendar', daysLeft: '{n} days to go', formal: 'Formal invitation to follow', phone: 'Phone calendar', phoneHint: 'iPhone, Android or Outlook', google: 'Google Calendar', googleHint: 'Opens in your Google account', cancel: 'Cancel', sheetEyebrow: '{name}’s Quinceañera · {date}', dow: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], monthAria: '{month} calendar with day {day} marked' },
  albumPage: { eyebrow: 'My Quinceañera album', hello: 'Hi, {guest}. Share the photos you took today.', helloAnon: 'Share the photos you took today.', beforeTitle: 'The album opens', beforeTitleEm: 'on my quinceañera', beforeHint: 'That day you can upload up to 30 photos right here. Keep this link: it is the same one you will use that night.', days: 'Days', hours: 'Hours', minutes: 'Min', thanks: 'Thank you', closedQuote: 'These are the moments of my quinceañera, seen through your eyes. Thank you for sharing them with me:', closedQuoteEm: 'I will keep them forever.', signature: 'With love, {name}', memories: 'My memories', photos: '{n} photos', all: 'Everyone’s photos', mine: 'Your photos', emptyMine: 'You haven’t uploaded photos yet. The ones you share will show up here.', emptyAll: 'No photos yet. Be the first to share.', privacy: 'When you upload photos, {name} can see and download them.' },
  pass: { eyebrow: 'Today is the day · {name}’s Quinceañera', hello: 'Hi,', table: 'Your table', noTable: 'You will be shown to your seat when you arrive', reception: 'For the reception', you: 'You', companion: 'Guest {n}', hint: 'Show your QR at the reception. If you don’t have it handy, they will find you by name.', plan: 'The venue', tableN: 'Table {n}', view: 'View invitation', album: 'View album' },
  card: { eyebrow: 'Album of the night', line: 'Share the photos you take tonight', steps: ['Scan the code with your camera', 'Pick your photos and videos', 'Upload them, no app needed'] },
};

export const MAISON_COPY: Record<MaisonLang, Copy> = { es, en };

export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
