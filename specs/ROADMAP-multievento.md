# Roadmap — Invyta multievento (XV años, bautizo, baby shower, graduación)

**Estado:** Draft (plan maestro; cada spec se escribe y aprueba por separado con /spec)
**Fecha:** 2026-11-29
**Fuentes:** `reports/Expansión de Invyta a nuevos eventos.md` (investigación de mercado, diseño y marca) e inventario de acoplamiento a bodas del código (sesión del 2026-11-29).

## Objetivo

Que invyta.me deje de ser solo para bodas y venda invitaciones premium para XV años, bautizos, baby showers y graduaciones. Todo corre sobre el mismo motor, el mismo panel y los mismos cuatro estilos de diseño, sin romper ninguna boda existente ni ningún link ya enviado.

## Decisiones ya tomadas (usuario, 2026-11-29)

| Tema | Decisión |
|---|---|
| Primer evento | **XV años primero.** Valida el motor; bautizo, graduación y baby shower vienen después sobre la misma base. |
| Link público | **Por tipo de evento y en inglés:** `/wedding/{id}` (se queda igual, sin redirección), `/xv/{id}`, `/baptism/{id}`, `/baby-shower/{id}`, `/graduation/{id}`. |
| Id de eventos nuevos | **Nombre + año:** `/xv/sofia-2027`, `/baptism/mateo-2027`. Las bodas siguen con `karen-y-juan`. |
| Padrinos en bodas | La sección "Familia y padrinos" también existe en bodas, **opcional y apagada por defecto**. Las bodas existentes no cambian. |
| Regla de oro | **Nada de lo que ya tienen las bodas se afecta:** dashboard, invitaciones, aparta la fecha, rutas, QR, check-in, álbum y día del evento siguen funcionando idéntico. Todo cambio es aditivo. |
| Graduación | Primero graduación individual con el motor normal. **"Evento de generación"** (varios graduados, un link por graduado) va al final, como spec aparte. |
| Cuenta gratis (spec 16) | **Para todos los eventos.** Invitados y mesas gratis, y luego se compra el diseño. |
| Marca | Una sola marca, Invyta, con subcarpetas por evento y descriptor "Invyta · XV años". Sin submarcas con nombre propio (reporte de investigación). |
| Diseño | Sistema de 4 capas: núcleo fijo → estilo madre (Clásico, Moderno, Botánica, Jardín y luego Deco) → capa de evento (paletas curadas + un motivo + secciones propias) → personalización acotada. Peso máximo 600 y diseños fieles a producción (memorias del proyecto). |

## Decisiones de arquitectura (propuestas en este roadmap, se confirman en el spec 34)

1. **No se renombran colecciones ni campos.** `weddings`, `weddingOwners` y el campo `weddingId` tienen 722 usos en 95 archivos, más índices, reglas y QR impresos. Renombrar no le da nada al cliente y es el cambio más riesgoso posible. En el código, "wedding" se documenta como término heredado que significa "evento".
2. **`eventType` en el documento**, con valores `'wedding' | 'xv' | 'baptism' | 'baby_shower' | 'graduation'`. Si no viene, vale `'wedding'`, el mismo patrón de `tier`, `checkIn` y `eventDay`. Ninguna boda existente se migra.
3. **Perfil por tipo de evento** (`lib/event-types/`). Es una sola fuente de verdad para:
   - ruta pública, cuántos protagonistas lleva y cómo se llaman;
   - secciones prendidas por defecto y pestañas del editor;
   - textos del panel e i18n;
   - itinerario sugerido, contexto para la IA, paletas permitidas, paquete de precios y landing.
4. **Identidad genérica con adaptador.** Se agrega `honorees[]` (protagonistas), `hosts[]` (papás o anfitriones, con contacto y redes) y `sponsors[]` (padrinos o corte, con rol). Un helper `getEventIdentity(data)` devuelve nombres, título ("XV años de Sofía", "Karen & Juan"), monograma y contactos. Para las bodas se calcula desde `couple`, sin migrar nada. **Todo el render pasa por el helper**, nunca lee `couple.bride` directo.
5. **Textos por tipo de evento con respaldo.** `t('hero.subtitle')` busca primero `events.xv.hero.subtitle` y, si no existe, usa el texto base. Los placeholders `{bride}` / `{groom}` se cambian por `{names}` / `{title}`.
6. **Seguridad antes de escalar.** Las reglas de Firestore siguen con `allow write: if true` en `weddings`, `guests`, `tables`, `rsvp` y otras colecciones (spec 09 pendiente). Más eventos y más tráfico pagado vuelven esto urgente: **el spec 09 debe cerrarse antes del lanzamiento público de XV (spec 43).**

## Mapa de specs

```
Fase A · Cimientos (bodas sin cambio visible)
  09  Reglas de Firestore (pendiente, transversal) ───────────────┐
  34  Motor multievento ──┬─ 35  Links por tipo de evento          │
                          ├─ 36  Textos por tipo de evento         │
                          ├─ 37  XV Maison (37b-d: Gala, Romance, Celestial) ─┐           │
                          ├─ 38  XV Gala, Romance y Celestial ─┤     │
                          ├─ 39  Panel y editor ───────┤           │
                          └─ 40  IA multievento        │           │
Fase B · Lanzamiento XV años                           │           │
  41  Capa de evento: paletas y motivos ───────────────┤           │
  42  XV años: diseños, campos y demo ◄────────────────┘           │
  43  Landing paraguas + /bodas + /xv-anos ◄───────────────────────┘
  44  Paquetes y precios por evento
  45  Pie "Invitación por Invyta" y bucle de referidos
  46  Aliados con código de referido
Fase C · Más eventos
  47  Bautizo          48  Graduación individual       49  Baby shower
Fase D · Escala
  50  Estilo madre Deco   51  Graduación de generación   52  Captura guiada
```

**Orden sugerido de implementación:** 34 → 35 → 36 → 37 → 38 → 39 → 40 → 41 → 42 → (09) → 43 → 44 → 45 → 46 → 47 → 48 → 49 → 50 → 51 → 52. Los specs 40, 45 y 46 son chicos y pueden adelantarse si conviene.

**Tamaño:** S = 1-2 días, M = 3-5 días, L = 1-2 semanas, XL = más de 2 semanas.

---

## Fase A · Cimientos

Al terminar la Fase A el motor ya acepta un XV, aunque todavía no haya diseño ni landing para venderlo. **Criterio de la fase:** las bodas existentes (demos y reales) se ven y funcionan idéntico. Se comprueba con capturas antes y después de los 4 templates, aparta la fecha, el día del evento, el check-in y el álbum.

### 34 — Motor multievento: tipo de evento, perfiles e identidad · L

**Objetivo.** Que el modelo de datos y la lógica central entiendan qué tipo de evento es y quién lo celebra, sin depender de `bride`/`groom`.

**Incluye:**
- `eventType` en `WeddingData` (`src/types/wedding.ts`), ausente = `'wedding'`.
- Tipos `Honoree`, `EventHost` y `EventFamily`, y los campos opcionales `honorees[]`, `hosts[]` y `family`.
- `lib/event-types/` con el perfil de cada evento:
  - `wedding` y `xv` completos;
  - `baptism`, `baby_shower` y `graduation` como esqueleto, con `enabled: false`.
- `lib/event-identity.ts` con `getEventIdentity(data)` y el adaptador desde `couple`.
- **Reemplazar las 3 comprobaciones de "datos reales"** que hoy exigen bride/groom, para que un XV no caiga en datos de prueba:
  - `src/services/weddingApi.ts:68`
  - `components/admin/panel/PanelDataContext.tsx:138`
  - `editor/page.tsx:274`
- **Creación de eventos con tipo:**
  - API gratis `app/api/weddings/free/route.ts`: hoy exige bride/groom (L30-35) y fuerza las 16:00 (L54).
  - API del operador `app/api/admin/weddings/route.ts`.
  - `createInitialEventData(id, tipo)`: para bodas devuelve `createInitialWeddingData` sin cambios (`lib/wedding-defaults.ts`).
- **Generar el id según el tipo:** las bodas siguen con `karen-y-juan`; los demás tipos usan nombre + año (`sofia-2027`).
- **`family`** (papás, padrinos y corte) en todos los tipos, bodas incluidas, apagado por defecto.
- Detalle completo en `specs/34-motor-multievento.md`.

**No incluye:** cambios visuales, rutas, textos ni el editor.

### 35 — Links públicos por tipo de evento · M

**Objetivo.** Que el invitado de un XV vea `invyta.me/xv/sofia-2027` y nunca `/wedding/`.

**Incluye:**
- **Rutas en inglés** `/xv`, `/baptism`, `/baby-shower` y `/graduation`, con `{id}` y las subrutas `aparta-la-fecha` y `fotos`. Se resuelven con un rewrite al mismo `app/[locale]/wedding/[id]`, con o sin prefijo de idioma.
- **`/wedding/{id}` no cambia:** es la ruta canónica de las bodas, sin redirección. Si alguien abre un evento con el segmento equivocado (por ejemplo un XV en `/wedding/`), se redirige con 308 a la ruta de su tipo. Una boda siempre se resuelve en `/wedding/`.
- **Un solo constructor de links** (`lib/event-links.ts`) para todos los lugares que hoy arman `/wedding/` (48 referencias en 25 archivos):
  - links de WhatsApp (`lib/whatsapp.ts`);
  - QR de entrada (`components/checkIn/EntryQr.tsx:18`);
  - QR del álbum (`AlbumQrCard`);
  - panel, compartir y aparta la fecha.
- **`lib/checkIn.ts:68`** acepta en el escaneo `/wedding/` y los segmentos nuevos. Los QR que ya se imprimieron no pueden fallar.
- **Analítica:** las expresiones regulares de `lib/analytics/scope.ts` (L30, L99-122) reconocen las rutas nuevas.
- **`next.config.js`:** `NOINDEX_SOURCES` cubre las rutas nuevas.
- **Metadata de la invitación por tipo y por evento** ("XV años de Sofía · Invyta"). Hoy `wedding-page.tsx` solo genera metadata para los datos de prueba (L21-96).

**Decisiones abiertas:** si se agrega una imagen OG por invitación real (hoy no existe).

### 36 — Textos de la invitación por tipo de evento · M

**Objetivo.** Que cada texto visible para el invitado hable del evento correcto, en español e inglés.

**Incluye:**
- `messages/es.json` y `en.json`:
  - un namespace `events.{tipo}` con sobrescrituras y respaldo al texto base;
  - placeholders `{names}` / `{title}` en lugar de `{bride}` / `{groom}`;
  - son unos 70-75 textos de 431: `hero`, `template02`, `footer`, `about`, `rsvp.messageForCouple`, `saveTheDate`, `eventDay.weddingOf`, `invitationOverlay`, `album`, `calendar`, `parents`, `adultOnlyEvent`.
- **WhatsApp:** las plantillas de `lib/whatsapp.ts` (L9-26) van por tipo de evento. Hoy dicen "nos casamos 💍" con `{novios}`.
- **Calendario** (`lib/calendar.ts`): título, nombre de archivo y duración por defecto según el perfil. La boda dura 6 h; un baby shower, unas 3 h.
- **Snapshot del check-in:** `CheckInSnapshot.wedding` agrega `title` desde el helper (`lib/checkInServer.ts:159`), conservando `bride`/`groom`.
- **Pantallas operativas fuera de la invitación:**
  - modo hostess (`HostessApp.tsx`), lista impresa del check-in, álbum de invitados;
  - textos de `fotos/page.tsx` ("Álbum de la boda");
  - `InvitationNotActivated` y `WeddingNotFound`.

**No incluye:** los textos del panel (spec 39) ni la landing (spec 43).

### 37 — XV Maison: base de XV, secciones y pantallas propias · L

> **Cambio de enfoque del 2026-11-30 (reemplaza todo lo que sigue en esta sección).** Regla del usuario: **cada tipo de evento y cada template tiene diseño propio en todas sus pantallas**. Se reutilizan componentes y lógica, nunca el diseño. Por eso ya no se adaptan las pantallas de boda a un solo nombre.
>
> El 37 es Maison; Gala, Romance y Celestial van juntos en el spec 38 (decisión del usuario, 2026-11-30):
>
> | Spec | Template | Estado del diseño |
> |---|---|---|
> | **37** | **Maison**: base de XV, sus 16 secciones y sus 5 pantallas propias | Aprobado. Invitación: https://claude.ai/artifact/4gVRzLH5RQ7p14SYFMXxRT · Pantallas: https://claude.ai/artifact/4g1EY9Fnkdcvk2Uj564vnR |
> | 38 | Gala | Invitación aprobada · Pantallas en revisión: https://claude.ai/artifact/Pibc8qNL4dBZdgpUq5APhz |
> | 38 | Romance | Invitación aprobada · Pantallas en revisión: https://claude.ai/artifact/9gfWmNUgm4Rznw4NgfQhrL |
> | 38 | Celestial | Invitación aprobada · Pantallas en revisión: https://claude.ai/artifact/RWVuV3RQs3PiNC1iJTnjrd |
>
> Las 5 pantallas propias de cada template son: bienvenida, aparta la fecha, álbum público (antes, la noche y después), pase del día y tarjeta QR del álbum.
>
> **Spec 37 (Maison) incluye:**
> - **Base de XV**, que reutiliza el spec 38:
>   - template `xv-maison` elegido por `template.id`;
>   - datos opcionales del XV: mensaje de la quinceañera, papás y padrinos con rol, corte de honor, itinerario, nota sobre niños y color reservado;
>   - guardar la canción del RSVP;
>   - pieza común de efectos de entrada.
> - **Las 16 secciones** como componentes nuevos, fieles al prototipo. Por dentro reutilizan RSVP, cuenta regresiva, calendario, regalos, mapas y música.
> - **Las 5 pantallas:** una rama `xv-maison` en `InvitationOverlay`, `SaveTheDate`, `albumThemes`/`GuestAlbum`, `EventDayPass` y `renderAlbumQrPng`. Los layouts de boda no se tocan.
> - **Demo con datos de prueba** (`xv-maison-demo`) y fotos con recorte horizontal y vertical.
> - **No incluye:** el editor del panel (39), la landing y los precios (43-44), ni los otros templates.
>
> **En paralelo:** sesiones de diseño de los templates de bautizo, graduación y baby shower (antes de sus specs 47-49), con la misma regla.
>
> **Para bodas:** la sección "Familia y padrinos" y la "Política de niños" quedan como spec aparte, con diseño previo en los 4 estilos de boda.

**Objetivo.** Que los 4 estilos de diseño sirvan para 1 o 2 protagonistas y tengan las secciones que un XV o un bautizo necesitan, sin inventar adornos (memoria: diseños fieles a producción).

**Incluye:**
- **Hero ×4** (`sections/Hero.tsx`, `HeroV2`, `HeroV3` y `HeroV4`):
  - un nombre o dos con "&";
  - monograma de 1 o 2 iniciales;
  - subtítulo según el perfil ("Mis XV años" en lugar de "Nos casamos").
  - Quitar los nombres de respaldo 'María' y 'Carlos' en los 15 archivos que los tienen.
- **Overlays** (`InvitationOverlay`, `InvitationOverlayV2`), **aparta la fecha** (4 layouts de `SaveTheDate.tsx`), **pase del día del evento** (`EventDayPass.tsx`) y **álbum** (4 estilos, más el canvas de `AlbumQrCard`): usan `getEventIdentity`.
- **Sección nueva "Familia y padrinos"** en los 4 estilos: papás, padrinos con rol y corte de honor (chambelanes y damas).
- **"Nuestra historia" → "Mensaje"** (`About` ×4). Es la historia de amor en bodas, el mensaje de la quinceañera en XV y el de los papás en bautizo. Se quita la cita de respaldo de `sections/About.tsx:58`.
- **Footer ×4:** contactos desde `hosts[]` (1 a N) en lugar de novia y novio, y firma con `{title}`.
- **`AdultOnlyEvent` → "Política de niños"**, con tres opciones: solo adultos, niños bienvenidos o sin mensaje. Las bodas existentes quedan como hoy.
- **Lugares** (`Location` ×4): los nombres de los lugares salen del perfil (ceremonia / misa / parroquia / ceremonia académica / un solo lugar).
- **`DesktopNavV2` y `StickyConfirmBarV2`:** iniciales desde el helper.

**Criterio de terminado:** una boda se ve pixel-idéntica. Un XV con datos de prueba se ve completo en los 4 estilos, sin huecos ni textos de boda.

### 38 — XV Gala, Romance y Celestial · L

Spec: `specs/38-xv-gala-romance-celestial.md`. Los tres templates de XV que faltan, sobre la base del spec 37, en un solo spec con un punto de control por template:
- **Base compartida:** registro de templates de XV (`components/xv/registry.ts`), `useXvRsvp` y vistas previas `/dev/xv/{template}/pase` y `/qr`.
- **Gala** (demo de Isabella; tarjeta QR en marfil) → revisión del usuario.
- **Ronda de diseño de Romance** → aprobación → **Romance** (demo de Ximena) → revisión.
- **Ronda de diseño de Celestial** → aprobación → **Celestial** (demo de Regina) → revisión.

### 39 — Panel y editor multievento · L

> **Nota del 2026-12-07:** implementado junto con el 40 en `specs/39-panel-editor-ia-multievento.md` (crear XV desde operador y cuenta gratis, editor con 9 pestañas de XV, panel sin "boda" para XV, IA por tipo de evento). Pendiente solo la prueba manual en móvil, cuenta gratis e IA.

**Objetivo.** Que crear y editar un XV en el panel se sienta hecho para XV.

**Incluye:**
- **Editor** (`editor/page.tsx`, 2,965 líneas): pestañas según el perfil.
  - Hoy: Pareja · Evento · Lugares · Cronograma · Hoteles · Regalos · Social · Solo adultos.
  - XV: Quinceañera · Familia y padrinos · Evento · Lugares · Cronograma · Regalos · Social · Niños.
  - Hoteles se oculta por defecto fuera de bodas.
- **Etiquetas del perfil** en lugar de los textos fijos del editor:
  - "Información de la Pareja" (L887), "Historia de Amor" (L982) y "Fecha de la boda" (L1103);
  - "Hashtag de la Boda" (L2313), "de la Novia/del Novio" (L2335-2384) y "Email de la Pareja" (L2397);
  - las validaciones de secciones completas (L389-456).
- **Editor de "Familia y padrinos":** lista con rol, orden y agregar o quitar.
- **Crear evento:**
  - selector de tipo en la cuenta gratis (`FreeWeddingTools.tsx`), el onboarding (`auth-ui.tsx` L334-412: "Tu boda…", "Crear mi boda gratis") y la herramienta del operador (`OperatorTools.tsx`: "Nueva boda", id sugerido y mensajes de WhatsApp);
  - el límite de 3 eventos gratis (`FREE_WEDDING_LIMIT`) cuenta todos los tipos.
- **Inicio del admin** (`app/[locale]/admin/page.tsx`): "Mis eventos", etiqueta de tipo en cada tarjeta y "Crear otro evento gratis".
- **Títulos del panel:**
  - Dashboard (L109), Confirmaciones (L38), Check-in (L202 y L250-372), Fotos e Imprimir: usan `title`.
  - `NAV_ITEMS` ya es neutral; solo cambia el WhatsApp de "activar mi boda" (L81).
- **Vincular cuenta** (`app/api/auth/link-weddings/route.ts` L6-27): el título sale del helper.
- **Analítica:** parámetro `event_type` en `free_wedding_created` y eventos relacionados, conservando los nombres.
- **Planners** (spec 17): el texto pasa a "planner de eventos" y un planner puede tener eventos de cualquier tipo.

**No incluye:** pasar el panel a i18n. Sigue solo en español y los textos vienen del perfil.

### 40 — IA multievento · S

> **Nota del 2026-12-07:** el 40 se fusionó con el 39 (`specs/39-panel-editor-ia-multievento.md`): la IA del editor ya escribe para XV en primera persona de la quinceañera. La canción del RSVP se ve en Confirmaciones.

**Objetivo.** Que las ayudas de IA del editor (spec 07) escriban para el evento correcto.

**Incluye:**
- Contexto por tipo de evento en los prompts de `app/api/ai/*`:
  - `story` → "mensaje de la quinceañera" o "mensaje de los papás";
  - `save-the-date-message` (hoy "la pareja habla");
  - `timeline-suggest` (hoy "planeador de bodas"): vals, cambio de zapatilla y brindis en XV; misa y recepción en bautizo;
  - `dresscode`, `place-description`, `places-suggest`, `hotels-suggest` y `translate`.
- El contexto vive en el perfil (`lib/event-types/*`), no en cada ruta.
- Se conservan los contadores de uso (`aiUsage`) y los límites de spec 07.

---

## Fase B · Lanzamiento de XV años

Al terminar la Fase B se puede vender un XV completo: diseño, demo, landing, precio y canal de crecimiento.

### 41 — Capa de evento en el sistema de diseño: paletas curadas y motivos · M

**Objetivo.** Que un evento cambie de paleta y de motivo dentro de cada estilo madre sin perder elegancia.

**Incluye:**
- **Paletas como tokens por estilo**: 3 o 4 por evento y estilo, cada una con su "dorado decorativo" y su "dorado para texto" separados (contraste WCAG AA ≥ 4.5:1 en texto; el reporte documenta que pasar a `#7f6128` sobre crema da 5.35:1).
- **Selector de paleta** en el editor, solo con opciones de una lista, sin selector de color libre.
- **Biblioteca de motivos**: un solo motivo por evento, diseñado una vez dentro del sistema y en line-art (para XV: corona fina, mariposa o estrella; nada de clip-art).
- **"Lista roja" escrita** en `lib/theme-system.md`: glitter, dorado espejo, personajes con licencia, clip-art, tipografía de cómic y más de 3 colores.
- **`prefers-reduced-motion`** en las animaciones de la invitación y nada de música que arranque sola sin un gesto del invitado (revisar `MusicConfig.autoplay`).

**Decisiones abiertas:** las paletas exactas se aprueban en canvas/Figma antes de codificar, igual que el rediseño del Clásico.

### 42 — XV años: diseños, campos propios y demo · L

> **Nota del 2026-11-30:** los cuatro templates de XV con sus pantallas y demos locales ya los cubren los specs 37 (Maison) y 38 (Gala, Romance y Celestial). Este spec queda para lo que falta: encender el perfil `xv`, las demos públicas en Firestore y la prueba de punta a punta con el editor (39).

**Objetivo.** Tener el primer producto nuevo vendible.

**Cambio de enfoque (sesión de diseño del 2026-11-29).** El usuario pidió que el XV tenga **templates propios**, no adaptaciones de los estilos de boda. Se diseñaron cuatro como prototipos HTML con las 16 secciones y vista de escritorio y móvil:

| Template | Estado | Prototipo | Identidad |
|---|---|---|---|
| **Maison** | Aprobado | https://claude.ai/artifact/4gVRzLH5RQ7p14SYFMXxRT | Editorial de lujo; blanco hueso y negro; Bodoni Moda + Manrope; foto a sangre; asimétrico |
| **Gala** | Aprobado | https://claude.ai/artifact/JXacifnDVgdSPAHqmpdaPD | Neo Deco; esmeralda y dorado mate; Italiana + Josefin Sans; simétrico; ramas doradas de línea fina |
| **Romance** | Aprobado (v2, 2026-11-30) | https://claude.ai/artifact/P4N3LJRzrkoXtPSNqaTEZ2 | Papelería crema sobre rosa empolvado; Pinyon Script + Cormorant + EB Garamond; sello de lacre; R.S.V.P. |
| **Celestial** | Aprobado (v2, 2026-11-30) | https://claude.ai/artifact/6UnNj3rsoACGj2NitacAQj | Azul medianoche con estrellas tenues; Gilda Display + Jost; retratos circulares; itinerario en constelación |

**Orden recomendado:** lanzar con **Maison y Gala**. Romance y Celestial se rediseñaron en versión 2 (foto a sangre, retícula editorial, sin tarjetas ni círculos) y están pendientes de la opinión del usuario.

**Reglas de diseño que salieron de la sesión (obligatorias en la implementación):**
- **Portada:** el nombre, la fecha y el lugar se ven completos al abrir, en cualquier teléfono. La portada mide `100svh`, sin una altura mínima mayor que la pantalla. Probarla en alturas de 560, 667 y 844 px.
- **Fotos a sangre:**
  - en escritorio, unos 2800 px de ancho y calidad JPEG de 84 o más;
  - en móvil, un recorte vertical propio, nunca un horizontal recortado en vertical;
  - la clienta sube portada horizontal y vertical, o el operador define los recortes.
- **Una sola sesión de fotos por invitación**, con un tratamiento de color común. Nada de mezclar quinceañeras ni fotos que choquen con la paleta.
- **Efectos de entrada obligatorios** en todos los templates, iguales a los de las bodas actuales (`V2Reveal`/`V2Stagger` en `components/sections-v2/ui.tsx`): subir 22 px con fundido en 0.8 s, curva `[0.19, 1, 0.22, 1]`, cascada de 0.1-0.12 s, `once: true`, con un margen de unos -80 px antes de entrar a la pantalla; con "reducir movimiento" solo fundido. La portada entra al cargar.
- **Espaciado:**
  - secciones con 72 px en móvil y 120 px en escritorio;
  - de 36 a 48 px entre el título y el contenido;
  - no apilar tres secciones del mismo tono seguidas.
- **Ornamento mínimo.** No repetir el mismo motivo en cada título y no usar `clip-path` sobre bordes. Peso tipográfico máximo 600.
- **Secciones de XV (16):**
  - portada;
  - mensaje de la quinceañera;
  - cuenta regresiva;
  - la celebración (misa y recepción);
  - familia y padrinos;
  - itinerario;
  - corte de honor;
  - galería;
  - lugares;
  - vestimenta, con el color reservado para la quinceañera;
  - hospedaje;
  - nota sobre niños;
  - regalos (lluvia de sobres y mesa);
  - álbum de la noche;
  - confirmación con canción y alergias;
  - cierre.

**Incluye:**
- **Perfil `xv` completo y `enabled: true`.**
- **Templates de XV** `xv-maison` y `xv-gala` como componentes nuevos, a partir de los prototipos. Sus paletas son fijas: el ajuste de paleta del spec 41 aplica primero a los estilos de boda.
- **Campos propios del XV:**
  - corte de honor;
  - padrinos con roles típicos (velación, anillo, última muñeca, cojín…);
  - mensaje de la quinceañera;
  - itinerario sugerido (misa, recepción, vals, cambio de zapatilla, brindis, coreografía);
  - "lluvia de sobres" (reusa la cuenta bancaria de la mesa de regalos).
- **Canción sugerida en el RSVP**, opcional por evento. El campo `RSVPFormData.song` ya existe pero nunca se guarda.
- **Demo pública de XV** completa:
  - datos de prueba (`src/data/mockData.ts`);
  - imágenes en `public/assets/wedding-images/<id>`;
  - `DEMO_IDS` (`lib/analytics/demos.ts`) y los ids de demo de `WeddingTemplate.tsx:131-137`;
  - demo de aparta la fecha (`lib/save-the-date-demos.ts`).
- **Prueba de punta a punta:**
  - crear el XV gratis → invitados → WhatsApp → RSVP;
  - mesas → día del evento → check-in → álbum.

### 43 — Landing paraguas, /bodas y /xv-anos · L

**Prerrequisito:** spec 09 (reglas de Firestore) cerrado.

**Objetivo.** Que el sitio venda "invitaciones premium para tus celebraciones" sin perder lo que ya existe de bodas.

**Incluye:**
- **Home paraguas:**
  - H1 premium y neutral;
  - selector de evento como primer bloque, con Bodas primero y XV años después;
  - los eventos que aún no salen no se muestran (regla del reporte: no publicar landing sin template real).
- **Landings por evento:**
  - `/bodas`: el contenido de bodas que hoy vive en el home;
  - `/xv-anos`: demo, beneficios, galería de paletas, precios y FAQ propias.
- **SEO:**
  - `lib/site.ts` (`MARKETING_PAGES`, que hoy son todas "…para boda");
  - `sitemap.ts` y `robots.ts`;
  - `lib/seo-schema.ts` (`serviceType` por página);
  - metadata raíz y por idioma (`app/page.tsx`, `app/[locale]/layout.tsx`);
  - OG (`opengraph-image`, `twitter-image`, `lib/og-brand.tsx`).
- **Páginas existentes:**
  - `/disenos/[slug]`: filtro por evento ("¿Para qué tipo de boda es?" → evento);
  - `/preguntas-frecuentes`: FAQ por evento;
  - `/album-de-fotos`: "para tu evento";
  - `/wedding-planners`: "planners de eventos", con XV como segundo vertical;
  - aviso de privacidad;
  - `app/[locale]/demo`.
- **Contenido:** 2 a 4 guías SEO de XV (por ejemplo "cuándo mandar las invitaciones de XV", "qué lleva una invitación de XV"). Nada de páginas por ciudad generadas en masa (Google las sanciona como doorway pages).
- **Antes de escribir:** volumen de búsqueda por evento sacado de Google Keyword Planner.

**Decisiones abiertas:** si `/` conserva parte del contenido de bodas mientras XV no tenga tracción.

### 44 — Paquetes y precios por evento · M

**Objetivo.** Una sola escalera de planes (Esencial · Recepción · Lujo) con precio de referencia distinto por evento.

**Incluye:**
- **`PACKAGES` por `eventType`** en `lib/marketing-content.ts` (hoy: básico $1,100 y personalizado $1,400 solo para boda), con `PACKAGE_COMPARISON`, `ALBUM_PRICE` y FAQ.
- **`/paquetes`** con pestañas por evento.
- **Precios iniciales sugeridos para XV** (a validar con ventas): ~$790 / ~$1,290 / ~$1,890-2,400.
- **Regla:** en los eventos de ticket bajo se quitan funciones, no calidad de diseño.
- **Extras:**
  - entrega urgente en 48 h;
  - invitados adicionales;
  - cambios después de la entrega;
  - quitar el pie de marca (spec 45).
- **Política de cobro:** anticipo + resto al entregar solo en pedidos de $1,000 o más; en Esencial se cobra completo.

**Decisiones abiertas:**
- Precios definitivos.
- Si Esencial es lo mismo que la línea que se vende en Mercado Libre y Etsy.

### 45 — Pie "Invitación por Invyta" y bucle de referidos · S

**Objetivo.** Que cada invitación entregada venda la siguiente (una boda de 150 invitados llega a gente que pronto tendrá un XV o un bautizo).

**Incluye:**
- **Pie tipográfico discreto** en los 4 estilos, con UTM por evento (`utm_source=invitacion&utm_content={eventType}`), coherente con el núcleo de diseño.
- **CTA suave** "¿Tienes un evento?" en la confirmación del RSVP y en el álbum, que son los momentos de mayor atención.
- **Quitar el pie** como extra del plan Lujo: campo en el documento, que solo escribe el operador.
- **"¿Cómo nos conociste?"** en el onboarding, guardado en el documento y en la analítica.
- **El pie nunca aparece** en el modo hostess ni en pantallas operativas.

### 46 — Aliados con código de referido · M

**Objetivo.** Abrir el canal de planners de XV, fotógrafos, salones y tiendas de vestidos, que ven a la familia meses antes.

**Incluye:**
- **Colección de aliados**:
  - nombre, tipo, código y % de comisión (punto de partida: 15-25%);
  - un código se puede capturar al crear el evento o desde el operador;
  - el evento guarda el `partnerCode`.
- **Vista del operador:** eventos por aliado, estado de pago y comisión acumulada.
- **Landing `/aliados`** con explicación y contacto por WhatsApp.
- **Relación con spec 17:** un planner con cuenta puede ser también aliado; no se duplican cuentas.

**No incluye:** pagos automáticos a los aliados; se liquidan a mano.

---

## Fase C · Más eventos

Cada uno de estos specs reusa el motor (34-40), la capa de diseño (41), los precios (44) y la landing (43). **Lo que agrega cada uno:** perfil, paletas, campos propios, demo, landing y precios de ese evento.

### 47 — Bautizo (y primera comunión como variante) · M

- **Perfil:**
  - bebé o bebés como protagonistas;
  - papás como anfitriones;
  - padrinos;
  - parroquia y celebrante;
  - política "niños bienvenidos" por defecto.
- **Estilo base Clásico**, con un solo símbolo (cruz fina, paloma o gota) y paletas marfil y oro mate, lino y olivo, blanco y salvia.
- **Itinerario sugerido:** misa → recepción.
- **Hoteles y código de vestimenta** apagados por defecto.
- **Entregables:** demo, `/bautizo` y precios (~$590 / ~$990 / ~$1,590).
- **Decisión abierta:** si primera comunión es otro `eventType` o una variante del perfil de bautizo.

### 48 — Graduación individual · M

- **Perfil:**
  - graduado o graduada como protagonista;
  - escuela, generación y carrera;
  - ceremonia académica + fiesta;
  - pases limitados por invitado (reusa `selectedGuestTickets`).
- **Estilo base Moderno:**
  - foto a sangre;
  - año grande;
  - color institucional como único acento.
- **Entregables:** demo, `/graduacion` y precios.
- **Temporada:** lanzar antes de mayo a julio; confirmar con Google Trends.

### 49 — Baby shower: revelación de sexo y mesa de regalos protagonista · L

- **Perfil:**
  - papás como anfitriones;
  - el nombre del bebé es opcional;
  - un solo lugar;
  - sin mesas ni check-in por defecto.
- **Mesa de regalos protagonista:** botones a Amazon, Liverpool y Mercado Libre, arriba en la invitación.
- **Modo revelación (sorpresa):**
  - el resultado se guarda oculto y se revela en la ventana del día del evento (reusa `lib/eventDay.ts`);
  - opcionalmente, los invitados votan "niño / niña" en el RSVP.
- **Diseño:** paletas desaturadas (terracota, salvia, avena, azul polvo, malva) y flor prensada o acuarela suelta.
- **Precios:** ~$490 / ~$890, sin plan Lujo al inicio.
- **Va al final de la Fase C** por tener el ticket más bajo y la competencia gratis en la mesa de regalos.

---

## Fase D · Escala

### 50 — Estilo madre Deco (Template 05) · L

- **Uso:** el XV de fiesta y la graduación, con la tendencia Neodeco de Pinterest 2026.
- **Estructura:** sigue la misma estructura de secciones (`sections-v5`) y entra a todos los perfiles.
- **Diseño:** se aprueba en canvas antes de codificar.

### 51 — Graduación de generación (evento padre + sub-anfitriones) · XL

- **Objetivo:** venderle al comité de una generación: una plantilla común y un link por graduado, cada uno con su propia lista de invitados y sus pases.
- **El único cambio de fondo al motor:**
  - hoy un evento tiene un solo dueño y una sola lista de invitados;
  - aquí hace falta un evento padre (diseño, fecha y lugares compartidos) y eventos hijos (graduado, invitados, pases);
  - el check-in tiene que poder ser compartido en el auditorio.
- **Panel del comité:** alta de graduados, avance de cada uno y cobro por graduado o por paquete.
- **Prerrequisitos:** 48 en producción y al menos una conversación real con un comité.

### 52 — Captura guiada para el cliente · L

- **Objetivo:** pasar del servicio puro a "el cliente llena un formulario guiado y nosotros revisamos y publicamos". Se activa cuando el volumen supere unos 15-25 pedidos al mes, que es el tope estimado para un fundador solo.
- **Formulario por tipo de evento:** sale del perfil; reemplaza `CUESTIONARIO-CLIENTE.md`.
- **Flujo:** fotos, textos, padrinos, lugares y paleta → borrador en el panel → revisión del operador → entrega.

---

## Transversal

| Spec | Por qué importa para multievento | Cuándo |
|---|---|---|
| **09 — Reglas de Firestore** (pendiente) | Hoy cualquiera puede escribir en `weddings`, `guests`, `tables`, `tableSeats`, `venueFixtures`, `rsvp`, `activityLog` y `analytics`. Con anuncios pagados y más eventos, el riesgo sube. | Antes del spec 43 |
| Bug `rsvp` vs `rsvps` | Las reglas usan `rsvp` y `services/rsvpService.ts` usa `rsvps`. | Dentro del 09 |
| Pruebas visuales de regresión | Capturas de las bodas demo antes de la Fase A y comparación después de cada spec (34-42). | Inicio de la Fase A |

## Lo que no cambia

- Colecciones, campo `weddingId`, índices y rutas de API `[weddingId]` (decisión de arquitectura 1).
- La lógica de invitados, mesas, asientos, RSVP, día del evento, check-in y álbum; ya es neutral en cuanto al tipo de evento.
- Los cuatro estilos madre existentes; se extienden, no se reemplazan.
- El panel sigue solo en español.
- Las ventas en Mercado Libre y Etsy son operación, no código. Si se decide que el plan Esencial es la misma línea de Mercado Libre, el operador la crea con las herramientas normales.

## Riesgos principales

1. **Romper bodas existentes o links ya enviados.** Se mitiga con el adaptador de identidad, `eventType` ausente = boda, redirecciones permanentes y pruebas visuales en cada spec de la Fase A.
2. **QR impresos con `/wedding/`.** Las bodas conservan `/wedding/`, así que sus QR no cambian. El escaneo debe aceptar además los segmentos nuevos (spec 35).
3. **El editor de 2,965 líneas.** El spec 39 es el más propenso a regresiones. Se recomienda partirlo en componentes por pestaña como parte del mismo spec.
4. **Diluir el premium.** La lista roja y las paletas curadas (spec 41) son el freno. Ningún evento sale sin demo real (regla del reporte).
5. **Tiempo antes de vender.** La Fase A no se ve desde fuera. Mientras tanto, Mercado Libre y Etsy siguen siendo el canal para medir la demanda.
