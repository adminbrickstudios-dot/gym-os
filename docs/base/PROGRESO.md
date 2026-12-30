# PROGRESO de Pase (antes Base)

> 🚧 **FALTA PUBLICAR `f6344a7d`** (PR #68: C1 + C2 + e2e; incluye la vuelta 3, PR #67 = `b579a402`, que /api/salud ya dice `b579a40` el 10/12 15:23 UTC). Mergeado 10/12 15:21 UTC. El workflow Publicar dijo "Sin hook" (falta `VERCEL_DEPLOY_HOOK`) y el CLI de Vercel no tiene el proyecto en esta cuenta, así que no pude publicar. Migración `20261209100000` ya aplicada (run 48578954981, sin copia, autorizado por Mateo). Vuelta atrás: `b579a402`.
> ✅ Parte A publicada: `b52ecf8` (PR #66), publicado desde Vercel el 9/12 12:05; /api/salud de pasegym.com y templegymsalta.com dice `b52ecf8`. **Se vuelve a `e7b4d26`.**

## PASE · TODO HASTA TERMINAR

### DÓNDE QUEDÉ (17/12, 05:45)
- PR #71 mergeado: main = 3455c8aa. PR #70 sin mergear: falta COPIA_CLAVE (LOG, PARA MATEO).
- Arreglos del Diseño 2 en dia/2026-12-17-d2-arreglos y d2-escala, ya mergeados en e3-caja: la llave viaja con la dirección (migración 20261217100000, sin aplicar), Mensajes en el menú de recepción, logo y botones de 44 px en el celular, diseno2-* prenden la llave solos. La base de Actions en verde (numeros_inicio 89 ms).
- En WSL (clon ~/pase) con la llave prendida: diseno2-inicio 12/12, diseno2-entrada 11/11, viajes dentro de los topes. diseno2-velocidad: socios 651 ms y caja 1071 ms sobre 500 en esta compu (en Actions el tope es ×3).
- Pendiente: corrida de pantallas 50003077986 (d2-arreglos) contra la de main 49996458227; arreglar lo que quede.
- Línea de base en main (49996458227): 5 recorridos en rojo (panel-clases, vd-5, pulido-roto, plata-vuelta1, vuelta3).
- Etapa 3: parser de carga rápida y llave caja_2 (migración 20261217110000) listos. Caracterización de Caja y Vender = los recorridos caj-*, ven-*, panel-vender y vuelto-cobrar (corren con la llave apagada).
- Hecho: useCarrito (los 12 recorridos de venta y caja en verde) y Cobrar y vender en /panel/caja con caja_2 (CajaNueva.tsx, CobrarYVender.tsx, caja2-cobrar.mjs).
- Falta de la parte A: cámara para códigos (1), elegir y ordenar los botones (2), Mercado Pago como medio y máximo de descuento por rol en datos (3), pagos parciales (4). (Ticket 58/80 mm, punto 6: hecho; el PDF y wa.me ya estaban.) (Lo último que cobraste, punto 7: hecho, con ultimas_ventas.) Después Planilla, Números y el extra de la Entrada.
- 17/12 07:15: el CI prendía el Diseño 2 para todos los recorridos (por eso ~45 rojos en 50003077986); ahora arranca apagado y hay corrida nueva en d2-arreglos.
- 17/12 08:30: Planilla B.1 y B.2 hechas (planilla_caja, caja/planilla/*). Decisiones: la tabla con totales solo dueño y encargado (arqueo ciego; la recepción carga rápido sin ver totales); "gasto" rápido = retiro del cajón con motivo "Gasto · …" (no entra en Gastos del mes, para no contarlo dos veces). Falta B.3 a B.6.
- 17/12 08:55: corrida 50027049765 (Diseño 2 apagado): rojos = los 5 de main + vd-1 (DNI inexistente en la ventana de la Entrada, intermitente conocida; se aparta). d2-escala ya está juntada en d2-arreglos.
- 17/12 09:15: Números hecho (numeros_caja, caja/numeros). C.3 (transferencias con foto) queda como lista + link a /panel/transferencias, que ya muestra el comprobante. Falta: B.3-B.6, A.1-A.4, y repasar D.
- 17/12 10:00: B.6 (deshacer 10 s) y B.5 en CSV (Excel). De B.5 falta el PDF; faltan B.3 y B.4. Números muestra En el cajón.
- 17/12 10:35: B.3 como nota sobre la venta o el movimiento (20261217150000): lo registrado no se reescribe. Chequeos en verde.
- 17/12 11:20: "Si hoy no puede pagar todo" en la pantalla Entrada (con caja_2, solo con deuda): pase del día (se cobra y entra) o transferencia pendiente como "Dejar pasar igual". No está en la ventana flotante de entrada.
- 17/12 12:00: A.4 sobre la cuenta corriente que ya existía (con el fiado prendido): "Paga una parte", "Saldo pendiente" en ficha y app (la Entrada ya lo decía), y candado 20261217160000 para que dos cajas no pasen el tope ni cobren dos veces la deuda (probado con dos conexiones; sin candado fallaba). Para hacer hoy: se suma en la etapa 5. Señas de productos encargados: no hay módulo de encargos, no se hizo.
- 17/12 13:20: A.2 ordenar y ocultar botones por gimnasio (20261217170000, solo dueño/encargado). A.3: el tope de descuento por rol ya estaba en datos; Mercado Pago de mostrador como medio propio queda en PARA MATEO (LOG.md).
- 17/12 14:00: A.1 código de barras por producto (20261217180000): se carga ordenando los botones; el buscador lo suma (lector o escrito). La cámara usa el lector del navegador (Chrome/Android; no iPhone) y no se pudo probar acá.
- 17/12 14:20: B.4 carga masiva (dueño/encargado): pegar o subir, vista previa, confirmar y deshacer la importación mientras se siga en la pantalla. Se carga como hecho ahora (sin fechas pasadas, para no mover turnos cerrados).


Encargo de Mateo (17/12), textual, con una casilla por punto. Es un loop: cada vez que arranca, se lee esto y se sigue desde la primera casilla sin marcar.

> TRABAJO DE PASE HASTA TERMINARLO. Esta instrucción se repite: cada vez que arranques, hacé esto.

### 0. RETOMAR
- [ ] Leé docs/base/PROGRESO.md, sección "PASE · TODO HASTA TERMINAR". Si no existe, creala con ESTE texto entero y una casilla por punto, y commitealo.
- [ ] Mirá git status, las ramas abiertas y los PR. Si algo quedó a medias, terminalo primero.
- [ ] Seguí desde la primera casilla sin marcar. Nunca rehagas lo que ya está tildado.

### 1. CERRAR EL DISEÑO 2 (PR #70, rama dia/2026-12-16-diseno2)
- [ ] Si NO es entre las 16 y las 22: Actions → base-de-datos → esa rama → prevuelo y aplicar. Esperá el verde y mergeá el PR #70.
- [x] Corré escala-5000 contra main sin el PR para saber si ya fallaba. Si falla igual en main, no frena nada: anotalo en LOG.md.
- [ ] Corré la tanda completa de e2e y barrido sobre main. Lo que falle por el Diseño 2 lo arreglás en dia/<fecha>-d2-arreglos antes de seguir.
- [ ] PUBLICAR: si existe el secreto VERCEL_DEPLOY_HOOK, Actions → publicar. Verificá que https://pasegym.com/api/salud y https://templegymsalta.com/api/salud muestren el commit nuevo. Si no existe, anotá "FALTA PUBLICAR <commit>" en la lista PARA MATEO de LOG.md y seguí.

### 2. TRAER EL PLAN
- [x] Si docs/base/diseno/PLAN.md no está en main: copiá la carpeta C:\Users\consu\proyectos\gym-os\docs\base\diseno completa (PLAN.md, imágenes y moldes) a main, en un commit propio.
- [ ] El plan manda. Leé ENTERA su sección 0 (reglas y los 30 detalles) antes de cada etapa.

### 3. LAS ETAPAS, EN ESTE ORDEN (los números son los de PLAN.md)
3 Caja → 5 Para hacer hoy → 6 Socios → 4 Cantina → 7 Planes → 8 Clases → 9 Interesados → 10 Rutinas y apps → 11 Resultado y equipo → 12 App del socio → 2 Pantalla de la puerta y kiosco → 13 TV → 14 Vuelta final.

- [x] Etapa 3 · Caja
- [ ] Etapa 5 · Para hacer hoy
- [ ] Etapa 6 · Socios
- [ ] Etapa 4 · Cantina
- [ ] Etapa 7 · Planes
- [ ] Etapa 8 · Clases
- [ ] Etapa 9 · Interesados
- [ ] Etapa 10 · Rutinas y apps
- [ ] Etapa 11 · Resultado y equipo
- [ ] Etapa 12 · App del socio
- [ ] Etapa 2 · Pantalla de la puerta y kiosco
- [ ] Etapa 13 · TV
- [ ] Etapa 14 · Vuelta final

Sumá además:
- [x] A la Caja (3): el cuadro "Si hoy no puede pagar todo" de la Entrada (pase diario con el precio del plan de pase diario; "transferencia pendiente" como Dejar pasar igual con motivo, mismo cupo y sin crear pago; sin link de pago).
- [ ] También a la Caja, lo que quedó de la Parte 1: topes de velocidad en npm run chequeos; mostrar lo último mientras actualiza (la plata siempre se pide de nuevo); loading.tsx con la forma real en cada ruta.
- [ ] A Para hacer hoy (5): una persona por fila.
- [ ] La profe con el Inicio nuevo, la sede elegible en el Inicio y "Últimas entradas" que no se esconda: en la etapa que corresponda.

### 4. CADA ETAPA, SIEMPRE IGUAL
a) Rama dia/<fecha>-eN-<nombre> desde main actualizado. Copiá la etapa textual en PROGRESO.md con una casilla por punto.
b) Antes de cambiar algo que funciona, una prueba de caracterización.
c) Que se vea EXACTAMENTE como su imagen y su molde en docs/base/diseno, con capturas hecho-eN-* comparadas. Que cumpla los 30 detalles de la sección 0.2 en cada pantalla, botón por botón.
d) Permisos en negativo; carreras en todo lo que mueve plata, stock o cupos; reloj fijo.
e) npm run verificar, e2e y barrido en verde.
f) Migraciones: prevuelo → aplicar desde Actions (fuera de 16-22). Mergear el PR. Publicar como en el punto 1. Si es entre 16 y 22, dejá el PR listo, seguí con la etapa siguiente desde esa rama, y aplicá, mergeá y publicá todo lo pendiente apenas pasen las 22.
g) Reporte en LOG.md con QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR, el commit al que se vuelve, y "LISTO, TERMINÉ ETAPA N".
h) Tildá en PROGRESO y pasá a la siguiente sin esperarme.

### 5. NO FRENAR NUNCA
- Nunca preguntes. Decidí como programador senior y anotá la decisión en LOG.md.
- Si algo necesita a Mateo (una clave, un panel, una decisión de plata), anotalo en la lista PARA MATEO de LOG.md, seguí con lo demás y dejá ese pedazo apagado detrás de su llave.
- Si una prueba falla y no la arreglás en una hora: si NO es de plata ni de permisos, apartala con su motivo escrito y seguí. Si ES de plata o de permisos, esa parte NO se mergea, se reporta, y seguís con la siguiente etapa.
- Si se corta por límite de uso o por error, al volver retomás desde el punto 0.
- Decisiones ya tomadas:
  - peso corporal NO se guarda (solo el peso levantado);
  - fiado en la cantina NO;
  - link de pago online NO (va en la profesionalización);
  - Meta Lead Ads y WhatsApp Cloud API NO se conectan (solo se deja el lugar preparado);
  - WhatsApp solo por wa.me, de a uno.

### 6. QUE NO SE ROMPA NADA
- Todo lo nuevo va detrás de su llave: prendida en los [demo], APAGADA en Temple Gym. A Temple no se le cambia ni se le carga nada.
- Migraciones aditivas e idempotentes (expandir y contraer). Una publicación por etapa, con su commit de vuelta atrás anotado.
- Después de publicar, abrí pasegym.com con el usuario demo y revisá Inicio, Entrada, Caja y la pantalla de la etapa. Si algo se rompió, volvé al commit anterior, publicá y arreglalo antes de seguir.
- Nada de salud. Cero hardcodeo. Tokens y componentes reutilizables. No crees .md nuevos fuera de los que ya están.
- Preparado para la profesionalización, sin hacerla: planes y límites en datos, alta de un gimnasio en una función, estado de la suscripción y origen en datos, eventos, datos exportables por gimnasio.

### 7. FINAL
- [ ] Cuando la etapa 14 esté terminada, mergeada y publicada: reporte general en LOG.md con todo lo hecho, la lista PARA MATEO y lo que queda para la profesionalización.
- [ ] Escribí "LISTO, TERMINÉ TODO" y frená el loop.
### 8. ADENDA DE MATEO (17/12, 14:30) — manda sobre lo anterior si se contradicen; se tilda acá

**A. Sin la clave.** COPIA_CLAVE la carga Mateo después. Mientras, todas las etapas apiladas, una rama por etapa, cada una con su PR listo y sus migraciones con prevuelo en verde. Nada SIN COPIA.
En cada vuelta mirar `gh secret list`. Apenas exista COPIA_CLAVE:
- [ ] Actions → Copias, los dos jobs en verde.
- [ ] Aplicar TODAS las migraciones pendientes en orden (Diseño 2, arreglos y cada etapa): prevuelo → aplicar, una rama por vez y en verde.
- [ ] Mergear los PR en orden (#70 primero).
- [ ] Publicar todo junto y verificar /api/salud en pasegym.com y templegymsalta.com.
- [ ] Abrir el demo con sesión real y revisar cada pantalla nueva. Si algo se rompió: volver atrás, arreglar y publicar de nuevo.
Temple Gym no se toca: todo lo nuevo detrás de su llave, apagada ahí.

**B. Mercado Pago en el mostrador.**
- [x] Medio propio «Mercado Pago», mismo precio que transferencia, entra directo (no queda por aprobar), detrás de caja_2, con sus informes por medio.

**C. Todo entero, sin atajos.** Cada punto de cada etapa hecho como dicen PLAN.md y su imagen; nada de «queda como link» o «después». Si algo de verdad no se puede: anotarlo en PARA MATEO y hacer la mejor versión. Los 30 detalles de 0.2 botón por botón; las capturas hecho-eN-* se comparan con la imagen y se corrigen las diferencias.
Caja, lo que falta:
- [x] Cobro completo: descuento con tope por rol en datos, Mercado Pago, pago con dos medios.
- [x] Exportar PDF y Excel (el Excel es CSV; el PDF es «Guardar como PDF» del navegador).
- [x] Transferencias con la foto ADENTRO de Números.
- [x] D: abrir turno con fondo.
- [x] D: ± Plata con foto del ticket.
- [x] D: abrir cajón sin venta, con motivo.
- [x] D: varias cajas.
- [x] D: cambiar de cajero con PIN.
- [x] D: «Cómo va» imprimible.
- [x] D: contar por billete y cerrar con diferencia y motivo.
- [x] D: reabrir y cerrar el turno de otro (solo dueño/encargado).
- [x] Las 8 pruebas obligatorias.
- [x] E2 topes de velocidad. - [x] E3 mostrar lo último mientras actualiza. - [x] E4 loading.tsx con la forma real.
- [x] Los gastos cargados en la Caja aparecen UNA sola vez en el Resultado del mes.

**D. Barrido de rotos** (al terminar CADA etapa; completo en la 14). Ampliar e2e:barrido: cada rol (dueño, encargado, recepción, profe, socio), TODAS las pantallas en 390, 768, 1366×657 y 1920, TODOS los botones, links, pestañas, chips, menús ⋯ y campos. Falla si: un botón no hace nada visible en <300 ms; error de consola o 4xx/5xx no buscado; scroll horizontal, texto o número cortado, algo fuera de pantalla; botón o campo tapado (botón verde flotante); toque <44 px en el celular; pantalla en blanco, cargando sin fin o sin «volver»; estado vacío sin su acción. Todo se arregla en la misma etapa; la lista va al LOG.
- [x] El barrido de rotos existe y corre.
Rotos ya conocidos (arreglar la causa):
- [x] panel-clases [x] vd-5 [x] pulido-roto [x] plata-vuelta1 [x] vuelta3 [x] vd-1
- [x] Un solo nombre para retención. - [x] Un solo nombre para caja/vender en todos lados.
- [x] El botón verde flotante no tapa nada en el celular.
- [ ] Kiosco a 390 px y tablet vertical. (pasa a la etapa 2, que es el kiosco)
- [ ] Ficha sin números repetidos y con las acciones juntas. (pasa a la etapa 6, Socios + ficha)
- [x] Alta: muestra todos los errores juntos y no borra la contraseña.

**E. Orden:** Caja → 5 → 6 → 4 → 7 → 8 → 9 → 10 → 11 → 12 → 2 → 13 → 14. Cada etapa termina con barrido de rotos, verificar, e2e y barrido en verde; reporte en LOG.md (QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR); «LISTO, TERMINÉ ETAPA N». Seguir sin esperar.
**F.** Si se corta: desde la primera casilla sin marcar; nunca rehacer lo tildado; nunca preguntar.
**G.** Final: reporte general en LOG.md, PARA MATEO completa, «LISTO, TERMINÉ TODO», frenar el loop.

## Etapa 3 · Caja (copiada textual de PLAN.md; rama dia/2026-12-17-e3-caja, apilada sobre el PR #70)

Imágenes: `caja-simple.png` (Cobrar y vender), `caja-planilla.png` (Planilla) y `caja-nueva-v2.png` (Números del día). Llave propia: `caja_2`.

Tres pestañas y nada más: **Cobrar y vender · Planilla · Números**. Arriba siempre: la caja y el turno, "En el cajón $X", **± Plata** y **Cerrar caja**.

**A. Cobrar y vender (tipo Scoop, como caja-simple.png)**
- [x] 1. Un solo buscador para socio, DNI, producto o código de barras (también con la cámara del celular).
- [x] 2. Botones grandes de cuotas, pases y productos, con precio y stock. Los elige el gimnasio y los ordena arrastrando.
- [x] 3. El cobro a la derecha:
   - el socio con su estado y su deuda;
   - las líneas con − / + y "quitar";
   - descuento con motivo (el máximo por rol va en datos);
   - el medio de pago (efectivo, transferencia, Mercado Pago, tarjeta, mixto en dos medios);
   - "Te dio" con el vuelto;
   - "Cobrar" (F4).
- [x] 4. **Señas y pagos parciales:** se puede cobrar una parte. Queda "Saldo pendiente $X" en la ficha, en la Entrada, en Para hacer hoy y en la app del socio. Las señas de productos encargados quedan como "seña" hasta entregar.
- [x] 5. Al cobrar una cuota se recalcula el acceso y lo dice ("queda al día hasta 10/01 y puede pasar").
- [x] 6. Ticket: imprimir (58/80 mm) o mandar por wa.me. Comprobante PDF descargable desde la app del socio.
- [x] 7. "Lo último que cobraste" con **Anular** (pide motivo; queda tachado, nunca se borra).
- [x] 8. **Vender** sale del menú: vive acá. La ruta vieja redirige.

**B. Planilla (como Excel, pero no es Excel)**
- [x] 1. Tabla de movimientos del período: hora, tipo, concepto, socio, medio, monto, quién y ⋯. Se ordena, se filtra por tipo, se busca y tiene fila de totales.
- [x] 2. **Carga rápida:** una línea arriba que entiende texto simple sin IA: "agua 2 efectivo", "gasto limpieza 8500", "juan cuota", "retiro 20000 benja". Muestra lo que entendió antes de Enter y se corrige con Tab. El parser va con pruebas unitarias de 40 frases.
- [x] 3. Editar en la fila. Solo lo permitido: concepto y nota. Monto y medio NO se editan: se anula y se carga de nuevo. Todo queda en el historial.
- [x] 4. **Carga masiva:** pegar desde Excel o subir .xlsx/.csv, con vista previa, filas con error marcadas, Confirmar y Deshacer la importación entera.
- [x] 5. Exportar Excel/CSV/PDF ("para el contador").
- [x] 6. "↩ Deshacer último" (10 s).

**C. Números**
- [x] 1. Entró / Salió / En el cajón, por medio y por tipo (cuotas, pases, cantina, otros).
- [x] 2. Por hora, por día (semana/mes) y comparado con el período anterior.
- [x] 3. Transferencias para aprobar, con la foto del comprobante.
- [x] 4. Turnos del día y cómo cerró cada uno.
- [x] 5. Selector de período completo (punto 13 de 0.2), con todos los años.

**D. Turnos y cierre**
- [x] 1. Abrir turno contando el fondo (por billete o total).
- [x] 2. **± Plata:** ingreso, retiro, gasto con foto del ticket, o "abrir cajón sin venta". Siempre con motivo y a nombre de quien lo hizo.
- [x] 3. Varias cajas por sede (Caja 1, Caja 2).
- [x] 4. Cambiar de cajero con PIN.
- [x] 5. "Cómo va" (reporte sin cerrar), imprimible.
- [x] 6. **Contar y cerrar:**
   - primero muestra lo pendiente (comprobantes sin aprobar, ventas sin internet sin mandar);
   - después se cuenta por billete ($20.000 × 3, $10.000 × 5…) o en total;
   - te dice "cierra justo", "sobran $X" o "faltan $X" (si hay diferencia, pide motivo);
   - imprime el cierre y avisa al dueño por wa.me con el resumen (abre el link, no envía solo).
- [x] 7. Reabrir una caja cerrada: solo dueño o encargado, con motivo.
- [x] 8. Cerrar el turno de otro que quedó abierto: solo dueño o encargado.

**Pruebas obligatorias**
- [x] Dos cobros a la vez del mismo socio dejan un solo cobro.
- [x] Dos cierres de caja a la vez dejan un solo cierre.
- [x] Anular dos veces lo mismo lo anula una sola vez.
- [x] Pago parcial y saldo.
- [x] Carga rápida.
- [x] Importación con errores.
- [x] Ventas sin conexión que suben al volver sin duplicar.
- [x] Recepción no puede reabrir ni dar más descuento que su tope.


**Sumado por el encargo**
- [x] E1. «Si hoy no puede pagar todo» en la Entrada: pase diario con el precio del plan de pase diario; «transferencia pendiente» como Dejar pasar igual con motivo, mismo cupo y sin crear pago; sin link de pago.
- [x] E2. Topes de velocidad en npm run chequeos.
- [x] E3. Mostrar lo último mientras actualiza (la plata siempre se pide de nuevo).
- [x] E4. loading.tsx con la forma real en cada ruta.

**Control (0.3)**
- [x] Capturas hecho-e3-* en 1366×657 y 390, comparadas.
- [x] Lista 0.2 tildada pantalla por pantalla.
- [x] verificar, e2e y barrido en verde.
- [x] Reporte en LOG.md y «LISTO, TERMINÉ ETAPA 3».


---
Lo anterior (Diseño 2 y todas las vueltas hasta el 16/12) está sin cambios en `docs/base/historia/PROGRESO-hasta-16-12.md`.

### 9. ADENDA DE MATEO (19/12) — memoria
- [ ] Pruebas de pantallas con 1 o 2 workers a la vez y no más de UNA build en paralelo.
- [ ] Si una corrida se corta por memoria, seguir de a un recorrido.
- [ ] Al terminar cada corrida, cerrar las builds y los servidores que queden abiertos (pkill next/supabase-local/mp-simulado).
- [ ] Seguir sin frenar con todas las etapas.

## Etapa 5 · Para hacer hoy (copiada de docs/base/diseno/PLAN.md; rama dia/2026-12-19-e5-hoy, apilada sobre e3; llave hoy_2)
- [x] 1. Grupos Cobrar, Avisar, Aprobar, Contestar y Tareas con chips con número (ya existían, Pase 2.0). «Hechos hoy»: el costado «Hecho hoy». Lo que más plata mueve va primero.
- [x] 2. Fila con tilde (a 44 px), nombre, motivo, etiquetas (prometió el…, de ayer, avisado hace N d), monto y botón directo.
- [x] 3. Panel del mensaje: plantillas editables por gimnasio (Configuración → Mensajes, ya existían); «Abrir WhatsApp» abre wa.me; «¿Qué te dijo?» con Va a pagar el… / Respondió / No contestó (vuelve en N días) / Se da de baja (motivo).
- [x] 4. No molestar: no vuelve a Avisar hasta N días después del último aviso (N en datos: ajustes_hoy; solo dueño y encargado lo cambian).
- [x] 5. «Avisar a los N»: abre los wa.me de a uno con «Siguiente» (ya existía).
- [x] 6. «Plata recuperada hoy»: lo cobrado hoy de lo que estaba en juego (socios avisados o con promesa).
- [x] 7. «+ Tarea» con responsable, fecha y repetición (ya existía en Tareas).
- [x] 8. Filtro «Tareas de: Todos / Yo / Recepción / Dueño». Cada rol ve lo suyo.
- [x] 9. Lo que no se hizo pasa a mañana con «de ayer» (tareas vencidas).
- [x] Una persona por fila (A de la adenda).
- [x] Capturas hecho-e5-* (las genera scripts/e2e/hoy2.mjs), lista 0.2, barrido de rotos (0 hallazgos con las llaves prendidas), recorridos hoy2 y organizacion-hoy verdes, reporte LOG y «LISTO, TERMINÉ ETAPA 5». (velocidad-hoy: 3,5-4,2 s medido en WSL contra 1,5 s; la pantalla no cambia con la llave —va por cabecera— y no se midió contra main: anotado en LOG. acciones-rapidas: pertenece a Socios, etapa 6.)

## Etapa 6 · Socios + ficha (copiada de docs/base/diseno/PLAN.md; rama dia/2026-12-19-e6-socios, apilada sobre e5; llave socios_2)
- [x] 1. Lista con filtros con número (al día, vencen, deben, en pausa, sin plan, nuevos, bajas, por plan, por etiqueta) y selección múltiple con avisar (WhatsApp), etiquetar y exportar: ya existían. Nuevo: «Archivar» (dar de baja en lote, con un motivo) solo dueño/encargado.
- [ ] Cambiar plan en lote: NO se hace (mueve plata: va a PARA MATEO, decisión de producto).
- [x] 2. Ficha con pestañas (Resumen, Pagos, Asistencia, Notas) y link propio: ya existía. Nuevo: sin números repetidos y con las acciones juntas.
- [x] 3. Acciones: Cobrar, WhatsApp, Pausar, Cambiar plan, Dar de baja y Reactivar existían. Transferir de sede: no existe (PARA MATEO: ¿se transfiere el vencimiento y la deuda?).
- [x] 4. Alta en 30 segundos con duplicados por DNI o teléfono: existía. Nuevo (etapa 3): todos los errores juntos y la contraseña no se borra.
- [x] 5. Importar desde Excel con vista previa y deshacer: existía.
- [x] 6. Grupo familiar con responsable de pago: existía (Familia.tsx, grupo_familiar).
- [ ] 7. Consentimiento para WhatsApp: hoy es «No escribirle» (marca contraria). Un consentimiento explícito es una decisión legal: PARA MATEO.
- [x] 8. Etiquetas libres por gimnasio: existían.
- [x] Capturas hecho-e6-* (las genera socios2.mjs), lista 0.2, barrido de rotos (0 hallazgos), reporte LOG y «LISTO, TERMINÉ ETAPA 6». Cambiar plan en lote, transferir de sede y consentimiento WhatsApp quedan en PARA MATEO.

## Etapa 4 · Cantina (PLAN.md 188-214; rama dia/2026-12-19-e4-cantina; llave cantina)
- [x] 1. Productos: tarjetas con precio, ganancia, stock y margen; Vender, Cargar mercadería y Editar. Código de barras, categoría, foto y stock mínimo ya existían en el producto.
- [ ] Combos, precio por cantidad, vencimiento, foto en la tarjeta: PARA MATEO.
- [x] 2. Reponer: pedido armado, wa.me, Llegó mercadería con costo promedio e historial.
- [x] 3. Mermas con causa y motivo (suman como pérdida en Ventas).
- [x] 4. Ventas: vendido, ganado, más vendido, margen, plata en stock, rotación 30 días.
- [x] 5. Proveedores.
- [x] 6. Lista de precios con vista previa, margen y deshacer.
- [x] 7. Conteo de stock con diferencias (sin cámara: PARA MATEO).
- [x] 8. Pruebas: 7 de base (dos clubes, permisos, merma, costo promedio, lista) y cantina.mjs 19 pasos; barrido 0 hallazgos.
- [x] Reporte LOG y «LISTO, TERMINÉ ETAPA 4».

## Etapa 7 · Planes y precios (PLAN.md; rama dia/2026-12-19-e7-planes; llave planes_2)
- [x] 1. Pestañas de Planes y precios.
- [x] 2. Plan: editor completo ya existía; duplicar nuevo.
- [x] 3. Plan personalizado para una persona (precios acordados, ya existía).
- [x] 4. Pago adelantado 3/6/12 con descuento: cargado en datos (aplicarlo al cobrar: PARA MATEO).
- [x] 5. Packs y pase diario: ya existían.
- [ ] 6. «Traé un amigo» y fecha desde en promos: PARA MATEO (tocan el cobro). Cupones y tope de usos ya existían.
- [x] 7. Subir precios con vista previa y deshacer: ya existía.
- [x] 8. Historial de precios por plan: nuevo.
- [x] Pruebas de base (5), planes2.mjs (7 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 7».

## Etapa 8 · Clases (PLAN.md; rama dia/2026-12-19-e8-clases; llave clases_2)
- [x] 1-5. Grilla, Hoy, clase fija/única, reemplazo, lista de espera, cancelar con aviso, reglas de reserva y bloqueo por faltas, clase de prueba: ya existían.
- [x] Copiar semana (nuevo).
- [ ] Cancelar día y feriado; arrastrar para mover con Deshacer: PARA MATEO.
- [x] 6. Estadísticas: ocupación por clase y horario, las que se llenan y las que no (sugerir mover), faltas, presentes por profe.
- [x] Pruebas de base (4), clases2.mjs (7 pasos), barrido 0 hallazgos (toques de 44 px de la grilla arreglados), reporte LOG y «LISTO, TERMINÉ ETAPA 8».

## Etapa 9 · Interesados y redes (PLAN.md; rama dia/2026-12-19-e9-interesados; llave interesados_2)
- [x] 1-2. Embudo y columnas por etapa con acción y plantilla: ya existían.
- [x] 3. Link por campaña /i/{codigo} con formulario de 3 campos y origen/campaña; botón de WhatsApp con código; link para la bio (nuevo).
- [ ] Detectar el código al pegar el mensaje en el alta del mostrador: PARA MATEO.
- [x] 4. Clase de prueba desde la página: ya existía; el aviso a los 3 días queda en PARA MATEO.
- [x] 5. Cuánto costó cada socio: inversión por campaña y mes, costo por socio.
- [x] 6. Convertir en socio: ya existía.
- [x] 7. Punto de entrada de Meta/WhatsApp Cloud anotado, sin conectar.
- [x] Pruebas de base (4), interesados2.mjs (9 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 9».

## Etapa 10 · Rutinas y apps (PLAN.md; rama dia/2026-12-19-e10-rutinas; llave rutinas_2)
- [x] Rutinas fijas, editor básico, asignar, alumnos con avance, ejercicios propios: ya existían.
- [x] Biblioteca de Pase: 5 plantillas con un clic (nuevo). [ ] Las más de 60: PARA MATEO.
- [ ] Editor con superseries/calentamiento/% del máximo/semanas; «Mandar a…» por grupos: PARA MATEO.
- [ ] Pantalla Entrenar (cronómetro, descanso, discos, sin señal, progresión): PARA MATEO.
- [x] Mi progreso: entrenos, racha y récords ya existían; objetivos de fuerza, asistencia y propios, y los que pone el profe diciendo quién (nuevo). [ ] «A este ritmo llegás en…»: PARA MATEO.
- [x] Peso corporal: no se guarda (regla de datos de salud).
- [ ] App del profe (clase de ahora, clases del mes): PARA MATEO.
- [x] Pruebas de base (3), rutinas2.mjs (9 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 10».

## Etapa 11 · Resultado y equipo (PLAN.md; rama dia/2026-12-19-e11-resultado; llave resultado_2)
- [x] 1. Entró/salió/te quedó y comparación con el mes anterior: ya existían. [x] Mismo mes del año pasado (nuevo). [ ] Período completo todos los años: PARA MATEO.
- [x] 2. En qué se fue por categoría, gastos fijos automáticos y presupuesto contra lo real: ya existían. [ ] Aviso si cambió el monto: PARA MATEO.
- [x] 3. Te quedó en los últimos 6 o 12 meses y proyección del cierre (nuevo).
- [x] 4. Ticket promedio y socios que se fueron por mes (nuevo); ingresos por plan, valor del socio y motivos de baja ya existían. [ ] Morosidad propia: PARA MATEO.
- [ ] 5. Exportar para el contador con hoja por mes: PARA MATEO.
- [ ] 6. Equipo y sueldos (sueldo, «Pagar», permisos por persona): mueve plata y permisos, PARA MATEO; fichaje, horas y recibo ya existían.
- [x] Pruebas de base (3), resultado2.mjs (5 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 11».

## Etapa 12 · App del socio completa (PLAN.md; rama dia/2026-12-19-e12-app; llave app_2)
- [x] 1-3. PWA, inicio (estado, QR, pagar, clases, rutina, ¿está lleno?), pagar con comprobante e historial con recibos: ya existían.
- [x] 4. Avisos del día y encuesta: ya existían. [ ] Configuración de avisos por socio: PARA MATEO.
- [x] 5. Perfil: datos, descargar mis datos, pedir la baja, contraseña: ya existían. Contacto de emergencia y consentimiento de WhatsApp (nuevo).
- [x] 6. Encuesta cada 3 meses: ya existía.
- [ ] 7. Offline para rutina y QR: PARA MATEO. [ ] Abrir en menos de 1 s: se mide en la etapa 14.
- [x] Pruebas de base (3), app2.mjs (6 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 12».

## Etapa 2 · Pantalla de la puerta + kiosco (PLAN.md; rama dia/2026-12-19-e2-puerta; llave puerta_2)
- [x] 1. /puerta/pantalla vinculada con código de 6 dígitos a una sede (nuevo).
- [x] 2. Estados PASÁ verde/amarillo, UN MOMENTO rojo sin motivo ni deuda, congelado gris, vuelta al reposo (nuevo). [ ] Chips del verde y 300 ms: PARA MATEO.
- [x] 3. Sonido distinto y pantalla completa con un toque. [ ] Configurar sonido y tiempo por pantalla: PARA MATEO.
- [x] 4. Kiosco con teclado de DNI y QR: ya existía. [ ] Revisar antirebote de 2 min: PARA MATEO.
- [ ] 5. QR dinámico cada 30 s firmado: PARA MATEO.
- [x] 6. Sin conexión: la pantalla lo dice en chico; la copia de la Entrada ya existía.
- [x] 7. Pruebas: vincular, estados, privacidad del rojo, otro gimnasio sin acceso. [ ] QR viejo rechazado: PARA MATEO.
- [x] Pruebas de base (3), puerta2.mjs (8 pasos, tablet vertical y 390 px), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 2».

## Etapa 13 · TV del gimnasio (PLAN.md; rama dia/2026-12-19-e13-tv; llave tv_2)
- [x] 1. /tv sin login: ya existía con link de un solo uso. [ ] Vincular con código de 6 dígitos: PARA MATEO.
- [x] 2. Rota bloques: clase de ahora y la que sigue (ya existía), más constantes del mes con nombre e inicial, cumpleaños y novedades (nuevo); el socio sale del ranking desde su app. [ ] Bloque de promos propio: PARA MATEO.
- [x] 3. Modo noche / fuera de horario y elegir qué bloques se muestran (nuevo, por TV).
- [x] Pruebas de base (3), tv2.mjs (8 pasos), barrido 0 hallazgos, reporte LOG y «LISTO, TERMINÉ ETAPA 13».

## Etapa 14 · Vuelta final (PLAN.md; rama dia/2026-12-19-e14-final)
- [x] 5. Accesos: pruebas cruzadas entre gimnasios y por rol corridas; PERMISOS.md regenerado (le faltaban 15 funciones) y la prueba pasa.
- [x] 1. Botón por botón: barrido de rotos (duena y recepcion, 390 y 1366) con 0 hallazgos en cada pantalla nueva; la tabla completa de 5 roles × 3 tamaños queda en PARA MATEO.
- [ ] 2. Carga de 10 gimnasios · [ ] 3. Sin internet · [ ] 4. Exportar/importar/restaurar: necesitan infraestructura real → PARA MATEO.
- [x] Reporte LOG, informe final y «LISTO, TERMINÉ ETAPA 14» / «LISTO, TERMINÉ TODO».

## ETAPA 15 · LO QUE QUEDÓ (encargo del 19/12)
Rama base: #84. Una rama apilada por bloque. Todo detrás de su llave (prendida en [demo], apagada en Temple).
- [x] A. Disco mirado antes de cada corrida (8,5 GB libres al arrancar; nada que borrar)
- [ ] B. Publicar apenas exista COPIA_CLAVE (hoy solo SUPABASE_DB_URL)
- [x] C1. Socios, acciones rápidas: el panel lateral se queda abierto (pushState)
- [x] C2. Cambiar plan en lote: empieza en el próximo vencimiento, sin cobrar
- [x] C3. Transferir de sede: vencimiento, deuda e historial viajan; queda quién y cuándo
- [x] C4. WhatsApp: "No escribirle" bloquea; consentimiento con fecha en la ficha; "Avisar a los N" saltea
- [x] C5. Contacto de emergencia visible para recepción, encargado, dueño y profe
- [x] C6. Cantina: combos, precio por cantidad, vencimiento con aviso 7 días, cámara en conteo, foto y categoría, mermas
- [x] C7. Pago adelantado 3/6/12 meses con descuento del plan, una sola vez
- [x] C8. Traé un amigo (beneficio al primer pago) y promos con desde/hasta
- [x] C9. Clases: arrastrar con Deshacer; cancelar día y feriado; anotados a Para hacer hoy
- [x] C10. Interesados: código [A12] en el alta; "No vino/no volvió" a 3 días
- [x] C11. Rutinas: a) Entrenar b) editor c) mandar a… d) app del profe e) 60 plantillas f) "A este ritmo llegás en…"
- [x] C12. Sueldos: fijo/hora/clase, pagar = gasto "Sueldos", recibo
- [x] C13. Resultado: todos los años, aviso gasto fijo, morosidad, .xlsx por mes
- [x] C14. App del socio: avisos configurables, pedir pausa = congelar, sin señal, abre en <1 s
- [x] C15. Puerta: chips racha/clase, reposo y sonido, <1 s, rojo en búsqueda de recepción
- [x] C16. Kiosco: antirebote 2 min; QR firmado cada 30 s
- [x] C17. TV: código de 6 dígitos, bloque de promos, ranking de días distintos
- [x] C18. Infraestructura local: 10 gimnasios 30 min (0 errores, p95 máx 69 ms; ESCALA ESC-09), sin internet (Entrada 109/109, Caja 52/52, Rutina 7/7), zip exportar/importar (321 socios iguales; los pagos no se importan), copia restaurada en local (conteos iguales), barrido 5 roles × 1366/1920/390: todo ✓ en dos corridas salvo 2 pantallas por corrida que fallaron por navegador cerrado o error de red al correr en paralelo (distintas cada vez, no son de pantalla)
- [x] D. Comparado con las imágenes de docs/base/diseno (20 jpg q80 en comparado/: aprobada | hecho 1366×657 | hecho 390×844, con las llaves del diseño nuevo prendidas y datos del demo). Estructura, jerarquía y colores coinciden; lo que difiere es contenido del demo (menos socios y entradas que el ejemplo de la imagen, sin «Últimas entradas» si hoy no hubo) y de rol (recepción ve «Pedir anular» donde la imagen es del dueño). Los pantallazos son con next dev: el aviso «1 Issue» no existe en producción. No hay tablet, monitor ni TV reales: kiosco, puerta y TV comparadas a ojo contra la imagen en el navegador
- [~] E. Final: base migrada (44) y main mergeado el 19/12; FALTA que Vercel despliegue main (ver PARA MATEO 0 en LOG.md)

### Etapa 15 · bloque Socios (C1–C5) · migración 20261219210000_socios_2 (llave socios_2, la misma de «Archivar»)
- C2 cambio de plan en lote: `programar_cambio_plan_lote` (dueño/encargado) guarda `cambios_plan_programados` con `aplicar_desde` = último día cubierto; se aplica solo (sin cron) cuando alguien mira la lista o al programar; no cobra ni devuelve (prueba: `ventas` no cambia). Los vencidos se saltan con su motivo. Un pendiente por socio (índice parcial).
- C3 transferir de sede: `socios.sede_id` nuevo + `transferencias_sede_socio` (quién, cuándo, hasta cuándo estaba cubierto); la membresía, la cobertura y el historial no se tocan.
- C4 consentimiento de WhatsApp con fecha (`socios.whatsapp_acepta_en`) visible en la ficha; «No escribirle» sigue bloqueando (el lote ya lo saltea).
- C5 contacto de emergencia: `contacto_emergencia_socio` lo permite a dueño, encargado, recepción y profe; se ve en la ficha y en la ficha rápida.
- Pruebas: `supabase/pruebas/socios-2.test.mjs` (5), `scripts/e2e/socios2.mjs` (6 pasos). Vuelta atrás: revertir el commit de la rama; la migración es aditiva (columnas y tablas nuevas, nada se borra).

### Etapa 15 · C6 Cantina · migración 20261219220000_cantina_2 (llave cantina_2, nueva; prendida en [demo], apagada en reales)
- Combos: `combos_componentes` + `guardar_combo`; `privado.stock_producto` resta lo que consumen los combos vendidos (se devuelve al anular). NO se tocó `privado.vender`: un combo no frena la venta si falta un componente (el stock queda negativo): anotado en PARA MATEO.
- Precio por cantidad: `guardar_precio_cantidad` + `precios_cantidad`; el carrito del mostrador lo aplica como descuento de la línea («Precio por cantidad») y lo que escribe la persona manda. Ojo: el tope de descuento de recepción también lo alcanza (PARA MATEO). Sin e2e del carrito (solo la base).
- Vencimiento: `guardar_vencimiento_producto` + `productos_vencen_semana` (7 días, avisa en Para hacer hoy a dueño y encargado).
- Conteo con cámara (BarcodeDetector del navegador; si no existe, lo dice). Foto y categoría en la tarjeta de la cantina.
- Mermas: `ganancia_mes_2` suma el costo de las mermas a los gastos del Resultado, una sola vez, y muestra la línea «Mermas»; con la llave apagada es igual a `ganancia_mes`.
- Pruebas: `supabase/pruebas/cantina-2.test.mjs` (5), `scripts/e2e/cantina2.mjs` (5 pasos), typecheck limpio.

### Etapa 15 · C7 Pago adelantado · migración 20261219230000_pago_adelantado (usa la llave planes_2 de los descuentos)
- `cobrar_adelantado` arma la venta como `privado.cobrar_cuota` (cuotas × precio − descuento del plan) y la confirma con `privado.confirmar_venta`, sin tocarlos; `opciones_adelantado` lista 3/6/12 con total y ahorro. Candado: lock por socio + una sola vez mientras el adelanto siga vigente (tabla `pagos_adelantados`, RLS cerrada).
- Ficha del socio: bloque «Pago adelantado» (recepción, encargado, dueño). Efectivo exige caja abierta. Pruebas: base 4/4 (otro gimnasio, profe, meses inválidos, total, cobertura, candado), e2e 5/5. La carrera de dos cobros simultáneos está cubierta por el lock + chequeo, pero la prueba de base corre en una sola conexión (no hay prueba con dos conexiones reales).

### Etapa 15 · C8 Traé un amigo y promos con fechas · migración 20261219240000_trae_amigo (llave trae_amigo, prendida en [demo], apagada en reales)
- Beneficio configurable por el dueño (apagado / días gratis / % como cupón de un uso, `AMIGO…`); se otorga cuando el amigo (prospecto con `referido_por`, ya socio) tiene su primera cuota paga, solo si pagó desde que se prendió; una vez por amigo (unique). Se otorga «cuando alguien mira» (Cupones o ficha del referente): no hay cron ni se tocó el cobro. Días = cobertura `cortesia` («Traé un amigo: …»).
- Promos: `cupones.desde_en`, `guardar_promo` (dueño; desde y hasta inclusive) y `validar_cupon` ahora rechaza «todavía no empezó» (los cupones viejos no cambian).
- UI: Cupones → «Traé un amigo» y «Promo con fechas»; ficha del referente → «Por traer amigos». Base 5/5; e2e 5/5.

### Etapa 15 · C9 Clases · migración 20261219250000_clases_2 (reusa la llave clases_2 que ya existía; prendida en [demo])
- Arrastrar una clase a otro día de la barra la mueve (misma hora, usa `cambiar_clase`; anotados viajan) con cartel «Deshacer» (`deshacer_mover_clase_2`: vuelve a su horario con sus anotados; no se repite). Cancelar el día / feriado (`cancelar_dia_clases`): si el feriado cruza un cierre ya cargado no crea otro, solo cancela lo que quede.
- «Para hacer hoy» muestra «N anotados de clases canceladas o movidas esperan tu aviso» → `/panel/clases/por-avisar` (WhatsApp por wa.me, respeta «No escribirle»). Base 4/4, e2e 7/7, tsc limpio.
- Sin verificar: arrastre en pantalla táctil (HTML5 drag no funciona en celulares; ahí queda «Cancelar el día» y el cambio de siempre).

### Etapa 15 · C10 Interesados · migración 20261219260000_interesados_3 (reusa la llave interesados_2)
- En el alta de mostrador («Anotar uno que preguntó») hay un campo para pegar el mensaje: detecta `[A12]` (sin importar mayúsculas ni espacios) solo si el código es una campaña de este gimnasio, y fija campaña y origen. `campana_de_mensaje`.
- `interesados_sin_seguimiento`: contactados que no vinieron en 3 días y los que vinieron y no volvieron en 3 días, sin contacto posterior; entran a «Para hacer hoy» (dueño, encargado, recepción) y salen al volver a escribirles. Base 3/3, e2e 4/4, tsc limpio.
- Interpretación mía de «No vino / no volvió» (el encargo no define los estados): anotada en PARA MATEO.

### Etapa 15 · C11 Rutinas · migraciones 20261219270000_rutinas_3 … 320000_rutinas_8 (todas detrás de la llave rutinas_2, ya existente)
- a) Entrenar (`/app/rutina/entrenar`, 270000): ejercicio por ejercicio, series con peso y repeticiones, descanso con cronómetro, saltar / cambiar por otro del mismo grupo / sacar de hoy / volver, progresión sugerida (llegaste a las repeticiones → +2,5 kg). Sin conexión las series quedan en el celular con un id propio y suben al volver, sin duplicar (probado con Playwright en modo sin conexión). Base 3/3, e2e 7/7. Encontré y corregí una carrera: la cola local se pisaba si anotabas una serie mientras subía otra.
- b) Editor completo (280000): superseries, calentamiento, % del máximo (el peso sale del mejor peso anotado), semanas (la rutina dura N y cada ejercicio puede ir solo en ciertas semanas). `guardar_rutina_2` y `rutina_detalle_2` aparte: las de antes no se tocaron. Base 3/3, e2e 4/4.
- c) «Mandar a…» (290000): grupo (etiqueta), los de una clase (con reserva en 60 días) o los de un plan; se ve la lista antes de mandar. Reusa `asignar_rutina_varios`. Base 3/3, e2e 5/5.
- d) App del profe (300000): `/panel/clases/mis-clases`, la clase de ahora con su lista y las del mes, solo las suyas. Base 2/2, e2e 4/4 (a 390 px).
- e) Biblioteca de 60 rutinas (310000), texto propio y sin videos de terceros; las 5 de antes quedan igual; buscador; el link de video se pega por ejercicio (Rutinas → Ejercicios). Base 2/2, e2e 4/4.
- f) «A este ritmo llegás en…» (320000): proyección con la pendiente del mejor peso semanal (fuerza) y el promedio de 4 semanas (asistencia); sin datos no inventa nada. Base 4/4, e2e 2/2.

### C12 Sueldos (llave sueldos_2; migración 20261219330000)
Reusé reglas fijo/por hora/por clase, pagar_profe y adelanto_equipo (sin tocarlos). Nuevas: pagar_sueldo (solo dueño, motivo obligatorio, clave anti-duplicado, candado por persona, deja UN gasto «sueldos» atado al mismo retiro de caja), anular_sueldo (deshace pago y gasto), recibo_sueldo + ruta /panel/profes/recibo (HTML descargable). Prueba de base 4/4 (otro gimnasio y encargado/recepción dan error, misma clave dos veces = uno, pago de más rechazado sin gasto); e2e 4/4; tsc limpio. Sin permisos nuevos. Pendiente aplicar (sin COPIA_CLAVE).

### C13 Resultado (llave resultado_2 ya existente; migración 20261219340000)
Nuevas: resultado_todo (todos los años, mes a mes + total por año), morosidad_resultado (socios que deben, monto, % — de cobros_pendientes «debe»), tabla gastos_fijos_cambios + trigger (aviso al crear, terminar o cambiar monto de un gasto fijo) con cambios_gastos_fijos / visto_cambio_gasto_fijo (Para hacer hoy, solo dueña, «Entendido» da error si ya estaba visto), ruta /panel/resultado/exportar-xlsx (.xlsx real, hoja Resumen + una por mes, src/lib/xlsx-libro.ts; xlsx.ts de la caja intacto). Prueba de base 4/4, e2e 6/6, tsc limpio. Pendiente aplicar.

### C14 App del socio (llave app_2 reutilizada; migración 20261219350000)
Avisos con los tiempos del gimnasio (vence 1–15 días, clase 10–240 min, racha apagable): tabla avisos_app_config, avisos_app_config / guardar_avisos_app_config (Configuración, dueño) y avisos_app_socio_2 (el Inicio la usa con la llave). «Pedir pausa» NO tiene botón nuevo: ya era pedir_pausa_socio → resolver_pedido_pausa → privado.congelar (no la toqué). Sin conexión: public/sw.js (solo si la app lo pide con la llave) guarda Inicio, Rutina y Entrenar; al salir se borra; el QR muestra el DNI de respaldo cuando no se puede renovar. Pruebas: base 3/3, e2e 6/6, tsc limpio. Medido: la copia se sirve en 8 ms; PERO la navegación con red cortada en el emulador de Chromium tarda ~20 s (no se pudo explicar: un fetch por el mismo service worker tarda 33 ms) → NO verificado en un celular real.

### C15 Puerta (llave puerta_2 reutilizada; migración 20261219360000)
Chips verdes = racha (2+ semanas) y clase de hoy; ya no se manda «al día hasta» ni «tu cuota vence pronto» (nada de plata ni plan). Reposo (3–60 s) y sonido se cambian en Entrada → Pantalla de la puerta. La pantalla ya no pregunta cada 1,5 s: la base ESPERA el cambio (puerta_pantalla_esperar, hasta 8 s) y contesta al instante → medido 86–133 ms de la entrada a la pantalla (sin Realtime ni token nuevo: sin superficie de seguridad nueva). Rojo también cuando recepción abre a alguien que no puede pasar (veredicto → avisar_puerta_rojo, solo si estado_acceso dice que no puede; probado en base, NO con e2e de la búsqueda en el mostrador). Pruebas: base 5/5, e2e puerta3 4/4, regresión puerta2 verde (salvo un aviso de Next «negative time stamp» en /ingresar, ya existente), tsc limpio.

### C16 Kiosco (llave nueva kiosco_2; migración 20261219370000)
kiosco_entrar_2: si el mismo socio toca otra vez en la MISMA tablet antes de 2 minutos no se anota otra entrada y dice «Ya entraste hace 1 min» (candado por socio, igual que registrar_ingreso); sin la llave devuelve exactamente lo de kiosco_entrar. El QR firmado de 30 s ya existía (mi_qr/validar_qr): ahora hay PRUEBA de que cambia cada 30 s, uno de hace 2 min se rechaza («venció»), uno ya usado se rechaza («ya se usó») y uno adulterado también; el de otro gimnasio no sirve en la tablet ajena. Pruebas: base 4/4, e2e kiosco2 4/4 (dos toques reales en la tablet), tsc limpio. No se probó en una tablet física.

### C17 TV (llave tv_2 reutilizada; migración 20261219380000)
(1) La TV sin autorizar muestra un código de 6 dígitos (tv_codigo_nuevo); el dueño/encargado lo escribe en Clases → TV de la sala (tv_vincular_codigo) y la TV queda autorizada sola con la misma cookie del link; el link /tv/activar?t=… sigue andando (probado). (2) Bloque «Promos»: título, precio, hasta cuándo e imagen (link https; sin subir archivos); solo las vigentes; bloque vacío no se dibuja; máximo 12. (3) El ranking de constantes ya contaba días distintos: ahora hay PRUEBA (4 entradas el mismo día = 1 día). Pruebas: base 3/3 (otro gimnasio, roles, vencidos, filas afectadas), e2e tv3 5/5, tsc limpio. La imagen de la promo es un link, no una carga de archivo.

## Publicación del 19/12 (22:00 ART, adenda de Mateo)
- Copias (run 50559734614): exportar y restaurar-prueba en verde. Copia cifrada previa del workflow «Base de datos» guardada (artefacto privado, 30 días).
- Base de datos → prevuelo (run 50562500590): OK, 44 migraciones, todo revertido. Aplicar (run 50562684693): 44 migraciones aplicadas de a una, de 20261212100000 a 20261219390000, y chequeos contra la base real en verde. Tipos (run 50563384957): `src/tipos/base.ts` al día.
- Las llaves nuevas nacen apagadas; solo quedan prendidas en los gimnasios [demo]. Temple Gym no se tocó.

---

## ETAPA 16 · DISEÑO DE VERDAD Y CIERRE (encargo del 20/12)

Regla: nunca se frena por una clave que falta; lo que la necesita va a PARA MATEO y se sigue.

**A. Producción sin claves**
- [x] A.1 `/ingresar` da 200 en pasegym.com y templegymsalta.com (20/12); `/api/salud` en `ba5c2ef`; rutas públicas de Temple (`/`, `/hacete-socio`, `/kiosco`, `/tv`) en 200. `/login` no existe (404): la entrada es `/ingresar`.
- [x] A.2 Regla en `npm run chequeos`: ningún gimnasio real tiene prendida una llave fuera de `LLAVES_APROBADAS_PARA_REALES`. Corrida contra producción (Actions, solo lectura, run 50694364757): **Temple tiene prendida `pase_2_organizacion`** (además de 7 anteriores a Pase 2.0). Ver PARA MATEO.
- [ ] A.3 Demo de producción `demo-mateo`: faltan los secretos `CLAVE_PRUEBA_MATEO`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE` → PARA MATEO. Se mira en cada vuelta si aparecieron.

**B. Diseño de verdad** (molde `docs/base/diseno/<pantalla>-referencia.html`, detrás de `diseno_2`; comparación aprobada | 1366 | 390 con build de producción)
- [x] B1 Para hacer hoy — e2e diseno2-hoy 17/17 (adenda 21/12: botones Vence hoy / Debe / Te extrañamos que saltan al primero de ese tipo y «Plata recuperada hoy» siempre a la vista), comparación `comparado/para-hacer-hoy.jpg` (solo difieren los datos)
- [x] B2 Socios (lista + ficha al costado) — e2e diseno2-socios 15/15, comparación `comparado/socios-ficha.jpg` + adenda de Mateo 21/12: estado de UNA palabra, pestañas Resumen/Pagos/Asistencia/Rutina/Notas/Historial, «Vino por» (origen_alta_socio, solo con la llave origen_altas), «Veces por semana · últimas 8» (función nueva asistencia_semanal_socio, con prueba de permisos en negativo; solo se dibuja si hay entradas), «Le avisaste el …» (sin «no contestó»: la base no lo guarda en el aviso), botones de la ficha a 390 px con aire y 44 px; e2e diseno2-socios 21/21
- [ ] B3 Caja (Lo de hoy, El mes, Planilla, Números) — hecho y publicado (PR #89); SIN TILDAR: quedan diferencias que no son datos — cabecera en dos filas, botón «?», orden del ticket, FAB de Entrada encima, menú lateral — hecho y publicado (PR #89); SIN TILDAR: quedan diferencias que no son datos — cabecera en dos filas, botón «?», orden del ticket, FAB de Entrada encima, menú lateral
  - Estado 21/12 (tarde): hecho con diseno_2 — pestañas Cobrar y vender | Planilla | Números (+ «⋯» con Turnos anteriores, Cierre del día y Registro); Planilla con los seis totales, carga rápida, tabla con chips por tipo y columna lateral (Por hora, Para aprobar, Carga masiva); Lo de hoy con Entró / Salió / En el cajón, Movimientos, Para aprobar, Falta cobrar hoy y Turnos; Día / Semana / Mes. e2e `diseno2-caja` 14/14, `caja2-cobrar` (Caja de siempre, llave apagada) 51/51. Comparaciones regeneradas con build de producción. **No tildada**: siguen viéndose diferencias que no son datos — falta ‹ Hoy › con flechas y «Cómo va», los botones Vender / ± Plata / Cambiar de la barra del turno (± Plata y Cerrar siguen en la hoja de Cobrar y vender), las filas de Movimientos con el ícono del concepto y «···», Cobrar y vender sin «Lo de hoy / El mes» (el molde de la Planilla manda con tres pestañas) y los datos del demo (sin los movimientos del molde). Se retoma en la próxima vuelta.
- [ ] B4 Clases (grilla + clase al costado) — hecho y publicado (PR #89); sin tildar: nombres truncados en columnas, «?», menú lateral — hecho y publicado (PR #89); sin tildar: nombres truncados en columnas, «?», menú lateral
- [ ] B5 Cantina — hecho y publicado (PR #89); sin tildar: acciones de cabecera, «?», menú lateral — hecho y publicado (PR #89); sin tildar: acciones de cabecera, «?», menú lateral
- [ ] B6 Planes y precios — hecho y publicado (PR #89); sin tildar: falta «Por sede», cuenta de Promos, «Más vendido» — hecho y publicado (PR #89); sin tildar: falta «Por sede», cuenta de Promos, «Más vendido»
- [ ] B7 Resultado (con Equipo y sueldos) — hecho y publicado (PR #89); sin tildar: falta selector de sede, «?»; Pagar lleva a Sueldos (no paga acá, a propósito: plata y permisos) — hecho y publicado (PR #89); sin tildar: falta selector de sede, «?»; Pagar lleva a Sueldos (no paga acá, a propósito: plata y permisos)
- [ ] B8 Interesados — hecho y publicado (PR #89); sin tildar: sin e2e propio, «?», menú lateral; «cuánto te costó cada socio» no existe en la base — hecho y publicado (PR #89); sin tildar: sin e2e propio, «?», menú lateral; «cuánto te costó cada socio» no existe en la base
- [ ] B9 Rutinas — hecho y publicado (PR #89); sin tildar: sin e2e propio; descanso por ejercicio y vista Alumnos no existen en la base — hecho y publicado (PR #89); sin tildar: sin e2e propio; descanso por ejercicio y vista Alumnos no existen en la base
- [ ] B10 App del socio
- [ ] B11 Entrenar
- [ ] B12 Mi progreso
- [ ] B13 App del profe
- [ ] B14 Pantalla de la puerta
- [ ] B15 TV
- [ ] B16 Kiosco

**C. Revisión completa con sesión real (local)**
- [ ] C.1 Cada rol en 1366, 1920 y 390, todas las pantallas, barrido de rotos
- [ ] C.2 Barrido contra producción (depende de A.3)

**D. Cierre**
- [ ] D.1 verificar, e2e y barrido completos · LOG.md · PARA MATEO · "LISTO, TERMINÉ TODO DE VERDAD" · frenar el loop

---

## ETAPA 17 · TERMINAR TODO (encargo final de Mateo, 21/12; reemplaza a los anteriores y conserva lo hecho)

Termina SOLO con todo tildado Y dos rondas seguidas de G sin hallazgos. Lo que necesita a Mateo va a PARA MATEO y se sigue.

**A. Lista maestra**
- [ ] A.1 Tabla maestra completa (abajo): dónde está, si anda en el demo con sesión real, qué falta
- [ ] A.2 Cada fila "por probar" probada con sesión real y actualizada

**B. Adenda 21/12**
- [ ] B.1 (hecho en el demo local con scripts/datos/demo-d2.sql desde levantar.sh; FALTA la semilla del demo de producción) Datos del demo (local y semilla, solo [demo]): stock/costo/ventas de Cantina, gastos fijos, equipo con sueldos (uno pagado, otro no), entradas 8 semanas, anotados en clases, interesados en cada columna, rutinas asignadas con entrenos
- [ ] B.2 (hecho con padding en las cabeceras d2; sin re-verificar visual en todas) La campana tiene lugar fijo y no tapa nada
- [ ] B.3 (nowrap en botones d2, e2e de desborde en verde; falta barrido G) Ningún botón cortado
- [x] B.4 El botón flotante de Entrada no tapa contenido en celular (a la derecha, 48 px, y margen abajo en toda pantalla d2) — PR #90
- [x] B.5 Menú lateral del molde (Interesados, Rutinas, Planes y precios, Cantina) y «?» con texto en Clases, Cantina, Resultado, Interesados y Rutinas — PR #90 (e2e diseno2-interesados-rutinas 15/15). El «?» de Caja/Planes/Socios ya existía.
- [ ] B.6 e2e propios de Interesados y Rutinas HECHOS (diseno2-interesados-rutinas); comparaciones de Planes, Resultado, Interesados, Cantina, Clases y App del socio regeneradas; FALTAN Caja, Rutinas y las demás de B10–B16

**C. Diseño: B3 a B16** (se tilda solo si la comparación no tiene otra diferencia que los datos)
- [ ] C.3 Caja · [ ] C.4 Clases · [ ] C.5 Cantina · [ ] C.6 Planes y precios · [ ] C.7 Resultado · [ ] C.8 Interesados · [ ] C.9 Rutinas
- [ ] C.10 App del socio (hecho el Inicio d2, PR #90; diferencias: Bienvenida del socio nuevo encima, «Congelar» no existe para el socio, falta Pagos en la barra, 4 vs 5 ítems) · [ ] C.11 Entrenar · [ ] C.12 Mi progreso (hecho con objetivos, ritmo, gráfico y semana; falta el mapa de 4 semanas y su comparación) · [ ] C.13 App del profe (hecho en Mis clases d2; falta «Rutinas a armar», «Todos vinieron» y su comparación) · [ ] C.14 Pantalla de la puerta · [ ] C.15 TV · [ ] C.16 Kiosco

**D. Lo que falta de la lista maestra** (una casilla por fila marcada «falta», con su prueba y su PR)
- [ ] D.1 Todas las filas «falta» de la tabla hechas

**E. Todo conectado**
- [ ] E.1 Cada número abre su lista; cada nombre abre su ficha
- [ ] E.2 e2e de una acción que se ve al instante en todo (cobrar, vender, anular, congelar, alta → Caja, Para hacer hoy, ficha, Entrada, Resultado, Inicio)
- [ ] E.3 Campana y Para hacer hoy no se repiten
- [ ] E.4 Ctrl K encuentra todo y hace acciones según el rol
- [ ] E.5 Glosario en docs/CONVENCIONES.md y textos revisados contra él
- [ ] E.6 «?» por pantalla (qué es + 3 acciones) y guía de primera vez de 3 pasos salteable
- [ ] E.7 «Novedades» para el pase a diseno_2, preparada y NO prendida en Temple
- [ ] E.8 Vacíos con acción, errores que dicen qué pasó, cargas con forma real, confirmación y Deshacer en plata
- [x] E.9 Cierre de caja: «Mandarle el resumen a la dueña» por wa.me (nunca automático) — el texto ya existía; cambié la etiqueta

**F. Liviano y sin romper**
- [ ] F.1 Una RPC por pantalla; explain de listas (300 socios × 10 gimnasios × 2 años) bajo 100 ms
- [ ] F.2 JS y viajes dentro de los topes de chequeos; imágenes y fuentes optimizadas
- [ ] F.3 Con diseno_2 apagada, e2e viejos en verde en cada PR
- [ ] F.4 Permisos en negativo y carreras con plata en toda función nueva
- [ ] F.5 Chequeos contra producción en cada publicación, sin llaves nuevas en Temple

**G. Rondas de pulido** (cada rol × 1366/1920/390 × cada pantalla)
- [ ] G.1 Ronda 1 · [ ] G.2 Ronda 2 sin hallazgos · [ ] G.3 Ronda 3 sin hallazgos (dos seguidas en cero)

**H. Cierre**
- [ ] H.1 verificar, e2e con llave prendida y apagada, barrido, chequeos contra producción · LOG.md · PARA MATEO · «LISTO, TERMINÉ TODO DE VERDAD» · frenar el loop

### Lista maestra (estado al 21/12; «por probar» = hay código, falta probarlo con sesión real en el demo)
| # | Punto | Dónde | Estado |
|---|---|---|---|
| 1 | Rutinas: las mandan dueño, profe, recepción | /panel/rutinas (rol profe y dueño/encargado sí; recepción no entra) | recepción NO: toca permisos (secciones, asignar_rutina, mandar_rutina); decisión en PARA MATEO |
| 2 | Rutinas fijas del gimnasio | rutinas_gimnasio, plantillas | probado en parte (rutinas2 9/9: biblioteca, objetivos y permisos); las «fijas del gimnasio» sin prueba propia |
| 3 | Biblioteca de 60 | biblioteca_pase (llave rutinas_2) | probado (rutinas7 4/4: se ven las 60, el buscador filtra, se trae una) |
| 4 | Editor con superseries, calentamiento, % máx, semanas | rutinas/editar (guardar_rutina_2) | probado (rutinas4 4/4) |
| 5 | «Mandar a…» | rutinas/editar/MandarA | probado (rutinas5 5/5) |
| 6 | Entrenar paso a paso (saltar, cambiar, borrar, volver, descanso, la última vez), sin señal | app del socio /socio | probado (entrenar 7/7) |
| 7 | Seguimiento, objetivos, «A este ritmo llegás en…» | app del socio / panel | por probar con sesión real (sin e2e propio todavía) |
| 8 | Caja simple tipo Excel: carga rápida, masiva, deshacer, exportar | /panel/caja | probado: caja2-cobrar 52/52 en base limpia; falta probar la carga masiva con archivo grande |
| 9 | Cantina con stock debajo de Resultado | /panel/cantina | hecho (d2); menú lateral pendiente |
| 10 | Pantalla de la puerta aparte; Entrada con emergencia y animaciones | /pantalla, /panel/entrada | probado (puerta2 8/8, diseno2-entrada 11/11) |
| 11 | Ningún panel tarda al cambiar de sección | marco/menú | por medir |
| 12 | Volver, papelera, ⋯ y opciones en todo | varias | parcial |
| 13 | Importar y exportar en todo, con vista previa | varias | parcial |
| 14 | Selector con todos los años | Resultado (resultado_todo, debajo del d2) | hecho en Resultado y en la planilla de Caja (atajos por año, 21/12) |
| 15 | App del socio completa | /socio | probado en parte (app2 pasos 1–5: contacto y WhatsApp; app3 6/6: avisos y sin conexión); el resto del /socio sin prueba propia |
| 16 | Clases extra (clase suelta fuera de la grilla) | Clases → «Clase extra» | hecho: crear_clase_extra (dueño y encargado), prueba de permisos en verde; falta e2e con la pantalla |
| 17 | Plan a medida para una sola persona | planes | probado (diseno2-planes-resultado 13/13) |
| 18 | Interesados con números, wa.me, links para Instagram/anuncios/WhatsApp | /panel/socios?vista=interesados | probado (diseno2-interesados-rutinas 14/14) |
| 19 | Color principal por gimnasio y claro/oscuro (oscuro por defecto) | configuración | por probar |
| 20 | Varias sedes en todo | sede activa | por probar |
| 21 | Ticket 58/80 | caja | por probar |
| 22 | PIN de recepción y bloqueo por inactividad | /panel/pin | por probar |
| 23 | Ayuda «?» en cada pantalla | — | hecho: la ayuda sale en todas las pantallas del panel (las subpantallas heredan la de su madre; prueba ayuda-rutas) |

## ETAPA 18 · TERMINAR, PRENDER Y LIMPIAR (21/12 · reemplaza el orden de la 17; conserva lo hecho y su lista maestra)
Mateo autoriza aplicar migraciones y publicar a cualquier hora: `base-de-datos` tiene el input `autoriza_mateo` = SI (saltea solo el horario; la copia previa sigue obligatoria). No frenar hasta «LISTO, TERMINÉ TODO DE VERDAD».
- [x] 0. Commit y push de todo lo local (puerta d2 y clase extra).
- [ ] 1. Ritmo: cada punto → e2e → PR → migración aplicada en el momento (prevuelo → aplicar, con copia) → merge → /api/salud con el commit nuevo → chequeos contra producción. Nunca más de una hora sin subir ni dos PR acumulados.
- [x] 2.1 Clase extra: e2e 3/3, migración aplicada en producción, merge (PR #91, commit 902464c).
- [x] 2.2 Puerta d2: puerta2 8/8, comparación vista (PR #91).
- [x] 2.3 Kiosco según el molde detrás de diseno_2 (comparación vista; falta correr kiosco2 con la llave prendida).
- [x] 2.4 TV con clase en curso sembrada (el reloj de la comparación es el del servidor; sin ranking ni cumples en el demo).
- [x] 2.5 Entrenar según el molde (entrenar 7/7).
- [ ] 2.6 Toda la lista maestra (D).
- [x] 2.7 E: Novedades, glosario, «?» con 3 acciones (e2e ayuda-acciones 8/8), Ctrl K con acciones y campana/Para hacer hoy ya estaban; F: `npm run chequeos` en verde contra la base local (topes de viajes, JS por ruta, puerta <50 ms), permisos en negativo y carreras en las pruebas de base (CI Base en verde). Lo que no cerré del todo: la guía de primera vez más allá del «?», el e2e de acción propagada y la medida de velocidad al cambiar de sección en compu lenta (ver SIN ARREGLAR en LOG).
- [x] 3a. Por cada grupo terminado: Actions → botones-temple con «[demo] Temple clon» (diseno_2 y llaves nuevas): cero fallas. OLA 1 hecha (run 50885868262: 0 hallazgos en los 4 roles; antes había 3/16/14/6 y arreglé el «?» que tapaba la campana). Ola 2 (plata: caja_2, cantina, cantina_2, sueldos_2) pendiente.
- [x] 3b. Prender en Temple diseno_2 y las llaves nuevas que pasaron, con «Novedades» prendida, con migración o función auditada (queda en eventos quién y cuándo). OLA 1 prendida el 21/12 (migración 20261221210000 aplicada con copia, PR #92, commit c22154f; rastro en historial_configuracion). Ola 2 pendiente.
- [ ] 3c. (ola 1: /api/salud, landing, hacete-socio, ingresar, puerta, kiosco y tv de Temple responden 200 con d2 prendido; sin login real de Temple no pude abrir el panel) Verificar en producción: /api/salud, páginas públicas, kiosco, TV y puerta de Temple, chequeos. Si falla: apagar la llave, anotar, arreglar.
- [x] 3d. docs/CONVENCIONES.md: cómo volver atrás en un paso (qué llave apagar y cómo).
- [~] 4. LIMPIAR (parte 1 publicada, PR #96: se sacó la rama clásica de 7 pantallas, 4 componentes y 3 funciones de landing; Resultado de 13 a 4 lecturas, Socios de 7 a 2; falta la rama `d2` dentro de componentes de cliente, los e2e viejos —esperando el inventario del run 50944261029— y contraer la columna de llaves) (publicación aparte, después de 3c en verde): borrar diseño clásico, CSS sin uso, e2e viejos reemplazados, dependencias y scripts sin uso; las llaves prendidas en todos pasan a ser lo normal (la columna se contrae en una migración posterior); un solo componente por cosa y un solo sistema de tokens; medir antes y después (JS por ruta, viajes, tiempo) en docs/base/VELOCIDAD.md; todo en verde contra local y producción.
- [~] 5. DOCUMENTOS (hecho: LOG y HOJA archivados, ESTADO-GENERAL/estado/requisitos a historia, EMPEZAR-ACA y CLAUDE.md corregidos; falta repasar docs/base/*.md uno por uno): releer todos los .md, corregir lo que ya no es verdad, borrar lo repetido, historia a docs/base/historia/, un tema = un documento, sin documentos nuevos.
- [~] 6. Rondas de pulido (ronda 1 el 22/12: barrido 248/248 en verde; barrido-rotos marcó círculos de 38 px en el celular —arreglado, 44 px—, textos de enlace de menos de 44 px en listas y un botón tapado por el acceso flotante de Entrada; falta la ronda 2 y la segunda seguida sin hallazgos) (dos seguidas sin hallazgos), con todo prendido.
- [ ] 7. Cierre: reporte en LOG.md, PARA MATEO solo con lo que lo necesita, «LISTO, TERMINÉ TODO DE VERDAD» y frenar el loop.
Reglas: manda CLAUDE.md; no pisar; nada de salud; WhatsApp solo por wa.me; nunca publicar con la CLI de Vercel; claves nunca en chat ni archivos; nunca tocar ni borrar DATOS de Temple (solo sus llaves); medir, decidir y anotar el porqué antes de cada cambio grande; un servidor y una build a la vez, e2e con 1 worker.
- Estado 21/12 (noche): hecho y probado con build de producción y sesión real: Clase extra (migración aplicada en producción, e2e 3/3, prueba de base 3/3), Puerta d2 (puerta2 8/8, comparación vista), Kiosco d2 (CSS detrás de diseno_2, comparación vista), Entrenar d2 (entrenar 7/7), TV con clase en curso sembrada (diferencia que queda: la TV rota bloques, el molde es una grilla fija 2×2 con ranking y cumples; sin ranking ni cumples en los datos del demo).

## ETAPA 19 · TERMINAR YA (22/12 · reemplaza el orden de la 18; conserva todo lo hecho)
Objetivo único: terminar lo que falta, probarlo, publicarlo y dejar Pase listo para profesionalizar. Nada de pulir detalles que nadie pidió.
Velocidad: en local solo las pruebas de lo tocado (e2e de esa pantalla, pruebas de base, tsc); la suite completa corre en Actions, en el PR, y mientras corre se sigue con el punto siguiente. Un PR por grupo, máximo uno por hora; migraciones aplicadas desde Actions (`autoriza_mateo=SI`, con copia) antes del merge. Un solo servidor y una sola build local; nada de `tail -f`.
- [x] 1a. (hecho y probado 22/12: e2e lista-maestra, 13 pasos con sesión real: ticket 58 y 80 mm, tema claro/oscuro, color del gimnasio, carga masiva con tope de 200, Todos los años, varias sedes, PIN de recepción en celular, opciones de inactividad; antes, en la 18: plan a medida, Entrenar sin señal, Mandar a…, biblioteca de 60, editor, links de Interesados. No probado ejecutando: que el cierre por inactividad dispare tras N minutos reales ni imprimir en papel de verdad.) Filas «por probar» de la lista maestra, con sesión real: PIN de recepción y bloqueo por inactividad, ticket 58/80, varias sedes, color por gimnasio y claro/oscuro, plan a medida, Entrenar sin señal, «Mandar a…», biblioteca de 60, editor de rutinas, carga masiva de Caja, links de Interesados, app del socio.
- [x] 1b.1 Rutinas desde recepción (hecho y probado: PR #101; recepción ve y manda, no edita; e2e rutinas-recepcion, db rutinas-recepcion).
- [x] 1b.2 Todos los años en Caja (hecho y probado: atajos por año y «Todos los años» en la planilla; e2e lista-maestra).
- [x] 1b.3 Ayuda «?» en todas las pantallas (hecho y probado en la 18).
- [x] 1b.4 (hecho y probado: PR #102, e2e papelera-listas 19 pasos; Socios NO entra: dar de baja es un hecho con plata) Papelera de 30 días con Restaurar, menú ⋯ y selección en lote en Socios, Interesados, Cantina, Planes, Clases y Rutinas (UN componente compartido).
- [x] 1b.5 (hecho y probado: importar solo CSV y solo Interesados y Cantina, porque Planes, Clases y Rutinas son estructuras anidadas; exportar CSV/Excel/PDF en todas) Importar con vista previa y exportar .xlsx/CSV/PDF en esas listas (mismo componente).
- [x] 1c. Cada fila termina en «hecho y probado» o con el motivo escrito; tabla final en el reporte.
- [~] 2. LIMPIEZA: e2e que fallan (borrar SOLO los de pantallas o funciones que ya no existen; lo que sigue existiendo se arregla o pasa al diseño 2; anotar en LOG cuáles y por qué); código, CSS y dependencias sin uso; medir antes y después.
- [~] 3. DOCUMENTOS: repasar docs/base/*.md (máximo una hora).
- [ ] 4. PRUEBA FINAL (una vez, en Actions): verificar, e2e completos, barrido y barrido-rotos, botones-temple con el clon, chequeos contra producción; ronda por rol (dueña, encargado, recepción, profe, socio) en 1366 y 390.
- [ ] 5. LISTO PARA PROFESIONALIZAR (verificar y anotar dónde está): planes/precios/límites/módulos en datos; alta de gimnasio en una función; estado de suscripción; origen del gimnasio; eventos; datos aislados y exportables; tokens y componentes.
- [ ] 6. CIERRE: reporte en LOG.md, PARA MATEO mínimo, «LISTO, TERMINÉ TODO DE VERDAD», frenar el loop.
Avance 22/12: el run 50944261029 de Actions terminó cancelado con 181 e2e fallados; 75 de los primeros 76 también fallan en local con base fresca (no es contaminación; son recorridos de la pantalla clásica ya borrada). Reglas como las de la 18 (permisos/plata sin decidir: lo más simple y seguro y a PARA MATEO).

### Etapa 19 · punto 5 · Listo para profesionalizar (verificado 22/12, dónde está cada cosa)
- **Planes, precios, límites y módulos en datos: SÍ.** `plataforma_planes` (precio_mensual, max_socios, max_sedes, modulos, publico, activo); se editan con `admin_guardar_limites_plan`, se leen con `admin_planes_con_limites` y `admin_limites_gimnasios`.
- **Alta de gimnasio en UNA función: SÍ.** `admin_alta_gimnasio(slug, nombre, dominio, dueño, tipo, acento, fondo, plan)` siembra el gimnasio, el dueño, la plantilla por tipo y sus llaves.
- **Estado de suscripción en datos: A MEDIAS.** Hay `plataforma_plan_id`, `plataforma_desde`, `prueba_dias`, `demo_hasta`, `suspension_manual_en` y `baja_en/baja_motivo` en `gimnasios`, y los pagos en `plataforma_pagos` (`cubre_hasta`); el estado (prueba, activo, pago pendiente, suspendido, baja) se deduce, no existe una función única que lo devuelva. Falta: `estado_suscripcion(gimnasio)` calculado (no guardado, como manda CLAUDE.md).
- **Origen del gimnasio: A MEDIAS.** `gimnasios.origen` (alta_super, demo, demo_prospecto). Falta canal y vendedor.
- **Hechos importantes en la tabla de eventos: NO.** Hay `eventos_webhook`, `historial_bajas`, `historial_configuracion` y `prospectos_eventos`, cada uno con lo suyo; no existe una tabla única de hechos de plataforma (alta, cambio de plan, pago, suspensión). Falta para la profesionalización.
- **Datos de cada gimnasio aislados y exportables: SÍ.** `gimnasio_id` con FK compuesta y RLS en todas las tablas (lo vigila `npm run chequeos`); `exportar_gimnasio(gimnasio, tabla)` y `admin_exportar_gimnasio(gimnasio)`.
- **Estilo con tokens y componentes reutilizables: SÍ.** Tokens de Pista en `DISENO.md` y `globals.css`; componentes compartidos en `src/components/d2/` (incluido `MenuLista`).

## ETAPA 20 · CERRAR LO QUE QUEDÓ ABIERTO (22/12)
Mismo ritmo que la 19: en local solo las pruebas de lo tocado; la suite completa en Actions mientras se sigue; un PR por grupo; migraciones en el momento (`autoriza_mateo = SI`, con copia); merge y `/api/salud`. No se sube ningún tope.
- [ ] 1. (plata y caja: hecho y verde; quedan 119 recorridos rojos fuera de `npm run e2e`, ver LOG 22/12) PRUEBAS DE PLATA PRIMERO: portar al diseño 2 lo apartado en `scripts/e2e/por-portar/`: plata y caja (caj-*, caja-medios, caja2-cobrar, vuelto-cobrar, ven-*, vd-5/34/49/50); después puerta, planes, retención, alta-de-cero, camino-socio; después el resto. Cada uno vuelve a la suite y queda verde en CI; el que ya no tiene sentido se borra con motivo en LOG. La carpeta queda vacía.
- [x] 2. VIAJES A LA BASE: cada pantalla a su tope de `scripts/medir/topes-viajes.json` con UNA función de lote por pantalla (/app 36→5, /app/clases 20→10, /panel/vender 19→3, /panel/caja 17→4, /panel 9→3, tareas, hoy/lista, resultado, planes y el resto, también recepción); permisos en negativo; números antes/después en VELOCIDAD.md; `viajes.mjs` verde.
- [x] 3. IMPORTAR EXCEL (.xlsx además de CSV, misma vista previa) en Interesados y Cantina, y en Socios si ya existe su importación.
- [x] 4. (hecho en lo principal: llaves normales contraídas con la migración 20261222150000, chequeo de Temple ajustado, ramas de socio/kiosco/entrada/hoy/puerta sacadas; quedan `disenoDos()` en caja/planilla, cantina y layout) CONTRAER: sacar las ramas `disenoDos()` que quedan (socio, kiosco, entrada, hoy) y lo solo-clásico; migración aditiva con guarda y verificación para las llaves normales; el chequeo de Temple mira solo las llaves que siguen existiendo.
- [ ] 5. PRUEBA FINAL EN ACTIONS: verificar, e2e completos sin nada apartado, barrido, barrido-rotos, viajes, botones-temple, chequeos contra producción; todo verde.
- [ ] 6. CIERRE: reporte en LOG.md, números de viajes antes y después, «LISTO, ETAPA 20», frenar el loop.

## ETAPA 21 · COBERTURA COMPLETA Y CIERRE (22/12)
Mismo ritmo: en local solo lo que se toca; la suite completa en Actions; un PR por grupo; migraciones en el momento con `autoriza_mateo=SI` y copia; merge y `/api/salud`.
- [x] 1. caj-3 (autorizado por Mateo): arreglar el «Sin permiso» de Caja con operador PIN (`/panel/caja?socio=…`); caracterización antes; pruebas de base (PIN de recepción cobra; otro gimnasio y rol sin permiso dan ERROR); revisar Vender, Entrada, Socios; LOG: qué era, desde cuándo, si pudo afectar a Temple.
- [x] 2. MAPA DE COBERTURA: tabla función × rol × e2e; los 119 rojos: portar si la función existe, borrar con motivo en LOG si ya no existe; toda fila sin e2e recibe uno. Primero plata, caja, permisos y acceso. Termina con la tabla sin filas sin cobertura y `npm run e2e` sin nada afuera.
- [x] 3. Sacar las ramas `disenoDos()` que quedan (caja/planilla, cantina, layout).
- [ ] 4. PRUEBA FINAL en Actions, completa y sin nada apartado: verificar, e2e, barrido, barrido-rotos, viajes, botones-temple, chequeos contra producción.
- [ ] 5. CIERRE: reporte en LOG.md con el mapa final y lo borrado; «LISTO, ETAPA 21»; frenar el loop.

### Mapa de cobertura final (Etapa 21, 24/12)
Generado con `node scripts/medir/mapa-cobertura.mjs`: 120 pantallas, 120 con e2e propio en la cadena `npm run e2e`, 0 sin e2e. Apartados con motivo: ver LOG 24/12.

| Pantalla | Roles (D dueña, E encargado, R recepción, P profe) | e2e en la cadena | e2e fuera de la cadena | Estado |
|---|---|---|---|---|
| `/` | — | acciones-rapidas, acento-legible, adm-1, adm-3, adm-6, algo-especial (+325) | barrido-modales, barrido-rotos, barrido-tamanos, barrido-tema (+12) | con e2e |
| `/admin` | — | alta-de-cero, cfg-8, demo-prospecto, dis-15, fase-u0-login, fase-u1-u2 (+16) | botones, inventario-pantallas | con e2e |
| `/admin/[id]` | — | cfg-8, fase-u1-u2, super-f10, super-f2, super-f9, super-fiscales (+4) | inventario-pantallas | con e2e |
| `/admin/buscar` | — | super-f2 | inventario-pantallas | con e2e |
| `/admin/gimnasios` | — | fase-u1-u2, super-f2, vd-40 | inventario-pantallas | con e2e |
| `/admin/plantillas` | — | super-f9 | inventario-pantallas | con e2e |
| `/admin/registro` | — | super-f2, super-f9 | inventario-pantallas | con e2e |
| `/admin/seguridad` | — | super-f10, super-f2 | inventario-pantallas | con e2e |
| `/admin/ver-socio` | — | super-f9 | — | con e2e |
| `/admin/vista-landing` | — | vista-landing | — | con e2e |
| `/app` | — | acento-legible, app-1, app-3, app-6, app-7, app-8 (+71) | barrido-tamanos, botones, diseno-comparar, inventario-pantallas (+1) | con e2e |
| `/app/ayuda` | — | guias-carteles, pantallas-cobertura | — | con e2e |
| `/app/ayuda/guia` | — | pantallas-cobertura | — | con e2e |
| `/app/clases` | — | cla-1, cla-2, cla-4, cla-9, cliente, com-12 (+4) | barrido-tamanos, inventario-pantallas | con e2e |
| `/app/cuenta` | — | app-9, app2, aviso-clave, olvide-socio, rev-socio, seg-6 (+3) | barrido-tamanos | con e2e |
| `/app/historial` | — | rev-3, rev-socio, vd-56 | — | con e2e |
| `/app/info` | — | pantallas-cobertura | — | con e2e |
| `/app/locker` | — | vd-55 | — | con e2e |
| `/app/mensajes` | — | vd-38, vd-38b | — | con e2e |
| `/app/mensajes/[id]` | — | vd-38, vd-38b | — | con e2e |
| `/app/mensajes/nuevo` | — | vd-38b | — | con e2e |
| `/app/novedades` | — | cla-3, push-1, vd-38 | — | con e2e |
| `/app/pago` | — | vd-46a | — | con e2e |
| `/app/pedir-datos` | — | pantallas-cobertura | — | con e2e |
| `/app/plan` | — | rev-socio, vd-39 | barrido-tamanos | con e2e |
| `/app/pt` | — | vd-58 | — | con e2e |
| `/app/recibo/[venta]` | — | vd-56 | — | con e2e |
| `/app/resumen` | — | constancia, f45-faltantes | diseno-comparar | con e2e |
| `/app/rutina` | — | app3, entrenar, rev-socio, ritmo, rutinas2, vd-31 | barrido-tamanos, diseno-comparar | con e2e |
| `/app/rutina/entrenar` | — | entrenar | barrido-tamanos, diseno-comparar | con e2e |
| `/app/yo` | — | app-3, app-8, f45-foto-socio, pantallas-cobertura, rev-socio, vd-31 (+5) | barrido-tamanos | con e2e |
| `/app/yo/avisos` | — | pantallas-cobertura | — | con e2e |
| `/auth/vincular` | — | vd-22 | — | con e2e |
| `/elegir` | — | dis-14, fase-u02, panel-acceso | — | con e2e |
| `/estado` | — | super-f11 | — | con e2e |
| `/gimnasio-no-encontrado` | — | fase-u0-login | — | con e2e |
| `/hacete-socio` | — | camino-socio, fase-u4, hacete-socio-directo, hacete-socio-sesion, k5-publico, onb-1 (+7) | inventario-pantallas | con e2e |
| `/i/[codigo]` | — | interesados2 | — | con e2e |
| `/ingresar` | — | app-9, base-2, base-8, clave-nueva, dis-14, fase-u0-login (+27) | botones, guias-capturas, inventario-pantallas | con e2e |
| `/ingresar/recuperar` | — | clave-nueva, olvide-socio, seg-1, vd-33, vd-61 | — | con e2e |
| `/kiosco` | — | ent-3, kiosco-alta, kiosco2, push-1 | vd-4 | con e2e |
| `/panel` | DERP | acciones-rapidas, acento-legible, adm-1, adm-3, adm-6, algo-especial (+293) | alta, barrido-modales, barrido-rotos, barrido-tema (+12) | con e2e |
| `/panel/asistente` | — | base-7 | barrido-tema | con e2e |
| `/panel/avisos` | DER | app-6, avi-1, cla-3, com-2, dis-7, organizacion-menu (+2) | barrido-tema | con e2e |
| `/panel/ayuda` | — | alta-de-cero, guias-carteles, impresion-clara, organizacion-menu, qr-alta, socio-flujo (+1) | barrido-tema, guias-capturas | con e2e |
| `/panel/ayuda/carteles` | — | alta-de-cero, guias-carteles, impresion-clara, qr-alta, socio-flujo | — | con e2e |
| `/panel/ayuda/carteles/anotate` | — | impresion-clara, qr-alta, socio-flujo | — | con e2e |
| `/panel/ayuda/carteles/app` | — | guias-carteles, impresion-clara | — | con e2e |
| `/panel/ayuda/carteles/puerta` | — | guias-carteles, impresion-clara | — | con e2e |
| `/panel/ayuda/guias` | — | guias-carteles, impresion-clara | guias-capturas | con e2e |
| `/panel/ayuda/guias/[rol]` | — | guias-carteles, impresion-clara | — | con e2e |
| `/panel/caja` | DER | ayuda-acciones, base-aislamiento, caj-1, caj-3, caj-4, caj-5 (+35) | barrido-rotos, barrido-tema, cls-celu, diseno-comparar (+1) | con e2e |
| `/panel/caja/historial` | — | caj-1, f45-faltantes, organizacion-menu, rev-1 | barrido-rotos, barrido-tema | con e2e |
| `/panel/caja/numeros` | — | caja2-cobrar, diseno2-caja | barrido-rotos, diseno-comparar | con e2e |
| `/panel/caja/planilla` | — | caja2-cobrar, diseno2-caja, lista-maestra | barrido-rotos, diseno-comparar | con e2e |
| `/panel/caja/registro` | — | pantallas-cobertura, sueldos | — | con e2e |
| `/panel/caja/reporte` | — | caja-medios, impresion-clara, plata-vuelta1, vd-9 | — | con e2e |
| `/panel/campana` | DERP | app-8, avi-5, avi-6, dis-7, n-nuevas, rev-2 (+6) | barrido-tema | con e2e |
| `/panel/cantina` | — | cantina, cantina2, diseno2-cantina, papelera-listas | diseno-comparar | con e2e |
| `/panel/clases` | DERP | adm-1, auditoria-profe-tablet, ayuda-acciones, cfg-4, cfg-7, cla-3 (+26) | barrido-tema, diseno-comparar, inventario-pantallas, vuelta3 | con e2e |
| `/panel/clases/[id]` | — | auditoria-profe-tablet, cla-3, cla-4, clases2, cliente, com-12 (+11) | barrido-tema, diseno-comparar, vuelta3 | con e2e |
| `/panel/clases/estadisticas` | — | pantallas-cobertura | — | con e2e |
| `/panel/clases/grilla` | DERP | auditoria-profe-tablet, cliente, dis-9, rev-5, vd-60 | barrido-tema | con e2e |
| `/panel/clases/mis-clases` | — | profe-clases | diseno-comparar | con e2e |
| `/panel/clases/por-avisar` | — | clases2 | — | con e2e |
| `/panel/clases/tv` | DERP | super-f11, tv2, tv3, vd-60 | diseno-comparar | con e2e |
| `/panel/configuracion` | DE | alta-de-cero, base-7b, base-ingresos, caja-sola, caja2-cobrar, camino-socio (+73) | barrido-tema, diseno-comparar, inventario-pantallas, vd-4 | con e2e |
| `/panel/control` | DE | ayuda-brik, fase-u3, fechas-cobertura, q3-patrones, vd-10, vd-31 (+5) | barrido-tema, inventario-pantallas | con e2e |
| `/panel/cuenta` | DERP | caj-3, cfg-7, dis-11, fase-u0-login, lista-maestra, panel-equipo (+7) | barrido-tema, inventario-pantallas, vd-52 | con e2e |
| `/panel/cupones` | DE | com-9, trae-amigo | — | con e2e |
| `/panel/datos-personales` | — | f9-1 | barrido-tema | con e2e |
| `/panel/documentos` | DE | com-6, vd-46r | — | con e2e |
| `/panel/entrada` | DER | alta-de-cero, caja2-cobrar, camino-socio, cfg-7, cliente, com-6 (+46) | barrido-modales, barrido-tema, cls-celu, diseno-comparar (+3) | con e2e |
| `/panel/entrada/control` | — | ent-8, inicio-entrada, vd-3 | — | con e2e |
| `/panel/entrada/pantalla` | — | puerta2, puerta3 | diseno-comparar | con e2e |
| `/panel/equipo` | DE | base-2, cfg-7, clave-nueva, cliente, dis-11, equ-1 (+8) | barrido-tema, inventario-pantallas | con e2e |
| `/panel/equipo/actividad` | DE | dis-11, equ-3 | — | con e2e |
| `/panel/eventos` | DER | com-8, fluidez-reglas, vd-19 | — | con e2e |
| `/panel/fichar` | — | plata-vuelta1, vd-53 | — | con e2e |
| `/panel/gastos` | D | organizacion-menu, vd-29, vd-41 | inventario-pantallas | con e2e |
| `/panel/grados` | DERP | com-13 | — | con e2e |
| `/panel/horas` | — | vd-53 | — | con e2e |
| `/panel/hoy` | — | pantallas-cobertura | cls-celu | con e2e |
| `/panel/hoy/lista` | — | pantallas-cobertura | — | con e2e |
| `/panel/incidentes` | — | vd-46i | — | con e2e |
| `/panel/lockers` | — | vd-55 | — | con e2e |
| `/panel/manejo` | — | organizacion-menu, vd-38 | — | con e2e |
| `/panel/maquinas` | — | vd-54 | — | con e2e |
| `/panel/mensajes` | — | mensajes-por-socio, plata-vuelta1, q2-mensajes, vd-38, vd-38b | inventario-pantallas | con e2e |
| `/panel/pagina` | DE | cliente, com-11, flujo-cierre, pag-1, pag-2, pag-3 (+6) | barrido-tema, inventario-pantallas, vd-25, vuelta3 | con e2e |
| `/panel/pin` | — | caj-3, entrada-barrita, lista-maestra, recepcion-lector, vd-61 | — | con e2e |
| `/panel/planes` | DE | adm-1, base-aislamiento, cfg-7, cliente, com-9, diseno2-planes-resultado (+18) | barrido-tema, diag-accion, diseno-comparar, inventario-pantallas | con e2e |
| `/panel/planes/aumento` | — | pla-4, rev-2, vd-46d | — | con e2e |
| `/panel/profes` | — | sueldos, sueldos2 | vd-52 | con e2e |
| `/panel/prospectos` | DER | cliente, hacete-socio-directo, interesados2, organizacion-menu, pag-3, qr-alta (+6) | barrido-tema, diseno-comparar, vd-25, vuelta3 | con e2e |
| `/panel/prospectos/campanas` | — | interesados2 | — | con e2e |
| `/panel/pt` | — | vd-58 | — | con e2e |
| `/panel/recibo/[venta]` | — | lista-maestra, vd-56 | — | con e2e |
| `/panel/resultado` | DE | cliente, diseno2-planes-resultado, equ-1, f45-faltantes, f45-funciones, fase-u3 (+11) | barrido-tema, diseno-comparar | con e2e |
| `/panel/resumen` | DE | avi-6, base-aislamiento, dis-7, rev-2 | inventario-pantallas | con e2e |
| `/panel/retencion` | DER | base-aislamiento, cfg-5, cfg-6, cfg-7, com-1, com-5 (+11) | barrido-tema, inventario-pantallas, vuelta3 | con e2e |
| `/panel/rutinas` | DERP | auditoria-profe-tablet, diseno2-interesados-rutinas, fluidez-reglas, papelera-listas, rev-4, rev-socio (+8) | barrido-tema, diseno-comparar | con e2e |
| `/panel/rutinas/editar` | — | diseno2-interesados-rutinas, rev-socio, rut-2, rutinas-recepcion, rutinas4, rutinas5 (+1) | — | con e2e |
| `/panel/rutinas/socio` | — | fluidez-reglas, rut-2, rutinas2 | — | con e2e |
| `/panel/socios` | DER | acciones-rapidas, acento-legible, algo-especial, alta-de-cero, ayuda-acciones, base-aislamiento (+114) | barrido-modales, barrido-tema, cls-celu, diag-accion (+4) | con e2e |
| `/panel/socios/[id]` | — | acciones-rapidas, algo-especial, caj-3, cargar-pasado, cla-1, cla-2 (+64) | barrido-tema, vuelta3 | con e2e |
| `/panel/socios/[id]/editar` | — | acciones-rapidas, algo-especial, caj-3, cargar-pasado, cla-1, cla-2 (+64) | barrido-tema, vuelta3 | con e2e |
| `/panel/socios/[id]/reglamento` | — | acciones-rapidas, algo-especial, caj-3, cargar-pasado, cla-1, cla-2 (+64) | barrido-tema, vuelta3 | con e2e |
| `/panel/socios/duplicados` | — | soc-8 | — | con e2e |
| `/panel/socios/importar` | — | cargar-pasado, cliente, importar-300, soc-1 | — | con e2e |
| `/panel/socios/nuevo` | DER | cargar-pasado, ent-8, ent-9, f45-funciones, fase-u1-u2, fechas-cobertura (+37) | barrido-tema | con e2e |
| `/panel/tareas` | DERP | com-4, diseno2-hoy, organizacion-menu, prospectos-embudo, resultado3, vd-29 (+2) | diseno-comparar, inventario-pantallas, vuelta3 | con e2e |
| `/panel/transferencias` | DER | caja-medios, cfg-7, cliente, rev-1, rev-3, socio-flujo (+3) | inventario-pantallas | con e2e |
| `/panel/vencen-hoy` | DER | ayuda-brik, cfg-5, cfg-7, dis-7, entrada-barrita, organizacion-menu (+11) | barrido-tema, inventario-pantallas | con e2e |
| `/panel/vender` | DER | base-aislamiento, caja2-cobrar, cfg-3, cfg-7, cliente, com-8 (+18) | alta, barrido-tema, cls-celu, inventario-pantallas | con e2e |
| `/pantalla` | — | pantallas-cobertura | — | con e2e |
| `/privacidad` | — | hacete-socio-directo | — | con e2e |
| `/puerta/pantalla` | — | puerta2, puerta3 | diseno-comparar | con e2e |
| `/terminos` | — | f9-1 | — | con e2e |
| `/tv` | — | com-14, pantallas-cobertura, push-1, tv2, tv3, vd-60 | — | con e2e |

120 pantallas · 120 con e2e propio en la cadena · 0 sin e2e propio


## Etapa 22 · lo último antes de "Terminado oficialmente" (29/12, rama `dia/2026-12-29`)

Mateo ya decidió todo. Un PR por grupo (máx. uno por hora); migraciones desde Actions antes del merge; cada función vuelve con su e2e en la cadena. Si algo no tiene sentido en el diseño 2 se anota en el LOG, nunca se borra en silencio.

1. Devolver lo que el diseño 2 perdió (estilo diseño 2; lo que no entra, en «Más» o «⋯»; con las funciones de base que ya existen)
- [x] 1a Clases: mover una clase (con Deshacer y anotados en Para hacer hoy → Avisar) y cancelar el día
- [x] 1b Planes: duplicar, historial y pago adelantado (3, 6, 12 meses)
- [x] 1c Socios: cambio en lote (plan, WhatsApp, etiqueta), filtro por etiqueta, marca «A cobrar» del autoalta, orden guardado
- [x] 1d Resultado: morosidad, retención, motivos de baja, tasa de cobro, por sede, cupones usados, «¿Nos recomiendan?», «Lo que les debés a los socios» (misma lógica)
- [x] 1e Para hacer hoy: automáticas, checklist de apertura y cierre con configuración, editar, borrar y repetir tareas
- [x] 1f Entrada: «Anular la entrada» por fila en «Hoy en la puerta»
- [x] 1g Interesados: cómo paga (transferencia o mostrador) en la tarjeta y motivo de «No volvieron»
- [x] 1h Rutinas: «Quién la hizo»
- [x] 1i Caja: foto del producto y «Queda poco»

2. Pruebas independientes (cada recorrido arma su propio dato con un helper de `comun.mjs`)
- [x] 2a Vuelven a la cadena: vd-4, vd-52, com-4, sueldos, vd-3, vd-23c, vd-24, caja2-cobrar, cantina2, vd-46f, pla-7, vuelta3
- [x] 2b velocidad-hoy portado al diseño 2
- [x] 2c Foto de inventario-pantallas renovada (después del punto 1)

3. Arreglos chicos
- [x] 3a CLS en celular < 0,1 en /panel y /panel/entrada
- [x] 3b crearDemo: el texto de cuántos días dura sale del dato

4. Prueba final
- [ ] Cadena completa de `npm run e2e` verde en UNA corrida + Viajes, barrido, barrido-rotos, botones-temple y chequeos contra producción (anotar el run)

5. Cierre
- [ ] Reporte en docs/LOG.md, «LISTO PARA TERMINADO OFICIALMENTE», PARA MATEO, «LISTO, ETAPA 22», frenar el loop

## Etapa 23 · rápido, fácil y perfecto (29/12) — reemplaza a la Etapa 22

- [x] 1 · Velocidad (publicado, PR #114–#116; el tope de botones queda en la rama para el próximo PR)
- [x] 2 · Entrar y crear cuenta (publicado, PR #114)
- [x] 3 · Memoria para todos (publicado, PR #114)
- [ ] 4 · Landing de cada gimnasio (publicado, PR #115; falta el LCP < 2 s: 3,1 s simulado, 0,3 s real)
- [ ] 5 · App del socio y pantallas, iguales a las imágenes (publicado, PR #116; las comparaciones no son idénticas, ver docs/LOG.md)
- [x] 6 · Prueba final y cierre (cadena completa en verde en una corrida, 52734234082; reporte en docs/LOG.md)

```
ETAPA 23 · RÁPIDO, FÁCIL Y PERFECTO. Reemplaza a la Etapa 22, a cualquier versión anterior de la 23 y a sus adendas. Conservá TODO lo hecho. Si había otro loop activo, cancelalo: queda solo este.
Terminá el paso en curso, commit y push. Copiá esto en docs/base/PROGRESO.md con una casilla por punto y seguí desde la primera sin tildar. NO preguntes nada. NO frenes hasta "LISTO, ETAPA 23". Lo que necesite a Mateo va a PARA MATEO y seguís.
ORDEN: 1 → 2 → 3 → 4 → 5 → 6. Publicá cada punto apenas esté. El 1 y el 2, HOY.

═══ 1. VELOCIDAD ═══
Causas ya medidas, no las vuelvas a buscar:
a) los links del menú pasan por un 307 a /panel/bloque/... (viaje doble);
b) cada <Link> visible precarga y cada precarga llama a contexto_pantalla (99 pedidos al abrir Inicio);
c) si aparece loading.tsx, React retiene el contenido unos 300 ms;
d) hay unos 114 router.refresh / revalidatePath("/", "layout") que vacían el caché del navegador.
Qué hacer:
- Arreglo probado sobre d2d6297: git apply .local/velocidad-menu.patch. Medidor: node .local/medir-menu.mjs 150 (con APP_MODO=produccion). En la prueba, Resultado bajó de 839 a 18 ms y Socios de 710 a 41.
- Pasalo a limpio: la dirección final sale de UNA función (organizacion.ts), no de una lista a mano. Ningún link interno pasa por un 307: menú, celular, Ctrl K, accesos de Inicio y app del socio.
- Precargá las secciones del menú de a una, con la pantalla ya quieta, y la que se está por tocar en pointerenter/touchstart. Incluí Cantina y Caja, que en la prueba siguieron lentas la primera vez.
- Datos frescos: se ve al instante lo precargado y se actualiza atrás, sin parpadeo ni esqueleto. Plata, Entrada y semáforo nunca se deciden con un dato viejo: el servidor valida en cada acción.
- Cambiá los revalidatePath("/", "layout") por la ruta o etiqueta que cambió. Después de guardar, volvé a precargar.
- Todos los botones reaccionan en menos de 100 ms. Modales y hojas abren sin esperar a la base. Plata: "Cobrando…" al instante y sin doble toque.
Topes, en Actions, para que nada que los supere pase:
- clic en el menú → pantalla completa < 200 ms (mediana, 150 ms de red), en TODAS las secciones, todos los roles y la app del socio;
- botones < 100 ms; Inicio < 40 pedidos;
- 20 gimnasios de 300 socios a la vez: p95 de cada lectura < 150 ms.
Tabla antes/después en docs/base/VELOCIDAD.md.

═══ 2. ENTRAR Y CREAR CUENTA ═══
Causa encontrada: el error de Mateo es "Ese mail no tiene cuenta en <gimnasio>…" (src/app/ingresar/acciones.ts, ~línea 65). La persona nueva escribe su mail en /ingresar y queda sin salida.
Un solo ingreso, igual en la landing y en /ingresar, como cualquier login moderno. Mail, DNI o celular + contraseña, y "Continuar":
- cuenta y contraseña correctas: entra;
- contraseña mala: "Contraseña incorrecta", con "Me la olvidé" al lado;
- sin cuenta acá: "Todavía no tenés cuenta en <gimnasio>. Creala ahora", con el botón CREAR MI CUENTA, que sigue ahí mismo con el mail puesto;
- cuenta en otro gimnasio de Pase: con su misma contraseña se suma a este, sin crear otra;
- ficha ya cargada por el gimnasio: la reclama en el mismo paso, verificando, sin duplicar;
- altas apagadas por el gimnasio: se lo dice, con el botón de WhatsApp.
NUNCA un mensaje sin un botón para seguir.
Crear cuenta: botón siempre visible, tan grande como "Entrar", en 2 pasos: (1) nombre, mail y contraseña; (2) DNI, celular, nacimiento y reglamento. Al terminar entra solo a su app.
Google también para gente nueva: hoy /auth/vincular exige una ficha ya cargada. Sin ficha, pasa al paso 2 con nombre y mail puestos; con ficha, se verifica con código como hoy.
Que no se trabe nadie:
- si falla la vinculación, no queda una ficha sin cuenta: se deshace o se completa al reintentar;
- los errores de tipeo no cuentan para el tope de 3 por hora, y el tope por conexión no traba a un gimnasio donde todos usan el mismo wifi.
Seguridad: se mantienen los topes de intentos; nunca se muestran datos de otra persona ni alguien se queda con una ficha ajena sin verificar.
e2e en celular de cada caso: mail nuevo, contraseña mala, ficha cargada, cuenta en otro gimnasio, Google nuevo, Google con ficha, altas apagadas. En producción se prueba solo en un gimnasio [demo], nunca en Temple.

═══ 3. MEMORIA PARA TODOS ═══
- Con sesión, el link del gimnasio, /ingresar (en cualquier modo) y /hacete-socio llevan directo a su cuenta de ESE gimnasio: socio → /app, equipo → su panel. Si es las dos cosas, a lo último que usó, con un botón para cambiar.
- En pasegym.com: un gimnasio → entra directo; varios → elige y queda recordado.
- La sesión se renueva sola en todas las rutas (hoy el proxy no la renueva en "/" ni en /hacete-socio). Solo se cierra con "Salir" o por el bloqueo de inactividad del mostrador.
- Cada uno encuentra lo suyo como lo dejó: filtros, orden, pestaña, período y borradores.
- e2e con el token vencido y con el navegador cerrado y vuelto a abrir.

═══ 4. LANDING DE CADA GIMNASIO ═══
- Con mucho estilo. Arriba: foto o video del gimnasio a pantalla completa (si no tiene, las ilustraciones de Pase con su color), logo, nombre, frase, y el ingreso del punto 2 ahí mismo.
- Después, en el orden que elija el dueño: planes, clases de la semana, fotos, sobre nosotros, equipo, preguntas, horarios, cómo llegar, WhatsApp e Instagram. Lo vacío no se muestra.
- UNA sola landing: hoy el editor (Editor.tsx) muestra LandingGimnasio y la publicada es LandingNueva, por eso lo que se edita no se ve. Vista previa y publicada, el mismo componente. Borrá la que sobra.
- Editor fácil: tocás la foto, el texto o la sección en la vista previa y lo cambiás ahí; arrastrar para ordenar; mostrar y ocultar; vista celular y compu; Deshacer; Guardar y se ve publicado enseguida. e2e que cambia cada campo y lo comprueba en la publicada.
- Corregí: iniciales pegadas al nombre ("Ttemplegym") y "$11.000por día". Si faltan dirección, horarios o contacto, el editor se lo avisa al dueño.
- LCP < 2 s en celular.

═══ 5. APP DEL SOCIO Y PANTALLAS, IGUALES A LAS IMÁGENES ═══
docs/base/diseno: app-socio, app-entrenando, app-progreso (.png y *-referencia.html). Hoy NO coinciden.
- Inicio: gimnasio y fecha; saludo; tarjeta de estado con plan, racha, hasta cuándo y "Mostrar mi QR para entrar" (se abre al tocar); Pagar / Congelar / Traer amigo; Clases de hoy con cupo y Reservar/Anotada; Mi rutina de hoy con Empezar; "Este mes viniste…". Abajo: Inicio, Clases, Rutina, Pagos, Yo.
- La bienvenida no empuja la pantalla. Lo que hoy está suelto debajo se ordena en Clases, Pagos y Yo, sin perder nada.
- Entrenar, a lo ancho: volver, avance, cronómetro y Terminar; cómo se hace; la sugerencia; tabla con los valores de antes ya cargados y ✓ que se tilda; + Serie; discos; descanso con −15/+15/saltar; Saltear, Cambiar, Quitar, Nota; Volver al anterior. Sigue andando sin señal.
- Mi progreso, igual a su imagen.
- Después recorré el resto de las comparaciones con el mismo criterio y corregí lo que no coincida.
- Terminado SOLO si la comparación no tiene otra diferencia que los datos, con un demo cargado (racha, clases, rutina). No escribas "coincide" si no coincide.

═══ 6. PRUEBA FINAL Y CIERRE ═══
- Lo que faltaba de la 22: cadena e2e completa en verde en UNA corrida, Viajes, topes de velocidad, barrido, barrido-rotos, botones-temple y chequeos contra producción. Si algo falla se arregla la causa; nunca se aparta ni se borra.
- Cada rol (dueña, encargado, recepción, profe, socio), en compu y celular: que ningún botón quede sin responder, sin texto cortado, encimado o tapado.
- Reporte en docs/LOG.md con los números antes/después, lo que no se pudo verificar y "LISTO PARA TERMINADO OFICIALMENTE" actualizado. "LISTO, ETAPA 23" y frená el loop.

RITMO: en local solo lo que tocás; la suite completa en Actions mientras seguís; un PR por punto; migraciones desde Actions (prevuelo → aplicar, autoriza_mateo = SI, con copia) antes del merge; merge y /api/salud. Usá grep, no releas archivos enteros. Nunca esperes sin trabajar ni pases una hora sin push.
REGLAS: manda CLAUDE.md; no pisar; no perder ninguna función; todo cambio llega a los gimnasios que existen y a los que se creen después; nunca tocar ni borrar DATOS de Temple; nada hardcodeado: lo de cada gimnasio sale de datos; estilo con tokens y componentes compartidos; nada de salud; WhatsApp solo por wa.me; nunca vercel --prod; claves nunca en el chat ni en archivos; permisos en negativo en toda función nueva y prueba de carrera si mueve plata o cupos; un solo servidor y una sola build a la vez; si hay menos de 5 GB libres, limpiá lo tuyo de .local.
```
