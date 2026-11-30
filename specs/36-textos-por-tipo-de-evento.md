# 36 — Textos de la invitación por tipo de evento

**Estado:** Implemented
**Depende de:** SPEC 34 (`eventType`, perfiles, `getEventIdentity`), SPEC 35 (ruta por tipo), SPEC 27 (aparta la fecha y calendario), SPEC 28 (WhatsApp), SPEC 29/30 (álbum), SPEC 32 (pase del día del evento), SPEC 33 (modo hostess)
**Fecha:** 2026-11-30

## Objetivo

Que cada texto que lee un invitado o el personal de la entrada hable del evento correcto ("Mis XV años", "Mensaje para Sofía", "Este QR es de otro evento"), en español e inglés, **sin cambiar ni una palabra de lo que hoy dicen las bodas** (salvo las dos pantallas de error, que pasan a ser neutras por decisión del usuario).

## Regla de oro: las bodas leen lo mismo

| Garantía | Cómo se cumple |
|---|---|
| Una boda ve exactamente los textos de hoy | El tipo del evento llega por contexto. Para `'wedding'` (o sin tipo) `t()` y `getTranslation()` buscan en las mismas claves que hoy. Las sobrescrituras viven en `events.{tipo}.…` y solo se consultan para otros tipos. |
| Ningún componente de sección o template cambia | El mecanismo vive en `lib/translations.ts` y en un proveedor de contexto; las secciones siguen llamando `t('hero.subtitle')` igual que siempre. |
| WhatsApp, calendario, pase del día y modo hostess dicen lo mismo en bodas | Las plantillas de boda no se tocan. Para una boda, el título sale de `getEventIdentity` como "Karen & Juan", el mismo texto que se arma hoy con `bride & groom`. Una prueba compara el resultado con `main`. |
| Única excepción visible | "Invitación no encontrada" y "aún no activada" pasan a un texto neutro en todos los tipos (decisión del usuario). |

## Contexto

Tercer spec de `specs/ROADMAP-multievento.md`. Decisiones del usuario (2026-11-30):

- **Mecanismo:** contexto más sobrescritura. `t('x')` busca primero `events.{tipo}.x` y, si no existe, `x`.
- **Solo XV en este spec.** Bautizo, graduación y baby shower escriben sus textos en sus specs (46-48) con el mismo mecanismo.
- **Voz del XV:** la quinceañera en primera persona ("Mis XV años", "Te espero"), igual que los cuatro prototipos aprobados.
- **Idiomas:** español e inglés.
- **Modo hostess y lista impresa:** el texto depende del tipo. La boda sigue diciendo "esta boda" y el XV dice "estos XV años"; el título sale de la identidad.
- **Pantallas de error:** neutras siempre.

**Estado real del código, revisado en esta sesión:**

- **`lib/translations.ts`.**
  - `useTranslations(namespace)` devuelve `{ t, raw, currentLanguage }`. El idioma lo saca de la URL (`/en` = inglés) y la clave la busca con `getNestedValue` en `messages/es.json` o `en.json`. Si no la encuentra, devuelve la clave tal cual.
  - `getTranslation(key, lang)` es la versión sin hook, y la usa `lib/calendar.ts`.
  - **No sabe de qué evento se trata.** Lo usan 67 componentes, entre ellos todas las secciones de los 4 templates.
- **Textos de boda en `messages/es.json` (36 claves; las mismas en `en.json`).**
  - Viven en las secciones, entre otras: `hero.subtitle` "Nos Casamos", `hero.ourWedding` "NUESTRA BODA", `about.title`, `parents.title`, `rsvp.form.messageForCouple` "Mensaje para los novios", `rsvp.form.guestCountDisclaimer`, `invitationOverlay.ourWedding`, `template02.hero.weWed`, `template02.rsvp.message`, `template02.countdown.passedText`, `dressCode.additionalInfo.occasion.description`, `footer.copyright`.
  - Viven en pantallas compartidas, entre otras: `saveTheDate.calendar.*`, `album.*` (eyebrow, noDate, beforeTitle, albumFull, privacy, closedMessage, unavailableHint) y `eventDay.weddingOf`.
  - Son textos de ejemplo de los datos de prueba y no se tocan: `about.story`, `footer.contact.*`, `gallery.hashtag`, `gallery.memoryDescription`, `about.quote`, `footer.quote`.
- **Textos con nombres.**
  - `saveTheDate.calendar.title`/`filename` usan `{bride}`/`{groom}`, que `lib/calendar.ts` llena desde `couple`.
  - `eventDay.weddingOf` usa `{couple}`, que `EventDayPass.tsx:317` llena con `bride & groom`.
  - `footer.copyright` y `template02.*.photoAlt` usan `{brideName}`, `{bride}`.
- **WhatsApp.** En `lib/whatsapp.ts`, `TEMPLATES` tiene las plantillas de boda (es/en × invitación, aparta la fecha y álbum) con `{novios}`, que `buildDefaultWhatsAppMessage` (L57) llena con `bride & groom`.
- **Modo hostess** (`components/checkIn/HostessApp.tsx`, solo español):
  - frases fijas "esta boda", "Este QR es de otra boda" y "Pide el link nuevo a quien organiza la boda" (L137-139, L622-623);
  - el título "Check-in de {bride} & {groom}" (L180, L385) sale de `CheckInSnapshot.wedding.bride/groom`, que arma `lib/checkInServer.ts:159`;
  - la lista impresa (`checkin/imprimir/page.tsx:129`) usa lo mismo.
- **Álbum público** (`components/album/GuestAlbum.tsx`): usa `useTranslations('album')` y recibe los nombres de `GET /api/album/{id}` (`names: { bride, groom }`, L34 de la ruta). Está fuera de `WeddingTemplate`, así que hoy nada le diría el tipo de evento.
- **Errores.**
  - `components/WeddingNotFound.tsx:59,67`: "no pudimos encontrar la boda" y "contacta con los novios".
  - `components/InvitationNotActivated.tsx:34`: "Esta boda está organizando invitados…".

## Alcance

**Incluye:**

### A. Mecanismo de sobrescritura por tipo (`lib/translations.ts`)

- **`EventTypeProvider` y `useEventType()`** en `lib/translations.ts`. El valor por defecto es `'wedding'`, así que un componente fuera del proveedor se comporta exactamente como hoy.
- **`t(key)` y `raw(key)`:** con un tipo distinto de `'wedding'` buscan primero `events.{tipo}.{namespace}.{key}`. Si no existe, devuelven la clave de siempre. Para `'wedding'` no se consulta `events`.
- **`getTranslation(key, lang, eventType?)`:** el tercer parámetro es opcional, con la misma regla.
- **Dónde se provee el tipo:**
  - en `WeddingTemplate`, alrededor de todo lo que pinta (secciones, overlay, aparta la fecha, pase del día, barra de confirmar), con `currentWedding.eventType`;
  - en `GuestAlbum`, con el tipo que devuelve la API del álbum (sección D).

### B. Textos de XV (`messages/es.json` y `en.json`, namespace `events.xv`)

Solo se sobrescriben las claves que dicen boda o pareja. Todas las demás caen al texto general. Primera persona de la quinceañera:

| Clave | Español | Inglés |
|---|---|---|
| `hero.subtitle` | Mis XV años | My Quinceañera |
| `hero.ourWedding` | MIS XV AÑOS | MY QUINCEAÑERA |
| `invitationOverlay.ourWedding` | Mis XV años | My Quinceañera |
| `template02.hero.weWed` | Mis XV años | My quinceañera |
| `about.title` | Unas palabras mías | A few words from me |
| `template02.about.title` | Unas palabras mías | A few words from me |
| `parents.title` | Mis padres | My parents |
| `rsvp.form.messageForCouple` | Mensaje para la quinceañera | Message for the quinceañera |
| `template02.rsvp.message` | Mensaje para la quinceañera | Message for the quinceañera |
| `rsvp.form.guestCountDisclaimer` | ¿Necesitas más lugares? Escríbeme o déjame un mensaje. | Need more seats? Reach out or leave me a message. |
| `template02.countdown.passedText` | Gracias por ser parte de esta noche. | Thank you for being part of this night. |
| `dressCode.additionalInfo.occasion.description` | Celebración formal de XV años | Formal quinceañera celebration |
| `saveTheDate.calendar.title` | XV años de {names} | {names}'s Quinceañera |
| `saveTheDate.calendar.filename` | xv-{names} | quinceanera-{names} |
| `eventDay.weddingOf` | XV años de {couple} | {couple}'s Quinceañera |
| `album.eyebrow` | Álbum de mis XV años | My quinceañera album |
| `album.noDate` | La fecha de los XV años aún no está definida. | The quinceañera date hasn't been set yet. |
| `album.beforeTitle` | El álbum se abre el día de mis XV años | The album opens on the day of my quinceañera |
| `album.albumFull` | El álbum ya está lleno. ¡Gracias por compartir tus fotos! | The album is full. Thank you for sharing your photos! |
| `album.privacy` | Al subir fotos, la quinceañera y su familia podrán verlas y descargarlas. | By uploading photos, the quinceañera and her family will be able to see and download them. |
| `album.closedMessage` | Estos son los momentos de mis XV años, vistos a través de tus ojos. Gracias por compartirlos: los guardaré siempre. | These are the moments of my quinceañera, seen through your eyes. Thank you for sharing them: I'll treasure them always. |
| `album.unavailableHint` | Si crees que es un error, pregúntale a la familia de la quinceañera. | If you think this is a mistake, ask the quinceañera's family. |

- **Textos con nombre.** Las claves con `{names}` y `{couple}` reciben el título de la identidad: "Sofía".
  - **Calendario y pase del día:** el nombre ya sale bien en este spec (sección C).
  - **Secciones de boda:** las claves que llevan `{bride}`/`{groom}` (Hero, footer, textos alternativos) no tienen sobrescritura de XV. Su render con un solo nombre es del spec 37, y XV tendrá templates propios (spec 41).

### C. Textos compartidos con nombre (calendario, pase del día, WhatsApp)

- **`lib/calendar.ts`:** el título y el nombre del archivo pasan `eventType` a `getTranslation` y rellenan `{bride}`, `{groom}` y `{names}`, este último con `getEventIdentity(wedding).title`.
  - Boda: misma clave y mismos valores, así que el resultado es idéntico ("Boda de Karen & Juan", `boda-karen-juan.ics`).
  - XV: "XV años de Sofía", `xv-sofia.ics`.
  - El nombre de archivo de respaldo deja de ser `boda.ics` y pasa a `invitacion.ics`, pero solo cuando no hay nombres (en bodas así no hay nombre de archivo útil).
- **`EventDayPass.tsx:317`:** `{couple}` se llena con `getEventIdentity(wedding).title`. En boda es igual a `${bride} & ${groom}` cuando los dos nombres existen.
  - Diferencia: con un solo nombre, hoy sale "Boda de Karen & ", y ahora "Boda de Karen". Corrige un caso roto.
- **WhatsApp (`lib/whatsapp.ts`):**
  - `TEMPLATES` pasa a estar indexado por tipo: `wedding`, con las plantillas de hoy intactas, y `xv`.
  - Los demás tipos caen a un **texto neutro** hasta sus specs: "¡Hola, {nombre}! Te invito a {evento} el {fecha}…". Así un bautizo nunca dice "nos casamos".
  - `{novios}` se llena con el título de la identidad. Plantillas de XV:
    - **Invitación (es):** "¡Hola, {nombre}! 💌\nCon mucha ilusión quiero invitarte a mis XV años el {fecha}.\nAquí está tu invitación con todos los detalles y para confirmar tu asistencia:\n{link}\nCon cariño, {novios}"
    - **Aparta la fecha (es):** "¡Hola, {nombre}! Aparta la fecha: celebro mis XV años el {fecha}. ✨\nAgrégalo a tu calendario aquí:\n{link}\nPronto te llegará la invitación formal.\n{novios}"
    - **Álbum (es):** "¡Hola, {nombre}! Gracias por acompañarme en mis XV años el {fecha}. En este enlace puedes subir las fotos que tomes y ver las de todos:\n{link}\nCon cariño, {novios}"
    - **Inglés:** las mismas tres, con "my quinceañera" ("I would love for you to join me at my quinceañera on {fecha}.", "Save the date: I'm celebrating my quinceañera on {fecha}. ✨", "Thank you for celebrating my quinceañera with me on {fecha}.").

### D. Álbum público

- **`GET /api/album/{id}`** agrega `eventType` y `title` (de la identidad) a la respuesta, sin quitar `names`.
- **`GuestAlbum`** se envuelve en `EventTypeProvider` con ese tipo. Sus textos (`album.*`) toman la sobrescritura de XV.
- **El render de los nombres** (las cuatro portadas con `bride & groom`) se queda igual en este spec; pasa al helper en el spec 37.

### E. Modo hostess y lista impresa (solo español)

- **`CheckInSnapshot.wedding`** agrega `eventType` y `title` (de la identidad) y conserva `bride`/`groom`. `version` cambia una sola vez al desplegar; las hostess con la foto vieja la refrescan solas, que es el comportamiento normal de `version`.
- **El perfil agrega `staffLabels`** (solo español), con los artículos de cada tipo:

  | Tipo | `the` | `this` | `other` |
  |---|---|---|---|
  | Boda | la boda | esta boda | otra boda |
  | XV años | los XV años | estos XV años | otro evento |
  | Bautizo, baby shower, graduación (esqueleto) | el evento | este evento | otro evento |

- **`HostessApp`, la sección Check-in del panel (texto de WhatsApp del link) y la lista impresa** usan `staffLabels` y `title`:
  - boda: "El check-in de esta boda está desactivado", "Check-in de Karen & Juan", "Este QR es de otra boda" (igual que hoy);
  - XV: "El check-in de estos XV años está desactivado", "Check-in de Sofía", "Este QR es de otro evento".

### F. Pantallas de error (neutras siempre)

- **`WeddingNotFound`:**
  - "Lo sentimos, no pudimos encontrar esta invitación." en lugar de "…la boda que buscas.";
  - "Verifica que el enlace sea correcto o contacta a quien te la envió." en lugar de "…con los novios.".
- **`InvitationNotActivated`:**
  - "{título} está organizando a sus invitados, pero aún no tiene una invitación con diseño para compartir. Si eres tú, contáctanos para activarla.";
  - sin nombres: "Este evento está organizando…".
  - El nombre sale de la identidad: "Karen & Juan" o "Sofía".

**No incluye:**

- Textos de bautizo, baby shower y graduación: viven en los specs 46-48. Mientras tanto usan los textos generales, y el WhatsApp usa el neutro.
- **Render de nombres en las secciones de boda:** Hero, footer, About, overlays, portadas del álbum y aparta la fecha, todo con un solo nombre. Pasa en el spec 37.
- Textos del panel y del editor: spec 38.
- Prompts de IA: spec 39.
- Los mensajes de WhatsApp ya guardados por las parejas (`guest.whatsappMessages`), que no se reescriben.
- Los textos de ejemplo de los datos de prueba (`about.story`, `footer.contact.*`, etc.).

## Modelo de datos

**Sin campos nuevos en Firestore.** Cambian tipos y archivos de textos:

```ts
// lib/translations.ts
export function EventTypeProvider(props: { eventType: EventType | undefined; children: ReactNode }): JSX.Element;
export function useEventType(): EventType; // default 'wedding'
export function getTranslation(key: string, language?: Language, eventType?: EventType): string;
// useTranslations(namespace) — misma firma; t/raw consultan events.{tipo} si tipo ≠ 'wedding'

// lib/event-types/types.ts — se agrega al perfil
staffLabels: { the: string; this: string; other: string }; // solo español (personal)

// src/types/wedding.ts — CheckInSnapshot.wedding
wedding: { id; bride; groom; date; tier; eventType: EventType; title: string };

// GET /api/album/{id} — se agregan a la respuesta
{ ...actual, eventType: EventType, title: string }
```

```jsonc
// messages/es.json (y en.json) — nuevo namespace
"events": {
  "xv": {
    "hero": { "subtitle": "Mis XV años", "ourWedding": "MIS XV AÑOS" },
    "invitationOverlay": { "ourWedding": "Mis XV años" },
    "about": { "title": "Unas palabras mías" },
    "parents": { "title": "Mis padres" },
    "rsvp": { "form": { "messageForCouple": "…", "guestCountDisclaimer": "…" } },
    "dressCode": { "additionalInfo": { "occasion": { "description": "…" } } },
    "template02": { "hero": { "weWed": "…" }, "about": { "title": "…" }, "rsvp": { "message": "…" }, "countdown": { "passedText": "…" } },
    "saveTheDate": { "calendar": { "title": "XV años de {names}", "filename": "xv-{names}" } },
    "eventDay": { "weddingOf": "XV años de {couple}" },
    "album": { "eyebrow": "…", "noDate": "…", "beforeTitle": "…", "albumFull": "…", "privacy": "…", "closedMessage": "…", "unavailableHint": "…" }
  }
}
```

## Plan de implementación

Cada paso deja el proyecto compilando y las bodas leyendo lo mismo.

1. **Mecanismo (`lib/translations.ts`).**
   - `EventTypeProvider`, `useEventType`, sobrescritura en `t`/`raw` y el parámetro opcional en `getTranslation`.
   - Prueba (script de lógica pura): para `'wedding'` y sin tipo, cada una de las claves de `es.json` y `en.json` devuelve el mismo valor que antes. Para `'xv'`, una clave sobrescrita devuelve el texto de XV y una sin sobrescribir devuelve el general.
2. **Textos de XV.**
   - `events.xv` en `es.json` y `en.json`, con la tabla de la sección B.
   - Prueba: cada clave de `events.xv` existe también en la raíz (no hay sobrescrituras de claves inexistentes) y las dos lenguas tienen las mismas claves.
3. **Proveer el tipo.** `EventTypeProvider` en `WeddingTemplate` con `currentWedding.eventType`.
4. **Calendario y pase del día.**
   - `lib/calendar.ts` con `eventType` y `{names}`; `EventDayPass` con el título de la identidad.
   - Prueba de comparación con `main`: título, nombre de archivo y link de Google Calendar de una boda de ejemplo, idénticos.
5. **WhatsApp.**
   - `TEMPLATES` por tipo, plantillas de XV y la neutra, y `{novios}` desde la identidad.
   - Prueba de comparación: los mensajes de boda (3 tipos × 2 idiomas, con y sin fecha) son idénticos a los de `main`.
6. **Álbum.** `eventType` y `title` en `GET /api/album/{id}`, y `EventTypeProvider` en `GuestAlbum`.
7. **Modo hostess.**
   - `staffLabels` en los perfiles, y `eventType` y `title` en `CheckInSnapshot`.
   - `HostessApp`, el texto de WhatsApp de la sección Check-in y la lista impresa con `staffLabels` y `title`.
   - Prueba: con la foto de una boda, todos los textos quedan iguales a los de hoy.
8. **Pantallas de error.** Textos neutros en `WeddingNotFound` y en `InvitationNotActivated` (con el título de la identidad).
9. **Regresión final.**
   - `tsc`, `lint` y `build`.
   - En servidor: una boda demo con las 4 plantillas (`template-01..04-demo`), su aparta la fecha y su álbum, comparando el texto visible contra `main` (sin diferencias salvo las dos pantallas de error).
   - El XV de prueba en `/xv/{id}`: "Mis XV años" en el overlay y el Hero, "Mensaje para la quinceañera" en el RSVP, el álbum con "Álbum de mis XV años" y el pase con "XV años de Sofía".

## Criterios de aceptación

**Bodas (no afectación):**

- [ ] Para una boda, `t()`, `raw()` y `getTranslation()` devuelven el mismo valor que en `main` para todas las claves de `es.json` y `en.json` (prueba del paso 1).
- [ ] El calendario (título, archivo, Google Calendar), el WhatsApp (3 tipos × 2 idiomas) y el pase del día de una boda dan el mismo texto que en `main` (pruebas de los pasos 4 y 5).
- [ ] El modo hostess y la lista impresa de una boda muestran los mismos textos que hoy.
- [ ] El texto visible de las 4 demos de boda, de su aparta la fecha y de su álbum es igual al de `main`.
- [ ] Ningún archivo de `components/sections*` ni `components/templates` cambió.
- [ ] `tsc`, `lint` y `build` pasan.

**XV:**

- [ ] El XV de prueba muestra "Mis XV años" en el overlay y en el Hero, "Mensaje para la quinceañera" en el RSVP, "Celebración formal de XV años" en la vestimenta, y en inglés "My Quinceañera".
- [ ] Agregar al calendario el XV da "XV años de Sofía" y `xv-sofia.ics`.
- [ ] El WhatsApp de invitación del XV dice "quiero invitarte a mis XV años" y firma "Sofía".
- [ ] El álbum del XV muestra "Álbum de mis XV años" y sus mensajes de XV.
- [ ] El pase del día del XV dice "XV años de Sofía".
- [ ] El modo hostess del XV dice "Check-in de Sofía", "estos XV años" y "Este QR es de otro evento".
- [ ] Un bautizo de prueba no dice "boda" ni "nos casamos" en WhatsApp (texto neutro).

**Errores:**

- [ ] "Invitación no encontrada" y "aún no activada" usan el texto neutro, y "no activada" muestra el título de la identidad.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Contexto más sobrescritura `events.{tipo}` | Claves distintas en cada componente | Decisión del usuario. No toca las secciones y una boda lee exactamente las mismas claves de siempre. |
| Solo XV en este spec | Los cuatro tipos ya | Decisión del usuario. Cada evento escribe sus textos cuando sale, con el mismo mecanismo. |
| Voz de la quinceañera en primera persona | La familia en plural, o neutral | Decisión del usuario. Coincide con los prototipos aprobados. |
| Español e inglés | Solo español | Decisión del usuario. Sin inglés, el invitado en inglés vería texto de boda. |
| Hostess según el tipo (la boda sin cambio) | "Este evento" para todos | Decisión del usuario. Cero cambio para el personal de las bodas. |
| Errores neutros siempre | Por tipo cuando se sepa | Decisión del usuario. En "no encontrada" no se conoce el tipo, y un solo texto es más simple. |
| WhatsApp neutro para los tipos sin textos todavía | Caer a la plantilla de boda | Un bautizo nunca debe decir "nos casamos". |
| Las claves con `{bride}`/`{groom}` de las secciones quedan sin sobrescritura | Sobrescribirlas ya | Necesitan el render de un solo nombre (spec 37), y XV tendrá templates propios (spec 41). |
| `staffLabels` en el perfil, solo español | Textos de hostess en i18n | El modo hostess es solo en español (spec 33) y el perfil es la fuente única por tipo. |

## Riesgos

1. **Que la sobrescritura cambie un texto de boda.** Para `'wedding'` nunca se consulta `events`. Lo cubre la prueba que recorre todas las claves de `es.json` y `en.json`.
2. **Componentes fuera del proveedor.** Cualquier componente que use `useTranslations` fuera de `WeddingTemplate` o `GuestAlbum` recibe `'wedding'`, igual que hoy. Si una pantalla de XV quedara fuera, mostraría texto de boda. La prueba del XV en el paso 9 lo detecta.
3. **Cambio de `version` del snapshot del check-in.** Al desplegar, las hostess abiertas refrescan la foto una vez. Es el mismo efecto que cualquier cambio en la lista de invitados.
4. **El texto de las pantallas de error cambia para las bodas.** Es intencional y lo pidió el usuario.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 36-textos-por-tipo-de-evento`.
2. **Spec 37 — Secciones genéricas:** render de 1 o 2 nombres, sección opcional de padrinos y política de niños.
