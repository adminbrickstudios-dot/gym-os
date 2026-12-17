# PASE · Diseño 2 · Plan completo por etapas

Este archivo manda para terminar el sistema antes de la profesionalización.
Mateo pega UNA línea por etapa:

> Hacé la ETAPA N de docs/base/diseno/PLAN.md, entera y sin frenar. Antes copiala textual en PROGRESO.md con una casilla por punto.

Para dejarlo de noche con varias: "Hacé las ETAPAS N a M de docs/base/diseno/PLAN.md, en orden, una rama por etapa, sin frenar."

Cada etapa tiene su imagen en esta carpeta (docs/base/diseno/) y, cuando existe, su molde *-referencia.html con las medidas exactas. Si una etapa no tiene molde, se copian los tokens y componentes de Diseño 2 (inicio-referencia.html).

---

## 0 · VALE PARA TODAS LAS ETAPAS (leer siempre)

### 0.1 Cómo se trabaja
- Una rama por etapa: `dia/AAAA-MM-DD-eN-nombre`, desde main. Nunca en main.
- Todo lo nuevo va detrás de la llave `diseno_2` (o de su propia llave, si la etapa la nombra): prendida en los [demo] y apagada en Temple Gym. Con la llave apagada, todo queda idéntico a hoy.
- Antes de tocar algo que funciona: una prueba e2e de caracterización que fije cómo funciona hoy.
- Migraciones aditivas e idempotentes, con guarda y verificación, `search_path=''` y revoke/grant. Expandir y contraer.
- Permisos en negativo en toda RPC nueva o tocada: otro gimnasio y un rol sin permiso dan ERROR, nunca lista vacía.
- Carreras: toda función que mueve plata, stock o cupos lleva una prueba de dos llamadas a la vez. El resultado es uno solo (`for update` o candado consultivo).
- El acceso se calcula solo con `privado.calcular_acceso`. Prohibido recalcularlo en TypeScript.
- WhatsApp solo por wa.me, abierto de a uno. Nunca envíos automáticos.
- Nada de salud: no se guardan lesiones, condiciones ni diagnósticos. El peso levantado y la asistencia sí se guardan.
- Plata o permisos rotos que no son de la etapa: se reportan, NO se arreglan.
- Cero hardcodeo: textos, tiempos, precios, plantillas y llaves en datos, por gimnasio. Identificadores estables. Tokens y componentes reutilizables.
- Prepararse para profesionalizar, sin hacerlo todavía:
  - planes, límites y módulos por plan en datos;
  - el alta de un gimnasio en UNA función;
  - el estado de la suscripción en datos;
  - el origen (canal/vendedor) en datos;
  - los hechos importantes en la tabla de eventos;
  - los datos de cada gimnasio, aislados y exportables.
- No pises lo que no es de la etapa. `git diff --stat` antes de cada commit. Antes de cambiar una línea que no escribiste, `git log -L` o blame.
- No crees .md nuevos: corregí DISENO.md, VELOCIDAD.md, PROGRESO.md y LOG.md. Lo que no sea de la etapa va a "Para Pase 2.0" en PASE-1.0.md.
- Commit y push al cerrar cada punto. Migraciones desde Actions (prevuelo → aplicar), después mergear el PR. No publicar: publica Claude/Mateo.
- No frenes ni preguntes: decidí como programador senior y anotá la decisión. Si algo no cierra, decilo y seguí.

### 0.2 Lista de detalles (cada pantalla de la etapa tiene que cumplir TODO)
**Navegar**
1. Volver atrás siempre: botón ← en toda pantalla que no sea del menú, Esc cierra paneles y hojas, gesto de volver en el celular. Al volver, la lista queda donde estaba: mismo scroll, filtros y búsqueda.
2. Las migas arriba ("Socios › Juan Pérez › Pagos") se pueden tocar.
3. Los filtros, la pestaña y el período elegidos quedan en la URL. Recargar o compartir el link abre lo mismo.
4. Ctrl K busca socios, productos y ACCIONES ("cobrar a juan", "nueva clase").

**No perder nada**
5. Deshacer: toda acción reversible (tildar, archivar, mover, anular) muestra "Deshacer" durante 10 s.
6. Borrar = papelera por 30 días, con "Restaurar". Borrar de verdad solo desde la papelera, con confirmación que dice qué se borra.
7. Los formularios guardan borrador solo. Si se corta internet o se cierra la pestaña, al volver está todo.
8. Sin internet: franja "Sin conexión · lo que hagas se guarda y se manda al volver". La cola de envíos es idempotente: un doble clic o un reintento no duplica nada.
9. Historial por registro: quién cambió qué y cuándo. Lo ven dueño y encargado.

**Opciones en cada fila y tarjeta**
10. Menú ⋯ con: ver, editar, duplicar, archivar/borrar, exportar, historial. Solo aparece lo que el rol puede hacer. Si un botón no se puede usar, se ve apagado con el motivo ("Solo el dueño").
11. Selección múltiple con casillas y una barra de acciones en lote (avisar, exportar, cambiar plan, archivar).
12. Cada lista se puede ordenar tocando el título de la columna y filtrar por estado, fecha y sede.

**Fechas y períodos**
13. Selector de período: Hoy · Ayer · Semana · Mes · Año · Elegir fechas, con flechas ‹ › para moverse. En "Año" aparecen TODOS los años con datos, y al elegir uno se ven sus 12 meses.
14. Comparar con el período anterior y con el mismo período del año pasado, con un tilde.

**Importar y exportar**
15. Exportar en cada lista y en cada número: Excel (.xlsx), CSV y PDF. Respeta filtros y período.
16. Importar donde tenga sentido (socios, productos, planes, movimientos). Se pega desde Excel o se sube un archivo, se muestra una vista previa con las filas que no cierran marcadas en rojo y su motivo, y nada se guarda hasta "Confirmar". Después se puede deshacer la importación entera.

**Vacíos, errores y cargas**
17. Estado vacío con una acción ("Todavía no hay clases · ➕ Crear la primera").
18. Los errores dicen qué pasó y qué hacer, con "Reintentar". Nunca un error genérico ni una lista vacía cuando falta permiso.
19. Cargas con la forma real (skeleton fijo). Nada salta de lugar al llegar los datos.

**Velocidad y sensación**
20. Al tocar, :active en menos de 80 ms. El primer cambio en pantalla llega en menos de 100 ms (UI optimista donde no hay plata; la plata siempre espera la confirmación).
21. Animaciones: solo el :active y el cambio de color del resultado. Respeta prefers-reduced-motion.
22. Una RPC por pantalla. El menú no se vuelve a montar al cambiar de sección.
23. Los números con cifras tabulares (no bailan), formato `formatearPesos()`, y nunca se cortan en 1366.

**Para todos**
24. Teclado completo: Tab, Enter, Esc y flechas en listas, con el foco visible.
25. El contraste cumple AA. El estado nunca va solo por color: el color va con un ícono (✓ ! ✕ ❄️) para quien no distingue colores.
26. Celular: todo se usa con el pulgar, los botones principales abajo y nada de hover obligatorio.
27. Impresión: ticket de 58/80 mm donde haya cobro, y PDF prolijo en exportaciones.

**Seguridad de mostrador**
28. Recepción compartida: "Cambiar de usuario" con PIN de 4 dígitos, sin cerrar sesión. Cada acción queda a nombre de quien la hizo.
29. Se bloquea sola por inactividad, con el tiempo configurable por gimnasio.

**Ayuda**
30. El "?" de cada pantalla abre una ayuda corta de esa pantalla, con lo que hace cada botón. Las descripciones largas se sacan de la pantalla.

### 0.3 Control de cada etapa
- Capturas en `docs/base/diseno/hecho-eN-*.png` en 1366×657 y en el celular 390, comparadas con la imagen. Se corrige lo que difiera.
- e2e con reloj fijo y sesión real de dueño, encargado, recepción, profe y socio (los que apliquen). Cubren cada botón nuevo, la lista de detalles 0.2 y las metas de velocidad.
- `npm run verificar`, `npm run e2e` y `npm run e2e:barrido` en verde.
- Reporte en LOG.md y en la terminal:
  QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR.
  Sumá la lista 0.2 tildada pantalla por pantalla y el commit al que se vuelve si algo sale mal.
- Termina con "LISTO, TERMINÉ ETAPA N".

---

## ETAPA 1 · Inicio + Entrada
Ya está en marcha, con su propio encargo en PROGRESO.md ("Diseño 2 · Inicio + Entrada · 16/12"). Al terminarla, pasale la lista 0.2 a las dos pantallas.

---

## ETAPA 2 · Pantalla de la puerta (monitor aparte) + kiosco
Imagen: `pantalla-puerta.png` (4 estados). Kiosco: `kiosco.png`.

1. Ruta nueva `/puerta/pantalla`, pensada para un monitor o TV mirando al socio, sin menú ni botones. Se vincula a una compu de recepción con un código de 6 dígitos que se muestra en la pantalla. Se guarda en datos: qué pantalla escucha a qué recepción y a qué sede.
2. Cuando recepción busca a alguien (o pasa un QR), la pantalla muestra el resultado en menos de 300 ms, por el mecanismo en vivo que ya usa la app:
   - **PASÁ** en verde: nombre de pila, "Al día hasta…" y chips (racha, su clase de hoy, su rutina de hoy, 🎂 si cumple).
   - **PASÁ** en amarillo: "Tu cuota vence mañana · podés pagarla desde la app".
   - **UN MOMENTO** en rojo: "Acercate a recepción". NUNCA muestra el motivo ni la deuda: eso lo ve solo recepción.
   - Congelado en gris: "Tu plan está congelado · hablá con recepción".
   - Vuelve sola al reposo (¡HOLA! con clase de ahora, cuántos entrenan y la promo del gimnasio). El tiempo se guarda en datos.
3. Sonido distinto para pasa / no pasa (se configura por pantalla), y pantalla completa con un toque.
4. Kiosco (tablet que usa el socio solo): la misma lógica, con teclado grande de DNI y lector de QR. Si no pasa, rojo con "andá a recepción", sin decir el motivo en voz alta.
   - Antirebote: el mismo socio dos veces en 2 minutos → "Ya entraste hace 1 min" y no anota dos entradas.
5. QR del socio dinámico: cambia cada 30 s y se valida con un código firmado. Una captura de pantalla vieja no sirve. Se guarda como hecho en la tabla de eventos.
6. Si se corta internet: usa la copia guardada de la Entrada y lo dice en chico ("sin conexión · lista de las 19:40").
7. Pruebas: vincular, los 4 estados, antirebote, QR viejo rechazado, privacidad (el texto del rojo nunca incluye montos), pantalla de otro gimnasio sin acceso.

---

## ETAPA 3 · Caja (la más importante)
Imágenes: `caja-simple.png` (Cobrar y vender), `caja-planilla.png` (Planilla) y `caja-nueva-v2.png` (Números del día). Llave propia: `caja_2`.

Tres pestañas y nada más: **Cobrar y vender · Planilla · Números**. Arriba siempre: la caja y el turno, "En el cajón $X", **± Plata** y **Cerrar caja**.

**A. Cobrar y vender (tipo Scoop, como caja-simple.png)**
1. Un solo buscador para socio, DNI, producto o código de barras (también con la cámara del celular).
2. Botones grandes de cuotas, pases y productos, con precio y stock. Los elige el gimnasio y los ordena arrastrando.
3. El cobro a la derecha:
   - el socio con su estado y su deuda;
   - las líneas con − / + y "quitar";
   - descuento con motivo (el máximo por rol va en datos);
   - el medio de pago (efectivo, transferencia, Mercado Pago, tarjeta, mixto en dos medios);
   - "Te dio" con el vuelto;
   - "Cobrar" (F4).
4. **Señas y pagos parciales:** se puede cobrar una parte. Queda "Saldo pendiente $X" en la ficha, en la Entrada, en Para hacer hoy y en la app del socio. Las señas de productos encargados quedan como "seña" hasta entregar.
5. Al cobrar una cuota se recalcula el acceso y lo dice ("queda al día hasta 10/01 y puede pasar").
6. Ticket: imprimir (58/80 mm) o mandar por wa.me. Comprobante PDF descargable desde la app del socio.
7. "Lo último que cobraste" con **Anular** (pide motivo; queda tachado, nunca se borra).
8. **Vender** sale del menú: vive acá. La ruta vieja redirige.

**B. Planilla (como Excel, pero no es Excel)**
1. Tabla de movimientos del período: hora, tipo, concepto, socio, medio, monto, quién y ⋯. Se ordena, se filtra por tipo, se busca y tiene fila de totales.
2. **Carga rápida:** una línea arriba que entiende texto simple sin IA: "agua 2 efectivo", "gasto limpieza 8500", "juan cuota", "retiro 20000 benja". Muestra lo que entendió antes de Enter y se corrige con Tab. El parser va con pruebas unitarias de 40 frases.
3. Editar en la fila. Solo lo permitido: concepto y nota. Monto y medio NO se editan: se anula y se carga de nuevo. Todo queda en el historial.
4. **Carga masiva:** pegar desde Excel o subir .xlsx/.csv, con vista previa, filas con error marcadas, Confirmar y Deshacer la importación entera.
5. Exportar Excel/CSV/PDF ("para el contador").
6. "↩ Deshacer último" (10 s).

**C. Números**
1. Entró / Salió / En el cajón, por medio y por tipo (cuotas, pases, cantina, otros).
2. Por hora, por día (semana/mes) y comparado con el período anterior.
3. Transferencias para aprobar, con la foto del comprobante.
4. Turnos del día y cómo cerró cada uno.
5. Selector de período completo (punto 13 de 0.2), con todos los años.

**D. Turnos y cierre**
1. Abrir turno contando el fondo (por billete o total).
2. **± Plata:** ingreso, retiro, gasto con foto del ticket, o "abrir cajón sin venta". Siempre con motivo y a nombre de quien lo hizo.
3. Varias cajas por sede (Caja 1, Caja 2).
4. Cambiar de cajero con PIN.
5. "Cómo va" (reporte sin cerrar), imprimible.
6. **Contar y cerrar:**
   - primero muestra lo pendiente (comprobantes sin aprobar, ventas sin internet sin mandar);
   - después se cuenta por billete ($20.000 × 3, $10.000 × 5…) o en total;
   - te dice "cierra justo", "sobran $X" o "faltan $X" (si hay diferencia, pide motivo);
   - imprime el cierre y avisa al dueño por wa.me con el resumen (abre el link, no envía solo).
7. Reabrir una caja cerrada: solo dueño o encargado, con motivo.
8. Cerrar el turno de otro que quedó abierto: solo dueño o encargado.

**Pruebas obligatorias**
- Dos cobros a la vez del mismo socio dejan un solo cobro.
- Dos cierres de caja a la vez dejan un solo cierre.
- Anular dos veces lo mismo lo anula una sola vez.
- Pago parcial y saldo.
- Carga rápida.
- Importación con errores.
- Ventas sin conexión que suben al volver sin duplicar.
- Recepción no puede reabrir ni dar más descuento que su tope.

---

## ETAPA 4 · Cantina (sección nueva, en el menú debajo de Resultado)
Imagen: `cantina.png`. Llave propia: `cantina`.

1. **Productos:** tarjetas con precio, ganancia, stock y una barra de color.
   - Botones Vender (va a Caja con el producto cargado), Cargar mercadería y Editar.
   - Lleva código de barras, categoría, foto, stock mínimo y vencimiento.
   - Combos (agua + barrita) y precio por cantidad.
2. **Reponer:**
   - el pedido se arma solo con lo que bajó del mínimo;
   - se elige el proveedor y "Mandar pedido por WhatsApp" abre wa.me con el pedido escrito;
   - "Llegó mercadería" carga cantidades y costo, y actualiza el costo promedio y el historial de precios de compra.
3. **Mermas:** roto, vencido o consumo interno, con motivo. Bajan el stock y suman como gasto.
4. **Ventas:**
   - vendido, ganado y lo más vendido, por período;
   - el margen por producto;
   - la plata en stock;
   - la rotación (qué no se vende hace 30 días).
5. **Proveedores:** contacto, qué le comprás, último pedido y días de entrega.
6. **Importar lista de precios del proveedor:**
   - mantiene tu margen;
   - muestra la vista previa de los precios nuevos;
   - se aplica con un clic y se puede deshacer.
7. Conteo de stock (inventario) con el celular: escaneás y anotás. Muestra las diferencias y las ajusta con motivo.
8. Pruebas: dos ventas a la vez del último producto (una sola gana), stock nunca negativo salvo que el gimnasio lo permita en datos, merma, importación de precios, pedido por wa.me.

---

## ETAPA 5 · Para hacer hoy
Imagen: `para-hacer-hoy.png` y molde `para-hacer-hoy-referencia.html`.

1. Grupos 💸 Cobrar, 📲 Avisar, 🏦 Aprobar, 💬 Contestar y 📝 Tareas del equipo, con chips con número y "Hechos hoy". Lo que más plata mueve va primero.
2. Fila: tilde, nombre, motivo, etiquetas (📅 prometió el…, de ayer, se puede ir, avisado hace N d), monto y botón directo.
3. Panel del mensaje:
   - plantillas por tipo, editables por gimnasio y con variables ({nombre}, {monto}, {vence}, {alias});
   - "Abrir WhatsApp con este mensaje" abre wa.me;
   - "¿Qué te dijo?" con Va a pagar el… (fecha → promesa), Respondió, No contestó (vuelve en N días) y Se da de baja (motivo → estadística).
4. No molestar: no vuelve a aparecer para "Avisar" hasta N días después del último aviso (N en datos).
5. "Avisar a los N": abre los wa.me de a uno con "Siguiente".
6. "Plata recuperada hoy": lo cobrado de lo que estaba en juego.
7. "+ Tarea": tareas del equipo con responsable, fecha y repetición (todos los lunes…).
8. Filtro "De: Todos / Yo / Recepción / Dueño". Cada rol ve lo suyo.
9. Lo que no se hizo pasa a mañana con "de ayer". Nada se pierde.

---

## ETAPA 6 · Socios + ficha
Imagen: `socios-ficha.png`.

1. Lista con filtros con número:
   - al día, vencen esta semana, deben, se pueden ir, congelados, se fueron, por plan y por etiqueta.
   - Selección múltiple con acciones en lote: avisar, cambiar plan, etiquetar, exportar, archivar.
2. Ficha al costado (y en página propia con su link), con pestañas:
   - **Resumen:** estado, deuda o saldo, promesa, plan, contacto, cómo paga, cómo vino, gráfico de veces por semana.
   - **Pagos:** todos, con recibo PDF y anular según permisos.
   - **Asistencia:** calendario.
   - **Rutina:** la actual y su avance.
   - **Notas** internas.
   - **Historial** de todo.
3. Acciones: Cobrar, WhatsApp, Congelar (con fechas, mueve el vencimiento), Cambiar plan (prorrateo en datos), Transferir de sede, Dar de baja (motivo) y Reactivar.
4. **Alta en 30 segundos:** DNI, nombre, teléfono y plan. El resto se completa después. Detecta duplicados por DNI o teléfono y ofrece unir.
5. **Importar socios desde Excel** (clave para que un gimnasio nuevo arranque en un día): columnas que se reconocen solas, vista previa, duplicados, el vencimiento de cada uno y Confirmar/Deshacer.
6. Grupo familiar: socios unidos, con descuento familiar en datos y un responsable de pago.
7. Contacto de emergencia (nombre y teléfono, sin datos de salud). Foto opcional para la Entrada. Consentimiento para WhatsApp.
8. Etiquetas libres por gimnasio.

---

## ETAPA 7 · Planes y precios
Imagen: `planes.png`. "Planes y precios" entra al menú en PLATA.

1. Pestañas Membresías · Pases y packs · Productos (lleva a Cantina) · Promos · Por sede.
2. Plan:
   - precio, período, qué incluye (sala, clases, horarios, días, clases por semana) y sedes;
   - matrícula opcional y congelamientos incluidos;
   - pausar/activar y duplicar.
3. **Plan personalizado para UNA persona:** precio especial o beca con motivo, quién lo dio y hasta cuándo dura. Al vencer vuelve al precio normal y avisa a recepción. Queda en el historial.
4. Pago adelantado: 3/6/12 meses con descuento en datos.
5. Packs de clases con vencimiento, y pase diario por horario.
6. **Promos:** fecha desde y hasta, código promocional, "traé un amigo" (beneficio para los dos, en datos) y tope de usos.
7. **Subir precios:**
   - +5/10/15% o monto fijo, con redondeo;
   - vista previa por plan, desde el próximo vencimiento o desde una fecha;
   - aviso por wa.me de a uno, o mensaje masivo para copiar;
   - el cálculo de lo que se cobra de más;
   - se puede deshacer antes de que empiece a regir.
8. Historial de precios por plan.

---

## ETAPA 8 · Clases
Imagen: `clases.png`.

1. Semana en grilla y vista Hoy. Arriba a la derecha: Profe ▾, Sala ▾, ➕ Clase, Copiar semana y ⋯ (Cancelar día, Feriado).
2. Clase fija (se repite) o única. Lleva sala y cupo por sala, profe, reemplazo, color y quién puede reservar (por plan).
3. Tocar una clase:
   - anotados, presentes y "Todos vinieron";
   - Anotar a alguien;
   - **Cancelar clase** (avisa a los anotados por wa.me de a uno);
   - Cambiar profe;
   - **lista de espera automática**: entra el primero y se le avisa.
4. Reglas en datos: cuántas horas antes se puede reservar y cancelar. Faltar sin avisar N veces bloquea las reservas por N días.
5. Clase de prueba para interesados (se conecta con Interesados).
6. **Estadísticas:**
   - ocupación promedio por clase y por horario;
   - las que se llenan y las que no (sugerir mover);
   - faltas;
   - presentes por profe (para pagar).
7. Arrastrar para mover, con Deshacer.

---

## ETAPA 9 · Interesados (y redes)
Imagen: `interesados.png`.

1. Embudo arriba: consultaron → les hablaste → vinieron a probar → socios / no volvieron, con el % por etapa y el período.
2. Columnas por etapa (arrastrar), con el botón de lo que toca hacer en cada una y la plantilla de mensaje.
3. **Origen automático sin APIs pagas** (se hace YA):
   - un link propio por campaña (`/i/{codigo}`) con formulario de 3 campos, que crea el interesado con su origen y campaña;
   - un botón de WhatsApp con mensaje que lleva el código ("Hola, vengo por [A12]"): al cargarlo, recepción pega el mensaje y Pase detecta el código;
   - el link en la bio de Instagram con su propio código.
4. Clase de prueba agendada desde la tarjeta. Si no vino o no volvió en 3 días, aparece en Para hacer hoy.
5. **Cuánto te costó cada socio:** se carga lo invertido en anuncios por campaña y por mes.
6. Convertir en socio con un clic: pasa al alta con los datos ya cargados.
7. **Para la profesionalización, NO ahora:** Meta Lead Ads y WhatsApp Cloud API con webhooks (piden verificación de Meta Business). Dejá anotada la tabla y el punto de entrada (webhook idempotente por ID externo), sin conectarlo.

---

## ETAPA 10 · Rutinas (panel aparte) + app del socio para entrenar + app del profe
Imágenes: `rutinas.png`, `app-entrenando.png`, `app-progreso.png` y `app-profe.png`. Llave propia: `rutinas_2`.

**Panel (dueño, encargado, profe y recepción si el gimnasio lo permite)**
1. Menú SOCIOS › Rutinas, con pestañas Rutinas · Alumnos · Ejercicios.
2. Rutinas fijas del gimnasio. "Traer de la biblioteca de Pase" carga plantillas de Pase: principiante, hipertrofia, glúteos y piernas, fuerza 5×5, funcional en casa y más de 60.
3. Editor:
   - días;
   - ejercicios arrastrables, con series × reps (o segundos), descanso, peso sugerido (% del máximo o "lo de la última vez") y nota;
   - superseries;
   - calentamiento;
   - duración en semanas.
4. **Mandar a…:** una persona, nuevos del mes, por plan, por objetivo o por etiqueta. Llega a la app con aviso. La rutina anterior queda en el historial.
5. Alumnos: cómo va cada uno (entrenos hechos sobre los planeados), se atrasó, terminó, rutina vencida y "Renovar".
6. Ejercicios:
   - biblioteca con nombre, músculo, máquina, cómo se hace (texto) y video o animación propia o con licencia (no copiar videos de terceros);
   - ejercicios propios del gimnasio;
   - "en vez de este" (alternativas si la máquina está ocupada).

**App del socio · Entrenar** (app-entrenando.png)
1. "Empezar" la rutina del día. Arriba: ← Volver (pregunta si dejarla en pausa), nombre, "ejercicio 2 de 6", cronómetro y Terminar.
2. Cada ejercicio:
   - video o animación con "Ver cómo se hace" y el texto corto;
   - la sugerencia ("la última vez 40 × 10 fácil: probá 42,5");
   - la tabla Serie / Antes / kg / reps / ✓, con los valores de la vez anterior ya cargados;
   - "+ Serie";
   - la calculadora de discos.
3. Descanso automático al tildar una serie: −15 s, +15 s, saltar, y vibra al terminar.
4. **Saltear, Cambiar** (por una alternativa), **Quitar** (solo de hoy, o para siempre si el profe lo permite), **Nota**, **Volver al anterior** y reordenar.
5. **Funciona SIN señal** (los sótanos de los gimnasios): guarda todo en el teléfono y sube al volver, sin duplicar.
6. Al terminar: resumen (tiempo, kilos totales, récords nuevos 🏆) y "¿Cómo estuvo?" (fácil/justo/difícil), que alimenta la sugerencia de la próxima.
7. **Progresión automática:** si completa todas las reps dos veces seguidas, sugiere subir el peso (2,5 kg o lo que diga el profe). Si falla dos veces, sugiere bajar.

**App del socio · Mi progreso** (app-progreso.png)
1. Entrenos, racha y récords.
2. **Objetivos:**
   - de fuerza ("press banca 50 kg") con barra y "a este ritmo llegás en…";
   - de asistencia ("3 veces por semana");
   - objetivos propios en texto;
   - objetivos que le pone el profe (dice quién).
3. Gráfico por ejercicio y calendario de entrenos.
4. **Peso corporal:** NO se guarda por la regla de datos de salud. Si Mateo lo decide, va solo como objetivo propio que el socio escribe, nunca medido ni mostrado al gimnasio.

**App del profe** (app-profe.png)
1. Su clase de ahora con presente y "Todos vinieron".
2. Lo que sigue.
3. Sus clases del mes (para cobrar).
4. Alumnos con su avance.
5. Rutinas para armar o renovar.
6. Poner objetivos y comentar una rutina (el socio lo ve).

---

## ETAPA 11 · Resultado y equipo
Imagen: `resultado.png`.

1. Entró, salió, te quedó y comparación (mes anterior y mismo mes del año pasado). Período completo con todos los años.
2. **En qué se fue:**
   - por categoría;
   - gastos fijos que se cargan solos cada mes (con aviso si cambió el monto);
   - presupuesto contra lo real.
3. Te quedó en los últimos 6 o 12 meses, y la proyección del cierre del mes.
4. **Indicadores:**
   - ticket promedio;
   - ingresos por plan;
   - socios que se fueron (% por mes) y por qué;
   - cuánto deja un socio en promedio en su vida en el gimnasio;
   - morosidad.
5. Exportar "para el contador" (Excel con hojas por mes).
6. **Equipo y sueldos:**
   - personas con rol, sueldo por hora, por clase o fijo;
   - fichaje de entrada y salida con PIN en la compu de recepción;
   - horas y clases del mes;
   - adelantos;
   - "Pagar" (sale de la caja, queda en Resultado y en su historial);
   - recibo PDF;
   - permisos por persona.

---

## ETAPA 12 · App del socio completa
Imagen: `app-socio.png`.

1. PWA instalable con ícono y colores del gimnasio, y se abre en menos de 1 s.
2. Inicio:
   - estado gigante;
   - **QR dinámico** para entrar;
   - Pagar, Congelar (solicitud) y Traer amigo (código);
   - clases de hoy con Reservar y Cancelar;
   - mi rutina de hoy;
   - "¿Está lleno?" (cuántos hay ahora).
3. **Pagar:**
   - transferencia con alias y monto exacto;
   - subir la foto del comprobante (queda "para aprobar");
   - Mercado Pago solo si ya existe;
   - historial con recibos PDF.
4. Avisos (push con permiso; si no hay permiso, dentro de la app):
   - vence en 3 días y vence hoy;
   - clase en 1 h;
   - lugar liberado en lista de espera;
   - la racha en riesgo;
   - mensaje del profe.
   Los avisos se configuran por gimnasio y por socio.
5. Perfil:
   - datos, teléfono, contacto de emergencia;
   - consentimiento de WhatsApp;
   - cambiar contraseña o código;
   - bajar mis datos;
   - pedir la baja.
6. Encuesta corta cada 3 meses ("¿Nos recomendarías?").
7. Todo con volver atrás, offline para rutina y QR (el QR dinámico funciona con un código de respaldo sin señal) y botones abajo.

---

## ETAPA 13 · TV del gimnasio
Imagen: `tv.png`.

1. Ruta `/tv`, sin login: se vincula con un código como la pantalla de la puerta.
2. Rota bloques: clase de ahora y lo que sigue, cuántos hay, los más constantes del mes (nombre e inicial; el socio puede salir del ranking desde su app), cumpleaños y promos del gimnasio.
3. Modo noche y fuera de horario. Se elige qué bloques se muestran.

---

## ETAPA 14 · Vuelta final (antes de "terminado oficialmente")
1. **Botón por botón,** con los 5 roles, en 1366, 1920 y celular: cada pantalla con la lista 0.2 tildada, en una tabla dentro de PROGRESO.md.
2. **Carga:** 10 gimnasios demo usando a la vez durante 30 minutos (entradas, cobros, reservas, rutinas). Sin errores y con los tiempos de 0.2 cumplidos. Anotado en ESCALA.md.
3. **Sin internet:** cortar la red en Entrada, Caja y rutina. Todo sigue y se sincroniza sin duplicar.
4. **Datos:**
   - exportar un gimnasio entero (todo en un .zip);
   - importar un gimnasio nuevo desde Excel (socios, planes, productos) en menos de 30 minutos;
   - las copias de la base probadas restaurando en local.
5. **Accesos:** revisar quién ve y hace qué (PERMISOS.md al día) y que ningún gimnasio vea nada de otro (pruebas cruzadas en todas las RPC).
6. Reporte final con todo lo que quedó para la profesionalización.
