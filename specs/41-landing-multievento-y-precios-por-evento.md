# 41 — Landing multievento: home paraguas, páginas por evento y precios por evento

**Estado:** Implemented
**Depende de:** SPEC 10 (SEO), SPEC 11 (analítica de embudo), SPEC 16 (cuenta gratis y mesas), SPEC 26 (landing v4 y paquetes), SPEC 29 y 30 (álbum de fotos), SPEC 34 (motor multievento), SPEC 35 (links por tipo), SPEC 37 y 38 (templates de XV), SPEC 40 (evento de empresa)
**Fecha:** 2026-12-08

## Objetivo

Convertir el sitio de marketing, que hoy es solo de bodas, en un sitio multievento: una home con una sola promesa de marca y selector Boda / XV años, páginas `/bodas`, `/xv-anos` y `/eventos`, y precios por evento en `/paquetes`, con el sistema visual de la propuesta v2.

## Contexto

- **Diseño aprobado.** Canvas "Landing multievento v2": https://claude.ai/artifact/YW7jkbxsKDKWP8BVefyXUq. Es la fuente de verdad visual y de copy, igual que el artefacto del spec 26. Tiene la Home (escritorio y celular), `/xv-anos` (escritorio y celular), `/paquetes` y `/eventos`. **`/bodas` todavía no está diseñada**: es el primer paso de este spec.
- **Por qué se rehízo la v1.** La primera propuesta (https://claude.ai/artifact/EW1pXaXgBW75hZxQ3Kxpns) se rechazó por cinco razones:
  - **H1 con inventario:** "para bodas, XV y empresa" es la misma frase de MyWedDay, Fiestly y MuDiX.
  - **Públicos mezclados:** tres tarjetas iguales para compras B2C y B2B.
  - **Look genérico:** se veía como una página de software.
  - **Logística primero:** el plazo y el pago aparecían antes de que la persona quisiera la invitación.
  - **Precios repetidos** en tres lugares.
- **Estado del código (revisado el 2026-12-08):**
  - **La home es solo de bodas.** `app/page.tsx` renderiza `components/LandingPage.tsx`. Orden: StructuredData, Nav, Hero, PriceStrip, TrustSection, DesignGallery, GuestJourney, AlbumBanner, PersonalizadoSection, Packages, MesasSection, FAQ, FinalCta, PlannerCta, Footer y StickyCtaBar.
  - **Contenido en `lib/marketing-content.ts`:** `DESIGNS` (slug como unión cerrada de los 4 de boda), `LANDING_DESIGNS`, `PACKAGES` (`price: 1100 | 1400` literal), `PAYMENT`, `RESPONSE_TIME`, `PACKAGE_COMPARISON`, `FAQ_ITEMS` (con `getFaq` por texto exacto), `LANDING_FAQ_QUESTIONS` y `ALBUM_PRICE = { withInvitation: 399, standalone: 499 }`.
  - **WhatsApp en `lib/contact.ts`:** `QUOTE_WHATSAPP_MESSAGE` dice "mi invitación de boda" y lo usan el Nav, el hero, el cierre y la barra móvil.
  - **Marca en `lib/brand.ts`:** Fraunces y Manrope (variables de `app/layout.tsx`, aplicadas con estilos en línea) y terracota `#C6663C` / `#AE5730`. Los componentes usan hex arbitrarios (`text-[#AE5730]`, `bg-[#FBF7F1]`).
  - **Shell compartido:** `components/marketing/PageShell.tsx` monta `Nav` y `Footer` de `components/landing/` en todas las páginas de marketing.
  - **SEO:**
    - `lib/site.ts`: `NON_LOCALIZED_PATHS` y `MARKETING_PAGES`, que alimentan `sitemap.ts` y el alcance de la analítica.
    - `lib/seo-schema.ts`: `packagesSchema` dice "Invitación digital de boda".
    - `lib/og-brand.tsx`: textos de boda fijos.
  - **Analítica:**
    - `lib/analytics/section-tracking.ts` mide cada `section[id]`.
    - `lib/analytics/click-tracking.ts` solo acepta `data-track-package` = `basico | personalizado` (L22 y L32).
    - `lib/analytics/scope.ts` solo mide las rutas de `MARKETING_PAGES`.
  - **Demos que ya existen:**
    - XV: `/xv/xv-{maison|gala|romance|celestial}-demo`.
    - Eventos: `/evento/corporate-{pase|grabado|editorial|escritura}-demo`.
    - Los nombres y descripciones viven en `XV_TEMPLATE_OPTIONS` y `CORPORATE_TEMPLATE_OPTIONS` (`lib/admin-validation.ts`).
  - **No hay blog, guías ni MDX.**

## Avance de implementación (2026-12-09)

Rama `spec-41-landing-multievento-y-precios-por-evento` (sale de `spec-40-notaria-estado-de-mexico`, PR #116). El 2026-12-09 se actualizó con `main` (PR #117 a #119: plantilla Temporada, sus ajustes y su imagen al compartir), sin conflictos.

| Paso | Estado | Notas |
|---|---|---|
| 1. Ronda de diseño | Hecho | `/bodas` y ajustes aprobados en el canvas. Selector de diseños sin contenedor de color; foto de sillas (demo Clásico) en "Todo lo de tu boda". |
| 2. Contenido por evento | Hecho | 12 diseños, `EVENT_PACKAGES`, `fromPrice`, `faqFor`, álbum a $300, `QUOTE_MESSAGES` y `PLANNER_MESSAGE`. |
| 3. Sistema visual y shell | Hecho | Fuentes en `app/layout.tsx`. Tokens `M`, `serif`, `sans` y `EVENT_THEME` en `lib/brand.ts`. Shell nuevo en `components/site/` (`SiteNav`, `SiteFooter`, `ui`, `sections`, `EventHero`, `QrMark`). Las demás páginas de marketing pasan al estilo nuevo. |
| 4. `/bodas` | Hecho | `components/pages/BodasPage.tsx`. |
| 5. Home paraguas | Hecho | `components/home/HomePage.tsx`. Se borraron `LandingPage.tsx` y 16 componentes de `components/landing/`; quedan `ui.tsx` y `PackagesComparison.tsx`. |
| 6. `/xv-anos` | Hecho | `components/pages/XvPage.tsx`. |
| 7. `/eventos` | Hecho | `components/pages/EventosPage.tsx`. `/evento/{id}` sigue respondiendo. |
| 8. `/paquetes` con pestañas | Hecho | `components/pages/PaquetesTabs.tsx`. `click-tracking.ts` y `events.ts` aceptan los `PackageId` nuevos. |
| 9. `/disenos/[slug]` multievento | Hecho | 12 páginas estáticas. |
| 10. Preguntas y textos por evento | Hecho | Las respuestas de `ALBUM_FAQ` no se tocaron porque también las muestra el panel; varias dicen "tu boda". |
| 11. Guías de XV | Hecho | `lib/guides.ts` y `app/guias/[slug]/page.tsx`. |
| 12. SEO | Hecho | Metadatos, `packagesSchema(event)`, sitemap e imágenes OG por página (Cormorant en `app/_fonts`). |
| 13. Documentación | Hecho | `docs/BRAND-FOUNDATIONS.md`: promesa multievento, arquitectura de la landing, públicos y mensajes por evento, precios por evento, álbum a $300, anticipo en todos los eventos y sistema visual (sección 4 bis). |

**Verificado (2026-12-09):**
- `npm run build` termina sin errores de tipos ni de lint (41 páginas generadas), con el servidor local detenido.
- Las 24 páginas de marketing, a 390 px y a 1024 px en Chrome sin interfaz: sin desplazamiento horizontal, solo Cormorant Garamond e Instrument Sans, sin pesos mayores a 600, `h1` y JSON-LD esperados.
- Revisión visual de `/bodas`, `/xv-anos`, `/eventos` y `/paquetes` en escritorio y celular.
- Selector de la home, barra fija en celular, pestañas de `/paquetes` (`?evento=xv`) y `data-track-package` por paquete, probados en el navegador.
- Ajustes de la revisión: "Respuesta en menos de 1 h" sin la "h" sola en otra línea; las tarjetas de paquete dicen "$500 MXN de anticipo y el resto al recibirla" (faltaba "MXN").

**Observación, fuera de alcance:** las preguntas de `/paquetes` usan el acordeón de `components/marketing/FaqList` (tarjetas blancas), distinto del de `/bodas` y `/xv-anos`. Funciona y respeta tipografía y colores; unificarlo queda para otra iteración.

## Precios y paquetes (decididos por el usuario el 2026-12-08)

| Evento | Paquete | Precio | Incluye |
|---|---|---|---|
| Bodas | Básico | $1,100 MXN | Sin cambios (spec 26). |
| Bodas | Personalizado | $1,400 MXN | Sin cambios (spec 26). |
| XV años | Esencial | $1,100 MXN | Todo lo que hoy hace un XV: todas las secciones, link con el nombre de cada invitado, confirmación, panel (dashboard, lista, Excel), mesas, aparta la fecha en el mismo link, pase QR y check-in. |
| XV años | Con álbum | $1,400 MXN | Todo lo de Esencial más el álbum de fotos de la noche. |
| Eventos | Invitación para eventos | $950 MXN | Todo lo que hoy ofrece el spec 40: una de las 4 plantillas con logo y color, un link para todos, confirmación con datos y área, panel completo (dashboard, confirmaciones, lista, Excel, mesas), pase QR, check-in e inglés. |

- **Álbum de fotos:** extra de **$300 MXN** con cualquier invitación (antes $399). Sin invitación sigue en **$499 MXN**.
- **Cobro en todos los eventos:** $500 MXN de anticipo por transferencia y el resto al entregar, aunque el total sea menor a $1,000. Se descarta la regla del roadmap de cobrar completo los pedidos de menos de $1,000.

## Alcance

**Incluye:**

1. **Ronda de diseño (primer paso, antes de programar).** En el canvas v2:
   - **`/bodas`:** escritorio y celular, con el esqueleto de `/xv-anos`: hero con foto, selector de diseños, secciones propias, paquetes, preguntas y cierre. Orden fijo de diseños: **Moderno, Botánica Editorial, Jardín Editorial, Clásico**.
   - **Ajustes al canvas:**
     - Nav con Entrar y Planners.
     - Banner de wedding planners en la home.
     - Nombres "Esencial" y "Con álbum" en XV.
     - Álbum a $300.
     - Contenido completo del paquete de Eventos.
     - Franja de cuenta gratis en la home.
   - **Aprobación del usuario** antes del paso 2.
2. **Sistema visual nuevo en todo el sitio de marketing:**
   - **Tipografía y color:** Cormorant Garamond + Instrument Sans (peso máximo 600) y paleta marfil `#F6F2EB` / tinta `#1B1916`.
   - **Acento por evento:** salvia `#56624A` para bodas, vino `#8C3F52` para XV y grafito `#2F3A46` para eventos.
   - **Shell compartido:** cambian `Nav`, `Footer` y `PageShell`, así que también se actualizan `/disenos/*`, `/wedding-planners`, `/preguntas-frecuentes`, `/album-de-fotos`, `/aviso-de-privacidad` y `/paquetes`.
   - **Fuera del cambio:** el panel y las invitaciones no se tocan.
3. **Home paraguas (`/`):**
   - **Hero:** H1 "Invitaciones digitales que se sienten tuyas. Y tú sabes quién viene." y selector Boda / XV años. El selector cambia la foto, la demo, el texto, el precio y el mensaje de WhatsApp. Junto al selector va el enlace "Otro evento", que lleva a `/eventos`.
   - **Secciones, en orden:**
     - "Así la vive tu invitado", con las tres pantallas: portada, confirmación y pase QR.
     - Bandas de colección: Bodas y XV años.
     - Panel de confirmaciones.
     - Proceso.
     - Franja de Eventos.
     - Precios "desde".
     - Franja de cuenta gratis (mesas).
     - Preguntas.
     - Banner de wedding planners.
     - Cierre y pie de página.
   - **Celular:** barra fija con el botón del evento elegido.
4. **`/bodas`:** el contenido de bodas que hoy vive en la home, con el diseño aprobado en el paso 1.
   - **Se reutiliza lo que siga sirviendo:** `PackagesComparison`, `PersonalizadoSection` y `MesasSection`, restilizados.
   - **SEO:** conserva la keyword "Invitaciones digitales para boda" en el H1 y el title.
5. **`/xv-anos`:**
   - **Contenido:** hero, selector de los 4 diseños (Maison, Gala, Romance, Celestial), "Todo lo de tus XV", "La noche de tus XV" (pase, check-in, álbum), la sección de mesas, paquetes Esencial y Con álbum, preguntas de XV y cierre.
   - **SEO:** H1 y title con "Invitaciones digitales para XV años".
6. **`/eventos`:** página sobria para eventos generales y corporativos.
   - **Contenido:** hero, tipos de evento, las 4 plantillas, qué incluye, el paquete de $950 y el cierre con "Pide tu cotización".
   - **Navegación:** en el Nav va como puerta secundaria, separada.
7. **`/paquetes` con pestañas Bodas · XV años · Eventos:**
   - **Bodas:** conserva `PackagesComparison` (tabla en escritorio, selector en celular).
   - **XV y Eventos:** tarjetas.
   - **En las tres:** bloque de pago y extras (álbum $300, entrega urgente, cambios después de la entrega).
   - **Pestaña inicial** según `?evento=bodas|xv|eventos` (por defecto Bodas).
8. **`/disenos/[slug]` multievento:**
   - **Páginas nuevas:** las 4 de XV (`maison`, `gala`, `romance`, `celestial`) y las 4 de eventos (`pase-de-acceso`, `grabado`, `editorial`, `escritura`), con su demo.
   - **Navegación:** breadcrumb y "otros diseños" filtrados por evento.
9. **Preguntas por evento:**
   - **`/preguntas-frecuentes`:** con grupos Bodas · XV años · Eventos.
   - **En cada página:** las preguntas de su evento, con `FAQPage` en JSON-LD.
10. **Textos "para tu evento":** `/album-de-fotos`, `/wedding-planners` ("planners de eventos", con XV como segundo vertical) y el aviso de privacidad dejan de decir solo boda.
11. **Guías SEO de XV en `/guias/[slug]`:**
    - **Las tres guías:**
      - `que-lleva-una-invitacion-de-xv-anos`
      - `cuando-mandar-las-invitaciones-de-xv`
      - `invitacion-digital-o-impresa-para-xv`
    - **Formato:** contenido en TypeScript, sin MDX.
    - **Enlaces:** desde `/xv-anos`.
12. **SEO y metadatos:**
    - Title y description por página.
    - `MARKETING_PAGES` y `NON_LOCALIZED_PATHS` con las rutas nuevas.
    - `packagesSchema` con ofertas por evento y `serviceType` por página.
    - `organizationSchema` neutral.
    - Imagen OG propia para `/`, `/bodas`, `/xv-anos` y `/eventos`.
13. **WhatsApp y analítica por evento:**
    - **Mensajes de cotización** por evento en `lib/contact.ts`.
    - **`data-track-package`** acepta los paquetes nuevos.
    - **Ids de sección** definidos más abajo.

**No incluye:**

- Bautizo, graduación y baby shower. No aparecen hasta tener template y demo.
- Cambios en el panel, el editor, las invitaciones o la cuenta gratis (crear eventos de empresa sigue siendo solo del operador).
- Cambios en lo que hace cada producto. Este spec solo cambia cómo se vende.
- Que el álbum a $300 se cobre distinto en el panel de ventas del álbum (`AlbumSalesPanel`, `NewXvEventForm`, `OperatorTools`). Solo cambia la constante y el texto.
- Traducción del sitio de marketing al inglés.
- Testimonios, reseñas o "Quién está detrás".
- Pasarela de pago, autoservicio de compra o facturación.
- Páginas por ciudad.
- Volumen de búsqueda con Keyword Planner (las guías se escriben con los temas acordados).

## Modelo de datos

No hay cambios en Firestore ni en `src/types`. Todo es contenido de marketing.

**`lib/marketing-content.ts`:**

```ts
export type MarketingEvent = 'bodas' | 'xv' | 'eventos';

// DesignContent gana el evento; el slug deja de ser la unión cerrada de boda.
export interface DesignContent {
  slug: string;                 // 'moderno', 'maison', 'grabado'…
  event: MarketingEvent;
  templateId: string;           // 'template-02', 'xv-maison', 'corporate-grabado'
  // …campos actuales sin cambios (name, h1, tagline, audience, badge, lead, demoHref, image…)
}

// Orden de bodas en toda la UI: moderno, botanica-editorial, jardin-editorial, clasico.
export const DESIGN_ORDER: Record<MarketingEvent, string[]>;
export function designsFor(event: MarketingEvent): DesignContent[];

// Paquetes por evento. PACKAGES (bodas) queda igual para no romper PACKAGE_COMPARISON ni el JSON-LD.
export type PackageId = 'basico' | 'personalizado' | 'xv-esencial' | 'xv-album' | 'eventos';
export interface EventPackage {
  id: PackageId;
  event: MarketingEvent;
  name: string;                 // 'Esencial', 'Con álbum', 'Invitación para eventos'
  price: number;                // 1100, 1400, 950
  tagline: string;
  includes: string[];
  forWho: string;               // descripción del Offer en JSON-LD
  recommended?: boolean;
}
export const EVENT_PACKAGES: EventPackage[];
export function packagesFor(event: MarketingEvent): EventPackage[];
export function fromPrice(event: MarketingEvent): number; // 1100, 1100, 950

export const ALBUM_PRICE = { withInvitation: 300, standalone: 499 } as const;

// FAQ: cada pregunta gana evento; las de bodas actuales quedan con event: 'bodas' o 'todos'.
export interface FaqItem { question: string; answer: string; group: string; event?: MarketingEvent | 'todos' }
```

- **Las imágenes de XV y eventos** usan las capturas 640×1385 del canvas, guardadas en `public/assets/landing/` como `xv-{slug}.jpg` y `eventos-{slug}.jpg`.
- **Fotos de las sesiones de demo:** vienen de `public/assets/wedding-images/xv-*-demo/` y `template-04-demo/`. No se usan fotos de clientes reales ni de `friends-test`.

**`lib/contact.ts`:**

```ts
export const QUOTE_MESSAGES: Record<MarketingEvent, string> = {
  bodas: 'Hola! Quiero cotizar mi invitación de boda con Invyta.',  // = QUOTE_WHATSAPP_MESSAGE actual
  xv: 'Hola! Quiero cotizar la invitación de mis XV años con Invyta.',
  eventos: 'Hola! Quiero cotizar una invitación para un evento con Invyta.',
};
```

**`lib/guides.ts`** (nuevo): `Guide { slug, title, description, h1, sections: { heading, paragraphs[] }[], relatedEvent: 'xv' }` y `GUIDES`.

**Ids de sección (analítica, spec 11):**

- **Home:** `inicio`, `experiencia-invitado`, `bodas`, `xv`, `panel`, `proceso`, `eventos`, `precios`, `cuenta-gratis`, `faq`, `planners`, `contacto`.
- **`/bodas`:** se conservan los ids actuales que sigan existiendo (`inicio`, `disenos`, `paquetes`, `personalizado`, `mesas`, `faq`, `contacto`, `planners`).
- **`/xv-anos` y `/eventos`:** `inicio`, `disenos`, `incluye`, `dia-del-evento` (solo XV), `mesas` (solo XV), `paquetes`, `faq`, `contacto`.

## Plan de implementación

Cada paso deja el sitio compilando y navegable.

1. **Ronda de diseño.**
   - **Qué se diseña:** `/bodas` (escritorio y celular) y los ajustes del Alcance, punto 1, en el canvas v2.
   - **Punto de control:** aprobación del usuario.
2. **Contenido por evento, sin cambiar la UI.**
   - **`lib/marketing-content.ts`:** `MarketingEvent`, `event` en `DESIGNS` con los 8 diseños nuevos, `DESIGN_ORDER`, `designsFor`, `EVENT_PACKAGES`, `packagesFor`, `fromPrice`, `ALBUM_PRICE.withInvitation = 300` y `event` en `FAQ_ITEMS` con las preguntas nuevas de XV y eventos. No se borra ni renombra ninguna pregunta existente, porque `getFaq` busca por texto exacto.
   - **`lib/contact.ts`:** `QUOTE_MESSAGES`.
   - **`LANDING_DESIGNS`:** pasa al orden Moderno, Botánica, Jardín, Clásico.
   - **Prueba:** `npm run build`. `/album-de-fotos` muestra $300. `/disenos/moderno` y las demás páginas de bodas cargan.
3. **Sistema visual y shell.**
   - **Fuentes:** Cormorant Garamond e Instrument Sans en `app/layout.tsx` (pesos 400–600).
   - **`lib/brand.ts`:** tokens nuevos, con acento por evento.
   - **Shell:** `Nav` (Bodas · XV años · Diseños · Precios · Planners · Preguntas | Eventos · Entrar + "Cotiza por WhatsApp"), `Footer` y `PageShell` restilizados.
   - **Animación:** entrada con reveal y cascada, respetando `prefers-reduced-motion`.
   - **Prueba:** todas las páginas de marketing actuales cargan con el shell nuevo a 1440, 1024 y 390 px, sin desplazamiento horizontal.
4. **`/bodas`.**
   - **Código:** `app/bodas/page.tsx` con el diseño del paso 1, que reutiliza y restiliza `PackagesComparison`, `PersonalizadoSection`, `MesasSection`, FAQ de bodas y `PlannerCta`.
   - **Registro:** `/bodas` en `NON_LOCALIZED_PATHS` y `MARKETING_PAGES`.
   - **Estado intermedio:** la home todavía es la landing actual.
5. **Home paraguas.**
   - **Código:** reescribir `components/LandingPage.tsx` con las secciones y los ids del Alcance.
   - **Selector Boda / XV** como componente cliente con estado local. Arranca en Boda.
   - **Barra móvil:** `StickyCtaBar` recibe el evento activo.
   - **Componentes que quedan sin uso:** se borran (`Hero`, `PriceStrip`, `TrustSection`, `DesignGallery`, `GuestJourney`, `AlbumBanner`, si no los usa `/bodas`).
6. **`/xv-anos`.**
   - **Código:** `app/xv-anos/page.tsx` con selector de diseños, secciones, mesas, paquetes de XV, preguntas de XV y enlaces a las guías.
7. **`/eventos`.**
   - **Código:** `app/eventos/page.tsx` con el diseño del canvas y el paquete de $950.
   - **Ruta:** no choca con `/[locale]/evento/[id]`; se verifica que `/evento/{id}` siga resolviendo.
8. **`/paquetes` con pestañas.**
   - **Código:** pestañas Bodas · XV años · Eventos con `?evento=` y el bloque de pago y extras.
   - **Analítica:** `click-tracking.ts` acepta los `PackageId` nuevos.
9. **`/disenos/[slug]` multievento.**
   - **Código:** `generateStaticParams` con los 12 diseños, plantilla según `event`, breadcrumb (Bodas, XV años o Eventos) y "otros diseños" del mismo evento.
   - **Selectores:** los de cada landing enlazan aquí.
10. **Preguntas y textos por evento.**
    - **Preguntas:** `/preguntas-frecuentes` agrupada por evento.
    - **Textos:** `/album-de-fotos`, `/wedding-planners` y el aviso de privacidad con textos para cualquier evento.
11. **Guías de XV.**
    - **Código:** `lib/guides.ts`, `app/guias/[slug]/page.tsx` con `Article` en JSON-LD, y las 3 guías escritas.
    - **Registro:** rutas en `MARKETING_PAGES`.
12. **SEO.**
    - **Metadatos:** title y description por página.
    - **JSON-LD:** `packagesSchema(event)` con ofertas de `EVENT_PACKAGES` y `serviceType` por página, `organizationSchema` neutral.
    - **Imágenes OG:** `brandOg({ eyebrow, headline })` parametrizado y `opengraph-image` propio en `/bodas`, `/xv-anos` y `/eventos`.
    - **Sitemap:** se revisa.
13. **Documentación.** `docs/BRAND-FOUNDATIONS.md`: promesa multievento, tipografía y colores nuevos, precios por evento, álbum a $300 y anticipo en todos los eventos.

## Criterios de aceptación

**Diseño y sistema visual:**
- [x] `/bodas` está diseñada y aprobada en el canvas antes de programarla.
- [x] Ninguna página de marketing usa Fraunces, Manrope ni terracota. Todas usan Cormorant Garamond e Instrument Sans, con peso máximo 600.
- [x] El panel y las invitaciones se ven igual que antes.
- [x] En toda la UI, los diseños de boda aparecen en el orden Moderno, Botánica Editorial, Jardín Editorial, Clásico.
- [x] Todos los celulares de las maquetas muestran la portada completa de la invitación, con proporción 640:1385 y sin recortar el recuadro del hero.

**Home:**
- [x] El `<h1>` de `/` es "Invitaciones digitales que se sienten tuyas. Y tú sabes quién viene."
- [x] El selector cambia entre Boda y XV años la foto del hero, la captura del celular, el texto, el precio y el mensaje de WhatsApp.
- [x] "Otro evento" lleva a `/eventos`.
- [x] La home tiene las secciones con estos ids, en este orden: `inicio`, `experiencia-invitado`, `bodas`, `xv`, `panel`, `proceso`, `eventos`, `precios`, `cuenta-gratis`, `faq`, `planners`, `contacto`.
- [x] El banner de wedding planners está en la home y su botón usa el mensaje de planners.
- [x] La franja de cuenta gratis lleva a `/login?mode=signup`.
- [x] Por debajo de 768 px, la barra fija aparece al pasar el hero y su botón usa el mensaje del evento elegido.

**Páginas por evento:**
- [x] `/bodas` tiene en su `<h1>` "Invitaciones digitales para boda" y muestra Básico $1,100 y Personalizado $1,400.
- [x] `/xv-anos` tiene en su `<h1>` "Invitaciones digitales para XV años", su selector cambia entre los 4 diseños y muestra Esencial $1,100 y Con álbum $1,400.
- [x] `/eventos` muestra las 4 plantillas, el paquete de $950 y el botón "Pide tu cotización".
- [x] `/evento/corporate-grabado-demo` sigue abriendo la invitación.
- [x] `/bodas` y `/xv-anos` tienen la sección de mesas con enlace a la cuenta gratis.
- [x] `/xv-anos` enlaza a las 3 guías, y cada guía carga en `/guias/{slug}` con su JSON-LD `Article`.

**Precios:**
- [x] `/paquetes` tiene pestañas Bodas, XV años y Eventos, y `?evento=xv` abre la de XV.
- [x] En las tres pestañas aparece "$500 MXN de anticipo y el resto al recibirla".
- [x] El álbum de fotos dice $300 MXN con invitación en `/paquetes` y `/album-de-fotos`, y $499 sin invitación.
- [x] Los precios solo están escritos en `EVENT_PACKAGES`, `PACKAGES` y `ALBUM_PRICE`.
- [x] El JSON-LD de `/paquetes` expone las ofertas de los tres eventos.
- [x] Los clics en los botones de cada paquete se etiquetan con su `PackageId` en `generate_lead`.

**Navegación, SEO y analítica:**
- [x] El Nav muestra Bodas, XV años, Diseños, Precios, Planners, Preguntas, Eventos (separado), Entrar y "Cotiza por WhatsApp", y cabe en una línea desde 1024 px.
- [x] `/disenos/maison`, `/disenos/grabado` y las demás páginas de diseño nuevas cargan con su demo y "otros diseños" del mismo evento.
- [x] `/preguntas-frecuentes` muestra grupos Bodas, XV años y Eventos.
- [x] `/album-de-fotos` y `/wedding-planners` ya no dicen solo "boda" en su `<h1>` y textos generales.
- [x] `/bodas`, `/xv-anos`, `/eventos`, `/guias/*` y las páginas de diseño nuevas están en `sitemap.xml` y generan `section_viewed` y `generate_lead`.
- [x] `/`, `/bodas`, `/xv-anos` y `/eventos` tienen title, description e imagen OG propios.
- [x] `npm run build` termina sin errores de tipos ni de lint nuevos.
- [x] A 390 px ninguna página de marketing tiene desplazamiento horizontal.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Una promesa de marca en la home y el evento como filtro | H1 con la lista de eventos (v1) | La v1 se rechazó: es la frase de toda la competencia y no escala. |
| Eventos como puerta secundaria llamada "Eventos" (generales y corporativos) | "Para empresas" al mismo nivel que bodas y XV | Pedido del usuario. Separa la compra B2B sin quitarle visibilidad. |
| Un solo spec | Dos specs (precios y landing) | Pedido del usuario. |
| `/bodas` rediseñada con el esqueleto de `/xv-anos`, diseñada primero en el canvas | Mover la landing actual tal cual | Pedido del usuario: que bodas no se vea distinta a la home y a XV. |
| Sistema visual nuevo en todo el sitio de marketing | Solo en las páginas nuevas | Pedido del usuario. El Nav y el Footer son compartidos; dos marcas a la vez se notarían. |
| Keyword por página: home neutra, "para boda" en `/bodas`, "para XV años" en `/xv-anos` | Mantener "para boda" en la home | Pedido del usuario. Revierte la decisión del spec 26 sobre el H1 de la home. |
| Nav con Entrar y Planners, y banner de planners en la home | Nav de la v2, sin ellos | Pedido del usuario: "es importante". |
| Orden de bodas Moderno, Botánica, Jardín, Clásico | Jardín primero (spec 26) | Pedido del usuario. |
| XV: Esencial $1,100 (todo) y Con álbum $1,400 | Escalera Esencial/Recepción/Lujo de $790 a $1,890 (roadmap 44) | Pedido del usuario. |
| Eventos: un paquete de $950 con todo lo del spec 40 | Dos paquetes de $1,500 y $2,200 | Pedido del usuario. |
| Álbum: extra de $300 con cualquier invitación; $499 sin invitación | $399 en bodas y +$300 en XV | Pedido del usuario: igualar. El precio sin invitación no cambia. |
| $500 de anticipo y el resto al entregar en todos los eventos | Cobro completo en pedidos de menos de $1,000 (roadmap 44) | Pedido del usuario. |
| Mesas gratis en la home (franja), `/bodas` y `/xv-anos` | Solo en `/bodas`; quitarla | Pedido del usuario. La cuenta gratis ya acepta XV. |
| `/disenos/[slug]` para XV y eventos | Solo demos directas | Pedido del usuario, y estaba en el roadmap 43. |
| 3 guías de XV en `/guias/[slug]` con contenido en TypeScript | MDX; 2 o 4 guías | Pedido del usuario. No hay MDX en el proyecto y 3 guías no justifican agregarlo. |
| `PACKAGES` de bodas queda igual y se agrega `EVENT_PACKAGES` | Reescribir `PACKAGES` para todos los eventos | `PACKAGE_COMPARISON`, `getPackage` y el JSON-LD dependen de `PACKAGES`; agregar es más seguro que reescribir. |
| No se borra ni renombra ninguna pregunta de `FAQ_ITEMS` | Reorganizar las preguntas | `getFaq(...)!` busca por texto exacto en 4 lugares (regla del spec 26). |
| El spec 09 (reglas de Firestore) no bloquea la publicación | Esperar al 09 | Pedido del usuario. Queda como riesgo. |
| Número 41 | 43 y 44 del roadmap | La numeración del roadmap ya no coincide (el 40 se usó para evento de empresa). Este spec reemplaza los 43 y 44 del roadmap. |

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Quitar "para boda" de la home puede bajar el posicionamiento orgánico de esa búsqueda. | La keyword pasa a `/bodas` (H1, title, JSON-LD) y la home enlaza a `/bodas` en el Nav y en la banda de bodas. Se compara el tráfico orgánico antes y después en Search Console. |
| El spec es grande: toca todo el sitio de marketing. | Cada paso deja el sitio funcionando. La home actual sigue viva hasta el paso 5, y `/bodas` existe antes de cambiarla. |
| Cambiar fuentes y colores del shell puede romper páginas que no se rediseñan (`/album-de-fotos` tiene estilos propios). | El paso 3 revisa cada página de marketing a 1440, 1024 y 390 px antes de seguir. |
| `/eventos` (marketing) y `/evento/{id}` (invitación) se parecen. | Son segmentos distintos. Hay un criterio que comprueba que la demo de empresa sigue abriendo. `/eventos` va en `NON_LOCALIZED_PATHS`. |
| Reglas de Firestore abiertas (spec 09) con más tráfico de anuncios. | El usuario decidió no bloquear. Queda pendiente en el roadmap. |
| Solo hay una sesión de fotos de boda de demo. | `/bodas` usa esa sesión y las capturas de los 4 diseños. Fotos nuevas, si se consiguen, se cambian sin tocar el código. |
| El álbum a $300 se muestra en marketing, pero el panel de ventas del álbum puede seguir calculando $399. | `AlbumSalesPanel`, `NewXvEventForm` y `OperatorTools` leen `ALBUM_PRICE`, así que heredan el cambio. Se revisa que el texto del panel cuadre. |
| Las capturas de XV y eventos son de 640×1385 y la de algunas bodas es más baja de resolución. | Se usan a su proporción real; si una se ve borrosa, se vuelve a capturar desde la demo. |

## Lo que **no** está en este spec

- Bautizo, graduación y baby shower.
- Cambios en el panel, las invitaciones, el editor o la cuenta gratis.
- Cambios en el cobro del álbum dentro del panel, más allá de la constante y el texto.
- Traducción del sitio de marketing al inglés.
- Testimonios, reseñas o "Quién está detrás".
- Pasarela de pago, autoservicio de compra o facturación.
- Páginas por ciudad.
- Reglas de Firestore (spec 09).

Cada uno de estos, si se decide hacer, va en su propio spec.
