# Diseño de Base

Reemplaza, donde choquen, a `docs/base/historia/DISENO-v2.md` y a `docs/v2/07-DISENO-VELOCIDAD-NAVEGACION.md`
(fondo oscuro "modo gym", emojis como íconos, esquinas de 16 px). Lo demás de
esos archivos (movimiento, esqueletos, memoria, botones de volver) sigue
valiendo.

La idea: **un mostrador de gimnasio, no una app de IA**. Claro, encuadrado,
números grandes que se leen de lejos, el color del gimnasio en un solo lugar, y
los cuatro colores del semáforo siempre iguales.

## Pase 2.0 · Organización: ver sin entrar (Mateo, 26/11)

Aprobado por Mateo el 26/11. Las pantallas dibujadas están en `docs/base/pista/organizacion/` (un `.html` y su
`.png` por pantalla, con las fuentes reales) y en el tablero "Pase 2.0 · Estilos", fila "Pase 2.0 · organización".
Lo marcado **NUEVO** en violeta es función nueva; lo demás es lo de hoy reordenado. Lo que manda, en este orden:
este texto, después los `.png`. Donde el dibujo muestre un dato que la base no tiene, se agrega el dato (con su
función SQL); no se inventa ni se saca del dibujo.

**El problema (Mateo):** para ver algo hay que apretar un botón que te lleva a otro panel, y muchas cosas están
sueltas o agrupadas de más. Es una fiaca.

### Las seis reglas

1. **Ver sin entrar.** Lo que una pantalla resume se abre ahí mismo:
   - Un número del Inicio despliega su lista debajo, en el lugar, con la acción en cada fila. "Ver todo" lleva a
     la pantalla completa.
   - Un socio en cualquier lista (Socios, Para hacer hoy, Últimas entradas, Retención, Clases, Caja, la búsqueda)
     abre el **panel lateral** (`PanelSocioLateral`, § El panel lateral), no la ficha. La ficha completa queda
     para editar.
2. **Hacer sin entrar.** Cada fila trae su acción principal: Cobrar, Avisar, Aprobar, Contestar o Escribir.
   Cobrar abre siempre la hoja Cobrar encima de lo que estás mirando y vuelve al mismo lugar. Nunca navega.
3. **Menos menú.** El menú baja de 29 entradas a 12, en cuatro bloques de tres (`organizacion/menu-en-bloques.png`).
   Lo que se usa junto va en una pantalla con **pestañas arriba**. La pestaña queda en la dirección
   (`?pestana=`), así funcionan Atrás y los links. Cada dirección vieja redirige a su pestaña.
4. **Nada se pierde.** Cada pantalla de hoy sigue existiendo como pestaña. El buscador (Ctrl K) la encuentra por el
   nombre viejo (`tambien`). Los permisos por rol y las secciones apagadas por gimnasio siguen igual: un bloque
   que queda sin pestañas no aparece.
5. **Lo vacío no se muestra.** Un bloque sin nada (0 cumpleaños, 0 transferencias) no ocupa lugar en el Inicio.
6. **Dos toques para lo de todos los días:** entrar, cobrar, avisar, aprobar, contestar.

### El menú nuevo

| Bloque | Entrada del menú | Qué junta (las pantallas de hoy pasan a ser pestañas) |
|---|---|---|
| HOY | 🚪 Entrada | igual |
| | ✅ Para hacer hoy | Avisos de hoy · Vencen y cobrar · Transferencias · Interesados para escribir · Tareas |
| | 🗓️ Clases | igual |
| SOCIOS | 👥 Socios | Todos · Vencen esta semana · Deben · Dejaron de venir (Retención) · Interesados · Congelados · Cumplen este mes |
| | 💬 Mensajes | igual |
| | 🎯 Extras | Personal trainer · Lockers · Eventos |
| PLATA | 💵 Caja y ventas | Caja · Vender (Productos) · Stock |
| | 📈 Resultado del mes | Resultado · Gastos · Resumen del día |
| | 🧾 Equipo y sueldos | Horas del equipo · Liquidación de profes |
| GIMNASIO | 🏷️ Planes y precios | igual |
| | 🏋️ Sala y rutinas | Rutinas · Máquinas · Incidentes |
| | ⚙️ Ajustes | Marca y reglas (Configuración) · Tu página · Equipo y permisos · Control |

- **Fichar y mis horas** sale del menú: queda el botón ⏱️ Fichar arriba, junto a la campana (`BotonFichar`).
- Cada entrada del menú lleva su línea chica que explica qué es.
- En el celular, la barra de abajo es Inicio · Entrada · Hoy · Socios · Más. **Más** muestra los cuatro bloques
  en grilla de botones grandes (`organizacion/celular-mas.png`).
- El profe sigue viendo solo lo suyo (Clases, Sala y rutinas, Fichar).

### Pantalla por pantalla

- **Inicio** (`inicio.png`):
  - Entrada y el último resultado, como hoy.
  - **NUEVO "Plata en juego hoy"**: vencen hoy + deben + transferencias por aprobar + interesados de ayer, con
    "Resolver ahora" (lleva a Para hacer hoy).
  - Hoy en números, con **NUEVO "Volvieron este mes"**.
  - Para hacer hoy (las 3 primeras, con acción en la fila) y Últimas entradas.
  - Ahora y lo que sigue.
  - **NUEVO Cumpleaños hoy**, con "Saludar" por wa.me.
  - Accesos rápidos, abajo.
- **Para hacer hoy** (`para-hacer-hoy.png`):
  - Una sola lista, ordenada por plata en juego, con filtros arriba con su número. Cada fila trae su acción.
  - **NUEVO** tildar como hecho, "Hecho hoy" al costado con quién y a qué hora, "Deshacer el último" y la barra de
    lo resuelto.
  - Lo que sale de un hecho (cobrado, aprobado, avisado, contestado) se tilda solo cuando ese hecho existe. A mano
    se tildan solo las tareas y lo que no tiene un hecho.
  - "Avisar a los 7" abre los wa.me de a uno, con el mensaje listo. Nunca un envío automático.
  - En la transferencia, "Debe $X (plan)" y amarillo si el monto no coincide (decisión de Mateo del 25/11).
- **Socios** (`socios.png` y `ver-sin-entrar.png`):
  - Las pestañas de arriba, con su número.
  - **NUEVO** las columnas "Última vez" y "Este mes" (veces que vino).
  - La acción de cada fila según el estado.
  - **NUEVO** elegir varios: WhatsApp de a uno con el mensaje listo, o exportar.
  - Tocar el nombre abre el panel lateral.
- **Panel lateral** (`ver-sin-entrar.png`):
  - El resultado a todo color y "Cobrar $X" grande.
  - WhatsApp y Congelar.
  - **NUEVO** tres números: este mes, última vez, semanas seguidas.
  - Último pago, si lo dejaron pasar, el teléfono, y "Abrir la ficha completa".
- **Ficha** (`ficha-socio.png`):
  - El resultado arriba con nombre y plan, y las acciones al costado (Renovar, WhatsApp, Cambiar plan, Congelar,
    Editar).
  - **NUEVO** cuatro números: veces este mes con el promedio del gimnasio, semanas seguidas con la mejor racha,
    última vez con el horario en que suele venir, y cuánto debe.
  - **NUEVO "Su historia"**, una línea de tiempo con pagos, entradas, avisos, reservas y congelamientos.
  - **NUEVO "Cuándo viene"**, por día de la semana.
  - Los datos de contacto.
  - Sin pestañas: todo en una página, lo importante arriba.
- **Resultado del mes** (`resultado-del-mes.png`):
  - Pestañas Resultado · Gastos · Resumen del día.
  - Entró, gastos y ganancia.
  - **NUEVO "Si cobrás lo que falta"**: proyección de solo lectura, con lo que vence hasta fin de mes y lo que se
    debe.
  - Lo cobrado día por día, de dónde viene la plata, y altas, bajas y volvieron.
  - "Para el contador" exporta lo de siempre.
- **App del socio** (`app-socio.png`):
  - El estado con el QR, y el aviso de vencimiento con Renovar.
  - **NUEVO** la racha de semanas seguidas.
  - **NUEVO "¿Hay mucha gente?"**: las últimas 4 semanas por hora, con la hora actual marcada.
  - Sus clases, y los accesos de siempre.

### Datos: de dónde sale cada cosa nueva

Todo se calcula y nada se guarda (regla central). Una función SQL por dato, en el lote de la pantalla, con `set
search_path = ''`, `revoke` y su prueba en negativo (otro gimnasio y un rol sin permiso dan error, nunca vacío):

- **Última vez, veces este mes, semanas seguidas y cuándo viene:** de las entradas que ya se guardan.
- **Volvieron este mes:** socios que estuvieron 14 días o más sin entrar, o con la cobertura vencida, y que este mes
  volvieron a pagar. Sale de los pagos y las entradas, y de `avisos_enviados` si se les escribió.
- **Plata en juego y "Si cobrás lo que falta":** de las mismas funciones que hoy dan Vencen hoy, Deben y
  Transferencias. El monto sale de `calcular_acceso` y del precio vigente del plan. **Prohibido calcular plata en
  TypeScript.** Solo muestran números: no mueven plata.
- **Cumpleaños:** `socios.fecha_nacimiento`, en el día local del gimnasio. Si falta la fecha, no aparece.
- **¿Hay mucha gente?:** de las entradas de las últimas 4 semanas, por hora local, sin nombres (lo ve el socio).
- **Tildar hecho:** primero se deriva del hecho (pago, aprobación, `avisos_enviados`, mensaje contestado). Para lo
  que no tiene un hecho (tareas, "ya lo llamé"), una tabla nueva de hechos con quién y cuándo, y "deshacer" =
  anular, no borrar. RLS en la misma migración.

### Cómo entra

- **Estado al 22/12: las llaves del diseño 2 (incluida `pase_2_organizacion`) son lo normal, prendidas en todos los gimnasios y sin apagado por gimnasio (`LLAVES_NORMALES`). Lo que sigue describe cómo entraron.**
- **Llave `pase_2_organizacion`** (Funciones nuevas: "Pase 2.0: menú en bloques y ver sin entrar"): prendida en
  los `[demo]`, apagada en Temple Gym hasta que Mateo la prenda.
- Con la llave apagada, todo se ve exactamente como hoy (inventario de pantallas en verde contra la foto de antes).
- Las funciones nuevas de la base son aditivas (expandir), así el código anterior sigue andando contra la base nueva.
- Lo viejo se saca recién después de 7 días con la llave prendida en Temple Gym, en otra publicación (contraer).

## Pista Semáforo (Mateo, 24/11)

El diseño que manda está en `docs/base/pista/semaforo/`: 10 pantallas, cada una con su `.html` (colores, tamaños y radios
exactos) y su `.png` (cómo tiene que verse): componentes, inicio-panel, inicio-celular, socios, ficha-socio, caja,
clases-de-hoy, kiosco, app-socio y app-socio-debe. Las que no están dibujadas se arman solo con las piezas de `componentes.png`.

- **Llave:** `pista_semaforo` (funciones nuevas, por gimnasio; migración `20261124100000`). Apagada en los gimnasios reales,
  prendida en los `[demo]`. Viaja con la dirección (`gimnasio_por_host/slug`, sin un viaje más) y el `<html>` lleva
  `data-semaforo="si"` solo con el estilo Pista. Sin el atributo, Pista y el clásico quedan como estaban.
- **Tokens** (bloque "Pista Semáforo" al final de `globals.css`; ninguna pantalla escribe un color): fondo `#0E151C`, menú
  `#0A1016`, tarjeta `#18222C`, tarjeta alta `#2A3845`, borde `#3A4A58`, texto `#EEF2F5`, texto suave `#9AAAB8`.
  Puerta: pasa `#16A34A`/`#052E14`, vence `#FBBF24`/`#1F1300`, no pasa `#DC2626`/blanco (botón `#B91C1C`).
  Etiquetas: al día `#123B23`/`#4ADE80`, vence `#3D2E0A`/`#FBBF24`, debe `#3F1515`/`#F87171`, congelado `#13294B`/`#93C5FD`,
  de baja `#2A3845`/`#C9D3DB`, prueba `#2E1F4D`/`#C4B5FD`. El acento es el de cada gimnasio.
- **Piezas únicas:** botón siempre píldora (`.boton` 50, `.boton-principal` 60, `.boton-chico` 40 dentro de filas; variantes
  `.boton-claro`, `.boton-peligro`, `.boton-suave` y la de borde por defecto); campo y búsqueda píldora de 54; etiqueta de
  estado de 30 en mayúscula (`.pildora-*`); filtros de 44 (`.pestana`); aviso píldora de 56 (`.mensaje-*`); fila de 64;
  tarjeta de radio 24; vacío con emoji, título y botón; títulos en Big Shoulders mayúscula.
- **El resultado de la puerta:** `src/components/ResultadoPuerta.tsx`, el mismo en el Inicio, la ficha, el kiosco y la app
  del socio (la Entrada pinta su franja con los mismos tokens). PASA / NO PASA sale de `puede`; el texto, de `calcular_acceso`.
- **Emojis:** un solo mapa (`src/lib/emojis.ts`). Con la llave, el layout lo convierte en CSS y cada `<Icono>` muestra el emoji
  (aria-hidden); los íconos de control (cerrar, más, buscar, flechas) y los que pasan `linea` siguen de línea.
- **Celular:** una columna a 360/390, la barra de abajo con lo principal del rol y **Más**.
- **Cómo se prueba:** `scripts/e2e/semaforo-pantallas.mjs` (captura al lado del `.png` en el artefacto `pantallas`, más
  1366×768 sin bajar, accesos sin repetir, Salir lejos del nombre, botones píldora, colores solo de tokens, 360 sin desborde).

## Pase 2.0 · El rediseño "Pista" (aprobado para programar, Mateo 16/11 12:34)

> **Aprobado para programar (Mateo, 16/11 12:34): "que tenga las mismas páginas y que tenga las funciones, y que nada se
> rompa. Que pruebe todo y de ahí recién se publiquen todos los cambios."** Es un cambio de aspecto sobre las mismas pantallas:
> no se agregan ni se sacan páginas, secciones ni funciones, y no se arma el "Inicio por rol" (queda para después, si Mateo lo
> pide). Se programa DESPUÉS de los pedidos ⏳ de `CAMBIOS-MATEO.md`. Se publica todo junto, una sola vez, cuando todo esté
> probado. Los tokens de abajo reemplazan a los de "Tokens" cuando el gimnasio tiene el estilo Pista.

**Decidido por Mateo (16/11):**
- Estilo **A · Pista**: oscuro y deportivo, títulos grandes condensados (Big Shoulders Display) y texto en Inter, un acento
  fuerte (naranja por defecto). Se edita con lo que Mateo vaya pasando; Claude recomienda.
- Orden de Pase 2.0, el de Mateo: visual → estructura → detalles → funciones → agregados → seguridad. Después, la
  profesionalización (cuando diga "terminado oficialmente").
- Primero diseños (el lienzo), después código.
- **Cambia cómo se ve y se mueven algunas cosas de lugar. Nada más: ninguna función se pierde.**
- **Los colores se pueden cambiar** (por gimnasio).
- Botones más lindos, algún que otro emoji, más organizado visualmente.
- La página de cada gimnasio también se rediseña: diseño, dibujos, estilo y botones.

**Decidido por Mateo (16/11, segunda tanda):**
- **Claro y oscuro:** el mismo diseño Pista en las dos versiones, oscuro por defecto. Cada gimnasio (y cada compu) elige.
  Reemplaza a "claro por defecto" de más abajo cuando Pista se apruebe.
- **Colores del gimnasio:** su color principal (de una paleta probada, o uno propio que el sistema corrige si no se lee o si se
  parece al semáforo) y claro u oscuro. Nada más: la paleta completa no se abre.
- **Emojis en pocos lugares:** en los accesos rápidos, los avisos y las pantallas vacías. El menú y los botones de acción
  siguen con íconos de línea (D38). Mateo sabe que en Windows los emojis se ven distintos.
- **Página del gimnasio:** dibujos propios de Pase (pesas, bici, gente entrenando) en el color del gimnasio, más sus fotos cuando
  las sube. Nunca queda vacía.

**Los tokens de Pista** (los mismos nombres que la sección "Tokens"; cambian los valores):

| Token | Oscuro (por defecto) | Claro |
|---|---|---|
| `--fondo` | `#121A22` | `#F3F5F7` |
| `--superficie` | `#1A2530` | `#FFFFFF` |
| `--superficie-2` (filas, chips, tarjetas dentro de tarjetas) | `#22303C` | `#EDF0F3` |
| `--borde` | `#22303C` | `#E1E6EB` |
| `--texto` | `#EEF2F5` | `#121A22` |
| `--texto-2` | `#8FA0AE` | `#55626E` |
| `--texto-3` (títulos de grupo del menú) | `#6F8190` | `#6B7884` |
| `--acento` | color del gimnasio; sin elegir, `#FF7A3D` | el mismo, corrido a más oscuro si no da 4,5:1 sobre el fondo claro |
| `--sobre-acento` | negro (`#121A22`) o blanco según el contraste | ídem |
| Semáforo en oscuro | `--ok #3DDC84` · `--atencion #FFC24D` · `--no #FF5A5A` · `--prueba #4DA3FF` | los de la sección "Semáforo" |

**Letra:** títulos de pantalla, de sección y números grandes en **Big Shoulders Display 800, en mayúsculas**; todo lo demás sigue
en **Barlow**, que ya está cargada (en las muestras se ve Inter: se cambia por Barlow para no sumar peso). Big Shoulders va
como un solo archivo woff2 propio en `src/app/fuentes/` (latino, solo el peso 800, con `preload` y `font-display: swap`, y una letra
condensada del sistema de respaldo). Los números de plata y de cantidades, con cifras tabulares.

**Forma:** tarjetas con radio 16 px y sin sombra (en oscuro se separan por el tono; en claro, borde de 1 px); botones con radio
12–14 px y alto mínimo 52 px (los ítems del menú, 44 px); el botón principal de cada pantalla, lleno con el acento; el
secundario, con borde de 2 px del acento; los demás, en `--superficie-2`. El menú lateral se queda como está (buscador con
Ctrl K, Inicio, grupos Hoy / Socios / Plata con su título en mayúsculas chicas), con el ítem activo lleno con el acento.

**Emojis (D, Mateo 16/11):** solo en los accesos rápidos de Inicio, en los avisos y en las pantallas vacías. Menú y botones de
acción: íconos de línea (D38).

**Página del gimnasio:** los mismos bloques de hoy (L1 y D83) con los tokens de Pista y el color del gimnasio; los dibujos propios
de Pase van donde hoy no hay foto. Si los dibujos no están listos, se usa el color del gimnasio de fondo (nunca un hueco).

**Cómo se ve:** `docs/base/pista/inicio-panel.dc.html` y `docs/base/pista/app-socio.dc.html` (copias de las muestras que aprobó
Mateo en su lienzo de claude.ai). Son referencia visual, no código de la app: de ahí salen los colores, tamaños, radios y la
disposición. Las pantallas que no tienen muestra se hacen con las mismas reglas.

**Los huecos que hay que cubrir sí o sí (revisión de Claude, 18/11):**
1. **Estilo y modo son dos cosas.** `estilo` (`clasico` | `pista`) es por gimnasio. `modo` (`claro` | `oscuro`) es por gimnasio, y cada
   usuario lo puede cambiar para sí (D37, ya existe). Los dos van como atributos en `<html>` (`data-estilo`, `data-modo`), puestos en
   el servidor: nunca se ve un parpadeo del estilo viejo antes del nuevo.
2. **Más rápida que hoy, no igual.** Pista es solo CSS: variables y clases, ninguna librería nueva. Se mide antes y después en
   cada pantalla: el JS y el CSS por ruta, el LCP y el Lighthouse. Lo de después tiene que ser igual o mejor en todas, y el
   número queda en `VELOCIDAD.md`.
3. **Lo que se imprime sigue claro:** el cartel del QR (A4), los recibos y los comprobantes salen siempre en claro, en los dos modos
   (`@media print`). Nunca se imprime una hoja negra.
4. **El QR se ve siempre negro sobre blanco**, también en oscuro, con su margen blanco: si no, los lectores no lo leen.
5. **Lo que no tiene muestra también entra:**
   - los gráficos de Resultado (colores de las series en tokens);
   - los campos de texto y su texto de ayuda (con contraste);
   - el foco visible del teclado;
   - las hojas y modales, la barrita del DNI y los avisos de QR;
   - la tablet y la TV (se leen de lejos);
   - el super admin;
   - las pantallas de cargando, vacía, error y sin internet;
   - los logos y fotos de los gimnasios sobre fondo oscuro;
   - la imagen para compartir y el ícono (ya salen del color del gimnasio).
6. **Nada de lo de antes se pierde:**
   - El inventario cuenta botones, secciones y acciones por pantalla con el estilo clásico. Con Pista el número tiene que ser el
     mismo, pantalla por pantalla.
   - Las capturas de antes y de después se comparan de a pares y se miran.
   - Si una pantalla de Pista no llega a estar lista, en esa pantalla manda el estilo clásico: nunca una pantalla a medio hacer.



**Para no olvidar en el rediseño (recomendado por Claude, 16/11):**
- Todo lo que ve el socio, no solo el panel: la tablet, la TV, la app, el cartel del QR, los recibos, la imagen al compartir
  el link, el ícono de la app.
- Las pantallas que nadie diseña: cargando, vacía, error y sin internet.
- El panel del dueño en el celular.
- Un Inicio por rol (recepción, dueño, profe), con lo suyo arriba.
- Entrada y Cobrar siempre en el mismo lugar, y "Novedades" para avisarle al equipo de Benja qué cambió.
- El semáforo no lo cambia nadie.
- El logo de Pase.

**Cómo se programa, cuando se apruebe (para que no se rompa ni se pierda nada):**
1. **Inventario antes:** por cada pantalla, cada botón, sección, número y acción que tiene hoy (sale de `src/lib/panel/secciones.ts`,
   de cada `page.tsx` y de los `data-*` que usan los e2e). Una prueba nueva recorre el inventario en el estilo nuevo: si falta
   algo, no se publica.
2. **Solo el aspecto:** tokens, componentes y lugar en la pantalla. Ni lógica, ni base, ni plata en la fase visual.
3. **Detrás de una llave por gimnasio** ("estilo Pista"): prendido en los `[demo]`; a Temple Gym lo prende Mateo cuando lo
   aprueba, y se vuelve al de antes con un toque.
4. **Las 250 pruebas e2e pasan sin cambios** (usan `data-*`, no estilos), más capturas antes y después de cada pantalla en compu y
   celular, y comparación de capturas para que nada se mueva sin querer.
5. Publicación fuera de 16–22 h, como siempre.

## Tokens (todo sale de acá: ningún color suelto en el código)

### Claro (por defecto)

| Token | Valor | Para qué |
|---|---|---|
| `--fondo` | `#F4F5F6` | Fondo de la pantalla (gris muy claro, frío; no crema) |
| `--superficie` | `#FFFFFF` | Tarjetas, panel lateral, avisos |
| `--borde` | `#E2E4E8` | Separadores y bordes de 1 px |
| `--texto` | `#15171A` | Texto principal |
| `--texto-2` | `#5B616B` | Etiquetas y texto secundario |
| `--acento` | color del gimnasio | La acción principal, el ítem activo del menú, los íconos activos |
| `--sobre-acento` | blanco o negro según el contraste del color del gimnasio | Texto encima del acento |

### Oscuro (elegible)

| Token | Valor |
|---|---|
| `--fondo` | `#111315` |
| `--superficie` | `#1A1D20` |
| `--borde` | `#2B2F34` |
| `--texto` | `#F2F3F5` |
| `--texto-2` | `#A2A8B1` |

### Semáforo (fijo, igual en claro y oscuro, nunca lo cambia el gimnasio)

| Token | Valor | Significa |
|---|---|---|
| `--ok` | `#1E9E5A` | Puede pasar |
| `--no` | `#D6383A` | No puede pasar |
| `--atencion` | `#D88A0B` | Por vencer (3 días o menos) o algo para mirar |
| `--prueba` | `#2D6FD8` | En prueba |

Cada uno con su versión suave para fondos (`--ok-suave`, etc.), calculada con
`color-mix`. Si el color del gimnasio es muy parecido a uno del semáforo, el
acento se corre un poco de tono: el semáforo tiene que distinguirse siempre.

El gimnasio elige claro u oscuro en Configuración → Marca; cada usuario puede
cambiarlo en Mi cuenta (D37). Se guarda en la base, no en el navegador.

## Tipografía

- **Títulos y números:** Barlow Condensed, 600 y 700. Siempre con
  `font-variant-numeric: tabular-nums` en números, para que no bailen.
- **Texto:** Barlow, 400 y 500.
- Con `next/font` (sin pedidos a Google en cada carga).

Escala: número grande de Inicio 44 px · título de pantalla 28 px · nombre en el
aviso 22 px · texto 15 px · etiqueta 13 px. La jerarquía se hace con el tamaño
y el peso, no con cajas.

Sin mayúsculas sostenidas en etiquetas ni texto con letras separadas. La única
excepción son los títulos de grupo del menú lateral (HOY, SOCIOS, PLATA,
GIMNASIO): van en mayúsculas chicas y en gris, como pidió Mateo.

## Forma

- Esquinas: 10 px en tarjetas, 8 px en botones y campos. Nada de 16 px o más.
- Sombra: ninguna en lo que está quieto. Una sola sombra suave para lo que flota
  (avisos, panel lateral, menú abierto).
- Bordes de 1 px con `--borde` para separar; nada de cajas dentro de cajas.
- Alto mínimo de lo que se toca: 48 px (recepción y celular).

## Íconos (D38)

- Un set de línea (`lucide-react`), trazo 1,75, 20 px, `currentColor`.
- Un solo componente `Icono` con los nombres que usa Base (`entrada`, `socios`,
  `caja`, `clases`, …), para cambiar el set en un solo lugar.
- Inactivo: `--texto-2`. Activo o principal: `--acento`. En el semáforo: el
  color del estado.
- **Ningún emoji como ícono**, en ningún panel, app ni página. (Un emoji que el
  dueño escribe en un texto suyo es de él y se respeta.)

## Textos (que no parezcan hechos por una IA)

- Valen para todo lo que se lee: paneles, app, página del gimnasio, página de
  venta de Base, super admin, mensajes de WhatsApp armados y mails.
- Voz concreta y corta, en español rioplatense neutro. Cada texto dice algo que
  se puede comprobar: "Te quedan 12 días", no "Disfrutá tu experiencia".
- Nada de frases de IA: "experiencia única", "llevá tu gimnasio al siguiente
  nivel", "sin complicaciones", "potenciá", "solución integral".
- Los paneles son sobrios y densos donde se trabaja (recepción, caja, socios), y
  más aireados donde se lee (la página del gimnasio, la app del socio).
- En la fase de fluidez se revisan **todos** los textos visibles con esta regla.

## Lo prohibido

- Degradados violeta o azul, y degradados de decoración en general.
- Emojis como decoración o como ícono.
- Grillas de tarjetas iguales "ícono + título + texto".
- Frases vacías ("Potenciá tu gimnasio", "La solución integral").
- Testimonios, números o logos de clientes inventados.
- Fotos de banco. Si el gimnasio no subió foto, la portada usa su color y su
  nombre, no una foto ajena.
- Sombras exageradas, esquinas muy redondas, vidrio con degradado.

## Navegación

Como la de Sillón y la de yadeportes (D47): barra lateral con el buscador
(Ctrl+K) arriba, Inicio destacado y **cuatro secciones principales**, cada una
con una línea que explica qué es. El resto, adentro de cada sección o en
"Más". La propuesta, que el agente ajusta al menú de hoy (VD-11) sin perder
ninguna pantalla:

```
Buscar…                       Ctrl K
Inicio

HOY        Entrada, vencen hoy, para hacer hoy
SOCIOS     Socios, interesados, retención, mensajes
PLATA      Cobrar, caja, ventas, gastos, resultado
GIMNASIO   Clases, rutinas, equipo, página, configuración
```

En celular: barra de abajo con las mismas cuatro más Inicio.
Lo que el rol no puede usar no aparece. Lo que el gimnasio apagó tampoco.

## Recepción: el mostrador

Pensada para la compu del mostrador con teclado; tiene que andar igual en tablet
y en celular.

```
┌──────────────────────────────────────────────────────────────────┐
│  [ DNI, nombre, teléfono o pasá el QR…                    F2 ]   │  ← barra gigante, siempre arriba
├──────────────────────────────────────────────────────────────────┤
│  Adentro 23 │ Entraron hoy 141 │ Vencen hoy 6 │ Deben 18 │ Caja $  │  ← franja fija de números
├────────────────────────────────────────┬─────────────────────────┤
│  Últimos ingresos (en vivo)            │  Cobrar  Alta  Pase día │
│  19:42  ● Lucía Pérez   Mensual  12 d  │                         │
│  19:41  ● Juan Gómez    Debe desde 3/11│                         │
│  …                                     │                         │
│                                        │      ┌─────────────────┐│
│                                        │      │▌Lucía Pérez     ││ ← avisos abajo a la derecha
│                                        │      │▌Mensual · 12 días││
│                                        │      └─────────────────┘│
└────────────────────────────────────────┴─────────────────────────┘
```

### Qué es lo principal de cada Inicio (D58)

- **Recepción:** el mostrador de arriba. Primero la barra de búsqueda, después
  la franja de números y la lista en vivo. Para hacer hoy va al costado.
- **Dueño:** el saludo, los accesos rápidos, los números y **Para hacer hoy**
  como bloque principal (VD-13D). La lista en vivo va debajo.

### El aviso flotante (BASE-3)

Abajo a la derecha, **sin tapar nunca** el botón de Entrada ni la barra fija
(D56):
- Si está el botón flotante de Entrada, los avisos se apilan arriba de él.
- Si está la barra fija a la derecha, los avisos van a la izquierda de la
  barra.
- En la recepción con el mostrador, la búsqueda está arriba y la esquina queda
  libre.


- 360 px de ancho, abajo a la derecha, encima de todo. En celular, abajo a lo
  ancho.
- Franja de color de 6 px a la izquierda con el color del semáforo.
- Primera línea: nombre (22 px, condensada). Segunda: lo que importa según el
  color (plan y días · motivo del rechazo · "vence el jueves" · "prueba hasta el
  12/11").
- Se apilan hasta 3; el más nuevo abajo. El cuarto empuja al más viejo.
- Se esconde solo: verde, amarillo y azul 1,5 s grandes y 8 s en pastilla; **el rojo no se achica: queda hasta que alguien lo atienda o lo cierre (tope de 10 min)** (D71, NOCHE-1211 E2; esto reemplaza lo que decía 5, 8 y 12 s).
  Con el mouse o el dedo encima, no se esconde.
- Tocarlo lo fija y abre el panel lateral con la ficha rápida y la foto (D72). Tiene X.
- Entra deslizando 160 ms; con `prefers-reduced-motion`, aparece sin moverse.

### El panel lateral

- 440 px desde la derecha; en celular, pantalla completa que sube desde abajo.
- Arriba, fijo: foto, nombre, DNI y el estado con su color.
- Vigencia con barra (desde/hasta, meses y días que le quedan).
- Si no puede pasar: cuánto debe y desde cuándo, y **COBRAR AHORA** con el
  monto sugerido, ancho, en `--acento`. Debajo, "Dejar pasar igual" (pide motivo).
- Después: último pago, próximo pago, historial de pagos, últimos ingresos,
  notas, WhatsApp.
- Esc, la X y el click afuera lo cierran. Nunca se abre un panel encima de
  otro: el nuevo reemplaza al anterior.

## Modales (todos)

X visible arriba a la derecha; Esc y click afuera cierran (salvo que haya algo
escrito sin guardar: ahí pregunta una vez). Nunca dos modales apilados. Nunca
quedan trabados en "Guardando…": si la acción falla o tarda más de 10 s, se ve
el error y se puede reintentar.

## Página del gimnasio

La foto real del gimnasio manda. Portada: foto, nombre, dirección y los dos
botones ("Soy socio", "Quiero ser socio"). Planes en tarjetas simples (nombre,
precio, qué incluye, un botón). Clases de la semana en grilla. Horarios, mapa,
WhatsApp. El color del gimnasio solo en los botones.

## La marca Base (D39)

- Nombre visible: **Pase** (D69; antes Base, D39). Donde hoy dice "Gym OS" en algo que ve la gente
  (ingreso, página de venta, super admin, mails, títulos, `manifest`, imagen
  OG, pie "hecho con"), pasa a "Base".
- El panel de cada gimnasio muestra la marca del gimnasio, no la de Base. Base
  aparece solo en el pie y en lo de la plataforma.
- El repo, el código, las tablas, las variables y los nombres de archivo no
  cambian.

## Vuelta grande 29/11 (Pase 2.0)

### Ítem 1 · Pase 2.0 es el único
- **Qué cambia**: el menú en bloques, las pestañas, Para hacer hoy, ver sin entrar, la ficha con sus números, Resultado con "Si cobrás lo
  que falta" y la app con "¿Hay mucha gente?" son para todos los gimnasios, siempre. El proxy deja de mirar `pase_2_organizacion`: la
  cabecera `x-gimnasio-organizacion` vale "si" para todos y las direcciones viejas llevan a su pestaña. En la base, `exigir_organizacion`,
  `si_cobras_lo_que_falta` y `ocupacion_por_hora` dejan de pedir la llave (siguen pidiendo el rol).
- **Por qué**: Temple ya la tiene prendida y mantener dos menús duplica pruebas y errores.
- **Compu y celular**: lo mismo que ya se veía con la llave prendida.
- **Nada se pierde**: los accesos rápidos elegidos, las preferencias y los links guardados siguen andando (las direcciones viejas
  redirigen a su pestaña). La llave queda en el catálogo y en los datos.
- **Publicación posterior (≥7 días, como el clásico)**: sacar el menú viejo del código (`Navegacion` sin bloques, `PestanasSocios`,
  la rama `organizacion !== true` del proxy) y la llave del catálogo. Anotado en PASE-1.0.md.

### Ítem 2 · Navegación: lateral con lo principal + "Manejo"
- **Lateral (compu)**: Inicio + lo principal del rol (por defecto Entrada, Para hacer hoy, Socios y Caja) y, fijo abajo, **Manejo**. Lo
  principal sale de datos: `configuracion_gimnasio.lateral_principal` (por rol), lo elige el dueño en Manejo → "Elegir qué va en el
  lateral" (hasta 6; `guardar_lateral`; queda en el historial de configuración). Llega en el mismo viaje del contexto (`lateral_panel`).
- **Manejo** (`/panel/manejo`): arriba, chicas, las que están en el lateral; abajo, grandes (BotonAcceso: ícono de color, título y una
  línea), todas las demás agrupadas por tema: Hoy, Socios, Plata, Gimnasio, **Equipo** (Equipo y sueldos). Al entrar a Manejo, o parado en
  una sección que no es principal, el lateral se despliega con todo, chico y con cada grupo plegable (`<details>`, sin JS).
- **Siempre se vuelve**: cada sección tiene "← Manejo" arriba (en Encabezado, desde el servidor) y Manejo está siempre en el lateral.
- **Celular**: barra de abajo con Inicio + las tres primeras principales + Manejo (reemplaza "Más"); Mi cuenta y Cerrar sesión, al pie de Manejo.
- Ctrl+K sigue encontrando todo. Lo que el rol no puede ver no aparece en ningún lado (principalesDe filtra por bloquesPara).

### Ítem 3 · Un solo botón de acceso; Inicio con la Entrada arriba y los accesos debajo
- **BotonAcceso** (`src/components/panel/BotonAcceso.tsx`) es el único botón de acceso del panel: grande (ícono de color, título y una línea
  de qué es) o chico (una fila). Lo usan Manejo, los accesos de Inicio y, desde el ítem 5, "Más de Entrada". Press en CSS (`:active`).
- **Inicio**: la caja de la Entrada arriba y, justo debajo, los accesos que eligió cada persona (antes, con Pase 2.0, quedaban al final de
  todo). Después la plata en juego, los números de hoy y el resto, como estaban. El primer acceso ya no va pintado: un solo verde por pantalla
  (el de la Entrada). La línea de cada acceso es la descripción de su sección (la misma del buscador).

### Ítem 4 · Más claro
- **Un escalón más claro** el modo oscuro (el de los gimnasios): fondo #141D26 (antes #0E151C), tarjeta #1E2934 (antes #18222C); en Pista sin
  semáforo, fondo #17202A y tarjeta #1F2B37. La tarjeta alta queda en #2A3845 (es la superficie contra la que se mide el acento, marca.ts).
- **Más contraste** en el texto secundario: oscuro #B4C1CC (antes #9AAAB8, 6,8:1 → 8,5:1 sobre la tarjeta); claro #485560 (antes #55626E).
- **Color por grupo** (tokens `--sec-hoy`, `--sec-socios`, `--sec-plata`, `--sec-gimnasio`, `--sec-equipo`, uno para oscuro y otro para claro):
  solo el ícono de cada BotonAcceso (Manejo y accesos de Inicio). No usa el verde/amarillo/rojo del semáforo y nunca es lo único que dice
  qué es (el título está siempre).
- **Claro/oscuro por persona**: ya estaba (Mi cuenta → cookie `tema`, D37); manda sobre el del gimnasio. No se toca.

### Ítem 5 · Entrada simple
- A la vista: el campo grande (nombre, DNI, número, QR o llavero) y el resultado; arriba, si hay más de una sede, en qué puerta se anota.
  El cartel de emergencia activa y el aviso sin internet siguen arriba del campo (son de la puerta, no de "más").
- **"Más de Entrada · N entradas hoy"**: un botón que abre una hoja (`<dialog>` nativo: Esc y tocar afuera la cierran, el foco queda adentro,
  lo de adentro no se desarma al cerrar). Adentro: Control de la puerta (BotonAcceso; no para la recepción), la caja del turno, la emergencia
  (dueño y encargado), quién entró hoy e Invitados. En la compu es un panel a la derecha; en el celular sube desde abajo.
- La ventana flotante (F2) no cambia: ya era un campo y el resultado.

### Ítem 6 · Para hacer hoy dividido, y lo hecho se va
- **Qué cambia**: los filtros pasan a ser lo que hay que HACER — **Cobrar** (deben), **Avisar** (vencen hoy), **Aprobar** (transferencias),
  **Contestar** (interesados) —, siempre los cuatro con su número aunque estén en cero; Tareas aparece solo si hay.
- **Lo hecho se va**: al avisar, tildar o marcar hecha una tarea, la fila se corre y se cierra (220 ms, `.fila-se-va`; nada con
  `prefers-reduced-motion`), el número de su grupo baja y abajo aparece "Aprobada: Ana · Deshacer". La acción llega a la base recién a los
  5 s: Deshacer la cancela sin tocar nada. Si la base dice que no, la fila vuelve con el error. Al salir de la pantalla, lo pendiente se manda
  en el momento (`pagehide`). Vibración corta en el celular.
- **Por qué**: cada acción hacía acción + `revalidatePath` + `router.refresh` (tres viajes a una base a ~190 ms) antes de cambiar algo en
  pantalla; ahora el primer cambio es inmediato y el refresco va por detrás.
- **La plata nunca es optimista**: Aprobar se manda en el momento ("Aprobando…" al instante) y la fila se va con el sí de la base, sin
  deshacer (se anula desde Caja). Cobrar no cambia: abre la hoja de cobro.
- **Compu**: el aviso de deshacer, abajo a la derecha. **Celular**: abajo, encima de la barra.

### Ítem 7 · Acciones rápidas en todo nombre de socio
- **Un solo componente**: `NombreSocio` (el nombre como link a la ficha) + `AbrirEnLateral` (lo intercepta) + `PanelSocioLateral`, que arriba de
  todo trae ahora **WhatsApp** (wa.me con el texto armado: saludo y, si debe, el monto que dio la base), **Cobrar** (la hoja encima),
  **Anotar entrada** (`entradaRapida` en verde: si la base dice que no, muestra por qué y no anota), **Ficha** y **Copiar DNI**.
- **Dónde**: Socios, Retención, Mensajes y Resultado ya tenían el nombre como link; se suman Para hacer hoy y la lista de una clase. Caja
  muestra el nombre sin el id del socio: lo suma el ítem 9 (registro de movimientos con su socio).
- **Compu**: el panel a la derecha, las acciones en una grilla de 3 arriba. **Celular**: el panel ocupa la pantalla, la misma grilla.

### Ítem 8 · Socios ordenado
- **Arriba**: el título con **Nuevo socio** grande (verde, 56 px) y un botón **⋯** con Importar de un Excel, Duplicados y Exportar (en compu
  y celular; antes en la compu eran tres botones más). Debajo, el **buscador grande** (64 px, letra 20).
- **Estados en una fila**: Todos · Al día · Por vencer · Vencidos, siempre a la vista con su número (en el celular, la fila se corre de costado).
- **Filtros**: un botón que abre el resto — en pausa, sin plan, nuevos (30 días), de baja, por la web, planes y etiquetas — con "Sacar estos
  filtros". En la compu se despliega debajo del botón; en el celular sube como hoja desde abajo. Si hay uno elegido, abre abierto y el botón
  dice cuál. Sin JS (`<details>`).
- **Ficha**: las acciones (Entrada, Cobrar, Vender, WhatsApp, Editar, Cambiar plan, Dar de baja) suben junto al nombre, antes del resultado.
- **Interesados**: los estados en una fila con su número, como Socios. Sin rediseño (viene aparte).

### Ítem 9 · Caja que se abre y se cierra sola
- **El saldo con que se abre** (arregla el error de plata del 0c): el del último turno cerrado, aunque se haya cerrado solo sin contar (lo
  que el sistema dice que quedó), marcado "sin contar". El fondo fijo, si el gimnasio lo tiene, sigue mandando. Lo calcula la base
  (`privado.fondo_sugerido`); la pantalla solo lo muestra.
- **Se abre sola** (`configuracion_caja.abrir_sola`, Configuración → Caja, del dueño; **apagado** de entrada en todos los gimnasios): con el
  primer cobro en efectivo del día (la hoja Cobrar dice "Al cobrar se abre la Caja X con $Y") y cuando entra la recepción (una vez por día y
  por dispositivo, sin frenar la pantalla, con un aviso y "Corregir"). Siempre en la base (`abrir_caja_sola`, con candado: dos aperturas a
  la vez = una caja). El saldo se corrige mientras el turno está abierto (`corregir_fondo`, quien la abrió o el dueño/encargado).
- **Se cierra sola** a la hora de cierre (dato editable: la "hora de corte" de siempre, ahora "Hora de cierre") y queda **para revisar**.
  Ya era así, sin cron (D20).
- **Pantalla**: pestañas **Hoy · Turnos anteriores · Cierre del día · Registro** (antes, dos botones arriba). En Hoy, arriba, el turno (quién,
  desde cuándo, efectivo, otros medios, cuánto tiene que haber, Cerrar y contar); abajo, **Para revisar** plegado con su número (se abre solo
  si no hay ningún turno abierto). La recepción ve solo Hoy (arqueo ciego).
- **Registro**: cada cobro, ingreso, retiro, apertura y cierre con quién, qué, cuánto, cuándo, en qué caja y de qué socio (el nombre abre las
  acciones rápidas). Filtros por días, qué y quién, en la dirección (sin JS). Dueño y encargado. Hasta 3 meses por vez.
- **Compu**: la lista del registro en filas anchas. **Celular**: cada movimiento en dos renglones; los filtros uno debajo del otro.

### Ítem 10 · Mensajes: una conversación por socio
- **Qué cambia**: la bandeja deja de ser un hilo por fila y pasa a ser **una fila por socio**: la que espera respuesta arriba, después la más
  nueva; con el estado y el motivo de su último tema, lo último que escribió y cuántos temas tiene (si son más de uno). Las pestañas
  (Abiertos, Nuevos, En curso, Resueltos, Todos) cuentan socios.
- **Al abrirla**: la conversación entera del socio (todos sus temas en orden, con un separador por tema), las respuestas rápidas, Contestar
  (va al tema abierto más nuevo) y **Seguir por WhatsApp** (wa.me con un saludo armado; nunca un envío automático).
- **Un viaje**: la bandeja, las respuestas rápidas, el permiso de la recepción y la conversación abierta salen juntas (`lote_lecturas`).
  Los links viejos con `?hilo=` (avisos push y campana) siguen andando: abren la conversación de ese socio.
- **Por qué**: con el mismo socio escribiendo tres veces había tres filas y había que juntar la historia a mano.
- **Compu**: bandeja a la izquierda, conversación a la derecha. **Celular**: la bandeja; al tocar, la conversación sola con "← Mensajes".
- Aditivo: `bandeja_mensajes` y `hilo_mensajes` quedan (expandir y contraer).

### Ítem 11 · Planes y precios: "Algo especial" y planes privados
- **Precio acordado** (ficha → Algo especial → Acordar un precio; dueño y encargado): "este socio paga $X por cuota desde tal día hasta tal
  día (o sin fin), por tal motivo". Es un hecho con fecha (`precios_acordados`), se anula, no se borra. El cobro lo lee solo
  (`privado.beneficio_cuota`, que reemplaza a `convenio_vigente` en `vender` y en `precios_venta`): la cuota sale a ese precio en cualquier
  medio. En Cobrar se ve como una línea "Precio acordado −$…", igual que un convenio. Si no hay acuerdo vigente, rige el convenio de siempre.
- **Días extra**: las cortesías de siempre (coberturas que lee `calcular_acceso`). "Algo especial" tiene un botón que lleva a ellas.
- **Plan a medida / plan privado**: un plan con `privado` y su lista de socios (`planes_socios`). No se ve en la página ni en la app; la base
  no deja asignarlo ni cobrarlo a nadie fuera de la lista (triggers), y Vender no se lo ofrece a los demás. Cada medio tiene su precio, como
  todo plan. Desde la ficha, "Plan a medida" abre Planes → Planes privados con el socio elegido: "Sumar a <nombre>" en el plan que le armaste.
- **Llave** `algo_especial` (plata): apagada en los gimnasios reales, prendida en los `[demo]`.
- **Compu**: "Algo especial" es una tarjeta en la ficha con sus tres botones; el formulario en una fila. **Celular**: los botones se acomodan
  en dos renglones y el formulario va uno debajo del otro.
- **La puerta para "elegir un socio y hacerle cosas especiales"** (diseño, para Pase 2.0): todo lo especial de un socio es un *hecho con
  fecha y con quién* que la base lee (precio acordado, cortesía, plan privado, convenio, pausa). La puerta es una sola entrada en la ficha
  ("Algo especial") que lista esos hechos vigentes y ofrece crearlos; lo próximo entra como un tipo más de hecho, sin pantalla nueva:
  (1) *regalo de clase/pack* (un pack a $0 con motivo), (2) *horario permitido distinto* (un plan privado con otro horario),
  (3) *invitados extra* (cupo por socio), (4) *elegir varios socios a la vez* desde Socios (filtro + "Hacerles algo especial": mismo hecho, uno por
  socio, en una transacción). Cada uno: tabla con `gimnasio_id`, FK compuesta, RLS, `anulado_en` en vez de borrar, y una función de la base
  que lo aplica (el acceso o el cobro), nunca TypeScript.

### Ítem 12 · Equipo y sueldos

**Qué:** la liquidación de profes (VD-52) pasa a ser **Sueldos del equipo**. Cualquiera del equipo puede tener una forma de pago: por hora,
fijo por mes, por clase, por alumno presente, comisión (% de lo que esa persona cobró en el mes: pagos aprobados de ventas no anuladas,
`pagos.creado_por`) o ninguna. Todo opcional: sin regla no suma. **Adelantos** con fecha (`pagos_profe.tipo = 'adelanto'`): no piden que el
mes ya deba algo y cuentan como pagado. **Lo que se le debe sale de la base** (`liquidacion_calculo`): `total`, `pagado`, `adelantos`,
`saldo` (puede quedar negativo: se adelantó de más, queda a cuenta) y `pendiente` (≥ 0). Contacto opcional (teléfono y mail); el horario ya
estaba (perfil de Equipo) y el PIN lo elige cada uno en Mi cuenta (nadie ve el PIN de otro: solo "tiene PIN").

**Por qué:** el dueño le paga a la recepción y al encargado igual que a los profes, y los adelantos se anotaban en un papel.

**Compu:** en Sueldos, "Sumar a alguien del equipo" (lista de los que no figuran) abre su tarjeta; botones Pagar · Adelanto · Cómo se le
paga · Cargar horas · Datos · Ver el detalle. En el detalle, cada pago dice si fue adelanto. **Celular:** las mismas tarjetas apiladas,
formularios de una columna.

**Plata:** el adelanto en efectivo sale de la caja abierta de quien lo da (retiro), como el pago. Dos adelantos a la vez con la misma clave
(doble toque) = uno (candado por persona + clave única). Solo el dueño paga, adelanta y cambia datos; el encargado mira si el dueño lo
permitió; recepción, profe y otro gimnasio: error.

### Ítem 14 · Instantáneo y liviano

**Qué:** fundido corto entre pantallas (React `<ViewTransition>`, 120–160 ms) en el panel y la app del socio; vibración corta al cobrar y al
anotar la entrada (ya estaba en Para hacer hoy y en ver sin entrar). Ya estaban: press en `:active` con escala, hojas que suben desde abajo en
el celular, `loading.tsx` con la forma real en cada ruta, `<Link>` con prefetch. Todo con "reducir movimiento" = sin animación.
**Medición:** Lighthouse en modo celular (4G lento simulado y CPU 4 veces más lenta, el Android barato) antes (main) y después (esta rama),
con sesión, en el mismo workflow (`lighthouse.yml`, `medir_ref`).

### Ítem 16 · La puerta sin internet

**Entrada (ya estaba, SEG-5):** copia de quién puede entrar hoy calculada por la base (`copia_entrada`, vale hasta la medianoche), cola de
entradas, y al volver la base registra cada una en el momento en que pasó y vuelve a decidir (si no podía, queda rechazada y se ve). Nuevo:
con la copia vencida o sin copia dice **"verificá a mano"**.
**Kiosco (nuevo):** la tablet guarda la última respuesta de la base para cada DNI o QR (la clave hasheada: el DNI no queda escrito), válida
hasta la medianoche. Sin red: aviso fijo "Sin conexión", el DNI conocido muestra esa respuesta con su hora y, si entraba, se encola; el
desconocido o vencido dice "verificá a mano". Al volver la red, la cola se manda sola a `kiosco_entrar`: **la base decide de nuevo**, así que
editar la tablet no hace entrar gratis a nadie. Por eso no hace falta firmar cada respuesta: la firma solo serviría si la tablet decidiera
sola, y nunca decide (queda propuesto en Para Pase 2.0 si se quiere el registro en la hora real del kiosco, como la Entrada).

### Ítem 17 · Lista de espera que se mueve sola

**Ya estaba (FA-23):** el lugar libre se ofrece al primero de la espera con un plazo para aceptarlo (Configuración → Clases, en minutos;
sin plazo sube solo), la app le avisa (avisos pendientes y "Ofertas de lugar" en el inicio), se calcula al consultar (sin cron) y el
cupo se ve en la grilla ("8 de 12" con su barra). Pruebas: `espera-con-plazo.test.mjs` y `espera-concurrente.test.mjs` (dos tomando el
último lugar a la vez = uno). En esta vuelta no se tocó.

### Ítem 18 · Constancia

**Qué:** meta del mes **propia** (el socio la elige en "Mi año"; vacía, la del gimnasio), insignias nuevas *Primera semana* y *Cumpleaños
en el gimnasio* junto a las de siempre (10, 50, 100 visitas, 4 semanas…), racha (ya estaba), **logros de hoy** en la Entrada ("Hoy, para
felicitar: 🎂 Luz C. · cumple años") y **ranking del mes** opcional (llave `ranking_constancia`, apagada en todos; nombre e inicial).
Todo calculado de los ingresos. **Celular:** "Mi año" con la meta y el ranking debajo de las insignias. **Compu:** la tarjeta de logros
arriba de "Más de Entrada".

### Ítem 19 · Lo que el profe ve antes de la clase

**Qué:** en la lista de la clase, debajo de cada nombre, chips calculados por la base (`antes_de_clase`): 👋 Primera vez, 🎂 Cumple hoy,
🏆 Llega a 10/50/100 visitas, ↩️ Vuelve después de N días (30 o más), y la última nota del equipo entre comillas. **Nunca salud:** la base
no guarda nada de salud y la nota no se muestra si el detector de salud (`detectarSalud`) la marca. El profe ve solo sus clases.
**Celular:** los chips bajo el nombre, chicos, sin agrandar la fila. **Compu:** igual.

### Ítem 20 · Opinión después de la clase

**Qué:** detrás de la llave `opinion_clase` (apagada en los reales, prendida en los demo). En el inicio de la app, si vino a una clase que
terminó en las últimas 24 h: "¿Cómo estuvo Funcional?" con cinco botones grandes (1 a 5) y "Ahora no". Una vez por clase (la base lo
garantiza con un único por socio y clase). Con 5, "Dejanos una reseña en Google" con el link que el dueño ya carga en Mensajes. De 1 a 3,
en el Inicio del panel, dentro de "Para hacer hoy": "No quedaron contentos con la clase", con WhatsApp (wa.me) y "Ya hablé". Nada se envía
solo. **Celular:** los cinco botones en una fila. **Compu:** igual, dentro de la tarjeta de Para hacer hoy.

### Ítem 21 · Avisos que controla el socio

**Qué:** en la app, Yo → "Mis avisos": tres llaves (Clases, Vencimiento, Novedades del gimnasio), prendidas por defecto. Lo que apaga no le
llega, y lo hace cumplir la base: *clases* sale de los tipos de push de todos sus dispositivos (y no se puede volver a elegir mientras esté
apagado) y la bandeja del equipo no sugiere escribirle por una clase cancelada; *vencimiento*, la bandeja no sugiere "por vencer" ni
"vencido" (cobrarle en persona sigue igual, como con "No escribirle"); *novedades*, la app no se las muestra. Nada se envía solo.
Pantalla aparte para no sumar viajes a Yo. **Celular:** filas grandes con interruptor. **Compu:** igual, en la columna de la app.

### Ítem 22 · Reglamento firmado

**Qué:** ya se guardaban la fecha y la versión, y la versión nueva se vuelve a pedir al abrir la app (Mateo 16/11). Se suma **de qué
dispositivo** ("Android · Chrome", un resumen; nunca la huella completa) y **por dónde** (app). La ficha → Reglamento aceptado dice
"Versión 2, aceptada el 02/12 desde iPhone · Safari". **Sin preguntas médicas:** aceptar es leer y tocar "Acepto"; la base no tiene dónde
guardar salud. **Celular:** la tarjeta de siempre en el inicio. **Compu:** la ficha del socio.

### Ítem 23 · Débito automático con Mercado Pago (diseño y preparación)

**Ya estaba (N1, ver `docs/base/DEBITO-AUTOMATICO.md`):** webhook `POST /api/webhooks/mercadopago-debito?g=` firmado con la clave del
gimnasio, idempotente por ID externo (`eventos_webhook` + `cobros_debito` único por gimnasio), el monto y el estado leídos de la API de
MP (nunca del aviso ni del navegador), acredita la base (`acreditar_cobro_debito`, solo `service_role`); eventos firmados de prueba en
`scripts/e2e/n-nuevas.mjs` con el simulador `scripts/local/mp-simulado.mjs`, y pruebas de base y unitarias.
**La llave:** el pedido dice `cobro_automatico`; el catálogo ya tiene `debito_automatico` para exactamente esto, apagada para todos
(ninguna migración ni la siembra la prende). No se crea otra llave igual: dos interruptores para lo mismo se contradicen.
**Lo que se diseña para cuando se prenda** (no se construye en esta vuelta, toca plata):
- *Adherir* (dueño o recepción, en la ficha → Cobrar): elige el plan, la acción del servidor crea el `preapproval` con el token del
  gimnasio y manda el link de autorización al socio por **wa.me** (nunca un envío automático); la adhesión queda `pendiente` hasta el
  aviso `subscription_preapproval` autorizado.
- *En la app del socio*: "Pagás con débito automático · próximo cobro el 10/01" y "Dejar el débito" (cancela en MP; la base solo cambia
  el estado cuando llega el aviso).
- *Mora*: un débito rechazado no cambia la puerta; aparece en Vencen para cobrar con la marca "falló el débito".
**Celular y compu:** la fila "Débito automático" en la ficha, debajo de Cobrar.

### Ítem 24 · Pantalla del gimnasio (/tv, y /pantalla lleva ahí)

**Ya estaba (COM-14):** la TV autorizada con su token (sin sesión; el dueño la crea en Clases → TV de la sala), la clase de ahora con sus
anotados y el WOD, la que sigue, las entradas en vivo y la gente adentro. **Se suma**, detrás de la llave `pantalla_gimnasio` (apagada en
los reales, prendida en los demo): una franja "Hoy" abajo con las clases que quedan y su cupo ("19:00 Funcional 8 de 12"), "N entraron
en la última hora" y los logros del día ("Luz C. · cumple años"). Siempre primer nombre e inicial, nunca color, plan ni deuda. Lo calcula
la base en el mismo viaje de siempre (`tv_estado`). **TV:** letra grande, dos columnas en pantallas anchas, una en las angostas.

## Diseño 2 (16/12) · Parte 0: qué fija hoy cómo anda la Entrada

Antes de tocar nada se revisó qué recorrido e2e (sesión real, reloj de la base fijo en CI) ya fija cada comportamiento que la llave `diseno_2` no puede romper. Con la llave prendida, **los mismos recorridos tienen que seguir verdes**; los que dependen de la pantalla vieja (selectores de "Más de Entrada", pantalla completa) se adaptan al lado de los viejos, nunca los reemplazan.

| Lo que tiene que seguir andando | Lo fija |
|---|---|
| buscar por DNI / nombre; "darlo de alta" si no está; Enter elige; Esc limpia; foco en el buscador | `panel-entrada`, `entrada-barrita` |
| buscar por QR (el código no sirve dos veces), llavero | `ent-2`, `ent-7` |
| los colores: verde, rojo, amarillo (a cuenta), en pausa/congelado | `ent-1`, `panel-entrada` (paso 9), `ven-5` |
| Enter anota, Esc vuelve, escribir busca a otro | `ent-1`, `base-ingresos` (F2 → DNI → Enter) |
| Cobrar desde la Entrada y el veredicto se recalcula | `ent-9` |
| Dejar pasar con motivo, tope y cupo; PIN a 7 días; la recepción no deja pasar a un suspendido | `ent-4`, `vd-8` |
| prueba gratis por DNI | `rev-1` |
| invitados | `inv-1` |
| sonido | `ent-1`, `dis-2` |
| abrir mi turno | `vd-9`, `vd-49`, `pulido-roto-2` |
| copia sin internet | `seg-5`, `entrada-barrita` |
| emergencia (hoy, dentro de "Más de Entrada") | `inicio-entrada`, `vd-46m` |
| control de la puerta, anular una entrada con permisos | `ent-8`, `panel-entrada` (paso 6) |
| el menú: todas las secciones, los roles, Ctrl K | `organizacion-menu`, `barrido` |

**Lo que NO fija hoy ningún recorrido** (se anota y se cubre dentro de los recorridos nuevos de Diseño 2, que corren con la llave prendida y apagada): que la recepción no pueda dejar pasar a alguien que **se fue** (baja; solo está el suspendido); el modo emergencia con roles (hoy solo la dueña, sin la prueba en negativo de recepción); un recorrido del **Inicio actual** como pantalla (solo se mira dentro de `inicio-entrada` y `barrido`).

## Diseño 2 (16/12) · Parte 5: que quede IGUAL a la imagen

Capturas con sesión real y llave prendida, en `docs/base/diseno/`: `hecho-inicio.jpg` (1366×657), `hecho-inicio-1920.jpg`, `hecho-entrada-rojo.jpg`, `hecho-entrada-verde.jpg`, `hecho-inicio-celular.jpg`, `hecho-entrada-celular.jpg` (salen de `scripts/e2e/diseno2-entrada.mjs` y `diseno2-inicio.mjs`; son .jpg, no .png, porque así las guarda el capturador). Los casos son los testigos del gimnasio demo (Agustina Inventado, vencida y debe; Agustina Borrador, al día); el e2e anota la entrada del al día para que el Inicio y "Hoy en la puerta" tengan un PASA de hoy.

Medidas con `getBoundingClientRect`/estilo calculado (falla si difiere más de 2 px): menú 220, ítems 36, buscador del menú 38, campo de Entrada 58 (el del Inicio 52), columna derecha 320, nombre del resultado 64 px, saludo 32 px, números 36 px, tarjeta de última entrada 250.

- [x] ancho del menú y alto de los ítems (220 / 36)
- [x] tamaño y tipografía del título y del nombre (Big Shoulders, mayúsculas; 32 y 64 px)
- [x] alto del buscador y del borde verde (58 / 52)
- [x] los 4 números sin cortar
- [x] colores de la tarjeta de resultado (rojo, verde)
- [x] orden y textos de los botones (Cobrar $X y que pase · Dejar pasar igual · Ficha · Otro; botón principal verde)
- [x] columna derecha de 320 px
- [x] nada se sale ni hay scroll en 1366×657 ni en 1920×1080
- [~] mismos espacios entre bloques que el molde: a ojo, no medidos uno por uno

**Quedó distinto del molde (decidido y anotado):**
1. "Si hoy no puede pagar todo" (Pase diario hoy $ / que mande la transferencia / link para pagar) no está: no hay precio de pase ni camino de cobro por transferencia o link detrás; no se inventa. Va a Pase 2.0.
2. "Para hacer hoy" muestra filas agregadas ("Cobrarle a 15 que vencen hoy"), no una persona por fila: pide una función nueva.
3. En la Entrada, "Hoy en la puerta" muestra las entradas de hoy sin el chip "Pase diario".
4. La píldora de sede del Inicio es fija (no abre un selector); el selector de sede vive en "Más de Entrada".
5. "Saludar" usa el primer cumpleañero.
6. En poco alto (≤700 px) se esconde "Últimas entradas" del Inicio para que entre sin bajar; "Ayuda de BRIK" no se ve debajo (queda el ? de la cabecera).
7. La profe sigue con el Inicio de siempre.
