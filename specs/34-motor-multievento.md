# 34 — Motor multievento: tipo de evento, perfiles e identidad

**Estado:** Implemented
**Depende de:** SPEC 16 (bodas `free`), SPEC 17 (planners), SPEC 22 (onboarding). Es el primer spec de `specs/ROADMAP-multievento.md`.
**Fecha:** 2026-11-29

## Objetivo

Que el modelo de datos y la lógica central sepan **qué tipo de evento es** y **quién lo celebra**, sin depender de `couple.bride` / `couple.groom`. Deja la base para XV años, bautizo, baby shower y graduación **sin que ninguna boda existente cambie en nada**.

En este spec no hay cambios visuales, ni rutas nuevas, ni textos nuevos. Solo tipos, perfiles, helpers y la creación de eventos desde las rutas de servidor.

## Regla de oro: las bodas no se tocan

Es un requisito explícito del usuario: si hay clientes, no deben notar nada. Todo cambio de este spec es **aditivo**.

| Garantía | Cómo se cumple |
|---|---|
| Un documento sin `eventType` es una boda | `getEventType()` devuelve `'wedding'` si falta o si trae un valor desconocido. No se migra ni se reescribe ningún documento. |
| Crear una boda produce el mismo documento que hoy | Para `'wedding'`, `createInitialEventData` llama a `createInitialWeddingData` sin cambios. Las rutas de alta siguen el mismo camino cuando no se manda `eventType`. No se escribe `eventType: 'wedding'`. |
| Las comprobaciones de "datos reales" dan el mismo resultado | Para una boda, `hasEventBasicInfo()` evalúa exactamente la misma expresión que hoy (`bride.name || groom.name || event.date`). |
| Ningún componente cambia | Hero, Footer, About, aparta la fecha, día del evento, check-in, álbum, dashboard y editor no se modifican en este spec. |
| Rutas, QR y links iguales | No se toca `/wedding/`, `lib/checkIn.ts`, `lib/whatsapp.ts` ni `next.config.js`. |
| Snapshot del check-in igual | `CheckInSnapshot` no cambia en este spec, para no alterar su `version` ni a las hostess en uso. Se generaliza en el spec 36. |
| Nada visible para clientes | Solo `wedding` queda con `enabled: true`. La cuenta gratis rechaza cualquier otro tipo. Únicamente el operador puede crear eventos de otros tipos, para pruebas internas. |

## Contexto

Parte del roadmap multievento (sesión del 2026-11-29). Decisiones del usuario:

- XV años primero.
- Rutas en inglés: `/wedding/` se queda, después vendrán `/xv/`, `/baptism/`, `/baby-shower/` y `/graduation/` (spec 35).
- Id de eventos nuevos con **nombre + año** (`sofia-2027`).
- La sección de padrinos también existe en bodas, **opcional y apagada**.
- Cuenta gratis para todos los eventos.

**Numeración.** El roadmap del spec 33 reservaba el 34 para "Modo planner". Ese tema se pospone y toma número cuando se planee.

**Estado real del código, revisado en esta sesión:**

- **Tipos.** `src/types/wedding.ts` define `WeddingData` con `couple: Couple` (`bride`/`groom` con name, fullName, phone, email, instagram y facebook). Los campos opcionales nuevos siguen el patrón "ausente = apagado" (`tier`, `saveTheDate`, `eventDay`, `checkIn`).
- **Comprobación de "datos reales" (bride/groom/fecha) en tres lugares:**
  - `src/services/weddingApi.ts:68`. Sin datos reales, el sitio público cae a datos de prueba (`getMockWeddingData(id) || 'friends-test'`, L111).
  - `components/admin/panel/PanelDataContext.tsx:138`. Sin datos reales, **reemplaza el documento** con `createInitialWeddingData` y lo guarda al abrir el panel (L141-146).
  - `app/[locale]/admin/panel/[weddingId]/editor/page.tsx:274`. Mismo patrón, con el documento inicial en L283.

  Un evento sin `bride`/`groom` y sin fecha perdería sus datos al abrir el panel. Es el riesgo principal que cierra este spec.
- **Migraciones.** `migrateWeddingData` (duplicada en `PanelDataContext.tsx:16` y `editor/page.tsx:57`) parte de `{ ...data }`, así que conserva los campos nuevos de primer nivel. `saveWeddingDoc` (`lib/weddingSave.ts`) guarda con `mergeFields` por campo de primer nivel.
- **Valores iniciales** (`lib/wedding-defaults.ts`):
  - `createInitialWeddingData(id)`: ceremonia a las 16:00 (45 min) y recepción a las 19:30 (300 min).
  - `slugifyWeddingNames(bride, groom)`: une los nombres con `-y-`.
  - `generateFreeWeddingId`: si el id choca agrega `-2`, `-3`…; de respaldo usa `boda-<ts>`.
  - `isValidWeddingId` y `RESERVED_WEDDING_IDS`.
- **Alta en la cuenta gratis** (`app/api/weddings/free/route.ts`):
  - exige `bride` y `groom` (L30-35) y fija la hora en `T16:00:00.000Z`;
  - `tier: 'free'`, `selectedGuestTickets: false`;
  - límite de 3 por cuenta (`countFreeWeddingsForEmail`);
  - crea `weddings/{id}` y `weddingOwners/{id}` en un `batch`.
- **Alta del operador** (`app/api/admin/weddings/route.ts`):
  - bride/groom y sus correos son opcionales;
  - el `weddingId` lo escribe el operador;
  - `templateId` obligatorio salvo `albumOnly`;
  - dueños: de 1 a 3 correos (`normalizeEmailList`).
- **Renombrar o mover un evento** (`app/api/admin/weddings/[weddingId]/route.ts`): copia el documento completo (L191-215), así que los campos nuevos viajan con él.
- **Componentes que leen `couple` sin `?.`**, por ejemplo `weddingData?.couple.bride.name` en `sections/Hero.tsx:49`, `HeroV2.tsx:61` y `HeroV3.tsx:24`. Un documento sin `couple` los rompería. Por eso **los eventos nuevos conservan un `couple` vacío** hasta que los specs 36-38 cambien esos lugares por el helper.
- **i18n.** `messages/es.json` ya trae `parents.title` ("Nuestros Padres"), pero ningún componente lo usa.
- **Pruebas.** No hay framework de pruebas (`package.json` solo tiene dev, build, start y lint). Igual que en el spec 33, las funciones puras se validan con un script `tsx` en el scratchpad.
- **Reglas de Firestore.** Siguen abiertas y sin validar campos (spec 09 pendiente). No cambian en este spec.

## Alcance

**Incluye:**

### A. Tipos nuevos (`src/types/wedding.ts`), todos opcionales

- `EventType = 'wedding' | 'xv' | 'baptism' | 'baby_shower' | 'graduation'`.
- En `WeddingData`:
  - `eventType?: EventType`. Si falta, es `'wedding'`.
  - `honorees?: Honoree[]`, los protagonistas (la quinceañera, el bebé, el graduado). **No se usa en bodas**: la identidad de una boda sigue saliendo de `couple`.
  - `hosts?: EventHost[]`, los papás o anfitriones. Son los contactos del Footer en eventos que no son boda. Tampoco se usa en bodas.
  - `family?: EventFamily`, con papás, padrinos con rol y corte de honor. **Existe para todos los tipos, incluidas las bodas.** Si falta o trae `enabled: false`, no se muestra. La sección visual llega en el spec 37.

### B. Perfiles por tipo de evento (`lib/event-types/`)

- `lib/event-types/index.ts` con el tipo `EventTypeProfile`, `EVENT_TYPES`, `getEventType(data)`, `getEventProfile(type)` e `isEventTypeEnabled(type)`.
- Un archivo por perfil: `wedding.ts`, `xv.ts`, `baptism.ts`, `babyShower.ts` y `graduation.ts`.
  - **`wedding` replica los valores actuales** (16:00/45 y 19:30/300; dos personas; id `bride-y-groom`) y es el único con `enabled: true`.
  - **`xv` va completo** con `enabled: false`: una quinceañera; misa a las 17:00 (60 min) y recepción a las 21:00 (360 min); roles de padrinos sugeridos; id nombre + año.
  - **`baptism`, `baby_shower` y `graduation` van como esqueleto** con `enabled: false`. Sus valores se afinan en los specs 46-48.
- En este spec el perfil solo lleva lo que se usa aquí. Los specs siguientes lo extienden (`routeSegment` en el 35, textos en el 36, secciones en el 37, pestañas del editor en el 38, contexto de IA en el 39, paletas en el 40).

### C. Identidad (`lib/event-identity.ts`)

- **`getEventIdentity(data)`** devuelve `{ eventType, names, title, initials, contacts }`.
  - **Boda:** sale de `couple`, sin migrar nada. `names` es `[bride.name, groom.name]` sin vacíos, en el orden en que hoy se muestran. `title` es `"Karen & Juan"`. `contacts` sale de bride y groom (nombre, teléfono, correo y redes).
  - **Otros tipos:** `names` sale de `honorees[].name` y `contacts` de `hosts[]`.
- **`hasEventBasicInfo(data)`.**
  - Boda: la misma expresión de hoy.
  - Otros tipos: `honorees` con algún nombre, o `event.date`.
- **En este spec no se cambia ningún render.** El helper solo lo usan las tres comprobaciones y las rutas de alta. Los specs 36-38 cambian los componentes.

### D. Las tres comprobaciones de "datos reales"

Se reemplazan por `hasEventBasicInfo(data)`:

- `src/services/weddingApi.ts:68`
- `components/admin/panel/PanelDataContext.tsx:138`
- `app/[locale]/admin/panel/[weddingId]/editor/page.tsx:274`

**Documento inicial por tipo.** Cuando no hay datos reales, el panel y el editor dejan de usar `createInitialWeddingData(weddingId)` y usan `createInitialEventData(weddingId, getEventType(data))`. Así un evento nunca se convierte en boda ni pierde su `eventType`.

### E. Documento inicial e id por tipo (`lib/wedding-defaults.ts`)

- **`createInitialEventData(id, eventType)`.**
  - `'wedding'`: devuelve `createInitialWeddingData(id)` tal cual.
  - Otros tipos:
    - parte del mismo documento base (con `couple` vacío por compatibilidad);
    - agrega `eventType`, `honorees: []` y `hosts: []`;
    - aplica los horarios del perfil;
    - no incluye `family`, que queda apagado.
- **`slugifyEventId(eventType, names, date)`.**
  - `'wedding'`: delega en `slugifyWeddingNames`, sin cambios.
  - Otros tipos: primer nombre + año, sin acentos y en minúsculas (`sofia-2027`).
  - **Baby shower sin nombre del bebé:** usa el primer anfitrión, `baby-shower-ana-2027`.
- **`generateEventId(eventType, names, date, exists)`.**
  - `'wedding'`: llama a `generateFreeWeddingId` sin cambios.
  - Otros tipos: mismo sufijo `-2`, `-3`… si choca, y de respaldo `evento-<ts>`.
- `createInitialWeddingData`, `slugifyWeddingNames`, `generateFreeWeddingId` y `isValidWeddingId` **no cambian**.

### F. Alta de eventos en las rutas de servidor

- **`POST /api/weddings/free` (cuenta gratis).**
  - Sin `eventType`, o con `'wedding'`: **el mismo código y la misma respuesta de hoy**.
  - Con otro tipo:
    - si el perfil no tiene `enabled: true`, responde `400 { error: 'invalid_input', field: 'eventType' }`. En este spec eso aplica a todos los tipos que no son boda;
    - cuando el tipo esté habilitado: pide `honorees` (array de nombres, entre `min` y `max` del perfil) y `date`, y genera el id con `generateEventId`;
    - el límite de 3 cuenta todos los tipos;
    - el resto queda igual (`tier: 'free'`, `selectedGuestTickets: false`, `weddingOwners`).
- **`POST /api/admin/weddings` (operador).**
  - Sin `eventType`: igual que hoy.
  - Con otro tipo:
    - acepta **cualquier tipo**, aunque el perfil no esté habilitado, para crear eventos de prueba;
    - pide `honorees` (nombres) y acepta `ownerEmails` (de 1 a 3) en lugar de `brideEmail`/`groomEmail`;
    - las validaciones de `plannerEmail`, `templateId`, `albumOnly`, fecha e id siguen iguales;
    - el id lo sigue escribiendo el operador.
- **Interfaz.** Las pantallas de alta (`FreeWeddingTools.tsx`, `OperatorTools.tsx` y el onboarding) **no cambian**. El selector de tipo llega en el spec 38. En este spec los eventos de prueba se crean con `curl`.

**No incluye:**

- Rutas `/xv/`… y constructor de links (spec 35).
- Textos, WhatsApp, calendario y snapshot del check-in (spec 36).
- Hero de un nombre, sección "Familia y padrinos", "Mensaje" y política de niños (spec 37).
- Editor y pantallas de alta con selector de tipo (spec 38).
- Prompts de IA (spec 39).
- Quitar los campos que nunca se pintan (`relationshipStats`, `specialMoments`, `dressCode.recommendations`). El roadmap los ponía aquí, pero se posponen a una limpieza aparte: tocan los datos de prueba y no aportan nada a la base.
- El parámetro `event_type` en la analítica. Se mueve al spec 38, que es donde se crean eventos desde la interfaz.
- Unificar las dos copias de `migrateWeddingData`.

## Modelo de datos

```ts
// src/types/wedding.ts — todo opcional; ausente = comportamiento actual de boda

export type EventType = 'wedding' | 'xv' | 'baptism' | 'baby_shower' | 'graduation';

// Protagonista del evento (no se usa en bodas: la boda sigue con `couple`).
export interface Honoree {
  name: string;        // nombre corto que se muestra: "Sofía"
  fullName?: string;   // "Sofía Ramírez López"
  image?: string;
}

// Anfitrión o contacto (papás, quien organiza). Reemplaza a bride/groom como contacto del Footer.
export interface EventHost {
  id: string;
  name: string;        // "Ana Ruiz"
  role?: string;       // "Mamá de la quinceañera"
  phone?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
}

// Spec 34 — papás, padrinos y corte. Existe en todos los tipos, bodas incluidas.
// Ausente o `enabled: false` = no se muestra (las bodas existentes quedan igual).
export interface EventFamily {
  enabled: boolean;
  parents: { id: string; label: string; names: string }[];   // "Papás de la novia": "Roberto Pérez y Ana Ruiz"
  sponsors: { id: string; role: string; names: string }[];   // "Padrinos de velación": "Luis y Carmen Soto"
  court?: { id: string; group: string; names: string[] }[];  // "Chambelanes": ["Diego", "Mateo"]
}

export interface WeddingData {
  // …campos actuales sin cambios…
  eventType?: EventType;   // Spec 34 — ausente = 'wedding'
  honorees?: Honoree[];    // Spec 34 — solo eventos que no son boda
  hosts?: EventHost[];     // Spec 34 — solo eventos que no son boda
  family?: EventFamily;    // Spec 34 — todos los tipos; ausente = apagado
}
```

```ts
// lib/event-types/index.ts

export interface EventTypeProfile {
  type: EventType;
  enabled: boolean;               // false = solo el operador puede crearlo (pruebas internas)
  label: string;                  // "Boda", "XV años", "Bautizo", "Baby shower", "Graduación"
  honorees: { min: number; max: number; label: string; labelPlural: string };
  //   wedding: 2/2 "Persona" (se guarda en couple) · xv: 1/1 "Quinceañera" · baptism: 1/3 "Bebé"
  //   baby_shower: 0/2 "Bebé" · graduation: 1/1 "Graduado(a)"
  defaults: {
    ceremony: { time: string; duration: number };
    reception: { time: string; duration: number };
  };
  idStrategy: 'couple' | 'name-year';
  sponsorRoles: string[];         // sugerencias para el editor (spec 38)
}

export function getEventType(data: { eventType?: unknown } | null | undefined): EventType;   // desconocido → 'wedding'
export function getEventProfile(type: EventType): EventTypeProfile;
export function isEventTypeEnabled(type: EventType): boolean;
export function isEventType(value: unknown): value is EventType;
```

```ts
// lib/event-identity.ts

export interface EventIdentity {
  eventType: EventType;
  names: string[];        // sin vacíos, en orden de despliegue
  title: string;          // "Karen & Juan" · "Sofía"
  initials: string[];     // ["K", "J"] · ["S"]
  contacts: EventHost[];  // boda: desde bride/groom · otros: hosts
}

export function getEventIdentity(data: WeddingData): EventIdentity;
export function hasEventBasicInfo(data: Partial<WeddingData> | Record<string, unknown>): boolean;
```

**Sin cambios en:** colecciones, índices, `firestore.rules`, `storage.rules`, `weddingOwners` y documentos existentes.

## Plan de implementación

Cada paso deja el proyecto compilando y las bodas funcionando igual.

1. **Antes de tocar nada.**
   - Exportar a JSON en el scratchpad 2 o 3 documentos reales de `weddings`: una boda con diseño, una gratis y una con álbum o check-in, si existen.
   - Guardar capturas de una boda demo: invitación, aparta la fecha, panel Dashboard y Editor.
2. **Tipos.** Agregar `EventType`, `Honoree`, `EventHost` y `EventFamily`, y los cuatro campos opcionales en `WeddingData`. Prueba: `npm run build`.
3. **Perfiles.**
   - Crear `lib/event-types/` con los 5 perfiles. `wedding` toma sus valores de `createInitialWeddingData` sin duplicar números: lee las mismas constantes o queda documentado que deben coincidir.
   - Prueba (script `tsx`):
     - `getEventType(undefined)`, `getEventType({})` y `getEventType({ eventType: 'foo' })` devuelven `'wedding'`;
     - `getEventType({ eventType: 'xv' })` devuelve `'xv'`;
     - solo `wedding` está habilitado.
4. **Identidad.**
   - Crear `lib/event-identity.ts`.
   - Prueba (script `tsx`):
     - con los JSON del paso 1, `hasEventBasicInfo` da lo mismo que la expresión vieja;
     - `getEventIdentity` de una boda devuelve `title` igual a `` `${bride} & ${groom}` ``;
     - un XV con `honorees: [{ name: 'Sofía' }]` devuelve `title: 'Sofía'` e `initials: ['S']`;
     - un XV sin nombre y sin fecha devuelve `false`.
5. **Documento inicial e id.**
   - `createInitialEventData`, `slugifyEventId` y `generateEventId`.
   - Prueba (script `tsx`):
     - `createInitialEventData('x', 'wedding')` es igual, con `JSON.stringify` y sin contar fechas, a `createInitialWeddingData('x')`;
     - `slugifyEventId('xv', ['Sofía'], '2027-03-14')` da `'sofia-2027'`;
     - `slugifyEventId('wedding', ['Karen', 'Juan'], …)` da `'karen-y-juan'`;
     - un id que choca da `sofia-2027-2`.
6. **Las tres comprobaciones.**
   - Reemplazarlas en `weddingApi.ts`, `PanelDataContext.tsx` y `editor/page.tsx`, y usar `createInitialEventData` donde hoy se usa `createInitialWeddingData` como respaldo.
   - Prueba:
     - abrir el panel de una boda existente y comparar el documento antes y después (exportar a JSON). Debe ser idéntico, salvo `updatedAt` si hoy ya cambia;
     - abrir su invitación y su aparta la fecha.
7. **Alta en la cuenta gratis.**
   - Rama por `eventType` en `app/api/weddings/free/route.ts`.
   - Prueba (`curl` con token):
     - sin `eventType` crea una boda igual a la de hoy (comparar el JSON con el de una boda gratis creada antes del cambio);
     - con `eventType: 'xv'` responde 400 `eventType`.
8. **Alta del operador.**
   - Rama por `eventType` en `app/api/admin/weddings/route.ts`.
   - Prueba (`curl`):
     - sin `eventType` crea una boda igual que hoy;
     - con `eventType: 'xv'`, `honorees: ['Sofía']`, `ownerEmails` y `templateId` crea `weddings/sofia-2027-prueba` (id escrito por el operador) con `eventType: 'xv'` y `couple` vacío;
     - abrir su panel no borra `eventType`, `honorees` ni la fecha.
9. **Regresión final.**
   - `npm run build` y `npm run lint`.
   - Recorrido completo de una boda existente:
     - Dashboard → Editor (guardar sin cambios) → Invitados → Confirmaciones → Mesas → Check-in → Fotos;
     - invitación con link de invitado, aparta la fecha, álbum `/fotos` y modo hostess.
   - Comparar contra las capturas del paso 1.

## Criterios de aceptación

**Bodas (no afectación):**

- [ ] Un documento de boda existente, sin `eventType`, se abre en el panel y en la invitación exactamente igual que antes. El documento en Firestore queda idéntico tras abrir el panel y guardar el editor sin cambios.
- [ ] Crear una boda gratis sin `eventType` produce el mismo documento que antes del cambio (mismos campos y valores, salvo fechas de creación).
- [ ] Crear una boda desde el operador sin `eventType` produce el mismo documento que antes.
- [ ] Las demos (`/wedding/<demo>`) y los ids sin datos siguen cayendo a los mismos datos de prueba.
- [ ] No cambió ningún archivo de componentes de invitación, aparta la fecha, día del evento, check-in, álbum, WhatsApp, calendario ni rutas.
- [ ] `npm run build` y `npm run lint` pasan.

**Base multievento:**

- [ ] `getEventType` devuelve `'wedding'` para valores ausentes o desconocidos.
- [ ] `getEventIdentity` devuelve el título correcto para una boda (`Karen & Juan`) y para un XV (`Sofía`).
- [ ] `hasEventBasicInfo` reconoce un XV con nombre o con fecha.
- [ ] Un XV sin nombre ni fecha, al abrir el panel, se inicializa como XV (`createInitialEventData(id, 'xv')`) y no como boda.
- [ ] La cuenta gratis rechaza `eventType: 'xv'` con 400 mientras el perfil esté deshabilitado.
- [ ] El operador crea un XV de prueba con `eventType`, `honorees` y `couple` vacío. Abrir su panel y guardar el editor conserva esos campos.
- [ ] `slugifyEventId('xv', ['Sofía'], '2027-…')` devuelve `sofia-2027`, y el id de las bodas sigue siendo `nombre-y-nombre`.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Se conservan `weddings`, `weddingOwners` y `weddingId` | Renombrarlos a `events`/`eventId` | 722 usos en 95 archivos, índices, reglas y QR impresos. El riesgo es altísimo y el cliente no gana nada. |
| `eventType` ausente = boda; no se escribe en bodas nuevas | Escribir `eventType: 'wedding'` en todas o migrar las existentes | Así el documento de boda queda igual al de hoy y no hace falta ninguna migración. |
| La boda sigue usando `couple`; `honorees` y `hosts` solo para los demás tipos | Migrar las bodas a `honorees` | Cero riesgo para clientes. El helper `getEventIdentity` iguala las dos formas. |
| Los eventos nuevos llevan un `couple` vacío por compatibilidad | Omitir `couple` | Varios componentes leen `couple.bride.name` sin `?.` y fallarían hasta los specs 36-38. |
| `family` existe para todos los tipos, bodas incluidas, apagado por defecto | Solo eventos nuevos | Decisión del usuario: las bodas mexicanas también llevan padrinos. |
| Id nombre + año (`sofia-2027`) | Solo el nombre, o nombre + tipo | Decisión del usuario: la ruta ya dice el tipo y el año evita choques. |
| La cuenta gratis solo acepta tipos habilitados; el operador acepta cualquiera | Abrir todos los tipos | Nada nuevo queda visible para clientes antes de tener diseño y landing. |
| `CheckInSnapshot` no cambia aquí | Agregar `title` ya | Cambiar el cuerpo del snapshot cambia su `version` y lo que reciben las hostess. Va con el spec 36. |
| Posponer la limpieza de campos muertos | Hacerla aquí (lo proponía el roadmap) | Toca los datos de prueba y los valores iniciales de las bodas sin aportar a la base. |

## Riesgos

1. **Que el panel reemplace un evento con un documento de boda.** `PanelDataContext` guarda al abrir y hoy reemplaza todo si no encuentra bride/groom ni fecha. Se mitiga con `hasEventBasicInfo` y `createInitialEventData` por tipo (paso 6), más la prueba del paso 8.
2. **Que cambie la expresión de las bodas.** Se mitiga con la prueba del paso 4: se compara la expresión vieja con la nueva usando documentos reales.
3. **Un XV de prueba visible en `/wedding/<id>`.** En este spec un XV del operador se abre en `/wedding/sofia-2027-prueba` con los componentes de boda. Es aceptable porque es solo para pruebas internas; el spec 35 lo manda a `/xv/`. **No se crean XV de clientes antes del spec 41.**
4. **Las dos copias de `migrateWeddingData`.** Las dos parten de `{ ...data }`, así que conservan los campos nuevos. Si alguna se cambia a una lista de campos permitidos, perdería `eventType`. Queda anotado en un comentario junto a cada copia.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 34-motor-multievento`.
2. **Spec 35 — Links públicos por tipo de evento** (`/xv/`, `/baptism/`, `/baby-shower/`, `/graduation/`; `/wedding/` sin cambios).
3. Specs 36-39 de la Fase A, según `specs/ROADMAP-multievento.md`.
