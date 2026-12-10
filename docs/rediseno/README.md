# Rediseño de inge: guía de implementación

Documento para implementar el nuevo concepto visual ("Tres tramos") en el código real. Todo lo que se describe aquí ya está diseñado y probado en el prototipo.

- **Prototipo interactivo (lienzo):** https://claude.ai/code/artifact/39a53d37-e71c-4755-a28c-244b2582285c
- **Código fuente del prototipo:** `docs/rediseno/prototipo/*.dc.html`. Son HTML con estilos inline: úsalos como referencia exacta de medidas, colores, radios y textos. **No se copian al proyecto**, se traducen a Astro + React + Tailwind siguiendo `AGENTS.md`.

---

## 0. Reglas para quien implemente

1. Respeta `AGENTS.md`: cambios mínimos por tarea, sin refactorizar lo que no se pide, consultas a Supabase solo en `src/lib/`, colores solo con tokens del tema, textos en español y código en inglés.
2. **No cambies la lógica de datos** (`src/lib/data.ts`, `auth.ts`, `supabase/schema.sql`) salvo donde este documento lo diga explícitamente (sección 9).
3. Trabaja **por fases** (sección 10). Al terminar cada fase: `pnpm build` sin errores y revisión en el navegador en escritorio (1280 px) y celular (390 px), en claro y en oscuro.
4. Commits solo cuando el usuario lo pida, en español con Conventional Commits (`style(home): ...`, `feat(auth): ...`).
5. Los textos de la interfaz que aparecen en este documento son los definitivos. No inventes textos nuevos ni de relleno. Si falta uno, pregunta.

---

## 1. Lo que ya está hecho

| Hecho | Archivo |
| :-- | :-- |
| Colores nuevos (claro y oscuro) en los tokens de shadcn, radio `0.75rem` | `src/styles/global.css` |
| Logo nuevo en SVG | `src/assets/logo.svg` |

Todavía **no** se usa `logo.svg` en ninguna página, y las fuentes siguen siendo Figtree.

---

## 2. Identidad

### Logo
Anillo de tres arcos (uno por trimestre) dentro de un cuadrado oscuro redondeado. Dos arcos en lima `#C6F03C`, el tercero en blanco al 22 %, y un punto blanco en el centro. Archivo: `src/assets/logo.svg`.
- Reemplazar `logo.png` por `logo.svg` en `Header.astro`, `pages/login.astro`, `pages/register.astro` y `pages/404.astro`.
- Junto al logo, la palabra **inge** en Space Grotesk 700, `letter-spacing: -0.04em`.
- Quitar la animación de giro del engranaje en `Header.astro`: el logo nuevo no es un engranaje. También desaparece la línea de progreso del encabezado, con el evento `gear-spin`, `#hdr-prog` y `Lights.astro`. El avance ya se muestra en el anillo grande de Inicio.

### Tipografía
```sh
pnpm add @fontsource-variable/inter @fontsource-variable/space-grotesk @fontsource-variable/jetbrains-mono
pnpm remove @fontsource-variable/figtree
```
En `global.css`:
```css
@import "@fontsource-variable/inter";
@import "@fontsource-variable/space-grotesk";
@import "@fontsource-variable/jetbrains-mono";

@theme inline {
    --font-sans: 'Inter Variable', system-ui, sans-serif;
    --font-heading: 'Space Grotesk Variable', system-ui, sans-serif;
    --font-mono: 'JetBrains Mono Variable', ui-monospace, monospace;
}
```
| Uso | Fuente | Tamaño / interlineado | Peso |
| :-- | :-- | :-- | :-- |
| Título de página (h1) | Space Grotesk | 32/36 (móvil 24/28) | 600 |
| Título de modal | Space Grotesk | 24/30 | 600 |
| Nombre de asignatura | Space Grotesk | 17/22 | 600 |
| Cuerpo | Inter | 15/20 – 16/24 | 400–500 |
| Botón | Inter | 15/20 (pequeño 14) | 600 |
| Contadores (3/4, 11/26) | JetBrains Mono, `tabular-nums` | 12–14 | 500 |

### Colores (ya aplicados en `global.css`)
| Token | Claro | Oscuro | Uso |
| :-- | :-- | :-- | :-- |
| `background` | `#F5F6F2` | `#0C0E13` | Fondo |
| `card` / `popover` | `#FFFFFF` | `#141720` / `#1B1F2A` | Superficies |
| `foreground` | `#14161C` | `#ECEEF3` | Texto |
| `muted` | `#EEF0EA` | `#1B1F2A` | Fondos secundarios, pista de barras |
| `muted-foreground` | `#5A6070` | `#9BA2B4` | Texto secundario |
| `border` / `input` | `#E1E4DC` | `#262B38` | Bordes |
| `primary` | `#2E46F0` | `#7387FF` | Acción principal, progreso, "en progreso" |
| `accent` | `#E6E9FE` | `#1D2340` | Fondo de selección |
| `accent-foreground` | `#2338C9` | `#A9B6FF` | Texto sobre `accent` |
| `success` | `#3F8A1C` | `#C6F03C` | Completo |
| `warning` | `#E8A90C` | `#F5B83D` | **Solo** el botón de admin (Trayectos) |
| `danger` | `#C2410C` | `#FB923C` | Pendiente (0 tareas hechas) |
| `destructive` | `#DC2626` | `#DC2626` | Cerrar sesión, eliminar |

**Cambio obligatorio en `src/lib/progress.ts`:** hoy "en progreso" usa `bg-warning`, que ahora es el dorado de admin. Cambiarlo a `bg-primary` (y `bg-primary/15` en `cellClass`). Pendiente queda `danger` y completo `success`.

Radios: tarjetas 22–24 px, modales 28 px, botones y campos 12 px, píldoras 10 px, insignias completamente redondas.

---

## 3. Encabezado (`Header.astro` + `header/HeaderActions.tsx`)

Altura 68 px, fondo `background`, borde inferior y posición `sticky`. Contenido centrado con `max-w-[1120px]` y `px-6`.

**Escritorio (más de 640 px), de izquierda a derecha:**
1. Logo + "inge" (enlace a `/`).
2. **Solo admin:** botón **Trayectos** con ícono de birrete y texto, fondo `warning/15` y texto ámbar oscuro (`#7A5200` en claro, `#F5B83D` en oscuro). En hover, fondo `warning` sólido con texto oscuro. Altura 40 px. Después, un separador vertical de 1 × 24 px.
3. Botón fantasma con ícono de calendario y texto **Horario** (abre `ScheduleDialog`). `aria-label="Horario"`, tooltip "Trayecto III 2026".
4. Botón fantasma con ícono de libro y texto **Asignaturas** (abre `SubjectsDialog`).
5. Botón de ícono **Tema**: el ícono cambia según el tema (monitor, sol o luna). Abre un popover con el título "Tema" y un control segmentado de 3 opciones con ícono arriba y texto abajo: **Sistema · Claro · Oscuro** (`role="radiogroup"`). Usa el `theme.ts` existente.
6. Avatar redondo de 34 px, fondo `primary` y la inicial del correo. Abre un popover de 300 px:
   - Cabecera con fondo `muted`: avatar de 48 px, "Correo electrónico" (12 px, `muted-foreground`) y debajo el correo.
   - Botón **Cerrar sesión** a todo el ancho, fondo `#DC2626`, texto blanco, ícono de salida, enlace a `/logout`.
   - **No** mostrar la insignia "Admin": el botón Trayectos ya indica que el usuario es admin.

Entre 640 y 760 px los textos "Horario" y "Asignaturas" se ocultan y quedan solo los íconos, con tooltip.

**Celular (640 px o menos):** solo el logo y un botón hamburguesa (`aria-label="Menú"`, 44 × 44 px). Abre un panel lateral derecho de `min(360px, 100%)` de ancho:
- Cabecera: "Menú" y la X para cerrar.
- Tarjeta de cuenta: avatar, "Correo electrónico" y el correo.
- Filas de 52 px con ícono en un cuadro de 36 px y una flecha a la derecha: **Trayectos** (solo admin, ícono en dorado), **Horario**, **Asignaturas**.
- "Tema" con el mismo control segmentado.
- **Cerrar sesión** rojo, pegado abajo.

Tooltips: usar el `ui/tooltip` existente en los botones de ícono. Todos los botones miden al menos 44 × 44 px.

---

## 4. Inicio (`home/Home.tsx`)

Contenedor `max-w-[1120px]`, `px-6 pt-10 pb-24`, con 28 px entre bloques. En celular: `px-4 pt-5 pb-18` y 18 px entre bloques.

### 4.1 Resumen: dos tarjetas en una cuadrícula `auto-fit minmax(min(340px,100%),1fr)` con 20 px de separación
**Tarjeta de avance:** anillo SVG de 132 px (88 px en celular), trazo de 12 px, pista en `muted` y avance en `primary` con puntas redondas. En el centro, el porcentaje general en Space Grotesk 32 px (22 px en celular), **en una sola línea** (`white-space: nowrap`). A la derecha:
- h1: **Trayecto III** + el año en `muted-foreground` (de `trayecto.name` y `trayecto.year`).
- Debajo: "**10** asignaturas" y "**26** tareas", con el número en mono.

**Filtro por trimestre:** tarjeta con 4 botones en cuadrícula (`aria-pressed`): **Todos · Trimestre 1 · Trimestre 2 · Trimestre 3**. En celular las etiquetas pasan a **Todos · T1 · T2 · T3**. Cada botón muestra la etiqueta (13 px, secundario), el conteo hechas/total en Space Grotesk 26 px (18 px en celular) y una barra de 6 px con el porcentaje. El botón activo tiene fondo `accent` y borde `primary`. Este filtro es **nuevo** y se guarda en el estado del componente.

### 4.2 Aviso de asignaturas ocultas
Si hay asignaturas ocultas, pero no todas, mostrar a la derecha, sobre la cuadrícula, un enlace con ícono de ojo tachado: "**2 ocultas**" (o "1 oculta"). Al tocarlo se abre Asignaturas.

### 4.3 Tarjetas de asignatura (reemplazan las actuales con puntos)
Cuadrícula `auto-fill minmax(min(340px,100%),1fr)` con 14 px de separación. Cada tarjeta es un `<button>` que abre el panel de tareas:
- Padding 20 × 22 px (16 × 18 en celular), radio 22 px, borde. En hover: borde `primary`, sube 2 px y gana sombra.
- Fila superior: nombre de la asignatura (Space Grotesk 17 px, con altura mínima de 44 px para alinear las tarjetas) y, a la derecha, el conteo `hechas/total` en mono 14 px. **Sin porcentaje**: no se repite el dato.
- Debajo, la **barra de tres tramos**: 3 columnas con 6 px de separación y una barra de 8 px por trimestre.
  - Relleno proporcional a las tareas hechas de ese trimestre, en `primary`. Si el trimestre está completo, en `success`.
  - Si el trimestre no tiene tareas, la barra es transparente con borde punteado (`muted-foreground` al 45 %).
  - Debajo de cada barra, "T1", "T2" o "T3" en mono 11 px. **Sin conteos por tramo.**
- Con un trimestre filtrado, el conteo de la tarjeta corresponde a ese trimestre y se ocultan las asignaturas sin tareas en él.
- Sustituye a `TrimDots`.

### 4.4 Panel de tareas de una asignatura (reemplaza el modal actual)
- Escritorio: panel lateral flotante a la derecha (`top/right/bottom: 12px`, ancho `min(480px, 100% - 24px)`, radio 28 px), que entra deslizándose. Celular: hoja que sube desde abajo, de 86vh, con radio solo arriba.
- Cabecera: nombre de la asignatura (Space Grotesk 26 px) y la X.
- Pestañas segmentadas **Trimestre 1 · Trimestre 2 · Trimestre 3** (`role="tablist"`, se recorren con las flechas, Inicio y Fin). Una pestaña sin tareas queda deshabilitada. **Sin contadores en las pestañas.**
  - Al abrir, se elige automáticamente el trimestre filtrado; si no hay filtro, el primero con tareas pendientes.
- Lista de tareas: cada tarea es un `<button aria-pressed>` de 60 px de alto, radio 16 px y borde.
  - El check es un cuadrado de 26 px con radio 9. Al marcarlo, toma fondo `success` y muestra el ✓ oscuro.
  - Tarea hecha: fondo `muted`, sin borde, texto en `muted-foreground` y tachado.
  - Se mantiene la lógica actual de `toggleTask`: actualización optimista, `busy` y reversión si falla.
- Si no hay tareas: "Ninguna tarea aún".
- Al completar todas las tareas de una asignatura, mantener el confeti actual (ya respeta `disableForReducedMotion`).

### 4.5 Estados de carga, error y vacío
- **Cargando:** esqueletos con la forma nueva (anillo, dos líneas de texto, la tarjeta del filtro y 6 tarjetas con título, conteo y 3 barras). Reemplazan `CardsSkeleton`.
- **Error:** recuadro punteado centrado con ícono de alerta (en `danger` sobre `danger/15`), "No se pudieron cargar los datos." y el botón **Reintentar**, que vuelve a llamar a `fetchHome`.
- **Todas ocultas:** "Ocultaste todas las asignaturas." con un botón secundario **Asignaturas**.
- **Filtro sin resultados:** "No hay tareas en este trimestre."
- **Error al guardar una tarea:** además de revertir el check, mostrar un aviso abajo al centro (fondo `foreground`, texto `background`, ícono de alerta rojo) con "No se pudo guardar." y una X. Se cierra solo a los 4 s y usa `role="alert"`.

---

## 5. Modales (`Modal.tsx`)

Mantener el `<dialog>` nativo, que ya da Escape, foco atrapado y devolución del foco al cerrar. Solo cambia el estilo:
- Radio 28 px, fondo `background`, borde y sombra amplia. Entrada con fade + subida de 12 px (respetando `prefers-reduced-motion`).
- Cabecera: título en Space Grotesk 24 px a la izquierda y la X (44 × 44 px) a la derecha. Sin la línea divisoria actual.
- Cuerpo con padding horizontal de 28 px (18 px en celular). En celular, el modal deja 12 px de margen con la pantalla.
- El panel de tareas (4.4) y el menú móvil (3) también deben ser `<dialog>`, o al menos cumplir lo mismo: Escape, foco atrapado y devolución del foco.

### 5.1 Horario (`ScheduleDialog.tsx`), título "Trayecto III 2026"
- Leyenda arriba, con un cuadrito por color: **Pendiente** (`danger`), **En progreso** (`primary`), **Completo** (`success`), **Sin tareas** (borde punteado).
- Encabezado de columnas: **Unidad curricular · Trimestre 1 · Trimestre 2 · Trimestre 3**.
- Cada asignatura es una fila-tarjeta (radio 16 px, borde y fondo `card`) con el nombre y 3 píldoras de 36 px. Cada píldora tiene el fondo del color de su estado al 15 % y el texto del mismo color (en "en progreso", `accent-foreground`). Dentro muestra el conteo en mono, por ejemplo "1/2". Una píldora sin tareas va vacía y con borde punteado.
- **Sin nombres de profesores**, ni en las celdas ni en `title`.
- Celular: el nombre ocupa toda la fila y las 3 píldoras van debajo. Se oculta la columna "Unidad curricular" del encabezado.
- Cada píldora lleva `aria-label`, por ejemplo "Trimestre 2: En progreso".

### 5.2 Asignaturas (`SubjectsDialog.tsx`)
- Título "Asignaturas" y, a la derecha, el contador de visibles en mono ("10/10").
- Texto: "Puedes ocultar una asignatura para que no aparezca en tu inicio."
- Cuadrícula `auto-fill minmax(min(300px,100%),1fr)` de fichas. Cada ficha es un `<button aria-pressed>` de 64 px de alto, radio 16 px, con el nombre y un ícono de ojo (36 px, fondo `accent`) a la derecha.
  - Oculta: fondo `muted`, borde punteado, nombre tachado en `muted-foreground` y ojo tachado.
- `aria-label="Mostrar {nombre}"`. Reemplaza las filas con `Switch`.

### 5.3 Trayectos (solo admin, `AdminTrayectosPanel.tsx`)
- Texto: "Todos los usuarios ven el trayecto activo."
- Formulario: **Año** (110 px), **Nombre (p. ej. Trayecto III)** y el botón primario **Agregar**.
- Lista:
  - El trayecto **activo** es una tarjeta con fondo `primary` y texto `primary-foreground`, con el ícono de calendario, el nombre, el año, la insignia **Activo** (blanco al 20 %) y botones de editar y eliminar sobre blanco al 16 %.
  - Los **inactivos** son tarjetas con borde, nombre, año, el botón secundario **Activar** y los botones de editar y eliminar en gris.
  - Al tocar el nombre se abre la gestión del trayecto.
- **Editar en línea:** la fila se convierte en los campos Año y Nombre con ✓ **Guardar** y ✗ **Cancelar**.
- **Eliminar:** usar un diálogo de confirmación con estilo (ver 5.5), no `confirm()`, con el texto `¿Eliminar "Trayecto III 2026" con todas sus asignaturas y tareas?`.
- Sin trayectos: "No hay trayectos."

### 5.4 Gestión de un trayecto (`AdminManagePanel.tsx`)
- Cabecera: botón de volver (`aria-label="Volver a trayectos"`), "{nombre} {año}", la insignia **Activo** si corresponde, y la X.
- Texto: "Los cambios en asignaturas y tareas afectan a todos los usuarios."
- Formulario: "Nombre de la nueva asignatura" con el botón **Agregar**.
- Cada asignatura es una tarjeta (radio 20 px):
  - Cabecera con el nombre y los botones de editar y eliminar. Editar abre el campo en línea con ✓ y ✗.
  - Cuerpo con 3 columnas "Trimestre 1/2/3" (una por fila en celular, con divisores). En cada columna, las tareas como fichas de 36 px con fondo `muted`, el texto y botones de editar y eliminar de 32 px.
  - Editar una tarea muestra el campo de texto, un `select` T1/T2/T3, ✓ y ✗.
  - Al final de cada columna, el campo punteado "Agregar tarea" (`aria-label="Agregar tarea al trimestre N"`).
- Eliminar asignatura: confirmación con `¿Eliminar la asignatura "{nombre}" y todas sus tareas?`.
- Sin asignaturas: "No hay asignaturas en este trayecto."

### 5.5 Diálogo de confirmación (nuevo, reutilizable)
`role="alertdialog"`, ancho máximo de 420 px y radio 24 px. Lleva un ícono de papelera (en `danger` sobre `danger/15`) junto al texto de la pregunta, y abajo a la derecha los botones **Cancelar** (secundario, recibe el foco al abrir) y **Eliminar** (fondo `destructive`). Escape equivale a Cancelar.

---

## 6. Autenticación (`login.astro`, `register.astro`)

**Diseño en dos columnas** (`grid auto-fit minmax(min(480px,100%),1fr)`), `min-h-screen`:
- **Izquierda, panel de marca** (siempre oscuro, `#14161C`, padding 56 px):
  - Logo + "inge" arriba.
  - En el centro, el anillo grande animado (SVG de 320 px) con 3 arcos que se van dibujando uno tras otro, en bucle de 7.5 s, que gira despacio (30 s por vuelta), con el punto central latiendo y todo flotando suavemente. Con `prefers-reduced-motion` todo queda estático y lleno.
  - Abajo: h2 **Bienvenido** (Space Grotesk 48 px) y una sugerencia rotativa (18/26, `#9BA2B4`) que cambia cada 4.5 s con un fundido. Las sugerencias tienen indicadores de punto que se pueden pulsar (el activo, una pastilla lima de 28 px) y se pausan con hover o foco. Con movimiento reducido no rotan. Las 5 sugerencias:
    1. Marca cada tarea como hecha y mira cómo avanza tu trimestre.
    2. Toca una asignatura para ver sus tareas por trimestre.
    3. Consulta el horario del Trayecto III 2026 desde el ícono de calendario.
    4. Oculta las asignaturas que no quieras ver desde Asignaturas.
    5. Elige el tema claro, oscuro o el de tu sistema.
  - **Hasta 760 px el panel se oculta** y en su lugar aparece el logo + "inge" arriba del formulario.
- **Derecha, el formulario** (ancho máximo 400 px, centrado). Usa los tokens, así que funciona en claro y en oscuro.

**Iniciar sesión**
- h1 **Iniciar sesión**. **Sin subtítulo.**
- **Correo electrónico \*** (placeholder `tu@correo.com`).
- **Contraseña \***, con el enlace **¿Olvidaste tu contraseña?** a la derecha de la etiqueta, el placeholder `••••••••` y el botón de ojo para mostrar u ocultar (`aria-label` "Mostrar contraseña" / "Ocultar contraseña").
- Botón principal de 48 px: **Iniciar sesión**. Mientras envía: deshabilitado, con spinner y el texto "Iniciando sesión…".
- Error: aviso arriba del primer campo (fondo rojo al 8 %, borde rojo al 30 %, ícono, `role="alert"`). Traducir los mensajes de Supabase: `Invalid login credentials` → "Correo o contraseña incorrectos.".
- Pie: "¿No tienes cuenta? **Regístrate**".

**Recuperar contraseña** (misma página, cambia la vista):
- h1 **Recuperar contraseña**, el campo **Correo electrónico \*** y el botón **Enviar enlace**.
- Al enviar: "Revisa tu correo para restablecer tu contraseña." (aviso verde).
- Enlace **Volver a iniciar sesión**.

**Crear cuenta**
- h1 **Crear cuenta**. **Sin subtítulo.**
- **Correo electrónico \*** (un solo campo, sin confirmación).
- **Contraseña \*** con su ojo y el texto de ayuda visible debajo: "Mínimo 6 caracteres." Pasa a rojo si no se cumple.
- **Confirmar contraseña \*** con **su propio ojo**, independiente del otro, y el placeholder "Repite tu contraseña". Error: "Las contraseñas no coinciden.".
- Botón **Crear cuenta**, que mientras envía dice "Creando cuenta…".
- Error del servidor, por ejemplo "Este correo ya está registrado.", en el mismo aviso rojo.
- Al registrarse con éxito, **el formulario se reemplaza** por un ícono de sobre (`success`), el h1 "Revisa tu correo para confirmar tu cuenta." y el botón **Iniciar sesión** (enlace a `/login`).
- Pie: "¿Ya tienes cuenta? **Inicia sesión**".

**Nueva contraseña** (página nueva, `/reset-password`, mismo diseño de dos columnas)
- h1 **Nueva contraseña**, **Nueva contraseña \*** (con ojo y la ayuda "Mínimo 6 caracteres.") y **Confirmar contraseña \*** (con ojo).
- Botón **Guardar contraseña**, que mientras guarda dice "Guardando…". Error: "No se pudo actualizar la contraseña.".
- Éxito: ícono de candado con check, "Tu contraseña se actualizó." y el botón **Iniciar sesión**.

---

## 7. Página 404 (`404.astro`)
Fondo `#0C0E13` siempre oscuro, todo centrado:
- "4 [anillo] 4" en Space Grotesk 700 de `clamp(96px, 20vw, 168px)`. El "0" es el anillo con un arco lima, uno azul `#7387FF` y un tramo punteado blanco que parpadea. El anillo se balancea ±8° (estático con movimiento reducido). `role="img" aria-label="404"`.
- h1 **Página no encontrada** y debajo "La página que buscas no existe o fue movida." (`#9BA2B4`).
- Botón lima `#C6F03C` con texto oscuro: ícono de casa + **Volver al inicio**.

---

## 8. Accesibilidad (obligatorio)
- Botones y controles reales (`<button>`, `<a>`, `<input>` con `<label>`); nunca un `div` con `onClick`.
- Contraste AA en ambos temas. Ya está verificado con estos tokens.
- Zonas táctiles de al menos 44 × 44 px.
- `aria-pressed` en filtros, tareas y fichas; `aria-expanded` en los botones que abren menús; `role="tab"` / `aria-selected` en las pestañas.
- Todos los modales y paneles: Escape para cerrar, foco atrapado y devolución del foco al cerrar.
- `prefers-reduced-motion`: sin animaciones, sin rotación automática de las sugerencias y sin confeti.
- Los estados de color nunca dependen solo del color: van acompañados del conteo, el tachado, la leyenda o el `aria-label`.

---

## 9. Cambios de lógica que sí hacen falta
1. **Recuperar contraseña:** en `src/lib/auth.ts`, agregar `resetPassword(email)`, que llama a `supabase.auth.resetPasswordForEmail(email, { redirectTo: <origen>/reset-password })`, y `updatePassword(password)`, que llama a `supabase.auth.updateUser({ password })`. Crear `src/pages/reset-password.astro`.
2. **Mensajes de error en español:** un pequeño mapa en `auth.ts` que traduzca los mensajes conocidos de Supabase y deje el original para los demás.
3. **Filtro por trimestre, tarjetas, panel y menú:** son estado de UI en `Home.tsx` y `HeaderActions.tsx`. No tocan la base de datos.
4. **Edición en línea del admin:** usa las funciones ya existentes (`updateTrayecto`, `updateSubject`, `updateTask` y similares). Solo cambia la interfaz.

---

## 10. Plan por fases (cada una con `pnpm build` y revisión visual)
1. **Base:** fuentes, `progress.ts` (en progreso pasa a `primary`), logo SVG en todas las páginas y quitar de `Header.astro` el engranaje giratorio, `Lights.astro` y la barra de progreso.
2. **Encabezado:** botones de escritorio, popovers de Tema y Cuenta, y menú hamburguesa en el celular.
3. **Inicio:** tarjeta de avance, filtro por trimestre, tarjetas con tramos, aviso de ocultas, estados de carga, error y vacío, y aviso de error al guardar.
4. **Panel de tareas:** panel lateral en escritorio, hoja inferior en el celular y pestañas.
5. **Modales:** estilo de `Modal.tsx`, Horario, Asignaturas y diálogo de confirmación.
6. **Admin:** Trayectos y la gestión con edición en línea.
7. **Autenticación:** login (con la vista de recuperar), registro, la página nueva `reset-password` y la 404.
8. **Repaso final:** cada pantalla a 390, 768 y 1280 px, en claro y en oscuro, solo con el teclado, y con movimiento reducido.

## 11. Fuera de alcance / pendiente de decidir
- Los nombres de las tareas vienen de Supabase. El prototipo usa "Tarea 1, 2…" como relleno.
- Marcar el "trimestre actual" requiere agregar fechas a `trayectos` (cambio de esquema): no hacerlo sin preguntar.
- `Snow.astro` (decoración) no forma parte del nuevo diseño. Preguntar antes de borrarlo.

---

## 12. Decisiones tomadas después de las fases 1 a 3

Estas decisiones tienen prioridad sobre lo escrito antes en este documento.

1. **Botón Trayectos:** sube a **44 px** de alto para cumplir con la zona táctil mínima. El padding y el texto (14 px) no cambian.
2. **Color del texto de Trayectos:** agregar el token `--warning-ink` (`#7A5200` en claro, `#F5B83D` en oscuro) y registrarlo en `@theme inline` como `--color-warning-ink`. Usar `text-warning-ink` y no dejar colores fijos en el código.
3. **Tooltips:** muestran el mismo nombre del botón, sin texto extra: **Horario**, **Asignaturas**, **Tema** y **Cuenta**. Se descartan "Mostrar u ocultar" y "Trayecto III 2026" como tooltips. Solo hacen falta cuando el texto del botón está oculto (de 640 a 760 px) o el botón es solo ícono.
4. **Logo en tema oscuro:** el cuadrado del logo usa `#1F2330` en oscuro y `#14161C` en claro. Usar el SVG en línea, o un componente, con el color del cuadrado según el tema, igual que en el panel de marca del login.
5. **Trayecto activo sin asignaturas:** mostrar el mismo recuadro punteado de los estados vacíos con el texto ya usado en la app: "No hay asignaturas en el trayecto activo."
6. **Asignaturas sin tareas en "Todos":** **se muestran**, con conteo `0/0` y tres tramos punteados. Al abrirlas, el panel muestra "Ninguna tarea aún". Solo se ocultan cuando hay un trimestre filtrado y no tienen tareas en él. El prototipo las esconde: en este punto manda este documento.
7. **Botones del filtro por trimestre:** toman la **altura de su contenido** y quedan centrados verticalmente dentro de la tarjeta (`align-items: center` en la cuadrícula). No deben estirarse hasta los 160 px.
8. **Nombre accesible de las tarjetas:** `aria-label` completo, por ejemplo: "Matemática Aplicada, 3 de 4 tareas. Trimestre 1: completo. Trimestre 2: en progreso. Trimestre 3: sin tareas." Estados posibles: completo, en progreso, pendiente y sin tareas. Lo visual dentro de la tarjeta queda con `aria-hidden="true"` para que no se lea dos veces.
9. **Snow.astro:** se mantiene, pero **solo entre el 1 de diciembre y el 6 de enero**. Debe quedar detrás del contenido (`pointer-events: none`, sin tapar tarjetas ni modales) y no mostrarse con `prefers-reduced-motion`. Fuera de esas fechas no se monta.
10. **"Trayecto III 2026":** debe salir de los datos del trayecto activo (`trayecto.name` + `trayecto.year`) en el título del modal de Horario y donde se use. No queda fijo en el código.

---

## 13. Decisiones de las fases 5 a 7

1. **Tokens de texto para estados** (todos verificados en AA, de 5.2:1 a 9.3:1 sobre su fondo):

   | Token | Claro | Oscuro | Uso |
   | :-- | :-- | :-- | :-- |
   | `--success-ink` | `#2F6B14` | `#C6F03C` | Texto sobre `success/15`: píldora "Completo" y aviso verde |
   | `--danger-ink` | `#9A3412` | `#FB923C` | Texto sobre `danger/15`: píldora "Pendiente" |
   | `--destructive-ink` | `#B91C1C` | `#F87171` | Texto del aviso rojo de error (fondo `destructive/8`, borde `destructive/30`) |

   Registrar los tres en `@theme inline` (`--color-success-ink`, etc.). "En progreso" sigue usando `accent-foreground` sobre `primary/15`, que ya pasa.
2. **Sugerencia del horario en el login:** opción **b**, con este texto: "Consulta el horario de tu trayecto desde Horario." No se cambia `schema.sql`.
3. **Puntos de corte inclusivos:** el celular es **640 px o menos** (`max-width: 640px`) y el panel de marca del login se oculta a **760 px o menos** (`max-width: 760px`). Lo mismo para el texto de los botones del encabezado (760 px o menos).
4. **Anillo del 404:** el punteado va **solo en el hueco del tercer tramo**, nunca encima de los arcos lima y azul. Es un `path` en arco que cubre solo ese tercio, con trazo de 6 px, puntas redondas y `stroke-dasharray: 1 14`, que se ve como una línea de puntos finos. Parpadea entre 0.15 y 0.6 de opacidad. Con movimiento reducido queda fijo en 0.3. Ya está corregido en `prototipo/NoEncontrada.dc.html`.
5. **Fila de trayecto en el celular:** se aprueba como lo hiciste. El nombre ocupa toda la fila, y debajo, alineados a la derecha, van "Activo" o "Activar", Editar y Eliminar. Al editar, Guardar y Cancelar también van abajo a la derecha.
6. **Eliminaciones en la gestión:** se confirman las cuatro (el ícono de información, el contador "N tareas", el contador por columna y el botón "+"). El campo "Agregar tarea" se envía con Enter.
7. **Quitar una tarea también pide confirmación,** porque borra el avance de todos los usuarios en esa tarea. Usar el mismo diálogo con este texto: `¿Eliminar la tarea "{nombre}"?`.
8. **Textos de autenticación:**
   - Carga de "Enviar enlace": "Enviando…".
   - Fallo al enviar el enlace: "No se pudo enviar el enlace. Inténtalo de nuevo."
   - Traducciones de Supabase (en el mapa de `auth.ts`):
     - `Invalid login credentials` → "Correo o contraseña incorrectos."
     - `Email not confirmed` → "Confirma tu correo antes de iniciar sesión."
     - Límite de intentos (`over_email_send_rate_limit`, `over_request_rate_limit`, status 429) → "Demasiados intentos. Espera unos minutos e inténtalo de nuevo."
     - Correo inválido (`email_address_invalid`, `Unable to validate email address`) → "Escribe un correo válido."
     - Contraseña débil (`weak_password`) → "La contraseña debe tener al menos 6 caracteres."
     - Contraseña nueva igual a la anterior (`same_password`) → "La nueva contraseña debe ser distinta de la anterior."
     - **Cualquier otro error:** "Ocurrió un error. Inténtalo de nuevo." No mostrar mensajes en inglés.
9. **Correo ya registrado:** se acepta el comportamiento de Supabase. Mostrar siempre "Revisa tu correo para confirmar tu cuenta.": así no se revela qué correos existen, que es buena práctica de seguridad. El aviso "Este correo ya está registrado." queda solo para cuando Supabase sí devuelva ese error.
10. **Después de guardar la contraseña nueva:** el botón de la vista de éxito pasa a ser **"Ir al inicio"** y lleva a `/`. La sesión no se cierra.
11. **Sugerencias rotativas:** **quitar `aria-live`**. La rotación automática no se anuncia. Los puntos llevan `aria-label="Sugerencia N de 5"` y `aria-current="true"` en el activo. La sugerencia visible es texto normal, que se lee al recorrer la página.

---

## 14. Login, registro y nueva contraseña entre 761 y 959 px

**Problema:** con `grid-template-columns: repeat(auto-fit, minmax(min(480px,100%),1fr))`, las dos columnas solo caben desde 960 px. Entre 761 y 959 px el panel de marca se apila encima del formulario y ocupa casi toda la pantalla.

**Decisión:** no usar `auto-fit`. El diseño en columnas queda definido por puntos de corte:

| Ancho | Diseño |
| :-- | :-- |
| 760 px o menos | Una columna: el panel de marca se oculta y el logo + "inge" va arriba del formulario (como ya está). |
| 761 – 959 px | **Dos columnas compactas:** `grid-template-columns: minmax(0, 5fr) minmax(0, 7fr)`, con el panel de marca más angosto. |
| 960 px o más | Dos columnas iguales: `grid-template-columns: repeat(2, minmax(0, 1fr))`. |

Ajustes del panel de marca entre 761 y 959 px:
- Padding de 40 px en vez de 56.
- Anillo animado con ancho máximo de 240 px en vez de 340.
- "Bienvenido" a 36/40 px en vez de 48/52.
- Sugerencia a 16/24 px, con alto reservado de 72 px para que el texto en tres líneas no empuje los puntos.
- Formulario: padding horizontal de 32 px, ancho máximo de 400 px.

Aplica a `login.astro`, `register.astro` y `reset-password.astro`. Revisar a 761, 820 y 959 px en claro y oscuro: ni el panel ni el formulario deben cortarse ni apilarse.

---

## 15. Inicio compacto: término medio (sin scroll en la pantalla de escritorio)

**Objetivo:** reducir el tamaño sin que se sienta apretado. Con 11 asignaturas en una pantalla de 1920 × 1080, todo cabe sin scroll. El prototipo actualizado está en `prototipo/Inicio.dc.html`. Esta sección reemplaza las medidas de 4.1 y 4.3.

**Contenedor**
- `max-w-[1200px]` en el encabezado y en `main` (antes 1120).
- `main`: padding `24px 24px 48px`, con 16 px entre bloques. En celular: `16px 16px 56px`, con 14 px.

**Resumen: una sola tarjeta en lugar de dos** (radio 22, padding `16px 16px 16px 20px`, `flex-wrap: wrap`, separación `14px 22px`, unos 120 px de alto en vez de ~190):
- **Anillo de 88 px** (r=37, trazo 9, circunferencia `2π·37`) con el porcentaje en Space Grotesk 21 px, en una sola línea. En celular: 68 px y 17 px.
- **Título:** h1 de 26/30 px (22/26 en celular). Va **"Trayecto {name}" + el año** en gris. Ojo: en los datos reales `trayecto.name` es "III", así que se ve "III 2026". Anteponer "Trayecto " si el nombre no empieza ya con esa palabra.
- **Datos:** "**10** asignaturas · **26** tareas" a 14 px.
- **Filtro a la derecha** (`margin-left: auto`, `width: min(560px, 100%)`): control segmentado con fondo `muted`, padding de 4 px y radio 16.
  - Cada botón (padding `10px 14px`, radio 12, 6 px entre elementos) lleva la etiqueta de 13 px, el conteo en mono 18 px/600 y una barra de 5 px.
  - Botón activo: fondo `card`, borde `primary` y sombra.
  - En celular baja y ocupa todo el ancho, con las etiquetas "Todos, T1, T2, T3".

**Tarjetas de asignatura**
- Cuadrícula: `repeat(auto-fill, minmax(min(320px, 100%), 1fr))` con 14 px de separación. Son **3 columnas** a 1200 px, 2 en tablet y 1 en celular.
- Tarjeta: radio 20, padding `16px 20px`, 14 px entre elementos. Unos 116 px de alto en vez de ~128.
- Nombre en Space Grotesk 16/22, con un máximo de 2 líneas (`line-clamp: 2`) y `min-height: 44px`. El conteo va en mono 14 px.
- Barras de tramo de 7 px y etiquetas T1, T2, T3 en mono 11 px.
- En celular: padding `12px 14px`, 10 px entre elementos y sin `min-height` en el nombre (unos 74 px de alto).

**Esqueletos de carga:** con la misma forma (anillo de 88 px y cuadrícula de 320 px).

**Resultado esperado:** con 11 asignaturas a 1920 × 1080, el encabezado (68) + el resumen (~120) + 4 filas de tarjetas (~506) suman unos 780 px, menos que el alto visible del navegador. Comprobarlo también a 1366 × 768 (ahí puede haber un poco de scroll, y se acepta) y a 390 px.
