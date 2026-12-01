# 38 — XV Gala, Romance y Celestial

**Estado:** Implemented
**Depende de:** SPEC 37 (base de XV y template Maison), SPEC 34 (`eventType`, `family`, identidad), SPEC 35 (ruta `/xv/`), SPEC 36 (`EventTypeProvider`), SPEC 27, 29/30, 32 y 33 (aparta la fecha, álbum, pase del día y QR de entrada)
**Fecha:** 2026-11-30

## Objetivo

Que los tres templates de XV que faltan (**Gala**, **Romance** y **Celestial**) funcionen como Maison: invitación con sus secciones, en escritorio y en móvil, más sus 5 pantallas propias y una demo cada uno. Se construyen sobre la base del spec 37 y en este orden: Gala primero, que ya está aprobado; Romance y Celestial, cada uno después de su ronda de diseño. **Las bodas y Maison no cambian.**

## Regla de oro

| Garantía | Cómo se cumple |
|---|---|
| Las bodas quedan igual | Todo lo nuevo vive en componentes de XV. En las pantallas compartidas, la rama de XV ya existe desde el spec 37; aquí solo deja de estar escrita para Maison y pasa a un registro de templates de XV. El código de boda no se toca. |
| Maison queda igual | El paso 2 mueve la base y extrae la lógica del RSVP. Antes de seguir, se compara Maison (texto visible y capturas) contra el commit del spec 37: cero diferencias. |
| Diseños únicos | Cada template lleva su propio diseño en todas sus pantallas (memoria del usuario). Se reutiliza la lógica, no el diseño. |
| Nada de Romance ni Celestial se programa sin aprobación | Cada uno tiene una ronda de diseño previa y se implementa solo con el visto bueno del usuario. |

## Contexto

Decisiones del usuario (2026-11-30):
- **Un solo spec** para los tres templates, con número **38**. El roadmap se recorre una posición a partir del editor: 38 → 39, 39 → 40… 51 → 52.
- **Nombres de las demos:** Maison sigue con **Valentina**; Gala es **Isabella**, Romance **Ximena** y Celestial **Regina**. Se evitaron Camila y Renata porque ya son demos de boda.
- **RSVP:** se extrae la lógica a un hook de XV (`useXvRsvp`) que usan los cuatro templates. `RSVPV2`, el de las bodas, no se toca.
- **Tarjeta QR de Gala:** fondo marfil con detalles esmeralda y dorado mate, en lugar del esmeralda completo del diseño, que gasta mucha tinta.
- **Ritmo:** un template a la vez, con revisión del usuario al terminar cada uno.
- **Romance y Celestial:** antes de implementarlos hay una ronda de diseño. Yo audito la invitación y las pantallas contra Maison y Gala, publico la versión ajustada y el usuario la aprueba o la corrige. La ronda va dentro de este spec, justo antes de cada template.
- **Vistas previas:** las de Maison (`/dev/xv-maison/pase` y `/qr`) se generalizan a `/dev/xv/{template}/pase` y `/dev/xv/{template}/qr`, solo en desarrollo.

**Diseños de referencia:**

| Template | Invitación | Pantallas | Estado |
|---|---|---|---|
| Gala | https://claude.ai/artifact/JXacifnDVgdSPAHqmpdaPD (`scratchpad/xvg`) | https://claude.ai/artifact/Pibc8qNL4dBZdgpUq5APhz (`scratchpad/xvgs`) | Aprobado (con la tarjeta QR en marfil) |
| Romance | https://claude.ai/artifact/P4N3LJRzrkoXtPSNqaTEZ2 (`scratchpad/xvr/v3.html`) | https://claude.ai/artifact/9gfWmNUgm4Rznw4NgfQhrL (`scratchpad/xvrs`) | Aprobado tras la ronda de diseño (v3, demo Ximena) |
| Celestial | https://claude.ai/artifact/6UnNj3rsoACGj2NitacAQj (`scratchpad/xvc/v3.html`) | https://claude.ai/artifact/RWVuV3RQs3PiNC1iJTnjrd (`scratchpad/xvcs`, v3) | Aprobado tras la ronda de diseño (v3, demo Regina; pase en boleto y tarjeta QR en papel perla) |

**Estado real del código (spec 37, commit `012bedb`):**
- **Base de XV, ya reutilizable:**
  - `XvDetails`, `rsvpConfirmation.song`, `hooks/useEventImages.ts` y `hooks/useEventImagesReady.ts`;
  - `lib/xv/sections.ts` (qué secciones tienen datos) y `components/xv/Reveal.tsx` (efectos de entrada);
  - la API de imágenes con slots y el álbum con respaldo para las demos de XV.
- **Maison:**
  - `components/templates/TemplateXvMaison.tsx` y `components/xv-maison/`: secciones, `RSVPMaison`, `copy.ts`, `maison.css` (generado con `scratchpad/spec37/port_css.py`), `maison-extra.css` y `screens/`;
  - la demo en `src/data/xvMaisonDemo.ts`.
- **Ramas de Maison en pantallas compartidas** (escritas para `'xv-maison'`):
  - en `components/WeddingTemplate.tsx`: el template, la demo de la bienvenida, la espera de fotos, el pie, el botón de música y su `className`;
  - `components/album/AlbumFab.tsx`;
  - `InvitationOverlay`, `SaveTheDate`, `EventDayPass` y `GuestAlbum`;
  - en `app/api/album/[weddingId]/route.ts`: `albumThemeId`;
  - en `components/admin/album/AlbumQrCard.tsx`: `downloadAlbumQr`;
  - en `app/[locale]/admin/panel/[weddingId]/photos/page.tsx`: `qrTemplate`.
- **Lecciones del spec 37 que aplican a los nuevos templates:**
  - El `body` del sitio tiene `overflow-x: hidden`: barras con `position: fixed`, no `sticky`.
  - Tailwind define `.grid`, `.table`, etc.: hay que neutralizar esas clases bajo la raíz del template.
  - La carga espera la portada y la foto de bienvenida.
  - En la demo, la bienvenida se pinta desde el primer render y se cierra con un desvanecido.
  - La raíz de las pantallas no debe heredar `position` ni `--vh` del prototipo.

## Alcance

### A. Base compartida de XV (antes de Gala)

1. **Registro de templates de XV** en `components/xv/registry.ts`. Para cada `template.id` (`xv-maison`, `xv-gala`, `xv-romance`, `xv-celestial`) guarda:

   ```ts
   interface XvTemplateEntry {
     Template: ComponentType<{ overlayVisible: boolean }>;
     Welcome: ComponentType<WelcomeProps>;
     SaveTheDate: ComponentType<{ wedding: WeddingData; guestName: string | null }>;
     Album: ComponentType<AlbumScreenProps>;
     Pass: ComponentType<EventDayPassProps>;
     renderQrPng: (wedding, url, lang) => Promise<Blob>;
     openingImages: (images, wide) => (string | undefined)[];
     musicClassName: string;
   }
   export function getXvTemplate(templateId?: string | null): XvTemplateEntry | null;
   ```

   - Los componentes se cargan con `next/dynamic` (o `import()` en la tarjeta QR), para que una invitación solo descargue el código de su template.
   - Las ramas de las pantallas compartidas preguntan `getXvTemplate(templateId)` en lugar de comparar con `'xv-maison'`. Para una boda devuelve `null` y todo sigue igual.
2. **`hooks/useXvRsvp.ts`:** la lógica de `RSVPMaison` (cargar al invitado, modo demo, guardar con canción, analítica). `RSVPMaison` pasa a usarlo sin cambiar lo que pinta, y cada template nuevo solo pinta su formulario.
3. **Vistas previas generalizadas:** `app/[locale]/dev/xv/[template]/pase` y `/qr`, con 404 fuera de desarrollo. Se borran las de `/dev/xv-maison/`.
4. **Puerto de CSS genérico:** `port_css.py` acepta el prototipo, la raíz y la salida. Así genera `gala.css`, `romance.css` y `celestial.css` con la misma regla: todo bajo `.xvg-*`, `.xvr-*` y `.xvc-*`.

### B. Por cada template (Gala, luego Romance, luego Celestial)

| Pieza | Gala (`xv-gala`) | Romance (`xv-romance`) | Celestial (`xv-celestial`) |
|---|---|---|---|
| Carpeta | `components/xv-gala/` | `components/xv-romance/` | `components/xv-celestial/` |
| Template | `components/templates/TemplateXvGala.tsx` | `TemplateXvRomance.tsx` | `TemplateXvCelestial.tsx` |
| Fuentes (`next/font`, `preload: false`) | Italiana + Josefin Sans | las del prototipo aprobado tras su ronda | las del prototipo aprobado tras su ronda |
| Demo | `xv-gala-demo`, Isabella | `xv-romance-demo`, Ximena | `xv-celestial-demo`, Regina |
| Fotos de la demo | sesión del prototipo Gala (`scratchpad/xvg/img`) | sesión de Romance (`scratchpad/xvr/img`) | sesión de Celestial (`scratchpad/xvc/img`) |
| Tarjeta QR | marfil con detalles esmeralda y dorado mate | según su diseño aprobado | según su diseño aprobado |

Cada template incluye:
- **Invitación:** sus secciones fieles al prototipo, con las reglas de visibilidad de `lib/xv/sections.ts`: una sección sin datos no se muestra, y una sin foto usa su variante sin foto.
- **Formulario de confirmación propio**, sobre `useXvRsvp`.
- **Sus 5 pantallas:** bienvenida con su propio cierre, aparta la fecha, álbum en sus 3 fases, pase del día y tarjeta QR.
- **Textos fijos** en `components/xv-{nombre}/copy.ts`, en español e inglés.
- **Efectos de entrada** con `XvReveal`/`XvEnter`, peso tipográfico máximo de 600 y la portada en `100svh`, con el nombre, la fecha y el lugar visibles en pantallas de 560, 667 y 844 px de alto.
- **Demo:**
  - mock en `src/data/xv{Nombre}Demo.ts`;
  - fotos con nombre (los mismos 11 slots de Maison) en `public/assets/wedding-images/xv-{nombre}-demo/`;
  - registro en `DEMO_IDS`, en `mockWeddings` y en la lista de demos de `WeddingTemplate`.
  - El contenido es el de Maison (fecha, lugares, familia, itinerario) con su nombre y su paleta. Los textos cambian donde el prototipo los cambia.

### C. Rondas de diseño de Romance y Celestial (antes de implementar cada uno)

- **Auditoría:** reviso la invitación v2 y las pantallas contra Maison y Gala: calidad premium, fotos de una sola sesión, espaciado (72 y 120 px), tipografía, portada en móvil y efectos de entrada.
- **Publicación:** subo la versión ajustada en el mismo link de cada artifact, con un resumen de los cambios.
- **Aprobación:** el usuario aprueba o corrige. **Sin aprobación no se implementa.** Si el usuario pide más cambios, se repite la ronda.

### Fuera de alcance

- El editor del panel para XV (ahora spec 39).
- La landing `/xv-anos` y los precios.
- Encender el XV para el público, que sigue con `enabled: false`.
- Los documentos de las demos en Firestore de producción.
- Paletas configurables.
- La selección del template por parte de la clienta, que llega con el editor.

## Modelo de datos

**Sin datos nuevos.** Se reutilizan `XvDetails`, `family`, los slots de fotos y `rsvpConfirmation.song` del spec 37. Solo se agregan tres valores posibles de `template.id`: `'xv-gala'`, `'xv-romance'` y `'xv-celestial'`.

## Plan de implementación

Cada paso deja el proyecto compilando, las bodas iguales y Maison igual.

0. **Roadmap:**
   - Renumerar `specs/ROADMAP-multievento.md`: este spec es el 38, el editor pasa al 39… y el último al 52.
   - Actualizar las menciones del "spec 38 = editor" en el spec 37 y en el roadmap.
   - Registrar el estado de cada template.
1. **Línea base:** texto visible de las demos de boda (la lista del spec 37) y de Maison (invitación, aparta la fecha y álbum en sus 3 fases), más capturas de Maison.
2. **Base compartida** (alcance A):
   - registro, `useXvRsvp`, ramas compartidas que pasan por `getXvTemplate`;
   - vistas previas generalizadas y puerto de CSS genérico.
   - **Prueba:** el texto de las bodas y de Maison es idéntico a la línea base, y las capturas de Maison coinciden (las diferencias de animación se revisan a ojo, como en el spec 37).
3. **Gala:**
   - fuentes, CSS portado, textos, secciones, formulario, 5 pantallas (con la tarjeta QR en marfil) y la demo de Isabella;
   - revisión en Chrome en escritorio y en móvil (contenedor de 390 px), con las vistas previas del pase y de la tarjeta QR.
4. **Punto de control:** el usuario revisa Gala. Se aplican sus correcciones antes de seguir.
5. **Ronda de diseño de Romance** (alcance C) → aprobación del usuario.
6. **Romance:** igual que el paso 3, con lo aprobado y la demo de Ximena.
7. **Punto de control:** el usuario revisa Romance.
8. **Ronda de diseño de Celestial** → aprobación.
9. **Celestial:** igual que el paso 3, con la demo de Regina.
10. **Punto de control:** el usuario revisa Celestial.
11. **Regresión final:** `tsc`, `lint` y `build`; texto de las bodas y de Maison contra la línea base; recorrido de las 4 demos de XV (invitación, bienvenida, aparta la fecha, álbum en 3 fases, pase y tarjeta QR).

## Criterios de aceptación

**Bodas y Maison (no afectación):**
- [ ] El texto visible de las demos de boda (invitación, aparta la fecha y álbum) es idéntico a la línea base.
- [ ] El texto visible de Maison (invitación, aparta la fecha y álbum en 3 fases) es idéntico a la línea base, y sus capturas solo difieren por animaciones.
- [ ] La confirmación de Maison sigue guardando igual (modo demo y con invitado), ahora con `useXvRsvp`.
- [ ] Ningún archivo de `components/sections*`, `components/templates/Template0*.tsx` ni `RSVPV2.tsx` cambió.
- [ ] `tsc`, `lint` y `build` pasan.

**Por cada template (Gala, Romance y Celestial):**
- [ ] `/xv/xv-{nombre}-demo` abre con su bienvenida desde el primer render; al cerrarla, la portada hace su entrada.
- [ ] La carga espera la portada y la foto de bienvenida.
- [ ] La invitación coincide con su prototipo aprobado, en escritorio (1440 px) y en móvil (390 px), con efectos de entrada y sin pesos tipográficos mayores de 600.
- [ ] La portada mide `100svh` y deja ver el nombre, la fecha y el lugar en pantallas de 560, 667 y 844 px de alto.
- [ ] El RSVP guarda alergias, canción y mensaje; la canción aparece en Confirmaciones.
- [ ] Aparta la fecha, el álbum en sus 3 fases (`?preview-phase`), el pase (`/dev/xv/{nombre}/pase`) y la tarjeta QR (`/dev/xv/{nombre}/qr`) coinciden con sus diseños aprobados.
- [ ] La tarjeta QR de Gala es marfil con detalles esmeralda y dorado.
- [ ] `/en/xv/xv-{nombre}-demo` sale en inglés.
- [ ] Con un mock mínimo (sin fotos con nombre, sin familia ni hoteles), la invitación se ve completa, sin huecos.
- [ ] El usuario dio su visto bueno en el punto de control.

**Rondas de diseño:**
- [ ] Romance y Celestial tienen su versión ajustada publicada y aprobada por el usuario antes de implementarse.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Un solo spec para los tres | Un spec por template (37b-d) | Decisión del usuario. Los puntos de control dentro del spec mantienen la revisión de uno en uno. |
| Número 38 y recorrer el roadmap | Usar 37b para no renumerar | Decisión del usuario. Numeración secuencial. |
| Nombres distintos: Isabella, Ximena y Regina | Valentina en las 4 demos | Decisión del usuario. En la landing se verán como clientas distintas. |
| `useXvRsvp` compartido por los 4 templates de XV | Copiar la lógica en cada template | Decisión del usuario. Un solo guardado que mantener; las bodas siguen con `RSVPV2`. |
| Tarjeta QR de Gala en marfil | Esmeralda completo, como en el diseño | Decisión del usuario. Se imprime bien y barato sin perder la identidad. |
| Uno a la vez, con revisión | Los tres y una sola revisión | Decisión del usuario. Lo que se corrija en Gala no se repite en los otros. |
| Ronda de diseño de Romance y Celestial dentro del spec | Cerrar los diseños antes de escribir el spec | Decisión del usuario. Gala avanza mientras tanto. |
| Yo audito y propongo; el usuario aprueba | El usuario da los comentarios primero | Decisión del usuario. |
| Registro de templates de XV | Seguir sumando `if (templateId === …)` en cada pantalla | Con 4 templates, cada pantalla compartida tendría 4 ramas. El registro deja una sola pregunta por pantalla. |
| Carga diferida de cada template | Importar los 4 en `WeddingTemplate` | Una boda o un XV no descargan el código de los demás templates. |
| Vistas previas `/dev/xv/{template}/…` | Una carpeta por template | Una sola página para los 4, solo en desarrollo. |

## Riesgos

1. **Mover Maison al registro cambia algo visible.** La prueba del paso 2 compara el texto y las capturas de Maison contra la línea base antes de empezar Gala.
2. **La carga diferida retrasa la bienvenida** (aparecería la carga y luego un instante sin nada). La pantalla de carga se mantiene hasta que el componente del template y sus fotos están listos.
3. **Las rondas de diseño se alargan.** Romance y Celestial quedan detenidos sin afectar a Gala; el spec se puede cerrar por partes si el usuario lo decide.
4. **Peso del repositorio.** Tres demos más suman unos 15 MB de fotos. Se comprimen a calidad 84 y al ancho necesario.
5. **Clases de Tailwind en los prototipos nuevos** (`grid`, `table`, `hidden`, `container`…). Al portar cada CSS se revisan los nombres de clase y se neutralizan bajo la raíz del template.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 38-xv-gala-romance-celestial`.
2. Spec 39: el panel y el editor de XV, donde la clienta captura sus datos y elige uno de los 4 templates.

## Desviaciones durante la implementación

| Qué decía el spec | Qué se hizo | Por qué |
|---|---|---|
| Ronda de diseño de Romance sobre v2 | v3 aprobada: layouts centrados, banda de nota con foto, sello de lacre, efectos de entrada; la dama "Ximena Soto" pasa a Paulina Soto | Auditoría contra Maison y Gala; el nombre se repetía con la demo. |
| Ronda de diseño de Celestial sobre v2 | v3 aprobada: celebración en "dos cielos", itinerario en constelación, cuenta regresiva en anillos, pase en forma de boleto y tarjeta QR en papel perla; damas Andrea Soto y Sofía Lara | Siete secciones repetían la misma estructura que Romance; la tarjeta azul completa gastaba mucha tinta (mismo criterio que Gala). |
| (no previsto) | Bienvenida móvil de Gala, Romance y Celestial: foto en banda arriba y texto debajo, con el encuadre en la cara | En móvil el texto tapaba la cara o la foto se recortaba mal (revisión del usuario). |
| (no previsto) | La cuadrícula del álbum se acota a `.album-body` / `.alb-body` en Maison, Romance y Celestial | La regla `.grid` con columnas también caía sobre el selector del plano en el pase y lo apilaba. Corrige el pase de Maison. |
| Pie propio de cada template con "Invitación por Invyta" y "Privacidad" | Los XV terminan con la misma franja de Invyta que las bodas (fondo oscuro de cada diseño, `XV_FOOTER_BG`); el pie de cada template deja solo fecha y lugar. La franja ya no muestra "Privacidad", ni en XV ni en bodas | Pedido del usuario: el logotipo igual que en las bodas, una franja discreta. |
| Build en el repositorio | `next build` en una copia del proyecto (scratchpad) | El servidor de desarrollo del usuario usa `.next`; compilar ahí lo habría roto. |

Verificación final: `tsc` y `next lint` sin errores; `next build` correcto; texto de 22 páginas (bodas en es/en y Maison) igual a la línea base, salvo el selector del plano en el pase de Maison (corrección esperada). Tras la franja de Invyta, el pie de Maison y de las bodas cambia como se describe arriba.

