# 35 — Links públicos por tipo de evento, título y vista previa para compartir

**Estado:** Implemented
**Depende de:** SPEC 34 (`eventType`, `getEventType`, `getEventIdentity`), SPEC 27 (aparta la fecha), SPEC 29/30 (álbum `/fotos`), SPEC 33 (QR de entrada y escaneo)
**Fecha:** 2026-11-30

## Objetivo

Que cada evento se abra en la ruta de su tipo (`/xv/sofia-2027`, `/wedding/karen-y-juan`), que todos los links que arma la app usen esa ruta, y que toda invitación (real o demo) tenga título, descripción e imagen propios al compartirla.

## Regla de oro: las bodas no se rompen

| Garantía | Cómo se cumple |
|---|---|
| `/wedding/{id}` sigue siendo la ruta de las bodas | No se mueve ni redirige. Las rutas nuevas son carpetas aparte que reexportan la misma página. |
| Ningún link ya enviado o QR impreso falla | Los links de boda que arma la app salen idénticos a hoy (prueba de comparación en el paso 3). `parseGuestQr` sigue aceptando `/wedding/` y además los segmentos nuevos. |
| La invitación de una boda carga y se ve igual | No se toca ningún componente de sección ni de template. El único cambio visible es el **título de la pestaña** y la **vista previa al compartir** (decisión del usuario). |
| Una boda nunca termina en otra ruta | Si un evento se abre con el segmento equivocado se redirige al suyo. Una boda siempre va a `/wedding/`. |
| Sin `eventType` = boda | Igual que en el spec 34: `getEventType` resuelve a `'wedding'`. |

## Contexto

Es el segundo spec de `specs/ROADMAP-multievento.md`. Decisiones del usuario (2026-11-29/30):

- **Rutas en inglés:** `/wedding/` se queda; se agregan `/xv/`, `/baptism/`, `/baby-shower/` y `/graduation/`.
- **Entran en este spec** la imagen de vista previa por invitación (OG) y el título nuevo de las bodas reales.
- **Imagen OG:** foto de portada a sangre con degradado, el título y la fecha, con el wordmark de Invyta pequeño. Si no hay foto, tarjeta de marca con título y fecha.
- **Título:** "Boda de Karen & Juan", "XV años de Sofía", "Bautizo de Mateo". En inglés: "Karen & Juan's Wedding", "Sofía's Quinceañera". Sin "· Invyta".
- **Descripción:** "Sábado 13 de marzo de 2027 · Guadalajara".
- **Caché de 1 hora** para la lectura del evento en el servidor.
- **Rutas con carpetas delgadas** que reexportan la página de `/wedding`.
- **Las demos pasan al formato nuevo** de título, descripción e imagen.

**Estado real del código, revisado en esta sesión:**

- **Página pública.** `app/[locale]/wedding/[id]/page.tsx`, `aparta-la-fecha/page.tsx` y `fotos/page.tsx`. Las dos primeras usan `generateWeddingMetadata` y `renderWeddingPage` de `wedding-page.tsx`. **La página no lee el evento en el servidor**: `WeddingPageClient` lo carga en el navegador con Redux (`fetchWeddingData`).
- **Metadata.** `generateWeddingMetadata` solo conoce los datos de prueba (`getMockWeddingData`). Las invitaciones reales reciben el genérico "Invitación de Boda" con `noindex` (L21-30). Las demos tienen un título largo con la historia de la pareja.
- **Imágenes para compartir.** `app/opengraph-image.tsx` usa `brandOg()` de `lib/og-brand.tsx` con `runtime = 'edge'`, porque en Node `@vercel/og` falla en Windows (comentario en `og-brand.tsx`). La fuente Fraunces se carga con `fetch(new URL(..., import.meta.url))`.
- **Foto de portada.** No está en el documento: vive en `public/assets/wedding-images/{id}/hero.{jpg,png,…}` y la resuelve `GET /api/wedding-images/{id}` (lee el disco; responde `{ heroImage }`).
- **Servidor.** `lib/firebase-admin.ts` (`getAdminDb()`) funciona en rutas Node. Next 14.2.30, así que `unstable_cache` está disponible.
- **Idioma.** `middleware.ts` usa next-intl con `localePrefix: 'as-needed'`: `/xv/sofia` se sirve como `/es/xv/sofia`, y `/en/xv/sofia` en inglés. Las rutas nuevas quedan dentro de `app/[locale]/`.
- **Links armados a mano con `/wedding/`** (24 lugares en código):
  - `lib/whatsapp.ts:32` y `:38` (`buildGuestInvitationUrl`, `buildGuestAlbumUrl`; los usa `WhatsAppSendModal`);
  - `components/checkIn/EntryQr.tsx:18`;
  - `components/admin/album/AlbumQrCard.tsx:20`;
  - `components/album/AlbumFab.tsx:15`;
  - `components/SaveTheDatePreviewBar.tsx:10`;
  - `components/WeddingTemplate.tsx:104` (redirección al idioma del invitado);
  - `app/[locale]/admin/panel/[weddingId]/guests/page.tsx:213`;
  - `editor/page.tsx:2541` y `:2782`;
  - `app/[locale]/admin/page.tsx:303`;
  - `components/admin/OperatorTools.tsx:287` y `:293`.
  Además hay referencias en comentarios y en datos de prueba o marketing (`lib/marketing-content.ts`, `src/data/*`, `lib/save-the-date-demos.ts`, `app/[locale]/demo`) que **son demos de boda y se quedan en `/wedding/`**.
- **Escaneo del check-in.** `lib/checkIn.ts:68` `parseGuestQr` solo reconoce `/wedding/{id}`.
- **Analítica.** `lib/analytics/scope.ts`: `WEDDING_PATH` (L30) y `WEDDING_ID_PATH` (L100) solo reconocen `/wedding/`. Una invitación de XV hoy no se mediría ni se sanearía su id.
- **No indexar.** `next.config.js`: `NOINDEX_SOURCES` cubre `/wedding/:path*`.

## Alcance

**Incluye:**

### A. Rutas por tipo de evento

- **Segmento por tipo** en el perfil (`lib/event-types`): `routeSegment` con `wedding`, `xv`, `baptism`, `baby-shower` y `graduation`.
- **Carpetas delgadas**, cada una con `page.tsx`, `aparta-la-fecha/page.tsx` y `fotos/page.tsx`. Solo reexportan la página de `/wedding` indicando su segmento:
  - `app/[locale]/xv/[id]/`
  - `app/[locale]/baptism/[id]/`
  - `app/[locale]/baby-shower/[id]/`
  - `app/[locale]/graduation/[id]/`
- **Redirección del segmento equivocado.** La página lee en el servidor el tipo del evento (con caché, sección C). Si el segmento de la URL no corresponde al tipo, responde 308 a la ruta correcta y conserva el idioma, la subruta (`aparta-la-fecha`, `fotos`) y toda la consulta (`?guest=`, `?preview=`, `?invitado=`).
  - Una boda (o un id que no existe, o una demo) siempre se resuelve en `/wedding/`.
  - Un id que no existe abierto en `/xv/` se redirige a `/wedding/` y ahí sigue el comportamiento actual (datos de prueba o "no encontrada").

### B. Constructor único de links (`lib/event-links.ts`)

- **`eventPath({ eventType, id, locale?, sub?, guestId?, query? })`** devuelve la ruta relativa, por ejemplo `/es/xv/sofia-2027?guest=ana-x1`.
- **`eventUrl(origin, …)`** devuelve la URL absoluta.
- **Respeta la forma actual de cada link**, que no es igual en todos los lugares:
  - la invitación personal va con `/{idioma}/` explícito;
  - el álbum va sin prefijo en español y con `/en` en inglés;
  - el álbum en `OperatorTools` va sin idioma.

  El constructor recibe el formato del prefijo (`'always' | 'as-needed' | 'none'`) para que **cada link de boda salga idéntico al de hoy**.
- **Los 13 lugares de la lista de contexto** pasan a usar el constructor con el `eventType` del documento:
  - `buildGuestInvitationUrl` y `buildGuestAlbumUrl` reciben `eventType`, y `WhatsAppSendModal` se lo pasa;
  - `EntryQr`, `AlbumQrCard`, `AlbumFab`, `SaveTheDatePreviewBar`, `WeddingTemplate`, la Lista de invitados, el Editor, el inicio del admin y `OperatorTools`.
- **Los datos de prueba, el marketing y las demos de boda no cambian.**
- **Mensajes de WhatsApp ya guardados:** los editados por la pareja (`guest.whatsappMessages`) traen el link escrito y no se reescriben. Son de bodas, así que siguen siendo válidos.

### C. Lectura del evento en el servidor (`lib/event-server.ts`)

- **`getEventSummary(id)`** se ejecuta en Node con `getAdminDb()` y `unstable_cache` de **1 hora** (`revalidate: 3600`, etiqueta `event-summary:{id}`).
- **Devuelve solo lo público:** `{ exists, eventType, title, names, date, city, isDemo }`. Sale de `getEventIdentity` y del documento.
- **`city`:** la ciudad o el nombre del lugar de la recepción; si no hay, el de la ceremonia; si tampoco hay, vacío.
- **Si el id no existe en Firestore**, usa los datos de prueba (`getMockWeddingData`) igual que hoy, y marca `isDemo` si `isDemoId(id)`.
- **Si la lectura falla** (Firestore caído o sin credenciales), responde con `eventType: 'wedding'` y un título genérico. La página nunca truena ni redirige por un error.

### D. Título y descripción (metadata)

- **Una sola `generateEventMetadata`** reemplaza a `generateWeddingMetadata` en las tres subrutas, para todos los segmentos.
- **Título por tipo e idioma.** Las plantillas viven en el perfil (`metaTitle: { es, en }`):

  | Tipo | Español | Inglés |
  |---|---|---|
  | Boda | Boda de {nombres} | {nombres}'s Wedding |
  | XV años | XV años de {nombre} | {nombre}'s Quinceañera |
  | Bautizo | Bautizo de {nombre} | {nombre}'s Baptism |
  | Baby shower | Baby shower de {nombre} | {nombre}'s Baby Shower |
  | Graduación | Graduación de {nombre} | {nombre}'s Graduation |

- **Sin nombres**, el título es genérico: "Invitación" / "Invitation".
- **Prefijo por subruta:** `aparta-la-fecha` antepone "Aparta la fecha · " / "Save the date · ", y `fotos` "Álbum · " / "Album · ".
- **Descripción:** "Sábado 13 de marzo de 2027 · Guadalajara" (en inglés, "Saturday, March 13, 2027 · Guadalajara"), con la fecha en hora de CDMX. Sin ciudad, solo la fecha; sin fecha, vacía.
- **`openGraph` y `twitter`** con el mismo título y descripción, `siteName: 'Invyta'`, y `robots: noindex, nofollow` como hoy.
- **Las demos usan el mismo formato** (decisión del usuario). Se quitan el texto largo con la historia y las palabras clave.

### E. Imagen para compartir por invitación (OG)

- **`opengraph-image.tsx`** en `app/[locale]/wedding/[id]/` y en cada carpeta delgada (reexportado), con `runtime = 'edge'` y 1200×630.
- **Lee el evento con la API REST pública de Firestore** (`documents/weddings/{id}`, con `NEXT_PUBLIC_FIREBASE_PROJECT_ID` y la API key pública), porque `firebase-admin` no corre en edge. Usa `fetch` con `next: { revalidate: 3600 }`. Si no existe, usa los datos de prueba, igual que la metadata.
- **Foto de portada** desde `GET {origin}/api/wedding-images/{id}`, el mismo que usa la invitación, también con revalidación de 1 hora.
- **Diseño:**
  - la foto a sangre recortada al centro, con un degradado oscuro hacia abajo;
  - el título en Fraunces (la fuente que ya carga `og-brand.tsx`), en blanco y a gran tamaño;
  - la fecha abajo en mayúsculas espaciadas;
  - el wordmark "invyta" pequeño en una esquina.
- **Sin foto:** tarjeta de marca (marfil y terracota de `lib/brand.ts`) con el título y la fecha.
- **Si algo falla al leer** (red o JSON), se muestra la tarjeta de marca genérica `brandOg()`. Nunca un error.

### F. Escaneo, analítica y no indexar

- **`parseGuestQr`** acepta `/(wedding|xv|baptism|baby-shower|graduation)/{id}?guest=`.
- **`lib/analytics/scope.ts`:** `WEDDING_PATH` y `WEDDING_ID_PATH` reconocen los cinco segmentos. El saneo conserva el segmento (`/xv/:weddingId`) y las demos siguen igual.
- **`next.config.js`:** `NOINDEX_SOURCES` agrega los cuatro segmentos nuevos, con y sin prefijo de idioma.

**No incluye:**

- Textos de la invitación por tipo de evento: Hero, footer, WhatsApp, calendario, "los novios" (spec 36).
- Componentes de sección o template, ni el Hero de un solo nombre (spec 37).
- El selector de tipo al crear desde la interfaz y el prefijo `/wedding/` en el campo de id de `OperatorTools`. El campo sigue diciendo `/wedding/` porque hoy solo se crean bodas desde ahí (spec 38).
- Invalidar la caché al guardar el editor. Con 1 hora es aceptable, y WhatsApp cachea la vista previa por su cuenta. Queda como mejora posible.
- Cambiar los links de las demos, el marketing o los datos de prueba (son bodas).
- Reescribir los mensajes de WhatsApp ya guardados por las parejas.

## Modelo de datos

**No hay campos nuevos en Firestore.** Solo se extiende el perfil y aparecen tipos de servidor:

```ts
// lib/event-types/types.ts — se agregan al perfil
export interface EventTypeProfile {
  // …lo del spec 34…
  routeSegment: 'wedding' | 'xv' | 'baptism' | 'baby-shower' | 'graduation';
  metaTitle: { es: string; en: string }; // "Boda de {names}" · "{names}'s Wedding"
}

// lib/event-links.ts
export type EventSubpage = 'aparta-la-fecha' | 'fotos';
export type LocalePrefix = 'always' | 'as-needed' | 'none';
export function eventPath(opts: {
  eventType: EventType;
  id: string;
  locale?: 'es' | 'en';
  prefix?: LocalePrefix;          // default 'always'
  sub?: EventSubpage;
  guestId?: string;
  query?: Record<string, string>; // preview, invitado…
}): string;
export function eventUrl(origin: string, opts: Parameters<typeof eventPath>[0]): string;
export function segmentToEventType(segment: string): EventType | null;
export const EVENT_SEGMENTS: readonly string[]; // ['wedding','xv','baptism','baby-shower','graduation']

// lib/event-server.ts (solo servidor)
export interface EventSummary {
  exists: boolean;
  eventType: EventType;
  title: string;   // "Karen & Juan" · "Sofía" (de getEventIdentity)
  names: string[];
  date: string | null; // ISO
  city: string;
  isDemo: boolean;
}
export function getEventSummary(id: string): Promise<EventSummary>;
```

## Plan de implementación

Cada paso deja el proyecto compilando y las bodas funcionando igual.

1. **Perfil.**
   - Agregar `routeSegment` y `metaTitle` a `EventTypeProfile` y a los 5 perfiles.
   - Crear `segmentToEventType` y `EVENT_SEGMENTS`.
   - Prueba (script de lógica pura, igual que el spec 34): cada segmento resuelve a su tipo y un segmento desconocido da `null`.
2. **Constructor de links (`lib/event-links.ts`).**
   - Prueba: para `eventType: 'wedding'` reproduce exactamente las 13 formas actuales (cada una con su prefijo), y para `xv` produce `/es/xv/sofia-2027?guest=…`, `/xv/sofia-2027/fotos`, etc.
3. **Cambiar los 13 lugares al constructor.**
   - Prueba de comparación: un script arma los links de boda con la función vieja (copiada de `main`) y con la nueva, para una boda de ejemplo y un invitado en `es` y en `en`. Deben ser idénticos.
   - Después `tsc`.
4. **Escaneo y analítica.**
   - `parseGuestQr` y `scope.ts` con los cinco segmentos.
   - Prueba: los QR `/es/wedding/…` siguen leyéndose; `/es/xv/…` también. `sanitizePath('/xv/sofia-2027')` da `/xv/:weddingId`, y las demos no cambian.
5. **Lectura en servidor (`lib/event-server.ts`).**
   - `getEventSummary` con `unstable_cache` de 1 hora, respaldo a datos de prueba y respaldo ante error.
6. **Metadata.**
   - `generateEventMetadata` en `wedding-page.tsx` y uso en `page.tsx` y `aparta-la-fecha/page.tsx`.
   - Agregar `generateMetadata` a `fotos/page.tsx`, que hoy tiene un título fijo.
   - Prueba: abrir una demo y una boda real y revisar `<title>` y `og:*` en el HTML.
7. **Rutas nuevas y redirección.**
   - Las cuatro carpetas delgadas.
   - La redirección 308 del segmento equivocado en `renderWeddingPage` y `fotos`.
   - Prueba: `/xv/{boda}` → `/wedding/{boda}` con la consulta intacta; un XV de prueba en `/wedding/` → `/xv/`.
8. **Imagen OG.**
   - `opengraph-image.tsx` en `/wedding/[id]` y reexportado en las carpetas nuevas, con REST de Firestore y foto de portada.
   - Prueba: abrir `/{ruta}/opengraph-image` de una demo con foto, de una boda sin foto y de un id inexistente.
9. **No indexar.** `NOINDEX_SOURCES` con los segmentos nuevos.
10. **Regresión final.**
    - `tsc`, `lint` y `build`.
    - Recorrido de una boda: invitación con `?guest=` (incluido un invitado en inglés, para la redirección de idioma), aparta la fecha, `/fotos`, QR de entrada escaneado en el modo hostess y envío de WhatsApp desde la Lista de invitados (link idéntico).
    - Recorrido del XV de prueba del spec 34 en `/xv/`.

## Criterios de aceptación

**Bodas (no afectación):**

- [ ] `/wedding/{id}`, `/wedding/{id}/aparta-la-fecha` y `/wedding/{id}/fotos` de una boda cargan igual que antes, con y sin `/en`.
- [ ] Los links de boda que arma la app (WhatsApp de invitación y de álbum, QR de entrada, QR y compartir del álbum, Lista de invitados, Editor, inicio del admin, OperatorTools) son idénticos a los de `main` (prueba de comparación del paso 3).
- [ ] Un QR de entrada ya impreso (`/es/wedding/{id}?guest=…`) se sigue leyendo en el modo hostess.
- [ ] `/xv/{id-de-boda}` redirige con 308 a `/wedding/{id-de-boda}` conservando la subruta y la consulta.
- [ ] Ningún componente de sección o template cambió (`git diff --stat` sobre `components/sections*` y `components/templates` vacío).
- [ ] `tsc`, `lint` y `build` pasan.

**Multievento:**

- [ ] El XV de prueba abre en `/xv/{id}`, `/xv/{id}/aparta-la-fecha` y `/xv/{id}/fotos`, y en `/en/xv/…`.
- [ ] El XV abierto en `/wedding/{id}` redirige a `/xv/{id}`.
- [ ] Los links que arma la app para el XV usan `/xv/`.
- [ ] `parseGuestQr` lee QR de `/xv/`, y la analítica mide y sanea `/xv/{id}` como invitación.
- [ ] Los segmentos nuevos responden con `X-Robots-Tag: noindex`.

**Título y vista previa:**

- [ ] Una boda real muestra "Boda de Karen & Juan" en la pestaña y en `og:title`, y la descripción "Sábado 13 de marzo de 2027 · {ciudad}".
- [ ] El XV muestra "XV años de {nombre}"; en inglés, "{nombre}'s Quinceañera".
- [ ] Una demo usa el mismo formato, sin el texto largo de la historia.
- [ ] `/{ruta}/opengraph-image` devuelve 1200×630 con foto, título y fecha cuando hay portada, y la tarjeta de marca cuando no hay.
- [ ] Si Firestore falla, la página carga sin redirigir con título genérico, y la imagen cae a la tarjeta de marca.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Carpetas delgadas por segmento | Rewrite en `next.config` o segmento dinámico `[segmento]` | Decisión del usuario. `/wedding` no se mueve, queda explícito qué rutas existen y la página sabe qué segmento se pidió (necesario para la redirección). |
| `/wedding/` sin redirección; redirigir solo el segmento equivocado | Redirigir todo a una ruta canónica nueva | Ningún link enviado ni QR impreso cambia. |
| Redirección 308 en el servidor | Corregir la URL en el navegador | Así el invitado no ve la página equivocada ni un salto. |
| **Hallazgo al implementar (2026-11-30):** la redirección sale como `meta refresh` inmediato (estado 200) con destino correcto, no como 308 HTTP | Redirigir en el middleware (lectura REST de Firestore en cada visita) | `app/[locale]/loading.tsx` hace que Next 14 empiece a transmitir antes de resolver página y metadata, y convierte `permanentRedirect` en `<meta http-equiv="refresh" content="0;url=…">`. Para el invitado el resultado es el mismo (llega a la ruta correcta al instante). El 308 real solo importaría a buscadores, y estas rutas no se indexan. |
| Leer el evento en el servidor con caché de 1 hora | Siempre fresco o 5 minutos | Decisión del usuario: casi sin lecturas extra. Un cambio de nombre o foto tarda hasta una hora en verse al compartir. |
| Imagen OG con la API REST de Firestore en edge | `firebase-admin` en Node | `@vercel/og` falla en Node en Windows (comentario de `og-brand.tsx`) y `firebase-admin` no corre en edge. Las reglas permiten leer `weddings`. |
| El constructor respeta el prefijo de idioma de cada link | Uniformar todos los links | Uniformar cambiaría links de boda que ya se envían. |
| Las demos pasan al formato nuevo | Dejarlas como están | Decisión del usuario: la demo muestra lo que recibe el cliente al compartir. |
| Título sin "· Invyta" | Con marca al final | Decisión del usuario: se ve personal. La marca va en la imagen y en `siteName`. |
| La plantilla del título vive en el perfil | Textos sueltos en la página | El perfil es la fuente única por tipo (spec 34), y el spec 36 sigue ese patrón. |

## Riesgos

1. **Un link de boda que cambie sin querer.** Se mitiga con la prueba de comparación del paso 3, que cubre todas las formas actuales con su prefijo de idioma.
2. **La redirección por segmento depende de la lectura en servidor.** Si falla, se resuelve como boda y no se redirige: una boda nunca termina en otra ruta. El peor caso es un XV que se ve en `/wedding/` hasta que la lectura vuelva.
3. **Que el `<title>` nuevo sorprenda a una pareja.** Es el único cambio visible en bodas, y se pidió.
4. **Costo de lecturas.** Una lectura por invitación cada hora para la metadata, y otra (REST) para la imagen, solo cuando alguien comparte el link. Es despreciable.
5. **Fotos de portada grandes en la imagen OG.** `@vercel/og` tiene límites de memoria en edge. Si una portada falla al cargar, se usa la tarjeta de marca.
6. **Las reglas de Firestore siguen abiertas** (spec 09). La imagen OG lee por REST porque la lectura es pública. Cuando el spec 09 cierre las reglas, esa lectura tendrá que pasar por una ruta de servidor. Queda anotado para el 09.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 35-links-por-tipo-de-evento`.
2. **Spec 36 — Textos de la invitación por tipo de evento.**
