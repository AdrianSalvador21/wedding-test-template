# 40 — Evento de empresa: 3 plantillas, confirmación abierta y panel

**Estado:** Approved
**Depende de:** SPEC 34 (`eventType`, perfiles, identidad), SPEC 35 (rutas por tipo), SPEC 36 (textos por tipo), SPEC 37 y 38 (base de templates de XV, registro y pantallas propias), SPEC 39 (panel, editor e IA multievento), SPEC 12 y 23 (mesas), SPEC 29 y 30 (álbum de fotos), SPEC 33 (check-in con QR e invitados creados en la puerta)
**Fecha:** 2026-12-07

## Objetivo

Agregar el tipo de evento **Evento de empresa** (`corporate`, ruta `/evento/{id}`), con 3 plantillas reutilizables, confirmación de asistencia con **un solo link para todos** y panel para la empresa, para entregar la comida de fin de año de un cliente (16 de diciembre, ~100 invitados).

## Regla de oro

**Las bodas, los XV y los wedding planners no cambian.** Todo lo nuevo se activa solo cuando `eventType === 'corporate'`. Los textos, pestañas, rutas y prompts de boda y XV quedan idénticos a la línea base.

## Contexto

- **Origen.** Un prospecto pidió por WhatsApp una invitación para la comida de fin de año de su empresa: un solo link, confirmación de asistencia, ~100 invitados, 16 de diciembre.
- **Propuestas de diseño ya hechas** (prototipos HTML en el scratchpad de la sesión, publicados como artifacts privados):
  - **Pase de acceso** (versión C): https://claude.ai/artifact/4po9bTfcHHU4BgvcCMjTPz. Portada tipo boleto con talón perforado, más las secciones Cómo llegar y Reconocimientos y rifa, y confirmación de un solo link.
  - **Grabado** (versión B): https://claude.ai/artifact/5A33o8f2y8ptVVnASrrCwB. Portada clara con marco doble y la fecha como protagonista.
  - **Editorial** (versión A): https://claude.ai/artifact/Afi3CjnPR58UqEnjgSi1AL. Portada verde bosque con título gigante y "2026" en contorno.
  - **Presentación para el cliente:** https://claude.ai/artifact/JJCRKcUNNkfYpkQoiaeFMz
  - **Hoy las tres comparten todo menos la portada.** Este spec les da identidad propia completa.
- **Motor multievento.** Los specs 34–39 ya están en producción (PR #112 fusionado). El perfil de cada tipo vive en `lib/event-types/*`, y su ruta en `app/[locale]/{segmento}/[id]`, que reexporta `invitationRoute` de `app/[locale]/wedding/[id]/event-routes.tsx`. Los textos del panel salen de `lib/event-types/panel.ts`.
- **Templates por módulo.** Los XV usan un registro (`components/xv/registry.ts`). Cada template tiene `sections.tsx`, `copy.ts`, `fonts.ts`, CSS con prefijo propio y `@container inv`, y pantallas propias (`screens/Welcome*`, `Album*`, `EventDayPass*`, más la tarjeta del QR). Las demos viven en `src/data/*Demo.ts` y se registran en `mockWeddings` (`src/data/mockData.ts`). `WeddingTemplate.tsx` elige el template.
- **Invitados creados sin invitación.** El spec 33 ya crea invitados desde la puerta (`FirebaseGuest.addedAtDoor`). La confirmación abierta sigue el mismo patrón: cada persona que confirma se vuelve un invitado con `rsvpConfirmation`, así Dashboard, Confirmaciones, Lista de invitados, Mesas y Check-in funcionan sin rehacerse.
- **Reglas de Firestore abiertas** (spec 09 pendiente). La confirmación abierta escribe solo desde el servidor (`firebase-admin`), nunca desde el cliente.

## Cambio de prioridad (2026-12-07, pedido del usuario)

- **Diseños aprobados:** las tres plantillas de la ronda de diseño.
  - Pase de acceso: https://claude.ai/artifact/8mrZUnBs97Fo3RcpmW8gwX
  - Grabado: https://claude.ai/artifact/X8dbGXtzobRG9dQVXCTeTh
  - Editorial: https://claude.ai/artifact/KAqQaryGsuGFCPXacxMsrk
- **El cliente eligió Grabado y pidió algo simple:**
  - quién invita;
  - día del evento;
  - datos del salón;
  - hora de acceso;
  - confirmación;
  - fotos del equipo opcionales.
  - **Las demás secciones quedan apagadas en su evento.**
- **Invyta llena la invitación, el cliente no edita.** Nuevo campo `panelAccess: 'confirmations'`:
  - **Qué ve la empresa:** solo Dashboard y Confirmaciones; cualquier otra sección redirige a Confirmaciones. El operador ve todo.
  - **Dónde se prende:** en el alta del evento de empresa (prendido por defecto) y en Ajustes, solo para eventos de empresa.
- **Confirmaciones del evento de empresa:**
  - botón "Descargar lista (Excel)", un CSV con BOM;
  - la lista se refresca cada 30 s.
- **Dashboard del evento de empresa:** sin la tarjeta de mesas; las restricciones alimenticias salen de las confirmaciones.
- **Orden de entrega:**
  - **Hito del cliente:** Grabado + confirmación + panel limitado + su evento, con avance el 8 y entrega el 9 de diciembre.
  - **Después:** Pase de acceso, Editorial y la regresión final.
- **Fuera del panel limitado:** Lista de invitados, Mesas, Check-in y Fotos siguen existiendo para eventos de empresa sin `panelAccess`.

## Alcance

**Incluye:**

1. **Ronda de diseño (primer paso, antes de programar).**
   - **Identidad propia completa** para Pase de acceso, Grabado y Editorial: cada sección se ve distinta entre plantillas, no solo la portada.
   - **Secciones opcionales nuevas** diseñadas en las 3: Menú, Transporte y Contacto para dudas.
   - **Pantallas propias** de cada plantilla: bienvenida (overlay), álbum de fotos, pase con QR y tarjeta QR descargable.
   - **Escritorio y celular**, efectos de entrada en cascada, peso tipográfico máximo 600.
   - **Aprobación del usuario** antes del paso 2.
2. **Tipo de evento `corporate`.**
   - **Perfil** `lib/event-types/corporate.ts`: etiqueta "Evento de empresa", la empresa como `honorees[0]`, ruta `evento`, título para compartir y etiquetas del personal.
   - **Solo lo crea el operador:** `enabled: false` para la cuenta gratis.
   - **Rutas** `/[locale]/evento/[id]` (invitación) y `/[locale]/evento/[id]/fotos` (álbum), con redirección si se abre con otro segmento, como en el spec 35.
   - **Textos del panel y contexto de IA** del tipo en `lib/event-types/panel.ts`.
3. **Tres plantillas reutilizables:** `corporate-pase`, `corporate-grabado` y `corporate-editorial`.
   - Un módulo cada una (`components/corporate-{pase|grabado|editorial}/`), con su registro de templates de empresa.
   - **Secciones base:** portada, mensaje de la dirección, cuándo y dónde, cómo llegar, programa, vestimenta, reconocimientos y rifa, confirmación y cierre con la franja de Invyta.
   - **Secciones opcionales**, que se prenden por evento: Menú, Transporte y Contacto para dudas. Reconocimientos y rifa también se puede apagar.
   - **Demo mock** por plantilla: `corporate-pase-demo`, `corporate-grabado-demo` y `corporate-editorial-demo`, con datos del Grupo Altavista de los prototipos.
   - **Bilingüe** como bodas y XV: campos `{ es, en }` y `/en/evento/{id}`.
4. **Confirmación abierta (un solo link).**
   - **Campos:** nombre completo, ¿asistirás?, restricciones alimenticias, mensaje opcional y, si el evento lo prende, área o departamento.
   - **Ruta de servidor** `POST /api/events/[id]/rsvp`. Valida, crea o actualiza el invitado y devuelve su `guestId`.
   - **Duplicados:** mismo nombre normalizado (sin acentos, mayúsculas ni espacios extra) en el mismo evento actualiza al invitado existente. El dispositivo recuerda el `guestId` y deja cambiar la respuesta.
   - **Fecha límite:** después de `corporate.rsvp.deadline` el formulario se cierra con un mensaje.
   - **Pase con QR:** quien confirma que asiste ve su pase y puede volver a él con `?guest={guestId}`.
5. **Panel para la empresa.**
   - **Dashboard y Confirmaciones:** conteo y lista en vivo, con columna "Área" si aplica.
   - **Lista de invitados, Mesas, Check-in y Fotos:** con textos de empresa.
   - **Editor de un evento de empresa:**
     - **Pestañas propias:** Empresa (nombre, logo, mensaje de la dirección y firma) · Evento (fecha, horas, vestimenta) · Lugar y cómo llegar · Programa · Reconocimientos y rifa · Menú · Transporte · Contacto · Confirmación (fecha límite, pedir área sí/no).
     - **Pestañas que no aparecen:** Regalos, Hoteles, Niños, Social y Lugares recomendados.
     - **Inglés:** campos EN igual que en bodas y XV.
   - **Creación por el operador:** "Evento de empresa" aparece en el selector de "Nuevo evento" solo para el operador. Se elige la plantilla y se da acceso al correo de la empresa.
   - **Ajustes:** cambiar entre las 3 plantillas de empresa.
6. **Entrega al cliente.** Se crea su evento real con la plantilla que elija y sus datos, cargados desde el panel.

**No incluye:**

- Aparta la fecha y modo día del evento para eventos de empresa.
- Crear eventos de empresa desde la cuenta gratis o en "¿Qué celebras?".
- Landing, precios o páginas de venta de eventos de empresa.
- Envío de recordatorios, correos o WhatsApp automáticos.
- Elegir platillo al confirmar. El menú es solo informativo.
- Intercambio de regalos (se descartó para v1).
- Cambios en bodas, XV o wedding planners fuera de los puntos de entrada compartidos (selector de tipo y registro de templates).

## Modelo de datos

**Tipos (`src/types/wedding.ts`):**

```ts
export type EventType = 'wedding' | 'xv' | 'baptism' | 'baby_shower' | 'graduation' | 'corporate';

// En WeddingData (documento de `weddings`, igual que bodas y XV):
corporate?: CorporateData; // solo con eventType === 'corporate'

export interface CorporateData {
  logoUrl?: string;                       // public/assets/wedding-images/{id}/logo.* o URL
  eventName: Bilingual;                   // "Comida de fin de año"
  headline: Bilingual;                    // "Cerramos el año juntos"
  message?: {                             // mensaje de la dirección
    quote?: Bilingual;
    paragraphs?: Bilingual;               // párrafos separados por línea en blanco
    signature?: string;                   // "Mariana Ortiz"
    signatureRole?: Bilingual;            // "Directora general"
  };
  arrival?: {                             // cómo llegar
    address?: string;
    parking?: Bilingual;
    notes?: Bilingual;
  };
  awards?: {
    enabled: boolean;
    intro?: Bilingual;
    categories: { name: Bilingual; description?: Bilingual }[];
    raffle?: Bilingual;
  };
  menu?: { enabled: boolean; courses: { name: Bilingual; description?: Bilingual }[] };
  transport?: { enabled: boolean; items: { label: Bilingual; time?: string; place?: Bilingual }[] };
  contact?: { enabled: boolean; name: string; role?: Bilingual; phone?: string };
  rsvp: { deadline?: string; askArea: boolean }; // deadline ISO (YYYY-MM-DD)
}
```

`Bilingual` es el mismo formato `{ es, en }` que ya usan los campos de XV (lo resuelven `bi()` y `processBilingualData`).

**Se reusan sin cambios:**
- **Del evento:** `event.date`, `event.time`, `event.endTime` (si no existe, se agrega como opcional), `event.receptionVenue` (lugar, mapa) y `event.dressCode`.
- **Programa:** `timeline` (cronograma).
- **Identidad y plantilla:** `honorees[0].name` (nombre de la empresa, para identidad y título) y `template.id`.

**Invitado creado por la confirmación abierta (`guests`):**

```ts
// FirebaseGuest — campos nuevos, opcionales:
selfRegistered?: { at: string };   // creado desde la confirmación abierta (como addedAtDoor del spec 33)
nameKey?: string;                  // nombre normalizado para detectar duplicados
// rsvpConfirmation — campo nuevo, opcional:
area?: string;                     // área o departamento
```

El invitado se crea con `guestCount: 1`, `plusOneAllowed: false`, `language` según la ruta (`es`/`en`), `rsvpStatus` `confirmed` o `declined` y su `guestId` propio para el pase.

**Plantillas:** `CORPORATE_TEMPLATE_IDS = ['corporate-pase', 'corporate-grabado', 'corporate-editorial']` en `lib/corporate/templates.ts`, con slugs y color de la franja de Invyta, igual que `lib/xv/templates.ts`.

## Plan de implementación

1. **Ronda de diseño.**
   - **Qué se diseña:** las 3 plantillas completas con identidad propia, más Menú, Transporte, Contacto, bienvenida, álbum, pase con QR y tarjeta QR de cada una. Escritorio y celular, en artifacts.
   - **Punto de control:** aprobación del usuario.
2. **Tipo `corporate`.**
   - **Código:** perfil, tipo `EventType`, `routeSegment: 'evento'`, rutas `/[locale]/evento/[id]` y `/fotos`, `getPanelText`/`getAiContext` del tipo y `CorporateData` en los tipos.
   - **Lo que queda funcionando:** un documento con `eventType: 'corporate'` abre en `/evento/{id}`, aunque todavía sin plantilla propia.
3. **Base de plantillas + Pase de acceso.**
   - **Código:** registro `components/corporate/registry.ts` (o extensión del de XV si encaja), `lib/corporate/templates.ts`, el módulo `corporate-pase` con todas sus secciones y pantallas, demo `corporate-pase-demo` y selección en `WeddingTemplate.tsx`.
   - **Punto de control:** revisión del usuario.
4. **Confirmación abierta.**
   - **Código:** `POST /api/events/[id]/rsvp` con `firebase-admin`; validación (longitudes, evento `corporate`, fecha límite); detección de duplicados por `nameKey`; formulario en las plantillas; pase con QR al confirmar.
   - **Pruebas:** confirmar, cambiar la respuesta y confirmar con el mismo nombre desde otro navegador.
5. **Panel.**
   - **Código:** textos de empresa en Dashboard, Confirmaciones (columna "Área"), Lista de invitados, Mesas, Check-in y Fotos; tarjeta del evento en el inicio del operador.
   - **Bodas y XV:** el texto del panel debe quedar igual a la línea base.
6. **Creación y ajustes.**
   - **Código:** opción "Evento de empresa" en el selector del operador con un formulario de alta propio (empresa, fecha, plantilla, id `/evento/`), selector de plantillas de empresa en Ajustes y validación del template por tipo en las rutas de admin.
7. **Editor de empresa.**
   - **Código:** pestañas propias (`editor/corporate-sections.tsx`), avance N/9, campos EN con el mismo patrón de inglés de bodas y XV, y prompts de IA adaptados a empresa (voz de la empresa, programa con momentos de empresa).
8. **Grabado.** Módulo, pantallas y demo `corporate-grabado-demo`. Punto de control: revisión del usuario.
9. **Editorial.** Módulo, pantallas y demo `corporate-editorial-demo`. Punto de control: revisión del usuario.
10. **Evento real del cliente.**
    - **Alta:** se crea desde el panel con la plantilla elegida y sus datos.
    - **Accesos:** al correo de la empresa.
    - **Prueba:** de punta a punta en producción con una confirmación de prueba, que se borra antes de enviar el link.
11. **Regresión y verificación final.**
    - **Herramientas:** `tsc`, `lint` y `build`.
    - **Panel de bodas:** texto idéntico a la línea base en los eventos de prueba (`nuriban-y-juan`, `friends-test`, `karen-y-juan`) y el XV de prueba `prueba-xv-39`. Nunca se abren eventos reales de clientes.
    - **Recorrido del evento de empresa:** en escritorio y en móvil.

## Criterios de aceptación

**Bodas, XV y planners (no afectación):**
- [ ] El texto visible del panel de las bodas de prueba y del XV de prueba es idéntico a la línea base. La única diferencia permitida es la opción "Evento de empresa" en el selector del operador.
- [ ] Las rutas `/wedding/{id}` y `/xv/{id}` y sus subrutas se comportan igual que antes.
- [ ] Con boda o XV, los prompts de IA son idénticos a los actuales.
- [ ] La cuenta gratis no ve "Evento de empresa" en ningún lugar.
- [ ] `tsc`, `lint` y `build` pasan.

**Evento de empresa:**
- [ ] Las 3 plantillas tienen identidad propia en todas sus secciones y pantallas, y coinciden con los diseños aprobados en escritorio y en móvil.
- [ ] `/evento/corporate-pase-demo`, `/evento/corporate-grabado-demo` y `/evento/corporate-editorial-demo` muestran cada demo completa, también en `/en/`.
- [ ] Un evento de empresa abierto con `/wedding/{id}` o `/xv/{id}` redirige a `/evento/{id}`, y una boda abierta con `/evento/` redirige a `/wedding/`.
- [ ] Menú, Transporte, Contacto y Reconocimientos y rifa se ocultan si están apagados en el documento.
- [ ] Confirmar desde el link crea un invitado con `selfRegistered`, visible en Confirmaciones y Lista de invitados sin recargar.
- [ ] Confirmar otra vez con el mismo nombre (con o sin acentos ni mayúsculas) actualiza el invitado; no crea uno nuevo.
- [ ] El campo "Área o departamento" aparece solo si `corporate.rsvp.askArea` es `true`, y su valor se ve en Confirmaciones.
- [ ] Después de la fecha límite el formulario no acepta confirmaciones y muestra un mensaje.
- [ ] Quien confirma que asiste ve su pase con QR, y la hostess lo registra en Check-in.
- [ ] Los confirmados se pueden acomodar en Mesas.
- [ ] El álbum de fotos funciona en `/evento/{id}/fotos` con el diseño de cada plantilla.
- [ ] El operador crea un evento de empresa eligiendo una de las 3 plantillas, y puede cambiarla en Ajustes.
- [ ] El editor de un evento de empresa muestra sus 9 pestañas, guarda cada campo, y lo guardado aparece en la invitación en español y en inglés.
- [ ] Dashboard, Confirmaciones, Lista de invitados, Mesas, Check-in y Fotos de un evento de empresa no dicen "boda", "pareja" ni "quinceañera".
- [ ] El evento real del cliente queda publicado en `/evento/{id}` con sus datos y el acceso al panel con el correo de la empresa.
- [ ] Con `panelAccess: 'confirmations'`, la empresa solo ve Dashboard y Confirmaciones; abrir otra sección del panel la lleva a Confirmaciones; el operador ve todo.
- [ ] "Descargar lista (Excel)" baja un CSV que Excel abre con acentos, con nombre, área (si aplica), asistencia, restricciones, mensaje y fecha.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Tipo de evento nuevo dentro del motor multievento | Página aparte solo para este cliente | Pedido del usuario: plantillas reutilizables como las de boda y XV, con datos alineados a Firestore. |
| Las 3 propuestas quedan como plantillas | Solo la que elija el cliente | Pedido del usuario: reutilizarlas en eventos futuros. |
| Identidad propia completa por plantilla | Solo cambia la portada | Pedido del usuario: que no sean genéricas. Es la regla de diseños únicos por tipo y template. |
| Ronda de diseño como primer paso | Programar sobre los prototipos actuales | Pedido del usuario. |
| Ruta `/evento/{id}` | `/empresa/{id}`, `/e/{id}` | Genérica y en español; sirve para cualquier evento de empresa. |
| Nombre "Evento de empresa", id `corporate` | "Corporativo", "Fin de año" | Claro y amplio para otros eventos de empresa. |
| Datos en el documento de `weddings` (Firestore); demos mock como los demás | Archivo de datos en el repo | Pedido del usuario: Firestore de una vez, alineado a lo que ya se maneja. |
| Cada confirmación crea un invitado | Colección aparte de confirmaciones | Reusa Dashboard, Confirmaciones, Lista, Mesas y Check-in; mismo patrón que `addedAtDoor` (spec 33). |
| Mismo nombre actualiza al existente | Crear siempre uno nuevo | Evita duplicados en la lista de la empresa. |
| Confirmación escrita desde el servidor | Escritura desde el cliente | Las reglas de Firestore siguen abiertas (spec 09); se valida en el servidor. |
| Campos fijos + área opcional | Acompañantes; solo nombre | Pedido del usuario. |
| Solo el operador crea eventos de empresa | Cuenta gratis y "¿Qué celebras?" | El servicio se arma por Invyta con la info del cliente. |
| Todo en un spec, incluido el editor | Editor en otro spec | Pedido del usuario. |
| Bilingüe | Solo español | Pedido del usuario: igual que bodas y XV. |
| Álbum y check-in con QR incluidos | Aparta la fecha, modo día del evento | Pedido del usuario. |
| Secciones opcionales: Menú, Transporte, Contacto | Intercambio de regalos | Pedido del usuario. |
| Orden normal del plan (entrega al final) | Hito del cliente a mitad del plan | Pedido del usuario: "seguir el orden normal, si lo podemos sacar". |
| Número 40 | 53 o siguiente libre | El 40 del roadmap quedó fusionado en el 39 y el archivo no existía; los números 41–52 siguen reservados en `ROADMAP-multievento.md`. |

## Riesgos

1. **Fecha del cliente.** Con la ronda de diseño, 3 plantillas, editor y panel en orden normal, es probable no llegar a entregar el 10 de diciembre para un evento el 16.
   - **Mitigación:** el usuario puede mover el paso 10 justo después del 6 (plantilla elegida + confirmación + panel + alta) si el avance no alcanza. Eso se decide en el punto de control del paso 3.
2. **Confirmación abierta sin login.** Cualquiera con el link puede registrar nombres.
   - **Mitigación:** validación y límites en el servidor, y el operador o la empresa pueden borrar registros en Lista de invitados. Un límite por IP queda como mejora si hay abuso.
3. **Duplicados por nombres escritos distinto** ("Ana López" vs "Ana Lopez Pérez"). `nameKey` solo cubre acentos, mayúsculas y espacios. La empresa limpia el resto en la lista.
4. **Superficie compartida.** El selector de tipo, `WeddingTemplate.tsx`, el registro de templates, las rutas de admin y `panel.ts` son puntos de entrada de bodas y XV.
   - **Mitigación:** línea base por pestaña y por ruta en cada paso, solo con eventos de prueba.
5. **Datos reales en Firestore local.** El panel local usa Firestore real. Nunca se abren ni se modifican eventos reales de clientes en pruebas; solo los de prueba.
