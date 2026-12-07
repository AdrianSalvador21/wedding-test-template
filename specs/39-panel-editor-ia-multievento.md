# 39 — Panel, editor e IA multievento (XV años)

**Estado:** Approved
**Depende de:** SPEC 34 (`eventType`, perfiles, `family`, identidad), SPEC 35 (links por tipo), SPEC 36 (textos por tipo), SPEC 37 y 38 (los 4 templates de XV), SPEC 07 (IA del editor), SPEC 16 y 22 (cuenta gratis y onboarding), SPEC 17 (cuentas de wedding planner)
**Fecha:** 2026-12-01

## Objetivo

Que crear, editar y operar un XV años desde el panel se sienta hecho para XV, con las ayudas de IA escribiendo para ese evento, sin cambiar en nada la experiencia de una boda ni la de un wedding planner, salvo el nuevo primer paso "¿Qué celebras?" al crear.

## Regla de oro

| Garantía | Cómo se cumple |
|---|---|
| La boda se ve y funciona igual | Toda etiqueta que hoy dice "boda", "pareja", "novia/novio" sale del perfil del tipo de evento; el perfil de boda guarda **exactamente** los textos de hoy. Las ramas nuevas se activan solo si `getEventType(doc) !== 'wedding'`. |
| El wedding planner ve lo mismo | No cambia ningún texto de planner ("wedding planner" se queda). Un planner puede tener XV entre sus eventos, pero sus pantallas no cambian. |
| Única diferencia visible para bodas | Crear un evento empieza con "¿Qué celebras?" (Boda preseleccionada); los botones dicen "Nuevo evento" / "Crear otro evento gratis". Al elegir Boda, el resto del flujo es idéntico al de hoy. |
| Comprobable | Línea base del texto visible del panel de una boda (operador, cuenta gratis, cuenta de pago y planner) antes de tocar código, y comparación al final de cada paso. |

## Contexto

Decisiones del usuario (2026-12-01):
- **Un solo spec** para el 39 (panel y editor) y el 40 (IA) del roadmap.
- **Primero se diseña:** ronda de diseño de los cambios visibles del panel (editor de XV, crear evento, inicio y tarjetas, confirmaciones y dashboard), con el **mismo sistema visual** del panel actual. Nada se programa sin aprobación.
- **Quién crea un XV:** el operador (también para clientes de planners) **y la cuenta gratis**. Se enciende el tipo `xv` (`lib/event-types/xv.ts`, hoy `enabled: false`).
- **Selector:** primer paso "¿Qué celebras?" con Boda y XV años, Boda preseleccionada. Desaparece "Nueva boda" como texto del botón.
- **Límite gratis:** 3 eventos en total por cuenta, sumando bodas y XV.
- **Fotos de la invitación:** fuera de este spec. Se cargan como hoy en las bodas (el operador las copia a `public/assets/wedding-images/{id}/`).
- **Pestañas del editor de XV:** Quinceañera · Familia y padrinos · Evento · Lugares · Cronograma · Hoteles · Regalos · Social · Niños. Se oculta "Lugares recomendados" (ningún template de XV lo muestra).
- **Template:** como en bodas. El operador elige uno de los 4 de XV al crear y en Ajustes; la cuenta gratis no tiene invitación ni editor (igual que una boda gratis) y queda `xv-maison` por defecto.
- **Inglés:** como en bodas. Con "Agregar inglés", los campos nuevos de XV piden su versión en inglés.
- **Canciones del RSVP:** columna "Canción" en Confirmaciones del XV, incluida al exportar.
- **Voz de la IA en XV:** la quinceañera en primera persona, como los textos de la invitación (spec 36).

**Estado real del código (revisión del 2026-12-01):**
- **Bloqueos:**
  - `app/api/auth/link-weddings/route.ts` no lee `eventType` ni `honorees`: un XV sale en el inicio con su id como título y su botón "Ver invitación" apunta a `/wedding/`.
  - `lib/admin-validation.ts` (`isTemplateId`) solo acepta template-01 a 04, así que la creación y el PATCH del operador rechazan `xv-*`. El GET de `[weddingId]` convierte un template desconocido en `template-01` y Ajustes muestra un XV como Clásico.
  - `POST /api/weddings/free` rechaza `xv` porque el tipo está apagado.
- **Panel:** usa `getEventType`, `createInitialEventData`, `hasEventBasicInfo`, `eventUrl` y `staffLabels`. No usa `getEventIdentity` ni `EventTypeProvider`, y todos sus textos son de boda, fijos en el código.
- **Editor** (`app/[locale]/admin/panel/[weddingId]/editor/page.tsx`, 2,971 líneas):
  - pestañas fijas en un arreglo y avance (`isSectionComplete`) pensado para bodas;
  - sin interfaz para `honorees`, `hosts`, `family` (papás, padrinos y corte), `xv.message`, `xv.reservedColor` ni `xv.songRequest`.
- **IA:**
  - las 8 rutas de `app/api/ai/*` (story, save-the-date-message, timeline-suggest, dresscode, place-description, places-suggest, hotels-suggest y translate) hablan de "boda" y "pareja";
  - `checkAndIncrementUsage` (`lib/aiUsage.ts`) ya lee `weddings/{id}` antes de cada llamada, así que puede tomar el `eventType` del servidor sin confiar en el cliente.
- **Canción:** `rsvpConfirmation.song` ya se guarda (`hooks/useXvRsvp.ts`), pero ninguna pantalla del panel la muestra.

## Alcance

### A. Ronda de diseño (primer paso, sin código)
- Prototipos HTML fieles a los componentes reales del panel (`components/admin/panel/ui.tsx`, el editor, las tarjetas del inicio), en escritorio y móvil, publicados como artifacts:
  1. **Crear evento:** paso "¿Qué celebras?" en el onboarding (cuenta vacía), en "Crear otro evento gratis" y en el modal del operador. Después de elegir XV: campos de la quinceañera y la fecha, y para el operador el selector de los 4 templates de XV con miniatura.
  2. **Inicio y tarjetas:** tarjeta de XV (etiqueta "XV años", nombre de la quinceañera, "días para tus XV") mezclada con tarjetas de boda que no cambian.
  3. **Editor de XV:** pestañas Quinceañera y Familia y padrinos (papás, padrinos con roles sugeridos del perfil, corte de damas y chambelanes, agregar, quitar y ordenar), y cómo se ven para XV Evento, Social, Niños y el avance "N/9 secciones".
  4. **Confirmaciones y dashboard de XV:** título con el nombre de la quinceañera, la columna "Canción" y los textos de XV.
- El usuario aprueba o corrige antes de programar.

### B. Base multievento del panel
- **Perfil del tipo de evento** (`lib/event-types/*`): textos del panel, pestañas del editor, reglas de avance y contexto de IA. El perfil de boda reproduce palabra por palabra los textos actuales.
- **Hook `useEventProfile`** para el panel (lee el tipo del documento cargado en `PanelDataContext`).
- **APIs:**
  - `link-weddings` devuelve `eventType` y el título de `getEventIdentity`;
  - la validación acepta los templates de XV solo para eventos `xv`, y los de boda solo para bodas;
  - el GET no convierte un template de XV en `template-01`.
- **Encender** el tipo `xv` en el perfil.

### C. Crear evento
- Paso "¿Qué celebras?" en `NoWeddingsScreen` (onboarding), `FreeWeddingModal` y `NewWeddingModal`.
- Textos de botón: "Nuevo evento" / "Crear otro evento gratis".
- Con XV:
  - campos de la quinceañera (nombre) y fecha;
  - id sugerido `nombre-año` (`generateEventId`);
  - el operador, además: correos de la clienta, planner opcional, solo álbum y template de XV.
- Límite gratis: 3 en total (`FREE_WEDDING_LIMIT` cuenta todos los tipos).
- Mensajes de WhatsApp del operador por tipo (link con `eventUrl` y el `eventType` real).
- Analytics: parámetro `event_type` en `free_wedding_created` y en los eventos de creación del operador.

### D. Inicio y tarjetas
- Las tarjetas de XV muestran la etiqueta del tipo, el nombre de la quinceañera, la cuenta regresiva con el texto del perfil y el link correcto (`/xv/…`).
- Las tarjetas de boda no cambian.

### E. Editor de XV
- Pestañas desde el perfil, en el orden de Contexto.
- **Quinceañera:** nombre, nombre completo, mensaje (cita y párrafos, con IA), color reservado (nombre y color) y la opción de pedir canción en el RSVP.
- **Familia y padrinos:**
  - papás;
  - padrinos con roles sugeridos (`sponsorRoles` del perfil) o un rol libre;
  - corte en grupos (damas, chambelanes) con nombres;
  - activar y desactivar la sección.
- **Evento, Lugares, Cronograma, Hoteles, Regalos y Niños:** los mismos editores de hoy, con los textos del perfil ("Fecha de tus XV", etc.).
- **Social:** hashtag e Instagram de la quinceañera.
- **Avance** (`isSectionComplete`) por tipo.
- **Inglés:** campos EN para el mensaje y el color reservado; `lib/wedding-language.ts` los cuenta.
- **Aparta la fecha y Día del evento:** textos del perfil.
- **Ajustes de la cuenta gratis** (`FreeWeddingSettingsModal`): con XV edita el nombre de la quinceañera.

### F. Otras pantallas del panel
- **Dashboard, Confirmaciones, Check-in y Fotos:** título y textos del perfil ("día de los XV" en lugar de "día de la boda").
- **Confirmaciones del XV:** columna "Canción", incluida en la exportación.

### G. IA multievento (antes spec 40)
- El contexto por tipo vive en el perfil: sustantivo del evento, voz, protagonista y sugerencias de cronograma (vals, cambio de zapatilla, brindis…).
- Las 8 rutas toman el `eventType` del documento en el servidor (desde `checkAndIncrementUsage`) y arman el prompt con ese contexto.
- Con boda, el prompt es **idéntico** al de hoy.
- XV en primera persona de la quinceañera:
  - `story` pasa a ser "mensaje de la quinceañera";
  - en la ventana de IA, la copia del cliente para XV dice "Cuéntanos de ti" en lugar de "¿Cómo se conocieron?".
- Sin cambios en límites ni contadores de uso (spec 07).

### Fuera de alcance
- **Subir fotos de la invitación desde el panel** (espacios con nombre y galería). Spec aparte; hoy se cargan a mano, igual que en bodas.
- **Bautizo, baby shower y graduación.** Sus perfiles siguen apagados; el selector solo muestra Boda y XV años.
- **Demos de XV en Firestore y prueba completa de lanzamiento** (spec 42), **landing** (spec 43) y **precios por evento** (spec 44).
- **Panel en inglés.** Sigue en español, con textos del perfil.
- **Cambiar de template desde el editor de la clienta.** Hoy tampoco existe para bodas.
- **Cambiar el tipo de un evento ya creado.**
- **Textos de planner.** Se quedan como están.

## Modelo de datos

No hay colecciones nuevas. Todo vive en `weddings/{id}` y en los perfiles de código.

**Perfil** (`lib/event-types/types.ts`), campos nuevos:

```ts
panel: {
  noun: string;             // "boda" · "XV años"
  the: string;              // "la boda" · "los XV"
  your: string;             // "tu boda" · "tus XV"
  dateLabel: string;        // "Fecha de la boda" · "Fecha de tus XV"
  countdown: string;        // "DÍAS PARA LA BODA" · "DÍAS PARA TUS XV"
  eventDay: string;         // "día de la boda" · "día de los XV"
  editorHeader: string;     // "Contenido de la boda" · "Contenido de tus XV"
  // …el resto de textos que el inventario del paso 2 encuentre en el panel
};
editorTabs: EditorTabKey[]; // boda: el arreglo actual, en el mismo orden
ai: {
  eventNoun: string;        // "boda" · "XV años"
  voice: string;            // boda: el texto actual · XV: "la quinceañera, en primera persona"
  storyLabel: string;       // "Historia de Amor" · "Mensaje de la quinceañera"
  timelineHints: string[];  // XV: vals, cambio de zapatilla, brindis, última muñeca…
};
```

**Documento de XV** (campos que ya existen y que el editor ahora edita):
- `honorees[0].name` y `.fullName`, `xv.message.quote` y `xv.message.paragraphs` (es/en);
- `xv.reservedColor` (`name` es/en y `hex`), `xv.songRequest`;
- `family.enabled`, `family.parents[]`, `family.sponsors[]` (`role`, `names`), `family.court[]` (`group`, `names[]`);
- `couple.hashtag` y el Instagram de la quinceañera (campo a confirmar en el paso 2: `honorees[0].instagram` u otro del tipo).

**Validación:** `isTemplateIdFor(eventType, id)`: boda → template-01 a 04; XV → `XV_TEMPLATE_IDS`.

## Plan de implementación

Cada paso deja el proyecto compilando y el panel de una boda igual a la línea base.

1. **Ronda de diseño** (alcance A): prototipos publicados → **aprobación del usuario**. No se escribe código antes.
2. **Inventario y línea base:**
   - lista de cada texto de boda del panel (archivo:línea);
   - texto visible de las pantallas del panel para una boda de operador, una gratis, una de pago y una de planner (inicio, crear, dashboard, editor por pestaña, invitados, confirmaciones, mesas, check-in y fotos), guardado como línea base.
3. **Base** (alcance B): perfil con textos, pestañas y contexto de IA; `useEventProfile`; las APIs (`link-weddings`, validación y GET); encender `xv`.
   - **Prueba:** el panel de boda es idéntico a la línea base.
4. **Crear evento** (alcance C) en onboarding, cuenta gratis y operador, con el límite, los WhatsApp y los analytics.
   - **Prueba:** al crear una boda, todo es igual tras el paso nuevo; crear un XV (gratis y de operador) deja un documento válido que abre en `/xv/{id}`.
5. **Inicio y tarjetas** (alcance D).
6. **Editor de XV** (alcance E): pestañas, Quinceañera, Familia y padrinos, avance, inglés, Ajustes de la cuenta gratis.
   - **Prueba:** cada campo editado aparece en la invitación de los 4 templates de XV.
7. **Otras pantallas** (alcance F) y la columna "Canción".
8. **IA** (alcance G).
   - **Prueba:** cada ruta con un evento de boda arma el mismo prompt de hoy (comparación del texto del prompt); con XV, escribe en la voz de la quinceañera.
9. **Punto de control:** el usuario recorre el panel de un XV y el de una boda.
10. **Regresión final:**
    - `tsc`, `lint` y `build`, este último en una copia para no tocar el servidor de desarrollo;
    - texto del panel de boda contra la línea base;
    - recorrido completo de un XV en Chrome, en escritorio y en móvil.

## Criterios de aceptación

**Bodas y planners (no afectación):**
- [x] El texto visible del panel para una boda (operador, gratis, de pago y planner) es idéntico a la línea base, salvo el paso "¿Qué celebras?" y los botones "Nuevo evento" / "Crear otro evento gratis".
- [x] Al elegir Boda en "¿Qué celebras?", el resto de la creación (campos, validaciones, id y mensajes) es igual al de hoy.
- [x] Las pestañas del editor de una boda, su orden, su avance "N/9" y sus textos no cambian.
- [x] Con una boda, los prompts de las 8 rutas de IA son idénticos a los actuales.
- [x] Ningún texto de planner cambió.
- [x] `tsc`, `lint` y `build` pasan.

**XV:**
- [x] El operador crea un XV eligiendo uno de los 4 templates, con o sin planner, y puede cambiar el template en Ajustes sin que pase a Clásico.
- [ ] *(pendiente de prueba manual con cuenta no admin)* Una cuenta gratis crea un XV desde el onboarding y desde "Crear otro evento gratis"; el cuarto evento (de cualquier tipo) se bloquea.
- [x] La tarjeta del XV en el inicio muestra la etiqueta "XV años", el nombre de la quinceañera, su cuenta regresiva y abre `/xv/{id}`.
- [x] El editor de un XV muestra las 9 pestañas acordadas y no muestra "Lugares recomendados".
- [x] Lo capturado en Quinceañera y en Familia y padrinos (papás, padrinos, corte) aparece en la invitación con cualquiera de los 4 templates.
- [x] Con inglés activado, el mensaje y el color reservado piden su versión EN y la invitación en `/en/xv/{id}` la muestra.
- [x] Dashboard, Confirmaciones, Check-in y Fotos de un XV no dicen "boda" ni "pareja".
- [x] Confirmaciones del XV muestra la columna "Canción". (Exportar: no aplica, ver desviaciones.)
- [ ] *(pendiente: la clave local de OpenAI expiró)* La IA de un XV escribe en primera persona de la quinceañera y el cronograma sugerido incluye momentos de XV.
- [x] `free_wedding_created` y `free_wedding_limit_reached` envían `event_type`. (Operador: no aplica, ver desviaciones.)
- [ ] *(escritorio verificado; móvil pendiente de prueba manual)* El diseño implementado coincide con los prototipos aprobados, en escritorio y en móvil.

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Un solo spec para el 39 y el 40 | Dos specs | Pedido del usuario: la IA vive en el mismo editor y comparte el perfil. |
| Ronda de diseño antes de programar | Programar sobre el panel actual | Pedido del usuario: los cambios visibles se aprueban primero, como con los templates. |
| Mismo sistema visual del panel | Acento visual propio para XV | Menos riesgo de tocar componentes compartidos; la boda queda idéntica. |
| Operador y cuenta gratis crean XV | Solo el operador hasta el spec 42 | Pedido del usuario. Se enciende `xv` en este spec. |
| Paso "¿Qué celebras?" con Boda preseleccionada | Dos botones separados ("Nueva boda" y "Nuevo XV") | Pedido del usuario: una sola entrada que ya no diga "boda". |
| Límite de 3 eventos gratis en total | 3 por tipo | Evita cuentas infladas con eventos gratis. |
| Fotos de la invitación fuera del spec | Subida desde el panel | Pedido del usuario: hoy las bodas también se cargan a mano; necesita su propio spec (Storage, espacios con nombre). |
| Template elegido por el operador, como en bodas | La clienta lo cambia desde el editor | No existe para bodas; cambiaría la experiencia actual. |
| Inglés igual que en bodas | Solo español para XV | La invitación de XV ya es bilingüe. |
| Canción en Confirmaciones (columna y exportación) | Tarjeta en el dashboard | Pedido del usuario. |
| Voz de la quinceañera en primera persona | Voz de los papás, o que el usuario elija | Coherente con los textos de la invitación (spec 36). |
| El `eventType` de la IA se lee en el servidor | Mandarlo desde el cliente | `checkAndIncrementUsage` ya lee el documento; no se confía en el cliente. |
| Textos de planner sin cambios | "planner de eventos" (roadmap) | Regla de oro del usuario: la experiencia del wedding planner no cambia. |
| "Lugares recomendados" oculto en XV | Mostrarlo | Ningún template de XV lo pinta. |
| El número 40 queda absorbido por este spec | Recorrer otra vez el roadmap | Evita renumerar del 41 al 52; el roadmap anota que el 40 se fusionó con el 39. |

## Desviaciones durante la implementación

| Qué decía el spec | Qué se hizo | Por qué |
|---|---|---|
| Confirmaciones "muestra y exporta" la canción | Solo se muestra la columna "Canción" | Confirmaciones no tiene exportación hoy, ni para bodas. |
| La creación del operador envía `event_type` | Solo los eventos de la cuenta gratis lo envían | No existe un evento de analítica para la creación del operador. |
| Selector de tipo desde `editorTabs` del perfil | `components/admin/EventTypePicker.tsx` y `lib/event-types/panel.ts` | Menos cambios en el perfil de boda; el campo `editorTabs` quedó sin uso y se quitó. |
| Pestaña Evento con un solo horario | XV muestra "Hora de la misa" y "Hora de la recepción"; Quinceañera agrega "Ciudad" | Los 4 templates de XV pintan ambos horarios y la ciudad. |
| Botón del operador "Nuevo evento" | El modal se titula "Nuevo evento"; el botón sigue "Nueva invitación" | El botón ya no decía "boda". |
| — | Textos de ejemplo (placeholders) en primera persona para XV: Regalos, Vestimenta, Niños y Aparta la fecha | Pedido del usuario; en boda quedan los de siempre. |
| — | Al abrir el editor de un XV ya no parpadea "Información de la Pareja" | Corrección encontrada en la regresión. |
| — | Portada sin foto de Romance, Gala y Celestial centrada (antes quedaba media pantalla vacía) | Error del spec 38 encontrado en las pruebas; corregido aquí a pedido del usuario. Maison no cambió. |

**Verificación (2026-12-07):** `tsc` limpio, `next lint` con 0 errores, `build` OK en copia aparte. Editor de dos bodas de prueba idéntico a la línea base en las 12 pestañas. XV de prueba `prueba-xv-39` guardado y visto en la invitación (ES/EN) con los 4 templates.

**Pendiente de prueba manual:** móvil, onboarding y "Crear otro evento gratis" con cuenta no admin, IA tras renovar `OPENAI_API_KEY`. Al pasar, marcar el spec como Implemented.

## Riesgos

1. **El editor es un archivo de 2,971 líneas.** Mover textos y pestañas al perfil puede alterar una boda sin querer. Se mitiga con que el perfil de boda reproduzca los textos exactos y con la línea base por pestaña en cada paso.
2. **Encender XV en la cuenta gratis antes de la landing de XV (spec 43).** Cualquiera puede crear un XV gratis aunque el sitio aún no lo venda. Es lo acordado; el límite de 3 en total lo acota.
3. **Reglas de Firestore pendientes (spec 09).** Crear XV gratis no agrega colecciones, pero más tipos de evento suben el riesgo que ya existe. Se recuerda que el 09 va antes del 43.
4. **Línea base del panel con sesión iniciada.** Las pantallas del panel requieren cuentas de cada tipo (operador, gratis, pago y planner) en desarrollo. Si falta alguna, se crea de prueba con datos del proyecto, nunca con datos de producción.
5. **Prompts de IA de boda.** Un cambio mínimo en el prompt cambia los resultados. Se compara el texto del prompt armado con boda antes y después.

## Siguientes pasos (roadmap)

1. Revisar este spec, marcarlo como Approved y correr `/spec-impl 39-panel-editor-ia-multievento`.
2. Al cerrarlo, anotar en `specs/ROADMAP-multievento.md` que el 40 quedó dentro del 39 y que la canción del RSVP ya se ve en Confirmaciones.
3. Spec 41: paletas y motivos por evento.
