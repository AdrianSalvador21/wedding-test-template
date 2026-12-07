# 37 — XV Maison: base de XV, 16 secciones y 5 pantallas propias

**Estado:** Implemented
**Depende de:** SPEC 34 (`eventType`, perfil `xv`, `family`, identidad), SPEC 35 (ruta `/xv/`), SPEC 36 (textos `events.xv` y `EventTypeProvider`), SPEC 27 (aparta la fecha), SPEC 29/30 (álbum y QR del álbum), SPEC 32 (pase del día del evento), SPEC 33 (QR de entrada)
**Fecha:** 2026-11-30

## Objetivo

Que un XV con `template.id = 'xv-maison'` se vea, en escritorio y en móvil, exactamente como los diseños aprobados de Maison: la invitación con sus 16 secciones y sus 5 pantallas propias (bienvenida, aparta la fecha, álbum, pase del día y tarjeta QR). La demo pública `xv-maison-demo` sirve de muestra, y un evento real que viene de Firestore se pinta con sus propios datos. **Las bodas no cambian en nada.**

## Diseños aprobados (fuente de verdad)

| Qué | Link | Fuente local |
|---|---|---|
| Invitación Maison (16 secciones) | https://claude.ai/artifact/4gVRzLH5RQ7p14SYFMXxRT | `scratchpad/xv8/index.html` |
| Pantallas propias de Maison | https://claude.ai/artifact/4g1EY9Fnkdcvk2Uj564vnR | `scratchpad/xvms/index.html` |

**Regla de fidelidad** (memorias del usuario):
- **Tipos y medidas:** se copian del prototipo: tipografías (Bodoni Moda y Manrope), tamaños, espaciados (72 px en móvil y 120 px en escritorio entre secciones) y colores (`#FBFAF8`, `#F2EFEA`, `#111111`, `#6F6B66`, `#E4E0DA`).
- **Adornos:** no se inventa ninguno.
- **Peso tipográfico:** máximo 600.
- **Portada:** en `100svh`, con el nombre, la fecha y el lugar visibles al abrir en pantallas de 560, 667 y 844 px de alto.
- **Efectos de entrada:** en todo, iguales a los de las bodas (`V2Reveal`): subir 22 px con fundido en 0.8 s, curva `[0.19, 1, 0.22, 1]`, cascada de 0.1 s, `once: true` y margen de -80 px. Con "reducir movimiento", solo fundido.

## Regla de oro: las bodas quedan igual

| Garantía | Cómo se cumple |
|---|---|
| Ningún componente de boda cambia su render | Maison vive en componentes nuevos. En los archivos compartidos solo se agrega una rama `templateId === 'xv-maison'` **antes** de la lógica actual, que queda intacta. |
| Los datos nuevos son opcionales | `xv`, `rsvpConfirmation.song` y las fotos con nombre son campos o archivos opcionales que una boda no tiene. |
| La API de imágenes es compatible | `GET /api/wedding-images/{id}` conserva `heroImage`, `coupleImage` y `galleryImages`, y solo agrega `slots`. |
| Prueba objetiva | Las capturas y el texto visible de las 4 demos de boda, de su aparta la fecha, de su álbum y del pase se comparan contra la rama base: cero diferencias. |

## Contexto

Spec 37 de `specs/ROADMAP-multievento.md`, en su versión del 2026-11-30. Regla del usuario: **cada tipo de evento y cada template tiene diseño propio en todas sus pantallas**; se reutilizan componentes y lógica, nunca el diseño. Gala, Romance y Celestial vendrán en los specs 37b-d, sobre la base que deja este spec.

**Decisiones del usuario en esta sesión:**
- **Datos:** reutilizar lo que existe y agregar un bloque chico `xv` solo con lo que falta. Maison forma parte de las demos públicas, pero sus componentes deben pintar los datos reales de un evento de Firestore.
- **El XV sigue apagado** (`xvProfile.enabled = false`). Se ven la demo y los XV que el operador cree.
- **Demo:** mock local en `src/data/mockData.ts`, con fotos en `public/assets/wedding-images/xv-maison-demo/`.
- **Idiomas:** español e inglés.
- **Fotos:** cada sección con foto tiene **su archivo identificado**. Si falta, la sección se arma en su variante sin foto. La galería acepta de 1 a 20 fotos.
- **Canción del RSVP:** se guarda y se muestra en Confirmaciones.
- **Música:** el botón flotante actual (`MusicPlayer` con `showFloatingButton`).

**Estado real del código, revisado en esta sesión:**
- **Selección de template.** `components/WeddingTemplate.tsx`, líneas 270-296: el template se elige por `currentWedding.template?.id` (`template-01` a `template-04`, con `Template01` por defecto).
  - Las líneas 143-145 enumeran los ids de demo que muestran el overlay de bienvenida de ejemplo.
  - `MusicPlayer` se pinta en la línea 354.
- **Los templates de boda** viven en `components/templates/Template0N.tsx`, y sus secciones en `components/sections*`. Template02 (65 líneas) solo compone las secciones de `sections-v2`.
- **Pantallas compartidas que ya se eligen por template:**
  - `components/SaveTheDate.tsx`: el tipo `TemplateKey` (línea 20); la elección (336-338) cae a `template-01` si el id no es de boda.
  - `components/album/albumThemes.ts`: el tipo `AlbumTemplateId` (línea 12) y un tema por template, que define `header` y `qr`.
  - `components/album/GuestAlbum.tsx`: `AlbumHeader`, líneas 133-210.
  - `components/eventDay/EventDayPass.tsx`, con el plano en `EventDayFloorPlan.tsx`.
  - `components/admin/album/AlbumQrCard.tsx`: `renderAlbumQrPng`, en canvas de 1200 × 1600.
  - `components/InvitationOverlay.tsx`: tiene una rama para `template-02`.
- **Imágenes.** `GET /api/wedding-images/{id}` lee `public/assets/wedding-images/{id}/hero.*` y la carpeta `gallery/`. `hooks/useWeddingImages.ts` lo consume y, si falla, cae a fotos de Unsplash.
- **Datos que Maison reutiliza:**
  - `event.date`, `ceremonyVenue`, `receptionVenue`, `dressCode`, `rsvpDeadline`;
  - `timeline`, `accommodation.hotels`, `giftRegistry` (con `bankAccount` y `registries`), `adultOnlyEvent`;
  - `family` (spec 34: `parents`, `sponsors` y `court`), `honorees`;
  - `photoAlbum`, `saveTheDate.place`, `music` y `selectedGuestTickets`.
- **RSVP.** `RSVPV2.tsx` guarda con `guestService.updateGuest` en `FirebaseGuest.rsvpConfirmation`, que hoy no tiene `song`.
- **Demos.** `lib/analytics/demos.ts` (`DEMO_IDS`) activa el RSVP de ejemplo y conserva el id en la analítica. `weddingApi.getWeddingById` cae al mock cuando el documento no existe en Firestore.

## Alcance

### A. Base de XV (la reutilizan 37b-d)

- **Tipos.** El bloque `xv` y el campo `rsvpConfirmation.song` (ver "Modelo de datos").
- **Imágenes con nombre.**
  - `GET /api/wedding-images/{id}` agrega `slots`: un objeto con la URL de cada archivo con nombre que exista en la carpeta del evento (lista en el modelo de datos).
  - `useWeddingImages` expone `slots` (vacío si no hay). Sin cambios para las bodas.
  - **Para los slots no hay fotos de Unsplash de respaldo:** sin archivo, el slot queda vacío.
  - En desarrollo, un `console.warn` dice qué archivo falta.
- **`components/xv/Reveal.tsx`.** `XvReveal` y `XvStagger`, con los valores exactos de `V2Reveal`/`V2Stagger` y `prefers-reduced-motion`.
- **`lib/xv/sections.ts`.** Una función por sección dice si hay datos para mostrarla. La nav y la barra móvil solo enlazan las secciones visibles.

### B. Template Maison: 16 secciones

`components/templates/TemplateXvMaison.tsx` compone las secciones de `components/xv-maison/`. Si una sección no tiene sus datos, se oculta; si falta su foto, usa su variante sin foto.

| # | Sección | Datos | Foto (slot) | Se oculta si… |
|---|---|---|---|---|
| — | Nav (transparente sobre la portada, sólida al bajar; en escritorio, links a las secciones visibles y "Confirmar") | secciones visibles | — | — |
| 1 | Portada | `honorees[0].name`, `event.date`, `xv.place` (o `saveTheDate.place`) | `hero` y `heroMobile`; si falta la vertical, la horizontal centrada | nunca |
| 2 | Unas palabras de {nombre} | `xv.message` (cita y párrafos) | `message` | no hay `xv.message` |
| 3 | Cuenta regresiva y "Agregar al calendario" (reutiliza `lib/calendar.ts`) | `event.date` | — | no hay fecha |
| 4 | La celebración (misa, recepción, vestimenta y botones) | lugares, horas y `dressCode.style` | `celebration` | no hay ningún lugar |
| 5 | Familia y padrinos | `family.parents` y `family.sponsors` | — | `family.enabled` es falso o está vacío |
| 6 | Itinerario | `timeline` (resalta `isHighlight`) | `itinerary` | `timeline` vacío |
| 7 | Corte de honor | `family.court` | — | sin corte |
| 8 | Galería (de 1 a 20 fotos; el arreglo editorial se adapta a la cantidad) | `gallery/` | — | 0 fotos |
| 9 | Lugares (Google Maps y Waze) | `ceremonyVenue` y `receptionVenue` | — | sin lugares |
| 10 | Código de vestimenta, colores y color reservado | `dressCode` y `xv.reservedColor` | — | sin `dressCode.style` |
| 11 | Hospedaje | `accommodation.hotels` | — | sin hoteles |
| 12 | Una nota (niños) | `adultOnlyEvent.message` | — | `adultOnlyEvent.enabled` es falso |
| 13 | Regalos: lluvia de sobres (copiar la CLABE) y mesa de regalos | `giftRegistry` | — | `giftRegistry.enabled` es falso |
| 14 | Álbum de la noche (texto y botón según la fase del álbum, con la lógica del spec 29) | `photoAlbum` | `album` | el álbum no está activo |
| 15 | Confirmación (pase "Invitación para…", lugares, alergias, canción y mensaje) | invitado y `rsvp` | — | `rsvp.enabled` es falso |
| 16 | Cierre ("Gracias por ser parte" y pie) | nombre y fecha | `closing` y `closingMobile` | nunca |

- **Barra móvil fija** "Confirmar": aparece después de la portada y se oculta en la confirmación, como en el prototipo.
- **RSVP Maison.** Es un componente nuevo con el diseño del prototipo. Reutiliza la lógica de `RSVPV2`: la carga del invitado, el modo demo, la validación, `guestService.updateGuest` y la analítica.
  - **Refactor:** la lógica se extrae a un hook compartido (`hooks/useRsvpForm.ts`) sin cambiar el comportamiento de `RSVPV2`.
  - Si el refactor arriesga a las bodas, se duplica la lógica en Maison y se anota en las decisiones de la implementación.
- **Canción.** El campo "Una canción que no puede faltar" aparece si `xv.songRequest !== false` y se guarda en `rsvpConfirmation.song`.
- **Música.** El `MusicPlayer` actual con su botón flotante, sin cambios.
- **Textos fijos** (eyebrows, títulos, botones y estados) en `messages/es.json` y `en.json`, bajo `events.xv.maison.*`. Los datos de la clienta salen bilingües con `{ es, en }`, como hoy.

### C. Las 5 pantallas propias de Maison

| Pantalla | Archivo nuevo | Dónde se conecta | Qué reutiliza |
|---|---|---|---|
| Bienvenida: el telón sube y deja ver la portada | `components/xv-maison/screens/WelcomeMaison.tsx` | `InvitationOverlay.tsx`: rama `xv-maison`, igual que la de `template-02` | invitado, lugares, `coupleMessage` y `onOpen` |
| Aparta la fecha: el "13" en grande, el mes dibujado, la hoja de calendario y "faltan N días" | `components/xv-maison/screens/SaveTheDateMaison.tsx` | `SaveTheDate.tsx`: rama al inicio, antes de la normalización a `TemplateKey` | `.ics`, Google Calendar, `saveTheDate.place` y el nombre del invitado |
| Álbum: antes, la noche y después | portada y grilla Maison en `components/xv-maison/screens/AlbumMaison.tsx` | `albumThemes.ts` agrega `'xv-maison'` a `AlbumTemplateId`, con `header: 'maison'`; `GuestAlbum.tsx` pinta `AlbumMaison` cuando el tema es `maison` | subida, límites, fases, modo desechable, visor y API del álbum |
| Pase del día: fondo negro, la mesa en grande, el QR de entrada, los acompañantes y el plano | `components/xv-maison/screens/EventDayPassMaison.tsx` | `EventDayPass.tsx`: rama `xv-maison` | mesa, acompañantes, `EntryQr` y los datos del plano (`EventDayFloorPlan`, con un estilo nuevo) |
| Tarjeta QR (PNG de 1200 × 1600: foto, nombre, QR y 3 pasos) | diseño `maison` dentro de `renderAlbumQrPng` | `AlbumQrCard.tsx`: rama `theme.header === 'maison'` | QR, descarga y `loadFonts` |

- **Fotos de las pantallas.** Bienvenida usa `welcome`, Aparta la fecha usa `heroMobile` (y `hero` en escritorio), el álbum usa `album`, el pase usa `pass` y la tarjeta usa `card`. Si alguna falta, la pantalla se arma sin foto: el panel de papel ocupa todo el ancho.
- **La tarjeta QR descarga la foto** del slot `card` desde la misma API de imágenes, y la dibuja en el canvas con `drawImage`.
- **Selector de estilo del álbum.** Las bodas gratis no ven Maison: `ALBUM_STYLE_IDS` no cambia.

### D. Demo `xv-maison-demo`

- **Mock** `mockXvMaisonDemo` en `src/data/mockData.ts`, con el contenido de los prototipos:
  - Valentina, sábado 13 de marzo de 2027, Guadalajara;
  - misa, recepción, itinerario y familia;
  - padrinos y corte;
  - hospedaje, nota, regalos, álbum activo y RSVP.
  - Lleva `eventType: 'xv'` y `template.id: 'xv-maison'`.
- **Fotos** en `public/assets/wedding-images/xv-maison-demo/`: los 11 slots y `gallery/` con 6 fotos, tomadas del prototipo, en JPEG con calidad de 84 o más. Las de escritorio miden unos 2800 px de ancho y cada vertical tiene su recorte propio. Son fotos de Unsplash (licencia libre).
- **Registro de la demo:** se agrega a `DEMO_IDS` y a la lista de demos de `WeddingTemplate.tsx` (líneas 143-145).
- **Demo de aparta la fecha** en `lib/save-the-date-demos.ts`, si ahí se registran las demos.
- **URLs de prueba:**
  - `/xv/xv-maison-demo`;
  - `?invitado=` con un invitado de ejemplo;
  - `/xv/xv-maison-demo/aparta-la-fecha`;
  - `/xv/xv-maison-demo/fotos`;
  - el pase del día, forzado como en las pruebas del spec 32.

### E. Canción en Confirmaciones

En `app/[locale]/admin/panel/[weddingId]/confirmations/page.tsx`, la canción aparece como un dato más del invitado, solo si existe. Con una boda (que no la tiene) la página se ve igual.

### Fuera de alcance

- El editor del panel para capturar los datos del XV (spec 38). Mientras tanto, se llenan con el mock o con datos que el operador escribe en Firestore.
- Encender el XV para el público (`enabled: true`), la landing `/xv-anos` y los precios (specs 42-43).
- Gala, Romance y Celestial (specs 37b-d).
- El documento de la demo en Firestore de producción: lo crea el operador o se hace en el spec 41.
- "Familia y padrinos" y "Política de niños" para bodas (spec aparte).
- Paletas configurables: Maison tiene su paleta fija.

## Modelo de datos

Sin migraciones. Todo es opcional.

```ts
// src/types/wedding.ts
type Bilingual = { es: string; en: string };

// Spec 37 — lo que un XV necesita y la boda no tiene. Ausente = no se muestra.
export interface XvDetails {
  place?: string; // "Guadalajara · Jalisco" (portada y pie); si falta, saveTheDate.place
  message?: {
    quote?: Bilingual; // "Quince años caben en una noche si la paso con quienes me hicieron ser yo."
    paragraphs: Bilingual[]; // texto de "Unas palabras de…"
  };
  reservedColor?: {
    name: Bilingual; // "azul cielo"
    hex: string; // "#BFD7EA"
  };
  songRequest?: boolean; // pedir la canción en el RSVP; ausente = sí
}

export interface WeddingData {
  // …
  xv?: XvDetails; // Spec 37 — solo XV
}

// FirebaseGuest.rsvpConfirmation
song?: string; // Spec 37 — "una canción que no puede faltar"
```

**Imágenes con nombre**, opcionales, en `public/assets/wedding-images/{id}/`. Se acepta `.jpg`, `.jpeg`, `.png` o `.webp`:

| Slot (`slots.*`) | Archivo | Dónde se usa |
|---|---|---|
| `hero` | `hero.*` (ya existe) | portada en escritorio y aparta la fecha en escritorio |
| `heroMobile` | `hero-mobile.*` | portada en móvil y aparta la fecha |
| `message` | `message.*` | Unas palabras de… |
| `celebration` | `celebration.*` | La celebración |
| `itinerary` | `itinerary.*` | Itinerario |
| `album` | `album.*` | sección del álbum y portada del álbum público |
| `closing` | `closing.*` | cierre en escritorio |
| `closingMobile` | `closing-mobile.*` | cierre en móvil (si falta, `closing`) |
| `welcome` | `welcome.*` | bienvenida |
| `pass` | `pass.*` | pase del día |
| `card` | `card.*` | tarjeta QR del álbum |

La respuesta de `GET /api/wedding-images/{id}` queda así:

```ts
{ heroImage, coupleImage, galleryImages, slots: Partial<Record<SlotName, string>> }
```

## Plan de implementación

Cada paso deja el proyecto compilando, las bodas iguales y, a partir del paso 3, algo visible en `/xv/xv-maison-demo`.

0. **Línea base de bodas.**
   - Worktree de la rama de partida en otro puerto.
   - Capturas (1280×900 y 390×844) y texto visible de: las 4 demos de boda con su bienvenida, su aparta la fecha, su álbum y el pase.
   - Reutiliza los scripts de los specs 35 y 36 (`scratchpad/spec36/compare_text.py`).
1. **Tipos y API de imágenes.**
   - `XvDetails`, `xv` y `song`.
   - `slots` en `/api/wedding-images` y en `useWeddingImages`.
   - Prueba: la respuesta de una boda demo conserva `heroImage`, `coupleImage` y `galleryImages` iguales a la base.
2. **Demo.** El mock `xv-maison-demo`, sus fotos en `public/`, `DEMO_IDS` y la lista de demos de `WeddingTemplate`.
3. **Esqueleto Maison.**
   - `XvReveal`, las fuentes (con el mismo mecanismo que usan los templates actuales), `TemplateXvMaison` y su rama en `WeddingTemplate`.
   - Nav, portada y cierre.
   - Prueba: la portada en 560, 667 y 844 px de alto muestra el nombre, la fecha y el lugar.
4. **Secciones 2 a 8:** mensaje, cuenta regresiva, celebración, familia, itinerario, corte y galería, con 1, 3 y 6 fotos.
5. **Secciones 9 a 14:** lugares, vestimenta, hospedaje, nota, regalos y álbum.
6. **Confirmación.**
   - Extraer `useRsvpForm` y crear `RSVPMaison` con la canción.
   - Mostrar la canción en Confirmaciones.
   - Prueba: el RSVP de la demo de Template02 se comporta igual (texto visible y flujo de envío en modo demo).
7. **Datos reales.** Un mock mínimo, solo de prueba en el scratchpad: nombre y fecha, sin fotos con nombre, con 1 foto de galería, sin familia ni hoteles ni regalos.
   - Debe verse completo, sin huecos, sin "undefined" ni fotos rotas.
   - Las secciones sin datos y la nav se ocultan.
8. **Bienvenida** (`WelcomeMaison`) en `InvitationOverlay`.
9. **Aparta la fecha** (`SaveTheDateMaison`).
10. **Álbum** (tema `xv-maison` y `AlbumMaison`), en sus 3 fases.
11. **Pase del día** (`EventDayPassMaison`).
12. **Tarjeta QR** (diseño `maison` en `renderAlbumQrPng`). Se revisa el PNG generado contra el diseño.
13. **Inglés.** `events.xv.maison.*` en `en.json` y revisión de `/en/xv/xv-maison-demo`.
14. **Regresión final.**
    - `tsc`, `lint` y `build`.
    - Se repiten las capturas y el texto del paso 0: cero diferencias en bodas.
    - Capturas de Maison (16 secciones y 5 pantallas, en escritorio y móvil) junto a los prototipos, para la revisión del usuario.

## Criterios de aceptación

**Bodas (no afectación):**
- [ ] Las capturas y el texto visible de las 4 demos de boda (invitación, bienvenida, aparta la fecha, álbum y pase) son idénticos a la base.
- [ ] La respuesta de `/api/wedding-images/{id}` de una boda conserva `heroImage`, `coupleImage` y `galleryImages` con los mismos valores.
- [ ] El RSVP de las 4 demos de boda se ve y se comporta igual; ninguna boda pide canción.
- [ ] Confirmaciones de una boda se ve igual.
- [ ] El selector de estilo del álbum de las bodas gratis sigue con los mismos 4 estilos.
- [ ] `tsc`, `lint` y `build` pasan.

**Maison (demo `xv-maison-demo`):**
- [ ] `/xv/xv-maison-demo` muestra las 16 secciones con el diseño del prototipo, en escritorio (1440 px) y en móvil (390 px).
- [ ] La portada mide `100svh` y deja ver el nombre, la fecha y el lugar en pantallas de 560, 667 y 844 px de alto.
- [ ] Cada sección y cada pantalla entra con el efecto de entrada; con "reducir movimiento", solo fundido.
- [ ] Ningún texto usa un peso tipográfico mayor de 600.
- [ ] Con `?invitado=`, la bienvenida muestra el nombre, los lugares y el mensaje personal; "Abrir invitación" sube el telón y la portada hace su entrada.
- [ ] El RSVP guarda alergias, canción y mensaje, y la canción aparece en Confirmaciones.
- [ ] `/xv/xv-maison-demo/aparta-la-fecha` muestra el mes de marzo de 2027 con el sábado 13 marcado; "Agregar a mi calendario" ofrece las opciones del celular y de Google.
- [ ] `/xv/xv-maison-demo/fotos` se ve como el diseño en sus 3 fases (antes, la noche y después), y la subida funciona como en las bodas.
- [ ] El pase del día muestra la mesa, el QR de entrada (que el check-in del spec 33 lee), los acompañantes y el plano con la mesa resaltada.
- [ ] El PNG de la tarjeta QR (1200 × 1600) lleva la foto, el nombre, el QR legible y los 3 pasos.
- [ ] `/en/xv/xv-maison-demo` y sus pantallas salen en inglés.

**Datos reales (mock mínimo):**
- [ ] Sin fotos con nombre, sin familia, sin hoteles y sin regalos, la invitación se ve completa: las secciones sin datos no aparecen y las que no tienen foto usan su variante sin foto.
- [ ] La nav solo enlaza las secciones visibles.
- [ ] La galería se ve bien con 1, 3 y 6 fotos.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Un spec por template (Maison ahora y 37b-d después) | Los 4 templates en un spec | Decisión del usuario. Maison tiene todo diseñado y deja la base; lo que falle se corrige antes de repetirlo. |
| Componentes nuevos por template y rama en las pantallas compartidas | Adaptar las pantallas de boda | Regla del usuario: el diseño es único por tipo y por template. La rama aparte deja intacto el código de boda. |
| Reutilizar los datos existentes y agregar un bloque chico `xv` | Un bloque `xv` con todo | Decisión del usuario. El editor (38) y 37b-d leen lo mismo, sin capturar dos veces. |
| Nota sobre niños con `adultOnlyEvent` | Un campo `xv.childrenNote` | Ya existe con `enabled` y un mensaje bilingüe. |
| Lugar de la portada en `xv.place`, con respaldo en `saveTheDate.place` | Sacarlo de la dirección del salón | La dirección no tiene un formato confiable para "Ciudad · Estado". |
| El XV sigue apagado | Encenderlo ya | Decisión del usuario. Sin el editor de XV, una clienta no podría llenarlo. |
| Demo como mock local, con fotos en `public/` | Documento en Firestore desde aquí | Decisión del usuario. Se prueba ya en local; producción la crea el operador. |
| Español e inglés | Solo español | Decisión del usuario. |
| Fotos con nombre por sección y variante sin foto | Tomarlas en orden de la galería, o repetir la portada | Decisión del usuario. Controla qué foto va en cada lugar y su recorte vertical, y nunca se rompe. |
| Sin fotos de Unsplash de respaldo para los slots | El respaldo actual de `useWeddingImages` | Un evento real nunca debe mostrar a una quinceañera ajena. |
| Canción guardada y visible en Confirmaciones | Solo guardarla | Decisión del usuario. |
| Botón flotante de música actual | Botón propio en la nav, o sin música | Decisión del usuario. |
| Lógica del RSVP extraída a un hook compartido | Copiar `RSVPV2` | Una sola lógica de guardado para todos los templates. Si arriesga a las bodas, se duplica y se documenta. |
| Maison no entra al selector de estilos del álbum gratis | Agregarlo | Las bodas gratis no deben ver un estilo de XV; el XV gratis sigue apagado. |

## Desviaciones durante la implementación

| Qué decía el spec | Qué se hizo | Por qué |
|---|---|---|
| `useWeddingImages` expone `slots` | Hook nuevo `hooks/useEventImages.ts` (slots + galería, sin fotos de ejemplo) | `useWeddingImages` rellena con fotos de Unsplash; un hook aparte deja intacto el comportamiento de las bodas. |
| Extraer la lógica del RSVP a `hooks/useRsvpForm.ts` | `RSVPMaison` duplica el flujo de guardado de `RSVPV2` (más la canción) | Opción prevista en el spec: así `RSVPV2` no se toca y el riesgo para bodas es cero. |
| Textos fijos en `messages/*.json` (`events.xv.maison.*`) | `components/xv-maison/copy.ts` (es y en, tipado) | Los JSON tienen llaves duplicadas y se editan a mano con riesgo; el módulo tipado garantiza que ambos idiomas tengan las mismas llaves. |
| Demo de aparta la fecha en `lib/save-the-date-demos.ts` | No se registró | `/xv/xv-maison-demo/aparta-la-fecha` ya muestra la pantalla; el registro de demos cambia la fecha al 13 de noviembre. |
| (no previsto) | `GET /api/album/{id}`: respaldo al mock local solo para demos que no son boda, `honoree` en la respuesta y `?preview-phase=open\|closed` solo en desarrollo | Sin documento en Firestore la demo del álbum salía "no disponible"; la vista previa permite revisar las tres fases. Las demos de boda siguen leyendo solo Firestore. |
| (no previsto) | Nav y barra móvil `position: fixed`; `.grid` y `.table` neutralizadas dentro de Maison | En el sitio `<body>` tiene `overflow-x: hidden` (anula `sticky`) y Tailwind define `.grid`/`.table`. |
| (no previsto) | El botón flotante de música sube 84 px en móvil solo en Maison (`className="xvm-music"`) | No tapa la barra "Confirmar". En bodas `className` sigue vacío. |
| (no previsto) | Vistas previas solo en desarrollo: `/dev/xv-maison/pase` y `/dev/xv-maison/qr` (404 en producción) | La demo no tiene invitados en Firestore ni es el día del evento; así se revisan el pase y la tarjeta QR. |
| (pedido del usuario) | La bienvenida se desvanece en lugar de subir como telón; la carga espera la portada y la foto de bienvenida | El telón dejaba una franja que desaparecía de golpe; la foto a medio cargar se veía mal. |
| (pedido del usuario) | `/fotos` en escritorio: portada del alto de la pantalla y el bloque de cada fase junto al nombre | Con 560 px fijos la foto no llenaba la pantalla y las fases se veían iguales al abrir. |
| Álbum con pestañas "Fotos de todos / Tus fotos" | Una sola cuadrícula ("Fotos de todos", o "Tus fotos" en cámara desechable sin revelar) | Las fotos públicas no traen quién las subió por id; filtrar "Tus fotos" requiere cambiar la API (fuera de alcance). |

## Riesgos

1. **El refactor del RSVP cambia algo en las bodas.** Lo cubre la comparación del paso 6. Si hay diferencias, se duplica la lógica en Maison.
2. **La ruta `/xv/` con el perfil apagado.** Puede que una ruta rechace eventos de un tipo con `enabled: false`. Se revisa en el paso 3; si pasa, se permite pintar XV ya existentes sin encender la creación gratis.
3. **Peso de las fotos en `public/`.** Unos 11 slots más la galería de la demo suman varios MB en el repo. Se comprimen a calidad 84 y al ancho necesario.
4. **Fuentes en el canvas de la tarjeta.** Bodoni Moda tiene que estar cargada antes de dibujar; se usa `loadFonts`, como en los otros diseños.
5. **Pantallas que no se pueden forzar en headless** (el pase del día). Se compara el DOM renderizado en lugar de la imagen, y así se reporta.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 37-xv-maison`.
2. Gala, Romance y Celestial: spec 38 (`specs/38-xv-gala-romance-celestial.md`).
3. Spec 39: el panel y el editor del XV (renumerado del 38 el 2026-11-30).
4. En paralelo: sesiones de diseño de bautizo, graduación y baby shower.
