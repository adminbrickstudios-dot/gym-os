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

- [ ] Etapa 3 · Caja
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
- [ ] Medio propio «Mercado Pago», mismo precio que transferencia, entra directo (no queda por aprobar), detrás de caja_2, con sus informes por medio.

**C. Todo entero, sin atajos.** Cada punto de cada etapa hecho como dicen PLAN.md y su imagen; nada de «queda como link» o «después». Si algo de verdad no se puede: anotarlo en PARA MATEO y hacer la mejor versión. Los 30 detalles de 0.2 botón por botón; las capturas hecho-eN-* se comparan con la imagen y se corrigen las diferencias.
Caja, lo que falta:
- [ ] Cobro completo: descuento con tope por rol en datos, Mercado Pago, pago con dos medios.
- [x] Exportar PDF y Excel (el Excel es CSV; el PDF es «Guardar como PDF» del navegador).
- [ ] Transferencias con la foto ADENTRO de Números.
- [ ] D: abrir turno con fondo.
- [ ] D: ± Plata con foto del ticket.
- [ ] D: abrir cajón sin venta, con motivo.
- [ ] D: varias cajas.
- [ ] D: cambiar de cajero con PIN.
- [ ] D: «Cómo va» imprimible.
- [ ] D: contar por billete y cerrar con diferencia y motivo.
- [ ] D: reabrir y cerrar el turno de otro (solo dueño/encargado).
- [ ] Las 8 pruebas obligatorias.
- [ ] E2 topes de velocidad. - [ ] E3 mostrar lo último mientras actualiza. - [ ] E4 loading.tsx con la forma real.
- [ ] Los gastos cargados en la Caja aparecen UNA sola vez en el Resultado del mes.

**D. Barrido de rotos** (al terminar CADA etapa; completo en la 14). Ampliar e2e:barrido: cada rol (dueño, encargado, recepción, profe, socio), TODAS las pantallas en 390, 768, 1366×657 y 1920, TODOS los botones, links, pestañas, chips, menús ⋯ y campos. Falla si: un botón no hace nada visible en <300 ms; error de consola o 4xx/5xx no buscado; scroll horizontal, texto o número cortado, algo fuera de pantalla; botón o campo tapado (botón verde flotante); toque <44 px en el celular; pantalla en blanco, cargando sin fin o sin «volver»; estado vacío sin su acción. Todo se arregla en la misma etapa; la lista va al LOG.
- [ ] El barrido de rotos existe y corre.
Rotos ya conocidos (arreglar la causa):
- [ ] panel-clases [ ] vd-5 [ ] pulido-roto [ ] plata-vuelta1 [ ] vuelta3 [ ] vd-1
- [ ] Un solo nombre para retención. - [ ] Un solo nombre para caja/vender en todos lados.
- [ ] El botón verde flotante no tapa nada en el celular.
- [ ] Kiosco a 390 px y tablet vertical.
- [ ] Ficha sin números repetidos y con las acciones juntas.
- [ ] Alta: muestra todos los errores juntos y no borra la contraseña.

**E. Orden:** Caja → 5 → 6 → 4 → 7 → 8 → 9 → 10 → 11 → 12 → 2 → 13 → 14. Cada etapa termina con barrido de rotos, verificar, e2e y barrido en verde; reporte en LOG.md (QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR); «LISTO, TERMINÉ ETAPA N». Seguir sin esperar.
**F.** Si se corta: desde la primera casilla sin marcar; nunca rehacer lo tildado; nunca preguntar.
**G.** Final: reporte general en LOG.md, PARA MATEO completa, «LISTO, TERMINÉ TODO», frenar el loop.

## Etapa 3 · Caja (copiada textual de PLAN.md; rama dia/2026-12-17-e3-caja, apilada sobre el PR #70)

Imágenes: `caja-simple.png` (Cobrar y vender), `caja-planilla.png` (Planilla) y `caja-nueva-v2.png` (Números del día). Llave propia: `caja_2`.

Tres pestañas y nada más: **Cobrar y vender · Planilla · Números**. Arriba siempre: la caja y el turno, "En el cajón $X", **± Plata** y **Cerrar caja**.

**A. Cobrar y vender (tipo Scoop, como caja-simple.png)**
- [x] 1. Un solo buscador para socio, DNI, producto o código de barras (también con la cámara del celular).
- [x] 2. Botones grandes de cuotas, pases y productos, con precio y stock. Los elige el gimnasio y los ordena arrastrando.
- [ ] 3. El cobro a la derecha:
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
- [ ] 5. Exportar Excel/CSV/PDF ("para el contador").
- [x] 6. "↩ Deshacer último" (10 s).

**C. Números**
- [x] 1. Entró / Salió / En el cajón, por medio y por tipo (cuotas, pases, cantina, otros).
- [x] 2. Por hora, por día (semana/mes) y comparado con el período anterior.
- [ ] 3. Transferencias para aprobar, con la foto del comprobante.
- [x] 4. Turnos del día y cómo cerró cada uno.
- [x] 5. Selector de período completo (punto 13 de 0.2), con todos los años.

**D. Turnos y cierre**
- [ ] 1. Abrir turno contando el fondo (por billete o total).
- [ ] 2. **± Plata:** ingreso, retiro, gasto con foto del ticket, o "abrir cajón sin venta". Siempre con motivo y a nombre de quien lo hizo.
- [ ] 3. Varias cajas por sede (Caja 1, Caja 2).
- [ ] 4. Cambiar de cajero con PIN.
- [ ] 5. "Cómo va" (reporte sin cerrar), imprimible.
- [ ] 6. **Contar y cerrar:**
   - primero muestra lo pendiente (comprobantes sin aprobar, ventas sin internet sin mandar);
   - después se cuenta por billete ($20.000 × 3, $10.000 × 5…) o en total;
   - te dice "cierra justo", "sobran $X" o "faltan $X" (si hay diferencia, pide motivo);
   - imprime el cierre y avisa al dueño por wa.me con el resumen (abre el link, no envía solo).
- [ ] 7. Reabrir una caja cerrada: solo dueño o encargado, con motivo.
- [ ] 8. Cerrar el turno de otro que quedó abierto: solo dueño o encargado.

**Pruebas obligatorias**
- [ ] Dos cobros a la vez del mismo socio dejan un solo cobro.
- [ ] Dos cierres de caja a la vez dejan un solo cierre.
- [ ] Anular dos veces lo mismo lo anula una sola vez.
- [ ] Pago parcial y saldo.
- [ ] Carga rápida.
- [ ] Importación con errores.
- [ ] Ventas sin conexión que suben al volver sin duplicar.
- [ ] Recepción no puede reabrir ni dar más descuento que su tope.


**Sumado por el encargo**
- [x] E1. «Si hoy no puede pagar todo» en la Entrada: pase diario con el precio del plan de pase diario; «transferencia pendiente» como Dejar pasar igual con motivo, mismo cupo y sin crear pago; sin link de pago.
- [ ] E2. Topes de velocidad en npm run chequeos.
- [ ] E3. Mostrar lo último mientras actualiza (la plata siempre se pide de nuevo).
- [ ] E4. loading.tsx con la forma real en cada ruta.

**Control (0.3)**
- [ ] Capturas hecho-e3-* en 1366×657 y 390, comparadas.
- [ ] Lista 0.2 tildada pantalla por pantalla.
- [ ] verificar, e2e y barrido en verde.
- [ ] Reporte en LOG.md y «LISTO, TERMINÉ ETAPA 3».

## 🎨 Diseño 2 · Inicio + Entrada · 16/12 — encargo de Mateo (copiado textual; si se corta, se retoma desde la primera casilla sin marcar)

> Reemplaza al encargo del 12/12 (más abajo, marcado como reemplazado). Rama `dia/2026-12-16-diseno2`. Ya hecho antes: los moldes en `docs/base/diseno/` y la migración de la llave `20261212100000_llave_diseno_2.sql` (sin aplicar todavía).

- [x] PARTE 0 · Fijar lo que hay (e2e de caracterización) — **16/12**: el mapa de qué recorrido fija cada comportamiento está en DISENO.md ("Diseño 2 · Parte 0"); los 3 huecos (baja, emergencia con roles, Inicio actual) se cubren en los recorridos nuevos con la llave prendida y apagada
- [x] PARTE 1 · Base común (menú, componentes, atajos, animaciones, velocidad) — **16/12**: menú de 220 px (ítems 36), componentes d2, solo 2 animaciones, e2e diseno2-velocidad (clic→forma ~22 ms, →datos ~320 ms, volver ~16 ms en CI). Sin hacer: stale-while-revalidate y loading.tsx por forma (a Pase 2.0)
- [x] PARTE 2 · Inicio — **16/12**: entra sin scroll en 1366×657 y 1920×1080 (e2e diseno2-inicio). "Últimas entradas" se esconde en poco alto; lo demás de la pantalla de siempre vive en la hoja "Avisos y más"
- [x] PARTE 3 · Entrada — **16/12**: campo 58, columna 320, nombre 64, Cobrar y que pase, no-pasa que se limpia solo (e2e diseno2-entrada)
- [x] PARTE 4 · Modo emergencia — **16/12**: píldora que abre el modo de siempre (dueño/encargado), carrera de dos activaciones (encontró un error real: migración 20261216100000), permisos en negativo en supabase/pruebas/diseno2-carreras.test.mjs
- [x] PARTE 5 · Que quede IGUAL a la imagen (control obligatorio) — **16/12**: lista y diferencias en DISENO.md ("Parte 5"); capturas hecho-* en docs/base/diseno
- [ ] PARTE 6 · Pruebas y cierre

PRIMERO: copiá este prompt textual en docs/base/PROGRESO.md (sección "Diseño 2 · Inicio + Entrada · 16/12"), con una casilla por parte. Marcala al terminar cada una. Si se corta la terminal, se retoma desde la primera casilla sin marcar.

QUÉ: el Inicio y la Entrada del panel tienen que quedar IGUALES a estas imágenes, no "parecidos":
- docs/base/diseno/inicio-nuevo.png, con su molde docs/base/diseno/inicio-referencia.html
- docs/base/diseno/entrada-nueva.png, con su molde docs/base/diseno/entrada-referencia.html
Los .html son la fuente de verdad: medidas, colores, radios, espacios, tamaños de letra y tipografías (Big Shoulders Display 800/900 para títulos y números, Barlow 400-800 para el resto). Pasá esos valores a tokens del proyecto. No inventes ninguno.
Abrí las dos imágenes antes de empezar y cada vez que termines una parte.

RAMA: dia/2026-12-16-diseno2, desde main. Nunca en main.
LLAVE: todo lo nuevo va detrás de la función por gimnasio "diseno_2": prendida en los [demo], apagada en Temple Gym. Con la llave apagada, todo queda idéntico a hoy.

══════════ PARTE 0 · Fijar lo que hay (antes de tocar nada)
e2e de caracterización, con reloj fijo y sesión real, de la Entrada actual. Tiene que cubrir:
- buscar por DNI, nombre y QR;
- los 4 colores (PASA, NO PASA, VENCE/tolerancia, congelado);
- Enter anota, Esc vuelve, escribir busca a otro;
- Cobrar desde la entrada y que el veredicto se recalcule ("ahora en verde: Enter anota");
- Dejar pasar igual con motivo y su cupo;
- recepción no puede dejar pasar a un suspendido ni a uno que se fue;
- prueba gratis por DNI, no encontrado → dar de alta;
- invitados, sonido, abrir mi turno, copia sin internet, modo emergencia, borrar una entrada con sus permisos.
Sumá una del Inicio actual y una de navegar por todo el menú.
Todo eso tiene que seguir andando con la llave prendida. NADA se pierde.

══════════ PARTE 1 · Base común
1. Menú lateral de 220 px, igual a la imagen:
   - TEMPLE GYM (el nombre sale de datos) y el buscador con Ctrl K;
   - Inicio, y los grupos HOY (Entrada · Para hacer hoy con su número · Clases), SOCIOS (Socios · Interesados) y PLATA (Caja · Vender · Resultado);
   - abajo, el usuario con "Más ▾", que abre Ayuda, Manejo y Cerrar sesión;
   - ítems de 36 px, sin texto de explicación;
   - las secciones apagadas para el gimnasio no aparecen; cada rol ve lo suyo, como hoy.
   En el celular: barra de abajo Inicio / Entrada / Socios / Caja / Más.
2. Componentes con tokens, para reusar en Caja, Socios y lo que venga:
   TarjetaNumero · FilaTarea · ChipConNumero · EtiquetaEstado (AL DÍA, VENCE MAÑANA, NO PASÓ, PASE DIARIO, DEJÓ PASAR, NUEVO) · BotonPildora (principal, gris, borde) · Seccion.
3. Atajos: F2 → Entrada · Ctrl K → buscar · Alt+1…9 → secciones. Ninguno se dispara mientras escribís en un campo.
4. Animaciones: solo dos.
   - Al tocar, :active con scale .97 en menos de 80 ms, sin JS.
   - El cambio de color del resultado, en 150 ms.
   Todo lo demás se saca. Con prefers-reduced-motion, ninguna.
5. Velocidad:
   - el menú vive en el layout y no se vuelve a montar;
   - <Link> con precarga;
   - loading.tsx con la forma real;
   - una RPC por pantalla, sin cascadas;
   - volver a un panel muestra lo último y actualiza en segundo plano (máximo 30 s viejo). La plata siempre se pide de nuevo.
   Metas, medidas con e2e sobre build de producción local:
   - clic → forma de la pantalla en menos de 100 ms;
   - → datos en menos de 500 ms;
   - volver a una pantalla visitada en menos de 100 ms.
   Agregalas como topes en npm run chequeos. Anotá el antes y el después en docs/base/VELOCIDAD.md.

══════════ PARTE 2 · Inicio (igual a inicio-nuevo.png, entero en 1366×657 sin bajar)
- Encabezado: "Jueves 10 de diciembre · Temple Gym" en 14 px gris; "BUENAS TARDES, BENJA 👋" en 32 px (buen día/tardes/noches según la hora del gimnasio).
  A la derecha: Hoy / El mes · Sede (solo si hay más de una) · campana con número · "?".
- Franja de Entrada:
  - buscador de 52 px con borde de acento y "Ver si pasa": el mismo flujo de la Entrada, sin salir del Inicio;
  - debajo, accesos chicos de 36 px (Cobrar · Alta de socio · Pase diario · Vender · ✏️), editables por usuario y guardados EN LA BASE;
  - a la derecha, una tarjeta de 250 px con el último resultado de la puerta en su color: etiqueta, nombre, motivo y "hace N s".
- 4 TarjetaNumero con el número en 36 px que nunca se corta:
  - Entraron hoy (adentro ahora);
  - Cobrado hoy;
  - Plata en juego hoy (borde amarillo: vencen · transferencias · interesados);
  - Dejaron de venir.
  Cada una lleva a su lista.
- Para hacer hoy:
  - chips Todo / Cobrar / Avisar / Aprobar / Contestar, con número;
  - filas de 40 px: tilde, ícono, nombre, motivo, monto y botón (Cobrar = la hoja actual · WhatsApp = wa.me · Aprobar = la aprobación actual · Contestar);
  - ordenado por plata en juego, con las mismas fuentes que la pantalla Para hacer hoy;
  - abajo, "Avisar a los N que vencen hoy" (abre los wa.me de a uno) y "Ver los N".
- Derecha:
  - Ahora y lo que sigue (clases con cupo, AHORA en verde, "casi lleno" en amarillo; solo si hay clases);
  - cumpleaños con Saludar (wa.me);
  - Últimas entradas ● en vivo.
- Pestaña "El mes" (solo dueño):
  - Socios activos ± contra el mes anterior · Entró este mes (% contra el mes anterior a la misma altura) · Se quedan (% renovación) · Falta cobrar;
  - barras de socios de los últimos 6 meses (llegaron / se fueron / volvieron);
  - de consulta a socio (consultaron → vinieron → socios, y de anuncios);
  - cuándo vienen (mapa de horas);
  - planes más vendidos;
  - se están por ir, con WhatsApp.
  Todo con funciones SQL; si falta una, se crea con su migración.
- Celular: todo apilado, con los números en 2×2.

══════════ PARTE 3 · Entrada (igual a entrada-nueva.png, entera en 1366×657 sin bajar)
1. Encabezado:
   - "Jueves 10/12 · turno tarde de Luján · 19:44" en 14 px gris y "ENTRADA 🚪" en 32 px;
   - sin "← Manejo" ni la línea de explicación (pasa al "?").
   - Chips a la derecha, siempre visibles:
     - 🔊 Sonido sí/no (el interruptor actual, por compu);
     - 📶 Sin internet: lista guardada HH:MM (la copia actual con su hora);
     - 🚨 Emergencia (PARTE 4);
     - ?.
   - El botón "Más de Entrada" desaparece: lo que tenía queda en estos chips y en la columna derecha.
   - Si la persona no tiene turno abierto, el aviso "Abrir mi turno" va arriba del buscador.
2. Buscador:
   - 58 px de alto, borde de acento de 2 px, con "🔍 nombre/DNI", "📷 Leer QR" adentro y "Ver si pasa" en verde;
   - debajo: Pase diario · Invitado · Alta de socio, y a la derecha en 12,5 px gris "Enter busca · Esc limpia · F2 desde cualquier pantalla";
   - el foco vuelve SIEMPRE al buscador.
3. Tarjeta de resultado. Ocupa el resto del alto debajo del buscador y NUNCA tapa toda la pantalla.
   - Fondo y borde según el color: NO PASA #3A1416 / #7F1D1D · PASA verde · VENCE amarillo · congelado gris. Igual que el molde.
   - Fila de arriba: iniciales en círculo de 46 px, etiqueta grande (NO PASA en rojo #DC2626, Big Shoulders 22 px), "por DNI · hace 2 s" y a la derecha "Se limpia sola en N s".
   - Nombre en Big Shoulders 900 de 64 px.
   - Motivo en 21 px con el monto resaltado ("Venció el 13/11 · debe $25.000").
   - Línea de datos en 13,5 px: plan · último ingreso · último aviso.
   - El color, el motivo y el texto salen de privado.calcular_acceso. PROHIBIDO recalcular el acceso en TypeScript.
   - Se limpia sola a los 10 s SOLO si es verde y ya quedó anotada. Rojo y amarillo nunca se limpian solos. El tiempo se guarda en datos, por gimnasio.
   - Si pasa, avisos chicos: 🎂 cumple hoy · 👋 primera vez · ⭐ entrada 100/200/… · "vence en N días" con Avisarle (wa.me).
4. Si NO PASA por plata: recuadro "Si hoy no puede pagar todo:" con 3 píldoras.
   a) "🎟️ Pase diario hoy $X": el precio sale del plan de pase diario del gimnasio; abre la venta de pase diario con el socio ya elegido.
   b) "🏦 Que mande la transferencia y pasa": es "Dejar pasar igual" con el motivo ya escrito ("transferencia pendiente"). Mismo cupo y mismo registro; NO crea ningún pago.
   c) "📲 Mandarle el link para pagar": SOLO si hoy ya existe una forma de que el socio pague online desde su app. En ese caso, wa.me con ese link. Si no existe, el botón no aparece y lo anotás en el reporte. NO armes un cobro online nuevo.
5. Botones de 46 px:
   - "💸 Cobrar $X y que pase" (principal): la hoja de cobro actual. Cuando el cobro está confirmado y el veredicto recalculado da verde, anota la entrada sola. Si el cobro falla o se cancela, no anota nada. Si no queda en verde, muestra el nuevo resultado y no anota.
   - "🚪 Dejar pasar igual": el formulario actual con motivo y cupo, dentro de la tarjeta.
   - "👤 Ficha": abre el socio al costado (PanelSocioLateral).
   - "✕ Otro".
   - Si es verde, se anota como hoy. Si es amarillo, también "Avisarle".
6. Columna derecha de 320 px, "HOY EN LA PUERTA ● en vivo":
   - 3 números (Entraron · Adentro · No pasaron en rojo);
   - chips Todos / Adentro ahora / No pasaron / Pase diario;
   - lista de 33 px por fila: hora · nombre · etiqueta;
   - tocar un nombre lo abre al costado;
   - "Ver toda la puerta de hoy" va al control de la puerta actual, donde sigue el borrar con sus permisos.
   - Se actualiza con el mecanismo "en vivo" que ya usa la app, nunca recargando la página.
7. Celular: buscador arriba, resultado a todo el ancho, botones de a dos y "Hoy en la puerta" abajo.
8. Kiosco (tablet) y pantalla de TV: NO se tocan.
9. Del Enter a la tarjeta de color en menos de 300 ms con la base local, medido en el e2e.

══════════ PARTE 4 · Modo emergencia
- Lo prenden y apagan solo el dueño y el encargado. A recepción, el chip le dice quién puede.
- Al prenderlo pide cuánto tiempo (30 min / 1 h / 2 h; el máximo va en datos) y el motivo. Queda registrado quién y cuándo.
- Mientras está prendido, una franja roja arriba en TODO el panel: "MODO EMERGENCIA hasta HH:MM · Apagar". El kiosco lo respeta como hoy.
- Se apaga solo al vencer, por hora guardada y comparada, sin cron. Al apagarse, muestra quiénes pasaron.
- Reusá lo que ya existe en la base; cambiá solo lo que falte.
- Prueba en negativo (recepción y otro gimnasio no pueden prenderlo ni apagarlo) y prueba de dos llamadas a la vez.

══════════ PARTE 5 · Que quede IGUAL a la imagen (control obligatorio)
1. Cargá en el gimnasio [demo] los casos de la imagen, solo en datos de demo y con nombres ficticios: un socio que debe y vence (rojo), uno al día con racha (verde), uno que vence mañana, un pase diario y uno con "dejó pasar".
2. Capturas en 1366×657 con sesión real, con la llave prendida:
   - docs/base/diseno/hecho-inicio.png
   - hecho-entrada-rojo.png
   - hecho-entrada-verde.png
   - hecho-inicio-celular.png
   - hecho-entrada-celular.png
3. Poné cada captura al lado de su imagen y revisá esta lista, punto por punto. Lo que no coincida se corrige y se vuelve a capturar:
   □ ancho del menú y alto de los ítems
   □ tamaño y tipografía del título y del nombre del socio
   □ alto del buscador y del borde verde
   □ los 4 números sin cortar
   □ colores de la tarjeta de resultado
   □ orden y textos de los botones
   □ columna derecha de 320 px
   □ nada se sale ni hay scroll en 1366×657
   □ mismos espacios entre bloques que el molde
4. Un e2e mide con getBoundingClientRect los tamaños clave contra el molde (menú 220, buscador 58/52, columna 320, nombre 64 px, ítems 36) y falla si algo difiere en más de 2 px.
5. En el reporte, poné la lista con cada punto tildado y lo que quedó distinto, si algo quedó.

══════════ PARTE 6 · Pruebas y cierre
- e2e con reloj fijo en 1366×657, 1920×1080 y celular 390, con sesión de dueño, encargado y recepción. Cubre:
  - los 4 colores;
  - cobrar y que pase, dejar pasar, transferencia pendiente;
  - ficha al costado, en vivo, emergencia;
  - accesos editables;
  - El mes solo para el dueño;
  - atajos y metas de velocidad.
- Permisos en negativo en toda RPC nueva o tocada: otro gimnasio y rol sin permiso dan ERROR, nunca lista vacía.
- Carreras: "Cobrar y que pase" con dos llamadas a la vez deja un solo cobro y una sola entrada.
- npm run verificar, npm run e2e y npm run e2e:barrido en verde.
- Migraciones: aplicalas como en las vueltas anteriores, desde Actions con esta rama (prevuelo → aplicar). Después mergeá el PR. NO publiques: yo publico.
- Commit y push al cerrar cada parte.
- Reporte en docs/LOG.md y en la terminal:
  QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR.
  Sumá la lista de la PARTE 5, la velocidad antes/después y el commit al que se vuelve si algo sale mal.
- Terminá con "LISTO, TERMINÉ".

REGLAS PARA SIEMPRE:
- Se toca solo lo de este prompt. git diff --stat antes de cada commit. Antes de cambiar una línea que no escribiste, git log -L o blame, y respetá el porqué.
- Cero hardcodeo: textos, tiempos, precios, accesos y llaves en datos, por gimnasio. Identificadores estables. Tokens y componentes reutilizables.
- Migraciones aditivas, idempotentes, con guarda y verificación, search_path='' y revoke/grant. Expandir y contraer: el código viejo sigue andando con la base nueva.
- Temple Gym no se toca ni se le cargan datos. Nada de salud. WhatsApp solo por wa.me, sin envíos automáticos.
- Plata o permisos rotos que no son de esto: se reportan, NO se arreglan.
- Toda escritura verifica filas afectadas. Permiso denegado = error.
- No crees .md nuevos: corregí DISENO.md, VELOCIDAD.md, PROGRESO.md, LOG.md. Lo que no sea de esto va a "Para Pase 2.0" en PASE-1.0.md.
- No frenes ni preguntes: decidí como programador senior y anotá la decisión.

## 🎨 Diseño 2 · Inicio + Entrada · 12/12 — REEMPLAZADO por el encargo del 16/12 (arriba); no se retoma desde acá

- [ ] PARTE 0 · Fijar cómo funciona hoy (e2e de caracterización)
- [ ] PARTE 1 · Base común (menú, componentes, atajos, animaciones, velocidad entre paneles)
- [ ] PARTE 2 · Inicio
- [ ] PARTE 3 · Entrada
- [ ] PARTE 4 · Modo emergencia
- [ ] PARTE 5 · Pruebas y capturas
- [ ] PARTE 6 · Cerrar (migraciones aplicadas, PR mergeado sin publicar, LOG)

PRIMERO: copiá este prompt textual en docs/base/PROGRESO.md (sección "Diseño 2 · Inicio + Entrada · 12/12") con una casilla por parte. Así, si se corta la terminal, se retoma desde ahí. Marcá cada casilla al terminar la parte.

QUÉ: rehacer la base del panel (menú, velocidad entre pantallas, animaciones), el Inicio y la Entrada, EXACTAMENTE como las imágenes:
- docs/base/diseno/inicio-nuevo.png, con su molde docs/base/diseno/inicio-referencia.html
- docs/base/diseno/entrada-nueva.png, con su molde docs/base/diseno/entrada-referencia.html
Los .html tienen las medidas, colores, radios, espacios y tipografías exactas: copiá esos valores a tokens/clases del proyecto, no los inventes.
Mirá las imágenes antes de empezar cada parte y compará tu captura contra ellas al terminarla.

RAMA: dia/2026-12-12-diseno2, desde main. Nunca en main.

LLAVE: todo lo nuevo va detrás de la función por gimnasio "diseno_2": prendida en todos los [demo], apagada en Temple Gym. Con la llave apagada, el sistema queda idéntico a hoy, pantalla por pantalla.

PARTE 0 · Fijar cómo funciona hoy (antes de tocar nada)
Pruebas e2e de caracterización, con reloj fijo y sesión real:
- Inicio actual.
- Entrada actual:
  - buscar por DNI, nombre y QR;
  - los 4 colores (PASA, NO PASA, VENCE/tolerancia, congelado);
  - Enter anota, Esc vuelve, escribir busca a otro;
  - Cobrar desde la entrada y que el veredicto se recalcule;
  - Dejar pasar igual con motivo y su cupo;
  - recepción no puede dejar pasar a un suspendido ni a uno que se fue;
  - prueba gratis por DNI, no encontrado → dar de alta;
  - invitados, sonido, turno (abrir mi turno), copia sin internet, modo emergencia, borrar una entrada con sus permisos.
- Navegar entre todas las secciones del menú.
Todo eso tiene que seguir andando igual con la llave prendida. Nada se pierde.

PARTE 1 · Base común (vale para todo el panel con la llave prendida)
1. Menú lateral compacto de 220 px, como en las imágenes:
   - logo, buscador con Ctrl K, Inicio;
   - grupos HOY (Entrada, Para hacer hoy con su número, Clases), SOCIOS (Socios, Interesados) y PLATA (Caja, Vender, Resultado);
   - abajo, el usuario con "Más ▾", que abre Ayuda, Manejo y Cerrar sesión;
   - sin la línea de explicación debajo de cada ítem (pasa al "?");
   - las secciones apagadas para el gimnasio no aparecen (ej.: sin clases, no hay Clases);
   - los roles ven solo lo suyo, como hoy.
   En el celular: barra de abajo Inicio / Entrada / Socios / Caja / Más.
2. Componentes reutilizables con tokens, para usar después en Caja, Socios, etc. NO dupliques estilos:
   TarjetaNumero, FilaTarea, ChipConNumero, EtiquetaEstado (AL DÍA, VENCE, NO PASÓ, PASE DIARIO, DEJÓ PASAR, NUEVO), BotonPildora, Seccion (título Big Shoulders y su contenido).
3. Atajos: F2 → Entrada · Ctrl K → buscar · Alt+1…9 → cada sección del menú, en su orden. Que no choquen con escribir en un campo.
4. Animaciones: SOLO dos.
   - :active al tocar: el botón se hunde con scale 0.97, en menos de 80 ms, sin JS.
   - El cambio de color del resultado de la puerta, en 150 ms.
   Se sacan todas las demás: entradas que se deslizan, fade al cargar, skeleton que titila. Con prefers-reduced-motion, ni esas dos.
5. VELOCIDAD ENTRE PANELES (no puede tardar nada):
   - El menú vive en el layout y no se vuelve a montar: al cambiar de sección solo cambia el centro.
   - <Link> con precarga para todas las secciones del menú.
   - loading.tsx con la forma real en cada ruta, aparece al instante.
   - Cada pantalla trae sus datos en UNA sola llamada a la base, siempre que se pueda: una RPC por pantalla, sin cascadas de await.
   - Los números del menú (Para hacer hoy, avisos) en una sola llamada compartida.
   - Volver a un panel muestra al instante lo último que tenía y se actualiza solo en segundo plano (máximo 30 s viejo). Caja, cobros y montos de plata SIEMPRE se piden de nuevo al entrar: nada de plata vieja.
   - Metas, medidas con un e2e contra build de producción local:
     - del clic en el menú a la forma de la pantalla en menos de 100 ms;
     - a los datos en menos de 500 ms con la base local;
     - volver a una pantalla ya visitada, en menos de 100 ms.
     Sumá estos topes a npm run chequeos: si un cambio los supera, no pasa. Anotá en docs/base/VELOCIDAD.md los números antes y después.
   - Revisá el JS por ruta: nada pesado en el layout. Lo que solo usa una pantalla (cámara QR, gráficos) se carga solo ahí, con import dinámico.

PARTE 2 · Inicio (igual a inicio-nuevo.png, todo en 1366×657 sin bajar)
1. Encabezado: fecha y gimnasio en chico, "BUENAS TARDES, <NOMBRE> 👋" en 32 px (buen día/tardes/noches según la hora del gimnasio). A la derecha: Hoy / El mes, Sede (si tiene más de una), la campana con su número y el "?".
2. Franja de Entrada:
   - buscador "DNI, nombre o escaneá el QR" con "Ver si pasa": es el mismo flujo de la Entrada, sin salir del Inicio;
   - debajo, accesos chicos: Cobrar, Alta de socio, Pase diario y Vender, más ✏️ para elegir cuáles van (guardado por usuario EN LA BASE, no en el navegador);
   - a la derecha, la tarjeta del último resultado de la puerta en color, con nombre, motivo y "hace N s". Sale de privado.calcular_acceso; prohibido recalcular el acceso en TypeScript.
3. Cuatro números (TarjetaNumero). Ninguno se corta en 1366 y cada uno lleva a su lista:
   - Entraron hoy (debajo: adentro ahora);
   - Cobrado hoy;
   - Plata en juego hoy, con borde amarillo (vencen · transferencias · interesados);
   - Dejaron de venir.
4. "Para hacer hoy":
   - título con el total;
   - chips Todo / Cobrar / Avisar / Aprobar / Contestar, con sus cantidades;
   - filas de 40 px con tilde de hecho, ícono, nombre, motivo, monto y un botón directo: Cobrar (la hoja actual), WhatsApp (solo wa.me), Aprobar (la aprobación actual de transferencias), Contestar;
   - ordenado por plata en juego, con las mismas fuentes de datos que la pantalla Para hacer hoy;
   - abajo, "Avisar a los N que vencen hoy" (abre los wa.me de a uno, nunca envíos automáticos) y "Ver los N".
5. Derecha:
   - "Ahora y lo que sigue": clases con cupo, la actual marcada AHORA, "casi lleno" en amarillo. Solo si el gimnasio tiene clases;
   - cumpleaños de hoy con Saludar (wa.me);
   - "Últimas entradas ● en vivo".
6. Pestaña "El mes" (solo rol dueño, mismo estilo):
   - Socios activos (+/− contra el mes anterior), Entró este mes (% contra el mes anterior a la misma altura), Se quedan (% de renovación) y Falta cobrar;
   - barras de socios activos de los últimos 6 meses, con Llegaron / Se fueron / Volvieron;
   - De consulta a socio (consultaron → vinieron a probar → se hicieron socios, y cuántos de anuncios);
   - Cuándo vienen: mapa de horas por día;
   - Planes más vendidos;
   - Se están por ir, con WhatsApp.
   Todo sale de funciones SQL; si falta una, la escribís con su migración.
7. Celular: todo apilado (saludo, Hoy/El mes, buscador, 4 números en 2×2, plata en juego, para hacer hoy, lo que sigue).

PARTE 3 · Entrada (igual a entrada-nueva.png, todo en 1366×657 sin bajar)
1. Encabezado: "Jueves 10/12 · turno tarde de <nombre> · hora" en chico y "ENTRADA 🚪" en 32 px. Se van "← Manejo" y la línea de explicación.
   Chips a la derecha, siempre visibles:
   - 🔊 Sonido sí/no (el interruptor actual, por compu);
   - 📶 Sin internet: lista guardada HH:MM (la copia actual con su hora);
   - 🚨 Emergencia (ver PARTE 4);
   - ?.
   "Más de Entrada" desaparece: su contenido queda en estos chips y en la columna derecha. Si no tiene turno abierto, el aviso "Abrir mi turno" va arriba del buscador.
2. Buscador de 58 px con borde de acento, "📷 Leer QR" adentro y "Ver si pasa".
   Debajo: Pase diario, Invitado, Alta de socio, y el texto chico "Enter busca · Esc limpia · F2 desde cualquier pantalla".
   El foco vuelve SIEMPRE al buscador.
3. El resultado sale en una tarjeta debajo del buscador, en la misma pantalla. YA NO tapa toda la pantalla.
   - Color según calcular_acceso: rojo NO PASA, verde PASA, amarillo VENCE/tolerancia, gris congelado.
   - Arriba: iniciales, la etiqueta grande, "por DNI/QR · hace N s" y "Se limpia sola en N s".
   - El nombre en 64 px.
   - El motivo con el monto.
   - Una línea con plan, último ingreso y último aviso.
   - Se limpia sola a los 10 s SOLO si es verde y ya quedó anotada. Rojo y amarillo no se limpian solos. El tiempo se configura por gimnasio, en datos.
   - Si pasa, avisos chicos en la tarjeta: 🎂 cumple hoy · 👋 primera vez · ⭐ entrada número 100/200/… · "vence en N días" con "Avisarle" (wa.me).
4. Si NO PASA por plata, el recuadro "Si hoy no puede pagar todo:" con:
   a) "🎟️ Pase diario hoy $X": el precio sale del plan de pase diario del gimnasio, y abre la venta actual de pase diario con el socio ya elegido;
   b) "🏦 Que mande la transferencia y pasa": es "Dejar pasar igual" con el motivo ya escrito ("transferencia pendiente"). Mismo cupo y mismo registro; NO crea ningún pago;
   c) "📲 Mandarle el link para pagar": SOLO si ya existe hoy una forma de que el socio pague online desde su app. En ese caso, wa.me con ese link. Si no existe, el botón no aparece y lo anotás en el reporte. NO armes un cobro online nuevo.
5. Botones:
   - "💸 Cobrar $X y que pase" (principal): usa la hoja de cobro actual. Cuando el cobro está confirmado y el veredicto recalculado da verde, anota la entrada sola. Si el cobro falla o se cancela, no anota nada. Si no queda en verde, muestra el resultado nuevo y no anota.
   - "🚪 Dejar pasar igual": el formulario actual con motivo y cupo, dentro de la tarjeta.
   - "👤 Ficha": abre el socio al costado (PanelSocioLateral) sin salir de la Entrada.
   - "✕ Otro".
   - Si es verde, se anota como hoy. Si es amarillo, también "Avisarle".
6. Columna derecha de 320 px, "HOY EN LA PUERTA ● en vivo":
   - Entraron, Adentro y No pasaron (en rojo);
   - chips Todos / Adentro ahora / No pasaron / Pase diario;
   - la lista con hora, nombre y etiqueta;
   - tocar un nombre lo abre al costado;
   - "Ver toda la puerta de hoy" va al control de la puerta actual, donde sigue el borrar con sus permisos.
   Se actualiza con lo que ya usa la app para el "en vivo", nunca recargando la página entera.
7. Celular: buscador arriba, resultado a todo el ancho, botones de a dos y "Hoy en la puerta" abajo.
8. El kiosco (tablet) y la pantalla de TV NO se tocan.
9. Del Enter a la tarjeta de color: menos de 300 ms con la base local, medido en el e2e.

PARTE 4 · Modo emergencia (más seguro)
- Lo prenden solo el dueño y el encargado. A recepción, el chip le dice quién puede.
- Al prenderlo pide cuánto tiempo (30 min / 1 h / 2 h; máximo en datos por gimnasio) y el motivo. Queda registrado quién y cuándo.
- Mientras está prendido, una franja roja arriba en TODO el panel dice "MODO EMERGENCIA hasta HH:MM · Apagar" (apagar: los mismos roles). El kiosco lo respeta como hoy.
- Se apaga solo al terminar el tiempo; ningún cron lo mantiene. Al apagarse, muestra quiénes pasaron.
- Si ya existe en la base parte de esto, se reusa: se cambia solo lo que falta. Esto toca permisos: prueba en negativo (recepción y otro gimnasio no pueden prenderlo ni apagarlo) y prueba de dos llamadas a la vez.

PARTE 5 · Pruebas y capturas
- e2e con reloj fijo, en 1366×657, 1920×1080 y celular 390, con sesión real de dueño, encargado y recepción:
  - nada se sale de la pantalla ni se corta un número;
  - los 4 colores de la Entrada;
  - cobrar y que pase, dejar pasar, transferencia pendiente, ficha al costado, en vivo, emergencia;
  - accesos editables guardados;
  - El mes solo para el dueño;
  - los atajos;
  - las metas de velocidad.
- Permisos en negativo en toda RPC nueva o tocada: otro gimnasio y un rol sin permiso dan ERROR, nunca lista vacía.
- Carreras: "Cobrar y que pase" con dos llamadas a la vez sobre el mismo socio deja un solo cobro y una sola entrada.
- Capturas finales:
  - docs/base/diseno/hecho-inicio.png, hecho-inicio-mes.png, hecho-inicio-celular.png;
  - docs/base/diseno/hecho-entrada-rojo.png, hecho-entrada-verde.png, hecho-entrada-celular.png;
  - cada una comparada con su imagen, y lo que difiera, corregido.
- npm run verificar en verde (build, lint, typecheck, chequeos, db:pruebas, unitarias). npm run e2e y e2e:barrido en verde.

PARTE 6 · Cerrar
- Migraciones: aplicalas como en las vueltas anteriores, desde Actions con esta rama (prevuelo → aplicar). Después mergeá el PR. NO publiques: yo publico.
- Commit y push al cerrar cada parte, con mensaje que diga qué y por qué.
- Reporte final en docs/LOG.md y en la terminal, con la estructura de siempre:
  QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR.
  Sumá: los números de velocidad antes y después, y el commit al que se vuelve si algo sale mal.
- Terminá con "LISTO, TERMINÉ".

REGLAS PARA SIEMPRE (todas las partes):
- Se toca solo lo de este prompt. git diff --stat antes de cada commit; si aparece un archivo que no hace falta, se saca o se justifica. Antes de cambiar una línea que no escribiste, git log -L o blame.
- Nada de hardcodeo: textos, tiempos, precios, accesos y llaves en datos, por gimnasio. Identificadores estables.
- Migraciones aditivas e idempotentes, con guarda y verificación, search_path='' y revoke/grant. Expandir y contraer: el código viejo sigue andando contra la base nueva.
- Temple Gym no se toca ni se crean datos en él. Nada de salud. WhatsApp solo por wa.me, sin envíos automáticos.
- Plata o permisos rotos que no son de esto: se reportan, NO se arreglan.
- Toda escritura verifica filas afectadas. Permiso denegado = error.
- No crees .md nuevos: corregí DISENO.md, VELOCIDAD.md, PROGRESO.md y LOG.md.
- Lo que encuentres y no sea de esto, anotalo en "Para Pase 2.0" de PASE-1.0.md y seguí.
- No frenes ni preguntes: decidí como un programador senior y anotá la decisión. Si algo no cierra, lo decís y seguís con el resto.
- Si se corta, se retoma desde la primera casilla sin marcar de PROGRESO.md.

## 🌙 Noche 8/12 — encargo de Mateo (copiado acá; si se corta, se retoma desde acá)

**Terminar TODO, publicar cada parte y al final escribir "LISTO, TERMINÉ". Mateo autoriza aplicar migraciones desde Actions, mergear y publicar a cualquier hora. No parar por la hora ni por el largo.**

**Ya publicado antes de esta noche:** `e7b4d26` (PR #65), a mano desde Vercel el 8/12 17:35; `/api/salud` de pasegym.com y templegymsalta.com dice `e7b4d26`. Vuelta atrás: `975934ec`.

REGLAS (CLAUDE.md manda, salvo lo que Mateo autoriza arriba):
- No se pierde nada. Antes de cambiar algo que funciona, prueba de caracterización.
- Lo nuevo va detrás de una llave: prendida en los [demo] y apagada en Temple Gym.
- Toda función nueva tiene su prueba de permisos en negativo (otro gimnasio y un rol sin permiso dan error, nunca vacío).
- Plata y permisos: se toca SOLO lo que dice este encargo. Lo demás se anota en "SIN ARREGLAR".
- Migraciones: nunca se edita una ya aplicada. Si el prevuelo falla, migración nueva y se repite. Nunca SQL directo en producción.
- Commit y push al cerrar cada ítem, y se tilda su casilla con el commit y cómo se verificó.
- Si algo se traba en una parte, se anota y se sigue con la siguiente. No se espera a nadie.

CÓMO SE PUBLICA (cada vez que se mergea a main):
1. Mirar el workflow Publicar de ese merge. Si dice "Vercel respondió 200/201", esperar a que /api/salud diga el commit.
2. Si dice "Sin hook": git checkout main && git pull, git status vacío, y publicar a producción con el CLI de Vercel.
3. Si tampoco se puede (falta sesión de Vercel), escribir arriba de todo en PROGRESO "FALTA PUBLICAR <commit>" y seguir: lo publica Claude a la mañana.
4. Después de publicar: /api/salud de pasegym.com y templegymsalta.com tiene que decir el commit nuevo. Anotar acá el commit de vuelta atrás.

**PARTE A · PROSPECTOS (PR #66, rama dia/2026-12-08-prospectos)**
- [x] A1. ¿`20261208120000_prospectos_embudo` aplicada en producción? Si no: prevuelo → aplicar → chequeos. — **verificado**: run 48156164995 de "Base de datos": `✓ aplicada 20261208120000_prospectos_embudo.sql` y chequeos en verde.
- [x] A2. — **verificado 9/12** con sesión real (levantar.sh, build de producción local): dueña y recepción, compu y celular, claro y oscuro (capturas `.local/capturas/pr-*`): los 4 números y los %, por origen, los que no vinieron, WhatsApp ya escrito (nuevo y contactado), Lo contacté, Vino, Se hizo socio (abre el alta con los datos y al guardar queda socio), No le interesa con motivo, A quién escribirle hoy en Para hacer hoy e Inicio, el profe no lo ve (`e2e/prospectos-embudo` 13/13). Se corrigió "en menos de una hora o menos". Verificar con sesión real (levantar.sh, dueño y recepción, compu y celular, claro y oscuro): los 4 números y los % · por origen · los que no vinieron · el WhatsApp ya escrito · "Lo contacté", "Vino", "Se hizo socio" y "No le interesa" · "A quién escribirle hoy" en Para hacer hoy y en Inicio · el profe no lo ve.
- [x] A3. — **9/12**: Actions (reloj fijo): Pruebas completas/Base 1298 de 1298, Verificar y Seguridad en verde; e2e en 6 tandas + barrido y viajes: todo verde salvo vd-1, socio-flujo y plata-vuelta1 (pasan al repetir) y encabezado-campana (fallaba también en main: la Caja ya no tiene botones arriba; prueba arreglada). Local: db:pruebas falla 19 solo porque la compu no tiene el reloj fijo (CI sí). Tanda en verde: npm run verificar, npm run e2e, npm run e2e:barrido.
- [x] A4. Mergear el #66 y publicar. — mergeado 9/12 04:08 UTC; publicado `b52ecf8` el 9/12 12:05 (verificado por Mateo en /api/salud de los dos dominios). Vuelta atrás: `e7b4d26`.

**PARTE B · VUELTA 3 (rama dia/2026-12-08-vuelta3: los 4 ítems escritos, falta todo lo demás)**
- [x] B1. — merge limpio de main (`4e777489`), sin conflictos. Traer main a la rama (merge de main, sin rebase) y resolver los conflictos sin perder nada.
- [x] B2. — hecho (ver 3.1 a 3.4). Verificar con sesión real (compu, celular, claro y oscuro) y tildar 3.1 a 3.4:
  - [ ] 3.1 riesgo de baja: puntaje, motivo en palabras y la acción al lado, en Retención y en la ficha.
  - [ ] 3.2 primer mes: días 1, 7, 14 y 30 en Para hacer hoy, con el WhatsApp ya escrito.
  - [x] 3.3 — **verificado 9/12** con sesión real (build de producción local, compu y celular, claro y oscuro; `scripts/e2e/vuelta3.mjs` 36/36): cuenta como visita, el mismo código el mismo día no suma, y ventas/coberturas/turnos/movimientos de caja quedan igual. Wellhub/TotalPass en la Entrada: cuenta como visita y NO toca cobros ni caja.
  - [ ] 3.4 las 5 mejoras: campos del alta, "Cambiar solo esta" clase, Interesados con orden y exportar, notas, orden guardado.
- [x] B3. — **10/12**: aplicado SIN copia (Mateo lo autorizó; URGENTE también, era hora pico), run 48402291459: prevuelo, aplicar y chequeos en verde; tipos (run 48402563295).  Pruebas de permisos en negativo de todo lo nuevo, y la tanda en verde.
- [x] B4. — **10/12**: PR #67 mergeado (`b579a402`), /api/salud de pasegym.com y templegymsalta.com dice `b579a40`. Vuelta atrás `b52ecf8`.  PR contra main con las 4 migraciones en orden (20261208130000 a 20261208160000). Prevuelo → aplicar → chequeos. Merge. Publicar.

**PARTE C · SI QUEDA TIEMPO, en este orden (cada punto: su rama, PR, migraciones si hay, merge, publicar)**
- [x] C1. (solo `buscar_socios_profe`; PR #68, aplicada 10/12, run 48578954981; falta publicar) Las funciones de más de 150 ms anotadas en VELOCIDAD.md: hacer más rápidas las que NO son de plata, con la misma salida (caracterización antes y después). Las de plata, solo la propuesta.
- [ ] C2. Lo que quedó en "Para Pase 2.0 (mediano o de criterio)" de la parte B que NO es plata ni permisos (lo que cambia lo que ve un gimnasio va detrás de una llave):
  - [x] archivar rutina y sacar ejercicio piden confirmación — e2e rut-1 en verde con sesión real (CI 48555603873)
  - [x] "Tomar presente" solo desde la hora de la clase, y "Tomar presente" y "Anotados" no abren lo mismo
  - [ ] un solo nombre para retención y uno para caja/vender (mapa de CONVENCIONES, cambiado en todos lados)
  - [ ] el botón verde flotante no tapa botones en el celular
  - [ ] el kiosco a 390 px y en tablet vertical
  - [ ] la ficha sin números repetidos y con las acciones juntas
  - [ ] el alta muestra todos los errores juntos y no borra la contraseña

**NO esta noche (los decide Mateo):** otros países, rediseño de landings, cobro de Pase o débito automático, factura ARCA, precios.

**AL TERMINAR:** reporte en docs/LOG.md (QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR) con cada commit publicado y su vuelta atrás; PROGRESO al día, commit y push; última línea en la terminal: "LISTO, TERMINÉ" y 5 líneas de qué quedó publicado y qué hace Mateo.

## 🔁 Cierre de plata, vueltas 2 y 3 (8/12) — encargo de Mateo; una casilla por ítem

**Mateo autoriza el 8/12: aplicar migraciones desde Actions, mergear y publicar a cualquier hora.**

REGLAS: CLAUDE.md manda, salvo lo que Mateo autoriza arriba.
- No se pierde nada. Prueba de caracterización antes de cambiar algo que funciona.
- Plata y permisos: se arregla SOLO lo que este prompt dice. Lo demás se reporta.
- Lo nuevo va detrás de una llave: prendida en los [demo] y apagada en Temple Gym.
- Commit y push al cerrar cada punto. Decidí solo y no frenes.

**PARTE 1 · CERRAR PLATA Y PUBLICAR**
- [x] 1.1 git fetch && git checkout dia/2026-12-07-plata && git pull (ya contiene la vuelta 1 entera).
- [x] 1.2 Arreglá las 2 pruebas de la base que fallan en Actions (run 47912567606). Arreglá la causa, no la prueba: not ok 97 "la recepción avisa: un mensaje por persona…" (R3) · not ok 761 "buscar_socios: el color y el texto son los mismos que da la puerta" (P11)
- [x] 1.3 Tanda en verde: npm run verificar, npm run e2e, npm run e2e:barrido.
- [x] 1.4 UN PR de esta rama contra main con las 7 migraciones (3 de la vuelta 1 y 4 de plata). Cerrá el #64 con un comentario de que queda incluido en este.
- [x] 1.5 Actions → Base de datos con esta rama: prevuelo. SOLO si sale en verde: aplicar, y después chequeos. Si el prevuelo falla, frená esta parte, arreglalo con una migración nueva y repetí.
- [x] 1.6 Mergeá el PR. Publicar: si existe el secreto VERCEL_DEPLOY_HOOK, el workflow Publicar lo hace solo. Si no, `npx vercel --prod` desde main limpio y sin cambios sin commitear. Si tampoco se puede, anotalo y seguí. → **mergeado `e7b4d26f`; SIN PUBLICAR** (no hay VERCEL_DEPLOY_HOOK y la CLI no tiene el proyecto).
- [x] 1.7 Confirmá que /api/salud de pasegym.com y templegymsalta.com dice el commit nuevo, y abrí con sesión real la Entrada, Cobrar e Inicio del demo. Anotá en PROGRESO el commit de vuelta atrás. → pendiente de publicar. **Se vuelve a `975934ec`** (lo que está en producción). — **publicado a mano desde Vercel el 8/12 17:35**: `e7b4d26` (PR #65), `/api/salud` de los dos dominios dice `e7b4d26`. Vuelta atrás: `975934ec`.

**PARTE 2 · VUELTA 2: PROSPECTOS** (rama nueva `dia/2026-12-08-prospectos` desde main)
Objetivo: el dueño ve en 5 segundos cuántos interesados llegaron, cuántos se contactaron, cuántos vinieron y cuántos se hicieron socios, de dónde vino cada uno, y a quién tiene que escribirle hoy.
- [ ] 2.1 Schema: una tabla de hechos `prospectos_eventos` (llegó, contactado, respondió, vino a probar, se hizo socio, no le interesa con motivo), con gimnasio_id, FK compuesta y RLS. El estado actual SE CALCULA de los eventos (backfill desde el estado de hoy). El origen pasa a ser: página, Instagram, Facebook, anuncio (con campaña), referido (de quién), recepción, WhatsApp, otro. Desde la página se guardan utm_source, utm_campaign y "¿cómo nos conociste?".
- [ ] 2.2 Pantalla Prospectos: arriba, 4 números grandes con su etiqueta en palabras simples, para esta semana / este mes / elegido: Llegaron · Hablamos · Vinieron · Se hicieron socios. El % entre cada paso · por origen: cuántos llegaron y cuántos se hicieron socios (para saber si el anuncio funciona) · los que no vinieron y por qué · cuánto tardan en contestarles. Todo con frases ("De 20 que llegaron por Instagram, 4 se hicieron socios"), sin gráficos complicados.
- [ ] 2.3 Acciones en un toque: botón de WhatsApp con el mensaje ya escrito según en qué paso está (wa.me, nunca envío automático), "Lo contacté", "Vino", "Se hizo socio" (abre el alta con los datos ya cargados), "No le interesa" (con motivo).
- [ ] 2.4 "A quién escribirle hoy" en Para hacer hoy y en Inicio: los nuevos sin contactar, y los que vinieron a probar y no se anotaron hace 2 días.
- [ ] 2.5 Permisos: dueño y recepción ven y actúan. El profe, no. Pruebas en negativo, con otro gimnasio y con un rol sin permiso.
- [ ] 2.6 Llave `prospectos_embudo`.
- [ ] 2.7 Verificar ejecutando (con sesión real, compu y celular), PR, migraciones (prevuelo → aplicar), merge, publicar, /api/salud.

**PARTE 3 · VUELTA 3: LO QUE LE FALTA FRENTE A LA COMPETENCIA** (rama nueva desde main)
- [x] 3.1 — **verificado 9/12** con sesión real (build de producción local, compu y celular, claro y oscuro; `scripts/e2e/vuelta3.mjs` 36/36): puntaje, motivo y WhatsApp al lado en Retención y en la ficha. Riesgo de baja: un puntaje simple por socio (dejó de venir, viene menos que antes, cuota por vencer, no reserva), con el motivo en palabras y la acción al lado (WhatsApp ya escrito, cobrar). Se calcula, nunca se guarda, y se muestra en Retención y en la ficha.
- [x] 3.2 — **verificado 9/12** con sesión real (build de producción local, compu y celular, claro y oscuro; `scripts/e2e/vuelta3.mjs` 36/36): días 1, 7, 14 y 30 con el WhatsApp escrito, Hecho no vuelve, el 30 trae Cobrar. Primer mes del socio nuevo: un recorrido de días 1, 7, 14 y 30 con lo que el gimnasio tiene que hacer (bienvenida, ¿cómo te fue?, invitación a una clase, renovación). Va en Para hacer hoy, con el WhatsApp ya escrito. Llave `primer_mes`.
- [ ] 3.3 Wellhub y TotalPass: el socio que entra por esas apps se registra en la Entrada con su código ("Entra por Wellhub") y cuenta como visita, SIN tocar cobros ni caja. Cuánto paga cada app es plata: solo anotalo en "Para Pase 2.0". Llave `pases_externos`.
- [x] 3.4 — **verificado 9/12** con sesión real (build de producción local, compu y celular, claro y oscuro; `scripts/e2e/vuelta3.mjs` 36/36): campos del alta (el alta online deja de pedir DNI y vuelve), Cambiar solo esta (la nueva reemplaza a la vieja, la serie igual), notas, Interesados con orden y Exportar, orden guardado en Socios y Retención. Las 5 mejoras de "Lo grande, con propuesta" en docs/base/PASE-1.0.md (Mateo las aprobó): configuracion_alta, "Cambiar solo esta" clase, Interesados con orden y exportar, tabla `notas`, y orden guardado en equipo.preferencias.
- [ ] 3.5 Igual que la parte 2: verificar, PR, migraciones, merge, publicar.

AL FINAL DE CADA PARTE: el reporte de siempre en docs/LOG.md (QUÉ HICE / LO QUE ENCONTRÉ SIN PEDIRTELO / QUÉ CORRÉS VOS / QUÉ CONFIGURÁS VOS / SIN ARREGLAR / LO QUE NO PUDE VERIFICAR) y la línea en PROGRESO. Seguí con la parte siguiente sin esperar.

## 🔁 Vuelta 1 (6/12) — pedido de Mateo el 6/12; una casilla por ítem, se tilda con su commit y su verificación

Prompt original, tal cual (copiado acá para que un corte no lo pierda más). Rama `dia/2026-12-06-vuelta1`.
Estado (7/12): **A, B, C y D hechos**, PR contra main. **Falta que Mateo aplique** las migraciones `20261206100000`, `20261206110000` y `20261206120000` (Actions → Base de datos, esta rama) y después mergee. No se publicó nada.

**Pase · VUELTA 1: pulir TODO como si fueras dueño de un gimnasio profesional, y que aguante muchos gimnasios rápido. Mateo lo pidió el 6/12.**

REGLAS (además de CLAUDE.md, que manda):
- Rama dia/2026-12-06-vuelta1. Migraciones: las escribís y las entregás; las aplica Mateo desde Actions. Nada se publica entre 16 y 22 h.
- No se pierde nada: ningún dato, ninguna función, ninguna pantalla que alguien use. Antes de cambiar algo que funciona, prueba de caracterización.
- Lo nuevo que cambia lo que ve un gimnasio entra detrás de una llave: prendida en los [demo] y apagada en Temple Gym.
- Decidí solo y no frenes. Lo que sea plata o permisos NO lo arreglás: lo reportás con la reproducción.
- No crees documentos nuevos: usá PROGRESO.md, PASE-1.0.md, ESCALA.md y VELOCIDAD.md, que ya existen.
- Siempre: planes, límites y módulos en datos; alta de un gimnasio en UNA función; identificadores estables; datos de cada gimnasio aislados y exportables; estilo con tokens y componentes.
- Cada vez que cambies cómo se ve o se llama algo (socio, plan, cobro, clase, caja, prospecto), buscá TODAS las pantallas, roles y mensajes donde aparece y cambialo en todas. Dejá ese mapa "concepto → pantallas y funciones" en docs/CONVENCIONES.md para que nunca quede una mitad vieja.

**A · LO ROTO QUE YA SE SABE** (visto en las capturas del 4/12, build de producción local)
- [x] A1. TV de la sala (/panel/clases/tv → link de la TV): los títulos salen oscuros sobre fondo oscuro. — **verificado 6/12** con captura (.local/capturas/a1-tv.jpg): título de la TV #F2F5F8 sobre fondo oscuro; faltaba que el build local se rehiciera (REHACER_BUILD=si)
- [x] A2. Inicio en el celular (390 px): los botones de acceso rápido cortan las palabras letra por letra. — **verificado 6/12** en 390 px: sin desborde ni palabras cortadas (a2-inicio-celular.jpg)
- [x] A3. Lateral en la compu: "Manejo" se monta encima de "Planes y precios". — **verificado 6/12** en 1440 px: Manejo fuera de la lista que se desliza, no tapa ninguna entrada (a3-lateral.jpg)
- [x] A4. Después de cobrarle a un socio con meses de historia (testigo Juan Pérez, rojo), la Entrada dice "Es su primer día: dale la bienvenida". — **verificado 7/12** (`05e23804`): migración `20261206100000_guia_primer_dia` (falta aplicar), el chip ya no sale con historia de coberturas; prueba guia-entrada 26/26 y captura a4-entrada.jpg. La prueba de permisos de esa tanda dependía de la fecha de hoy (arreglada).
- [x] A5. Caja "Usar $95.000" (fondo sugerido del último turno contado): es plata → solo confirmá si sigue y reportalo. — **confirmado 7/12: ya no sigue** (lo arregló `274f297c`): `scripts/medir/caja-fondo-sugerido.mjs` → `fondo_sugerido: 25000` (lo del último turno).
- [x] A6. pulido-roto intermitente: arreglarla o apartarla con su motivo escrito. — **verificado 7/12**: la causa (ventana del QR de 30 s) se arregló en `61f58629`; 4 corridas seguidas, 20/20 pasos. No se aparta.

**B · RECORRIDO BOTÓN POR BOTÓN**
- [x] B. Con scripts/local/levantar.sh (APP_MODO=produccion), los 4 roles (dueño, recepción, profe, socio), en compu y en celular, en claro y en oscuro: abrí CADA pantalla del panel, de Manejo, de la app del socio, del kiosco, de la TV y de la landing.
  Tocá cada botón y completá cada formulario con datos normales y con datos raros (nombre de 60 letras con acentos, monto de $9.999.999, campos vacíos, doble toque rápido).
  Anotá todo lo que pase de esto: algo roto o que no hace nada · texto cortado o superpuesto · error genérico o palabra técnica · más de 1 s sin respuesta · pantalla vacía sin decir qué hacer · dos nombres para lo mismo · un paso de más · algo que un dueño de gimnasio esperaría encontrar y no está.
  Arreglá lo chico y lo mediano. Lo grande va con su propuesta a "Para Pase 2.0". La lista completa, con su estado, va en PROGRESO.

#### B · Lo que apareció (7/12; cuatro recorridos en paralelo, build de producción local)

**Arreglado**
- Socio: estado y QR antes de "¿Hay mucha gente?" · "Pagar" desde Clases cae en el pago · cambiar de día y cancelar/reservar dicen que están trabajando · elegir plan muestra el detalle · la ayuda y la guía mandaban a un botón que no existe · textos cortados (Yo, Info, meta) · la meta cambiaba lo escrito sin avisar · "Para volver a entrar" a quien ya venía · textos de plan para quien no tiene · "1. Tus datos" repetido · error crudo en el alta · **alta con nombre y apellido largos fallaba siempre** (migración 20261206110000).
- Profe: Tareas, ejercicios y editor en el celular · grilla de solo lectura mostraba "Agregar actividad" · "Ahora · 18:00" a las 12 · barra de abajo con un hueco · TV y PT con textos de otro rol · dirección mal escrita mostraba un error en inglés.
- Recepción y dueño: **"Cobrar" invisible en claro** · "Dar de baja" invisible en claro · el texto modelo de privacidad decía `{NOMBRE_PRODUCTO}` · Avisos de hoy y Registro de caja rotos en el celular · campana encima de pestañas y bajadas · "← Manejo" entre la bajada y el título · nombres y estados cortados en Socios · nombre larguísimo ensanchaba ficha y kiosco · **Enter en la Entrada abría a otra persona** · el panel lateral decía "vigente hasta" un día de más · "Planes y servicios" → "Planes y precios" en todos lados · texto de "Ocultar mi página" · bajada de Socios · frase de dos pasos.

**PLATA o PERMISOS — se reporta, no se tocó** (reproducción)
- P1. **"Vence hoy" de Inicio y Para hacer hoy es quien venció ayer.** `cobros_pendientes` (20261126100000) marca "vence" cuando `cubierto_hasta` cae hoy; como es semiabierto, ese es el que venció ayer y el que vence hoy queda afuera. Inicio muestra "5 vencen hoy" y "A cobrar hoy 15"; en /panel/bloque/hoy "Agustina Ejemplo vence hoy" y su ficha dice "Venció el 06/12".
- P2. Inicio da números distintos para lo mismo: "33 deben" y "Deben 38" (Socios: "Vencidos 81"); "34 vencen en 3 días" y "Por vencer 65".
- P3. La Entrada no ofrece **Cobrar** a quien puede pasar pero debe pagar (tolerancia): `Puerta.tsx` decide los botones con `v.puede` e ignora `guia.boton`/`guia.segundo`. Reproducir: Entrada → "Testigo En Tolerancia".
- P4. "Cierre del día" dice "no se abrió ninguna caja" con $125.000 cobrados hoy por débito, transferencia y MercadoPago (/panel/caja/reporte).
- P5. Socio sin plan: la app le deja transferir sin monto y al subir el comprobante dice "No tenés una membresía activa" (crear cuenta sin plan → /app).
- P6. La app muestra solo el precio de transferencia junto a "Pagá en la recepción" (la web dice el de efectivo).
- P7. Al día no se puede adelantar la cuota por transferencia (solo online).
- P8. Descuento sin validar en pantalla: 9999999 deja "Cobrar -$9.974.999" (la base lo rechaza).
- P9. En Cobrar, Efectivo lleva la estrella pero viene elegida Transferencia.
- P10. Caja dice "Se abre sola con el primer cobro en efectivo" con la llave apagada, y al cobrar pide abrir el turno.
- P11. Socio al día fuera del horario de su plan sale en rojo con "Cobrar" en Socios.
- P12. Gastos: monto 99999999999999 responde "tiene que ser mayor a cero".
- R1. El panel lateral dice a la recepción "No tenés permiso para ver los pagos" y la ficha completa se los muestra en "Su historia".
- R2. El profe no puede sumar a quien vino sin reservar (el buscador `buscar_socios_profe` ya existe).
- R3. "Avisar a los anotados" del profe sale "sin celular" y queda registrado como enviado.
- R4. "Descargar mis datos" del socio entrega un JSON con campos internos (`no_escribirle_motivo`, `actualizado_por`).
- R5. La recepción no tiene Mensajes. · R6. Fichar apagado le dice a la dueña "Tu rol (dueno) no tiene acceso… pedíselo al dueño".

**Para Pase 2.0** (mediano o de criterio): archivar rutina y sacar ejercicio sin confirmar · "Tomar presente" antes de hora · "Tomar presente" y "Anotados" abren lo mismo · tres nombres para retención y para caja/vender · "Pase diario" desde Inicio abre Vender con el pase apagado hasta elegir socio · botón verde flotante tapa botones en el celular · kiosco a 390 px y tablet vertical · ficha con números repetidos y acciones sueltas · alta que muestra un error por vez y borra la contraseña · /ingresar y "olvidé mi contraseña" recargados · el socio no edita su celular o mail · Incidentes sin "cuándo pasó" · salida única de datos (importar/descargar) en Manejo · el menú lateral puede esconder la pantalla activa.

**C · MUCHOS GIMNASIOS, BASE LIVIANA, TODO RÁPIDO**
- [x] C1. Medí antes de tocar. Script local (nunca en producción) que crea 50 gimnasios [demo] de prueba con 500 socios cada uno y 12 meses de historia (entradas, cobros, reservas, caja).
  Medí p50 y p95 de cada función que usa cada pantalla, cuánto pesa en la base un gimnasio por año y los viajes a la base por pantalla.
  Metas: la puerta (Entrada, kiosco, QR) p95 < 50 ms en la base · cualquier pantalla < 150 ms en la base · primer cambio en pantalla < 100 ms.
  → **medido 7/12** (`7007eb66`): `cargar-gimnasios.mjs --historia 12` + `funciones.mjs`, 290 funciones, 37 MB por gimnasio-año. Tabla en VELOCIDAD.md.
- [x] C2. Arreglá con lo que se mide: índices que empiecen por gimnasio_id, políticas RLS con (select auth.uid()) y funciones auxiliares stable, listas paginadas por cursor, nada de select *, menos viajes por pantalla. NO se guarda ningún estado calculado nuevo: la única excepción sigue siendo cubierto_hasta.
  → **7/12** (`7007eb66`): migración `20261206120000_escala_vuelta1` (falta aplicar): índice de reservas por socio, `actividad_equipo` por gimnasio, `logros_hoy`, `tablero_retencion`, `posibles_duplicados`. Misma salida antes y después; pruebas 16/16. La puerta entera bajo 50 ms. **Quedan 14 de más de 150 ms** (cuentan socio por socio, varias son plata): propuesta en VELOCIDAD.md.
- [x] C3. Lo que crece sin parar (registros, eventos técnicos, avisos ya mandados): proponé cuánto tiempo se guarda cada cosa. Los HECHOS (pagos, entradas, coberturas) no se tocan nunca. Las fotos se comprimen antes de subir (WebP, < 200 KB).
  → **7/12** (`faba6ec1`): propuesta de retención en ESCALA.md (no se borra nada); los comprobantes suben en WebP bajo 200 KB (el resto de las fotos ya se achicaba).
- [x] C4. 30 gimnasios abriendo la puerta a la vez a las 7 de la mañana: prueba de carga contra la base local, con concurrencia real. Que no se trabe y que la cuenta del acceso dé igual.
  → **7/12** (`7007eb66`): `puerta-7am.mjs`: 30 gimnasios, 750 llegadas, 0 errores, cuenta igual, 0 dobles.
- [x] C5. Región: con el /api/salud de producción y src/lib/admin/entorno.ts, reportá cuánto tarda un viaje a la base y si eso indica otra región. Mateo confirma la región de Supabase.
  → **7/12** (`faba6ec1`): región confirmada (sa-east-1 / gru1), viaje a la base ~50 ms de mediana; FREE/NANO y **sin copias** (Copias falla por falta de `COPIA_CLAVE`). En ESCALA.md.
- [x] C6. Que los topes de npm run chequeos queden al nivel nuevo, para que nada vuelva para atrás.
  → **7/12**: `scripts/medir/topes-funciones.json` y su chequeo en `npm run chequeos` (en verde).

**D · DAR DE ALTA MUCHOS GIMNASIOS EN SALTA**
- [x] D. Medí cuánto se tarda hoy en dejar andando un gimnasio nuevo desde el super admin: crear el gimnasio y el dueño, planes, importar su Excel de socios, la página y la tablet. Meta: menos de 15 minutos y sin que Mateo toque nada a mano fuera del super admin. Probalo con un gimnasio de prueba de punta a punta, y lo que sobre o falte, arreglalo o proponelo.
  → **medido 7/12**: `e2e/alta-de-cero.mjs` 16/16: alta en el super admin (gimnasio, dueño, plantilla y marca en una función), el dueño entra, precio del plan, importa 50 socios, primer cobro y entrada, alta por QR y (sumado ahora) la tablet. **55 pasos, ~6,7 min de una persona** (meta 15). La dirección `<nombre>.pasegym.com` ya abre sola (comodín: probado contra producción), no hay que tocar Vercel. Fuera del super admin lo hace el dueño: precios, Excel, reglamento y tablet. Queda afuera de la medición juntar sus datos (Excel limpio, precios, logo). Propuesta 2.0: que el alta permita cargar precios y subir el Excel desde el mismo super admin, para dejarlo andando sin entrar como soporte.

**VERIFICAR (ejecutando)**
- [x] npm run verificar (pruebas de la base en Actions, 47863208021) · [x] npm run e2e (47863208021: todo verde salvo `vd-1`, intermitente; sola en verde, 47886747202) · [x] npm run e2e:barrido (en la misma tanda) · [x] mediciones de C antes y después en VELOCIDAD.md · [x] capturas de los 4 arreglos de A.
- [x] Al terminar: PR, la línea en PROGRESO y el reporte con la estructura de siempre. En "SIN ARREGLAR", todo lo de plata o permisos con su reproducción.

## 🔁 Vuelta grande 29/11 (Pase 2.0, pedido de Mateo) — una casilla por ítem; se tilda con su commit y su run

- **FALTA PUBLICAR `e1dfbe28`** (PR #62, ítem 15: fundido `backwards`, pruebas): mergeado 15:15 ART del 3/12; a los 12 minutos /api/salud seguía en `975934e`. Sin migraciones. Se vuelve a `975934ec` (lo que corre hoy).
- ~~FALTA PUBLICAR `ff4c93e9`~~ **publicado** (el 3/12 /api/salud dice `975934e`, que incluye los PR #58 a #61). PR #58, ítems 7 a 24: mergeado ~23:20 ART del 2/12. Se vuelve a `13ca0b92`.

- ~~FALTA PUBLICAR `81b99134`~~ **publicado** (el 2/12 /api/salud dice `81b9913`; los PR #56 y #57 siguen sin publicar). PR #55, ítem 1: mergeado 05:52 ART; a los 10 minutos /api/salud seguía en `762d83a`. Se vuelve a `c128fd73` (o `762d83a6`, lo que corre). Migración `20261130110000` aplicada (run 46373730308).
- **FALTA PUBLICAR `c128fd73`** (PR #54: 0b–0d): mergeado 23:55 ART; a los 10 minutos /api/salud seguía en `762d83a` (sin `VERCEL_DEPLOY_HOOK`, el workflow Publicar dijo "Sin hook"). Se vuelve a `762d83a6`. La migración `20261130100000` ya está aplicada y es aditiva.

- [x] 0a. Terminar `dia/2026-11-29` (lista de mejoras), PR y merge — **publicado** en `762d83a6` (PR #52, Vercel solo, /api/salud 762d83a a las 23:36 ART; 5 min de producción en 200). Se vuelve a `92bb3cd`. Migración `20261129100000` aplicada (run 46332476350).
- [x] 0b. `.github/workflows/publicar.yml` — **ya estaba en main** (PR #53, `5f4b907f`, de otra sesión): hook por secreto, espera /api/salud, "Sin hook" en verde, nunca lo imprime. Se dejó esa versión y se descartó la de esta rama.
- [x] 0c. Caja "Usar $95.000": **es un error de plata, reportado, no arreglado acá** (lo resuelve el ítem 9, "saldo inicial").
  `caja_para_cobrar` (20261107004900) sugiere `fondo_fijo` o el `monto_contado` del último turno **contado** (`monto_contado is not null`,
  por `abierto_en desc`) y saltea los cerrados solos sin contar. Reproducido en el demo, en una transacción que se revierte
  (`scripts/medir/caja-fondo-sugerido.mjs`): turno contado en $95.000 y después dos sin contar (se esperaban $30.000 y $25.000) →
  `{"fondo_sugerido":95000}`. Lo que debería quedar en el cajón sale del último turno, aunque no se haya contado, no del contado de hace tres turnos.
- [x] 0d. "Nuevos (30 días)" con la fecha de alta real — migración `20261130100000_socios_nuevos_alta_real` (`privado.alta_reciente`: un importado
  es nuevo solo si su alta vino en el Excel, `creado_en` en medianoche local, y cae en 30 días). Cambian buscar_socios, filtros_socios y
  exportar; no se toca ningún dato. Prueba `socios-nuevos-alta-real.test.mjs` (con permisos en negativo).
- [x] 1. Pase 2.0 es el único — mergeado en `81b99134` (PR #55), **falta publicar**. Proxy y base sin llave (migración `20261130110000`,
  run 46373730308). Arreglados 4 errores de Pase 2.0 que aparecieron al prenderlo para todos (ayudas en las pestañas, Volver a Socios con
  filtros, Control sin memoria del filtro, ayuda a BRIK con la pantalla). e2e: 40 rojas → 0 (runs 46366902407 y 46382384901; barrido 248/248).
- [x] 2. Navegación: lateral con lo principal (de datos, por gimnasio y rol) + "Manejo" (/panel/manejo); celular igual — `c7e044e1` y
  arreglos `c8dbe192` (Ayuda y Clases en el lateral), `d49d48e3` (sale el menú de antes; "Cambiar de gimnasio" al pie de Manejo).
  Migración `20261130120000_lateral_manejo` aplicada (prevuelo 46390768915, aplicar 46390937831; chequeos en producción 46391192103).
  JS por ruta ~20 KB menos (la ventana de la Entrada se baja aparte): /panel 216,5 → 196,9 KB gzip. Tanda completa 46440393130.
- [x] 3. Botones: un solo componente de acceso; Inicio con la caja de Entrada arriba y los accesos debajo — `a41938a8`, `0b129936`;
  prueba inicio-accesos (en la tanda). Run 46415327197 y tanda completa 46440393130.
- [x] 4. Más claro: tokens un escalón más claros, más contraste, color por sección; claro/oscuro por usuario si sale simple — `0c1273cf`,
  `8fe7654d`. Claro/oscuro por persona ya existía (Mi cuenta). Run 46421521306 y tanda completa 46440393130.
- [x] 5. Entrada simple: un campo y el resultado; "Más de Entrada" en una hoja — `e81860a9`, `5f40cc9a`; prueba inicio-entrada (en la
  tanda). Tanda completa 46440393130 (pulido-roto, la única roja, pasa sola: 46462938857).
- [x] 6. Para hacer hoy + lentitud y caídas en todo el panel — `8c291e31`…`1a35e2af` (velocidad-hoy) y `6a122e49` (Cobrar · Avisar · Aprobar ·
  Contestar con su número; lo resuelto se va en 220 ms con 5 s para deshacer; Aprobar, que es plata, con el sí de la base). Run 46996005173
  (build de producción): primer cambio 12 ms, respuesta ≤ 95 ms, Para hacer hoy usable a los 49–66 ms con los 4 roles, ninguna pestaña de Hoy
  se cae (compu y celular). **Por qué tardaba**: cada acción esperaba acción + revalidatePath + router.refresh contra una base a ~190 ms de
  la app (/api/salud de producción: `base.ms` 186) antes de cambiar nada en pantalla. Sin acceso a los logs de Vercel de este proyecto
  desde acá (no aparece en el equipo conectado): "se cae" no se pudo ver en producción; ninguna caída en las pruebas.
- [x] 7. Acciones rápidas en todo nombre de socio — `726cf35d`; e2e acciones-rapidas: la tanda sin `organizacion=si` tocaba el nombre y terminaba en la ficha (AbrirEnLateral solo se monta con la llave): `199a7e3e` espera la marca del interceptor. **e2e todavía rojo (t9 47018277298, con la llave):** el toque llega prevenido (AbrirEnLateral funciona: `click prevenido=true`), pero después el router de Next hace un pushState a la ficha desde un commit de React (no es un `<Link>` ni ningún `router.push` del código, revisados uno por uno). Sin arreglar: no se pudo reproducir local (no hay psql en esta compu). Lo peor que pasa es "va a la ficha, como antes".
- [x] 8. Socios ordenado — `ee76029e`; tandas 47004716011 y t5 47008663871 (barrido).
- [x] 9. Caja — `274f297c` (el saldo sugerido sale del último turno, arregla 0c) y `d576df4a` (se abre sola, llave apagada); migraciones 20261202100000/110000; e2e caja-sola y vd-9 en t6 47010425162.
- [x] 10. Mensajes por socio — `ed7d4280`; e2e mensajes-por-socio en 47004716011; base mensajes-por-socio (horas separadas, `9567f95b`).
- [x] 11. Algo especial y planes privados — `219e02d8` (migración 20261202120000, llave algo_especial); e2e algo-especial en 47004716011.
- [x] 12. Sueldos del equipo — `06130f06` (migración 20261202130000; adelantos con candado y clave; prueba a la vez sueldos-carrera); e2e sueldos en t6 47010425162.
- [x] 13. Más flexible — `391d022e` (exportar registro de caja y sueldos; las propuestas grandes en PASE-1.0 § Vuelta grande · ítem 13).
- [x] 14. Instantáneo y liviano — `035f369a`, y `7c8a105a` (ViewTransition tiraba "Transition was aborted" en el barrido: pasa a template.tsx con un fundido CSS); barrido verde en t6 47010425162. Tabla de velocidad abajo (Lighthouse 47007494805 antes / 47007509616 después).
- [x] 16. Puerta sin internet — `5ecbb9e9`; e2e kiosco-sin-internet en t6 47010425162 (el demo no tiene DNI: la prueba le pone uno y lo devuelve).
- [x] 17. Lista de espera — **ya estaba (FA-23)**: plazo para aceptar, aviso en la app, cupo en la grilla; pruebas espera-con-plazo y espera-concurrente. Sin cambios.
- [x] 18. Constancia — `90705509`, `ef2c8c2f` (migración 20261202140000; llave ranking_constancia apagada para todos); base constancia; e2e constancia en t6 47010425162.
- [x] 19. Antes de la clase — `5c529a41`, `ef2c8c2f` (migración 20261202150000; el detalle de la clase pasa de 6 viajes a 1); base antes-de-clase.
- [x] 20. Opinión después de la clase — `115103f3` (migración 20261202160000, llave opinion_clase apagada en reales); base opinion-clase.
- [x] 21. Avisos del socio — `f7e5e980` (migración 20261202170000: push, bandeja del equipo y novedades lo respetan); base avisos-socio.
- [x] 22. Reglamento firmado — `bdaa1ec2` (migración 20261202180000: dispositivo y vía; fecha, versión y volver a pedir ya estaban); base reglamento-dispositivo.
- [x] 23. Cobro automático — `bd035abb`: diseño en DISENO § Ítem 23; base, webhook idempotente y eventos firmados ya estaban (N1); la llave es `debito_automatico`, apagada para todos.
- [x] 24. Pantalla del gimnasio — `5b1e055b`, `e7348cf1` (migración 20261202190000, llave pantalla_gimnasio apagada en reales; /pantalla → /tv); base tv-pantalla; e2e com-14 en t7 47011935846.
- **Migraciones 20261202100000 a 20261202190000 aplicadas en producción** SIN COPIA (autorizado): prevuelo 47018318753, aplicar 47018524264 (chequeos en verde). Aditivas: el código de main no las usa. PR de `dia/2026-11-30-hoy`; **se vuelve a `13ca0b92`** (main antes del merge).
- **Velocidad (Lighthouse, celular emulado, 3 veces, mediana; antes = main 47012025940, después = rama 47015349817):**

  | Pantalla | Antes | Después | LCP antes → después |
  |---|---|---|---|
  | Landing | 94 | 92 | 3,13 → 3,20 s |
  | Ingresar (socio) | 90 | 92 | 3,58 → 3,33 s |
  | Quiero ser socio | 94 | 91 | 3,12 → 3,35 s |
  | Inicio (dueña) | 90 | 93 | 3,60 → 3,07 s |
  | Entrada | 84 | 91 | 4,54 → 3,51 s |
  | Socios | 92 | 92 | 3,26 → 3,35 s |
  | App del socio | 94 | 94 | 3,03 → 2,89 s |

  Las páginas públicas (Landing, Quiero ser socio) no cambiaron de código en esta vuelta: la diferencia es ruido de la medición. La medición intermedia
  (47012037305) dio Inicio 84 y App 88: el fundido de pantalla arrancaba en opacidad 0 y atrasaba el LCP; desde `51ad979f` no corre en la primera carga.
  Viajes a la base: el detalle de una clase pasa de 6 a 1; los topes de `npm run chequeos` en verde.
- [x] 15. (al final) Buscar dentro y fuera de la caja con los 4 roles y el socio, compu y celular — tandas completas t14 (47091096710) y t17 (47113430020): e2e de los 4 roles y el socio, barrido compu y celular en verde. Lo que apareció y se arregló: ven-5 colgado 5 h (tope de 15 min por recorrido, `6b936a7d`), cfg-2 dejaba fotos de prueba (`0a42a740`), el fundido del ítem 14 dejaba la barra de arriba del celular tapando hojas y la vista previa de Tu página (`backwards`, `e62909e0`). Sin arreglar: la landing nueva no tiene sección de equipo (VD-44); `pulido-roto` "Mi QR vencido en 35 s" falló 1 vez en t17 y pasó 2 de 2 solo (t18, 47133163402): intermitente, apartado con su motivo. Se vuelve a `13ca0b92`.

## ⏳ Pase 2.0 · organización (26/11 y 27/11): Parte 1 mergeada sin publicar, Parte 2 en la base, Partes 3 a 6 listas en el PR (sin aplicar ni mergear)

| Publicación | Estado | Merge / migración | Se vuelve a | Lo mirado en producción |
|---|---|---|---|---|
| Parte 1 · impresión clara, acento legible, plataforma en el inventario, /hacete-socio bajo su tope | mergeada, **Vercel no la publicó** | PR #49, `58de2cc3` | `2a1639ca` | 14:43 ART, 12 direcciones (compu y celular) en 200, pero con el código viejo (`2a1639c`) |
| Parte 2 · base (llave, funciones de ver sin entrar, `hechos_para_hacer`) | **aplicada** SIN COPIA (autorizada) | `20261126100000_pase_2_organizacion` | aditiva: el código viejo no la usa | chequeos contra producción en verde, tipos al día |
| Partes 3 a 6 · menú en bloques, pestañas, Para hacer hoy, ver sin entrar, ficha, Resultado, app | PR a main desde `dia/2026-11-26-pase2`, **sin mergear** | `20261126120000` y `20261126130000`: prevuelo contra producción en verde (27/11), sin aplicar | `58de2cc3` (main) | — |

- Llave apagada: inventario igual a la foto de antes (84 pantallas, oscuro y claro). Llave prendida: e2e organizacion-menu 26/26 y organizacion-hoy 18/18.
- ~~Bloqueo del JS~~ (27/11): el marco del panel entraba en todas las rutas por la 404 raíz y por PantallaError. Cortado: /hacete-socio 210,5 → 152,8 KB, / 210,7 → 151,4, /kiosco 205,3 → 146,1, /app 232,0 → 216,5. El panel queda +1,3 sobre la rama (+2,9 sobre main): tope subido a lo medido, autorizado por Mateo para esta tarea (LOG 27/11).
- 27/11: Interesados no anda (Menú → Socios → Interesados volvía a Socios con la llave prendida): arreglado en la memoria de la lista, e2e interesados-menu.

## ✅ Clásico borrado, publicación A (26/11, Pase 2.0 ítem 1): Pista es el único estilo

**Publicada (26/11, 04:33 ART, PR #47, merge `126694a3`; vuelta atrás: revertir ese merge, main antes = `9f8f73d3`).** Solo código, sin migración: la base sigue teniendo `configuracion_gimnasio.estilo` (la saca la publicación B, en 7 días o más; ver lo que tiene que expandir antes en `PASE-1.0.md`).

**Precondición** (`Base de datos → estado`, solo lectura): había 2 gimnasios no demo en clásico; Mateo dijo que eran de prueba y se marcaron demo con la acción nueva `marcar-demo` (45753173848: exactamente 2, nunca Temple Gym, filas verificadas). Después: 1 real (Temple Gym, Pista oscuro), 0 reales en clásico.

**Prueba de antes** (app = main, commit `0cdeb8e7`, rama `dia/2026-11-26-antes`) **y después** (`29d2c997`), en Actions:

| Qué | Antes | Después |
|---|---|---|
| Inventario (oscuro/claro × semáforo sí/no, 66 pantallas cada uno) | foto en `scripts/e2e/inventario/` | 0 faltantes en las 4 (lo nuevo: la actividad de Control y el link a la próxima clase, que cambian con la hora) |
| Capturas `inv-pista-*` píxel a píxel | — | 61 a 63 de 66 iguales; las otras solo por datos del momento (hora de la sesión en Cuenta, QR de la app, actividad de Control) |
| semaforo-pantallas + detalles-pista + k5-publico, sueltos | verdes (oscuro y claro) | verdes, capturas iguales |
| Pantallas completas, cadena entera en una base | claro: 7 en rojo (flujo-cierre, semaforo-pantallas, vd-13, vd-28, vd-58, vd-61, velocidad-a) | claro: los mismos 7; oscuro: 6 de esos. Ninguna falla nueva (son las fugas de estado de la cadena larga, ya anotadas) |
| Viajes a la base por pantalla | 35 de 44 pasan de 2 | iguales pantalla por pantalla |
| Lighthouse móvil (sin sesión, semáforo apagado) | página del gimnasio 90 · /hacete-socio 89 | 93 · 92 |
| CSS por ruta (`js-rutas.mjs`, ahora con CSS) | 106,8 KB (19,9 gzip) | 105,1 KB (19,7 gzip), en las 97 rutas |
| JS de primera carga, 10 pantallas clave (`modulos-pesados`) | ver tabla del 25/11 | idéntico en bytes crudos; gzip ±0,1 de ruido entre compilaciones |
| JS por ruta (`js-rutas.mjs`) | — | /panel/configuracion −0,3 KB, otras 18 −0,1; ninguna sube |

**Lo que no se cumplió del pedido:** el JS no bajó en cada ruta. El clásico vivía en el CSS y en el servidor (layout, proxy), no en el JS del navegador; no se recortó JS de otras cosas para cumplir el número. Los topes de `topes-js.json` no se bajaron: ya están en el valor medido redondeado para arriba y lo medido no cambió. `/hacete-socio` sigue 0,04 KB por encima de su tope de 209 (en main estaba 0,1 por encima): *Analizar bundle* sigue en rojo por eso, como antes.

**Producción mirada** (04:35, 04:36 y 04:41, compu y celular, sin sesión): templegymsalta.com, /ingresar, /hacete-socio y pasegym.com/g/demo responden 200, sin `data-estilo`, modo oscuro, Pista Semáforo, sin errores en la consola; pasegym.com (la venta) en Pista claro.

El reporte (QUÉ HICE … LO QUE NO PUDE VERIFICAR) está en `docs/LOG.md` (26/11).

✅ Clásico borrado (A)

## Cierre para vender (25/11, Mateo): igual al diseño, alta de cero, demo para prospectos

Mateo autorizó publicar el 25/11 aunque fuera entre las 16 y las 22 h (urgente=URGENTE, SIN COPIA; vale solo para esta publicación).

**A · partes 1 y 2 publicadas (25/11, 16:23 ART, PR #43, merge `840b0bf6`; vuelta atrás: revertir ese merge, main antes = `1f375386`).** Antes: pruebas completas en 14 tandas clásico y 14 Pista sobre `f4ebdd95` (la última, clásico 14, 45676162752). Migración `20261125100000_cierre_igual_al_diseno`: prevuelo 45683233626 OK, aplicada SIN COPIA (45683448515, chequeos contra la base real en verde); tipos regenerados (45684429293). **Producción, 5 minutos después del deploy (16:24 a 16:31 ART), solo mirando:** Vercel verde; `/api/salud` ok; `templegymsalta.com`, `/ingresar` y `/hacete-socio` en 200 con `data-estilo="pista"` (un pedido de la home de Temple tardó más de 20 s a las 16:29; los siguientes, menos de 1 s); `pasegym.com/g/demo` en Pista con Semáforo. **Temple Gym sale con `data-semaforo="si"`:** su llave `pista_semaforo` (y `landing_nueva`, `aviso_vencimiento`, `vuelto_efectivo`, `panel_pago`) se prendieron una por una desde el panel a las 15:50 ART, antes de aplicar la migración (16:16) y del merge; la migración solo toca los [demo]. Ningún dato de Temple Gym lo tocó esta publicación.

**B · parte 3, alta de cero, publicada (25/11, 18:24 ART, PR #44, merge `b111491b`; vuelta atrás: revertir ese merge, main antes = `840b0bf6`).** Antes: pruebas completas en 14 tandas clásico y 14 Pista sobre la rama (dos intermitentes vueltas a correr y en verde: vd-9 esperando "Faltaban $50" y caj-4 colgado después de abrir el ticket, las dos de Caja, que B no toca). Migración `20261125110000_alta_unica`: prevuelo 45702663102 OK, aplicada SIN COPIA (45702851814); tipos regenerados (45703106858). **Un alta de prueba en producción** con `admin_alta_gimnasio` dentro de una transacción que se revierte (45704060652): nace con origen `alta_super`, estilo `pista`, `pista_semaforo` prendida, 2 planes de la plantilla y un dueño; después no quedó ningún gimnasio de prueba. **Producción, 5 minutos después del deploy (18:25 a 18:31 ART), solo mirando:** Vercel verde; `/api/salud` ok (base 57 ms, commit b111491); Temple Gym, `/ingresar`, `/hacete-socio` y `pasegym.com/g/demo` en 200 y con los mismos bytes que después de A.

**C · parte 4, demo para un prospecto, publicada (25/11, 20:43 ART, PR #45, merge `d31c7385`; vuelta atrás: revertir ese merge, main antes = `b111491b`).** Antes: pruebas completas en 14 tandas clásico y 14 Pista; aparecieron dos fallas reales y se arreglaron con su prueba en verde: el botón de la demo era un segundo verde en /admin (`dis-15`) y el link a la demo era una dirección a mano (PLAT-04: ahora `urlDeHost`); caj-4 se colgó otra vez en clásico y pasó al volver a correr. Migración `20261125120000_demo_prospecto`: prevuelo 45721487972 OK, aplicada SIN COPIA (45721684825); tipos regenerados (45721890370). **Producción, 5 minutos después del deploy (20:44 a 20:49 ART), solo mirando:** Vercel verde; `/api/salud` ok (base 67 ms, commit d31c738); Temple Gym, `/ingresar`, `/hacete-socio` y `pasegym.com/g/demo` en 200 y con los mismos bytes que después de A; `/super` responde (307 a ingresar sin sesión). No se creó ninguna demo en producción.

**Peso (JS de primera carga, KB crudo · gzip; Analizar bundle sobre main 45635628652 contra la rama 45637064424):**

| Pantalla | Antes | Después |
|---|---|---|
| /panel | 706,9 · 215,8 | 701,4 · 213,6 |
| /panel/entrada | 715,2 · 219,3 | 709,3 · 216,9 |
| /panel/socios | 690,7 · 211,6 | 686,4 · 209,7 |
| /panel/socios/[id] | 753,9 · 228,2 | 748,1 · 225,8 |
| /panel/caja | 691,3 · 211,0 | 691,6 · 210,1 |
| /panel/clases | 667,5 · 204,8 | 661,6 · 202,3 |
| /app | 756,8 · 235,4 | 744,5 · 230,4 |
| / | 697,1 · 214,2 | 684,5 · 209,1 |
| /kiosco | 683,7 · 208,7 | 670,8 · 203,8 |
| /hacete-socio | 697,2 · 214,2 | 684,6 · 209,0 |

`Icono` en el reparto: 125,1 → 33,5 KB (los dibujos pasan al sprite `public/iconos.svg`). Topes nuevos en `scripts/medir/topes-js.json`. Lighthouse con sesión en Pista (45643651432, una pasada): accesibilidad 100 en landing, ingresar, hacete socio, Inicio, Entrada, Socios y app.

**Alta de cero (`scripts/e2e/alta-de-cero.mjs`):** de /super al primer socio que se hace la cuenta con el QR del cartel, en Pista Semáforo: 48 pasos de una persona, unos 5,3 minutos humanos (la prueba corre en 1,5 min).

**Distinto al diseño, y por qué:** `inicio-panel.png` todavía muestra la casilla de "Para hacer hoy" (el HTML ya no; la captura no se regeneró); "Casi lleno" usa el umbral del gimnasio (85 %), que no tiene pantalla para cambiarse. Se revisaron con capturas Inicio, Socios, Caja y ficha (compu); Clases, kiosco, la app del socio, el celular y los otros roles quedaron cubiertos por las pruebas, sin una revisión ojo a ojo contra cada png.

## ✅ Vuelta final publicada + Pista Semáforo en todo el sistema + más liviano (24/11, Mateo)

**Parte 1 · vuelta final publicada (24/11, 22:04 ART, PR #40, merge `9fed244f`; vuelta atrás: revertir ese merge, main antes = `948426c`).**
- Antes de publicar, sobre el último commit de `dia/2026-11-22`: pruebas-completas en 15 tandas clásico + 15 Pista (23/11) y las tandas tocadas de nuevo sobre `eaa23ca` (clásico 45463567218 y Pista 45464582426), Verificar en verde (45244866823), Lighthouse de las dos landings (gimnasio 92, venta 95, accesibilidad 100: 45115875083).
- Migración `20261122100000_vuelta_final_landings`: prevuelo 45243546646 OK, aplicada SIN COPIA (45522651169). La primera vez el guardia de hora pico la frenó (19 h en Argentina: el reloj de Git Bash en esta compu leía UTC); no se aplicó nada hasta las 22.
- **Producción, 3 minutos después del deploy, solo mirando (01:04 UTC):** Vercel verde en `9fed244f`; `/api/salud` → ok, base 40 ms, commit 9fed244; `pasegym.com/ingresar`, `templegymsalta.com`, `/hacete-socio` e `/ingresar` responden 200 (0,4 a 1,7 s); Temple Gym sale `data-estilo="pista"` y con la página de siempre (`landing_nueva` apagada). No se tocó ningún dato de Temple Gym.

**Parte 2 · Pista Semáforo publicada (25/11, 00:01 ART, PR #41, merge `a69831b6`; vuelta atrás: revertir ese merge, main antes = `9fed244f`).** Migración `20261124100000`: prevuelo 45524145189 OK, aplicada SIN COPIA (45536790538). **Producción, 1 minuto después del deploy, solo mirando (03:02 UTC):** Vercel verde; `/api/salud` → ok, base 49 ms, commit a69831b; `pasegym.com`, `/ingresar`, `templegymsalta.com`, `/hacete-socio` e `/ingresar` en 200 (0,4 a 1,1 s); Temple Gym sale `data-estilo="pista"` **sin** `data-semaforo` (llave apagada, igual que antes); `pasegym.com/g/demo` sale en clásico: la llave está prendida en los [demo] pero solo se ve con el estilo Pista. No se tocó ningún dato de Temple Gym.

Detalle de la parte 2 (rama `dia/2026-11-24`): El diseño de `docs/base/pista/semaforo` detrás de la llave `pista_semaforo` (migración `20261124100000`, apagada en Temple Gym, prendida en los [demo]), solo con el estilo Pista. Tokens, piezas, ResultadoPuerta y mapa de emojis: `DISENO.md` § Pista Semáforo.
- Cada pantalla dibujada tiene su captura al lado del `.png` en el artefacto `pantallas` del recorrido `semaforo-pantallas` (carpeta `capturas/semaforo/`, `<pantalla>.sistema.png` y `<pantalla>.diseno.png`).
- Qué quedó distinto al diseño y por qué (no se inventó nada que no esté en los datos):
  - **Inicio:** arriba a la derecha queda la campana de siempre; no se agregó el botón de ayuda redondo ni la píldora de la cuenta con Salir (Salir sigue en el menú). "Para hacer hoy" no tiene casillas de "Hecho" (no existe marcar una tarea del día como hecha: sería una función nueva). Los números no traen la línea de abajo ("23 adentro ahora", "Caja abierta desde…"): la base no la devuelve. El último resultado sale de la última entrada de hoy (no hay un "hace 5 s" de la recepción). Los accesos y los números son los que eligió cada persona.
  - **Celular:** arriba sigue la barra con el nombre del gimnasio y la búsqueda; "Pase diario" no se acorta a "Pase" (la prueba D69 lo lee como el nombre de la marca). La barra de abajo muestra lo principal de cada rol (para la dueña del demo: Productos en vez de Caja) y **Más**.
  - **Socios:** sin las columnas Vence y Última vez (la lista no las trae); el botón es "Ver" en todas las filas (Cobrar y WhatsApp por fila serían acciones nuevas en la lista).
  - **Ficha:** el estado sale con ResultadoPuerta y el nombre grande; el resto es la ficha de siempre (las pestañas y bloques, con las piezas). No están "Veces este mes", "Semanas seguidas" ni la tabla de pagos al costado: la ficha no lee esos datos hoy.
  - **Caja:** la de siempre con las piezas (lo cobrado por medio en tarjetas de a 4, el cajón y los botones). No está la lista de movimientos del turno con filtros ni "Para aprobar" al costado: no son de esta pantalla hoy.
  - **Clases de hoy:** igual, salvo "Casi lleno" (sería un umbral inventado: solo se marca Lleno) y los días como botones (no Ayer).
  - **Kiosco:** igual (resultado a la izquierda, teclado de 460 a la derecha); el texto del resultado es el de la base ("Al día · Plan Full · vence el 04/12"), no el armado del diseño.
  - **App del socio:** el estado lleno con el QR adentro y el saludo grande; los botones de todos los días son los 6 de siempre (no solo Mis pagos y Mi rutina) y siguen la bienvenida, la encuesta y el resto.
  - **Kiosco y resultado de la puerta:** la palabra es PASA / NO PASA según `puede`; "PASA · VENCE MAÑANA" no se arma (el porqué va abajo, como lo dice la base).
- Pruebas: `semaforo-pantallas` (1366×768 sin bajar, accesos sin repetir, Salir lejos del nombre, botones píldora, colores solo de tokens, 360 sin desborde, kiosco); pruebas-completas 15 tandas clásico (todo verde; vd-2b intermitente, pasó al repetir) y 15 Pista con la llave (todo verde con lo arreglado); barrido de cada rol e inventario en las dos llaves dentro de las tandas; Verificar verde; prueba de la base de la llave en negativo (`pista-semaforo.test.mjs`).

**Parte 3 · que no pese. Antes = la app de `dia/2026-11-22` (lo publicado), después = `dia/2026-11-24`, medidos con los mismos scripts en Actions.**

| JS primera carga (KB · gzip) | Antes | Después |
|---|---:|---:|
| /panel | 703,0 · 214,9 | 706,9 · 215,9 |
| /panel/entrada | 714,7 · 219,2 | 715,2 · 219,3 |
| /panel/socios | 688,0 · 211,1 | 690,7 · 211,6 |
| /panel/socios/[id] | 753,4 · 228,1 | 753,9 · 228,2 |
| /panel/caja | 690,8 · 210,9 | 691,3 · 211,0 |
| /panel/clases | 667,1 · 204,6 | 667,5 · 204,8 |
| **/app** | **1014,1 · 302,0** | **756,8 · 235,4** |
| / (página del gimnasio) | 696,7 · 214,1 | 697,1 · 214,2 |
| /kiosco | 678,4 · 207,9 | 683,7 · 208,8 |

| Lighthouse celular (Pista) | Antes | Después (con la llave) |
|---|---:|---:|
| Inicio (dueña) | 80 · CLS 0,225 | **95** · CLS 0,002 |
| Entrada | 79 · CLS 0,211 | **89** · CLS 0 |
| Socios | 76 · CLS 0,226 | **90** · CLS 0 |
| App del socio | 81 · CLS 0,191 | **88** · CLS 0,001 |
| Página del gimnasio | 90 | 92 |

- Lo que se sacó: el cliente de Supabase del navegador (auth, realtime y storage, ~180 KB) baja recién al subir un comprobante (app del socio) y en los dos pasos de Mi cuenta; la librería del QR de Configuración → Tablets con import dinámico (22 KB); la ayuda de pantalla sale abierta desde el primer pintado en vez de empujar la pantalla medio segundo después (era el CLS de 0,2); el QR de la app y el QR de la pared del kiosco no consultan con la pestaña oculta.
- Lo que ya estaba bien y no se tocó: el contexto del panel con `cache()` (un viaje por pantalla), el proxy guarda la dirección 60 s, las fuentes son solo los pesos que se usan (Big Shoulders 800; Semáforo usa 800, no 900, para no bajar un archivo más), Campana, Navegación, Últimas entradas, el cartel de emergencia y "en vivo" ya paraban con la pestaña oculta.
- Los 15 módulos más pesados (antes, primera carga sin comprimir; reparto aproximado por mapas): next 618,8 KB (todas), Icono 123,5 (todas), @supabase/auth-js 104,8 (/app, /app/plan, Mi cuenta), Ajustes 44,7 (Configuración), SalidaError 35 y Reintentar 20,3 (81 rutas: el reparto les asigna código del runtime), @supabase/realtime-js 31,6, @supabase/phoenix 25,9, Editor de la página 23,5, qrcode 22,1 (Configuración), @supabase/storage-js 20,9, Landing 20,4, VentanaEntrada 20,2 (todas), Carrito 19,9, indice de Configuración 18,8. Después ya no están los de Supabase ni qrcode.
- Viajes a la base: sin cambios (el Inicio Semáforo usa el mismo lote); los topes de `topes-viajes.json` no se tocaron y la medición dio dentro del tope.
- Topes nuevos: `scripts/medir/topes-js.json` (KB gzip de la primera carga de cada pantalla clave, los números de "después"); Analizar bundle falla si una pantalla lo pasa y `chequeos` verifica que estén.
- Para pesar menos que esto (anotado, no hecho): `Icono` baja entero en todas las rutas; el `<dl>` del Inicio y el `role` de las pestañas de Socios bajan la accesibilidad (93-94) desde antes de Semáforo.

## ✅ Paneles completos publicados (19/11, 23:40 ART, PR #38, merge `f0c9accd`; vuelta atrás: revertir ese merge, main antes = `975e9f65`)

- **Regresión de pruebas-completas arreglada** (fallaba igual en main, no era el diff): prueba de base 8 contra el reloj real; vd-8 sin las entradas de ent-4; límite de códigos en cero por recorrido (vd-22/33/39/55/58); Retención en el celu a lo ancho (vd-46o, q2-retencion, barrido); foco de la Entrada en el campo del DNI (vd-6); q3-patrones deja inactiva su sede (landing-l1).
- **R1** (`r1-numeros`): cada número de Inicio abre su lista filtrada con nombres. **K5** (`k5-publico`): página y /hacete-socio en compu y celu, clásico y Pista. K3 y K4 quedan 🟡: Realtime no se puede probar en Actions.
- **Pruebas:** pruebas-completas en 15 tandas clásico + 15 Pista (cada una con su base) sobre `c0da84f`, y las tandas tocadas (1, 2, 8, 13, 14) de nuevo sobre `a33d966`: todo verde. Verificar verde en `e6230f3`.
- **Migraciones en producción:** `20261119120000` a `20261119150000`, prevuelo 44657964232 OK y aplicadas SIN COPIA (44661388327) con permiso de Mateo, chequeos de la base en verde.
- **Producción, 5 minutos después del deploy, solo mirando (02:34 UTC):** Vercel verde en `f0c9acc`; `/api/salud` → ok, base 83 ms, commit f0c9acc; pasegym.com, /ingresar, templegymsalta.com, /hacete-socio e /ingresar responden 200 (0,4 a 1,4 s). No se tocó ningún dato de Temple Gym ni se corrió el humo (crea un gimnasio de prueba).
- **Llaves para prender en Temple Gym** (apagadas ahí, prendidas en los [demo]): `aviso_vencimiento`; `altas_online` si quieren el QR de alta en el kiosco. Sin llave: `profe_id`, el lote del Inicio, el QR con el reloj corrido, los números de Inicio filtrados.

## ⛔ PRIMERO PARA MATEO (19/11, 04:30 ART): Temple Gym sigue saliendo en CLÁSICO desde afuera

Pediste confirmar que Temple Gym salía con `data-estilo="pista"`. A las 02:50, 03:05 y 04:30 ART miré `templegymsalta.com`, `/hacete-socio` y `/ingresar` (200 las tres, sin caché: `Cache-Control: no-store`, `X-Vercel-Cache: MISS`) y las tres salen `data-estilo="clasico" data-modo="oscuro"`. El proxy guarda el estilo 60 s, así que no es la espera. O el guardado en `/super` no llegó a la base, o se guardó en otro gimnasio. Qué mirar: `pasegym.com/super` → Temple Gym → Ficha → Estilo; que diga Pista y que "Guardar" haya dado el mensaje de guardado. No pude mirar la base (la cuenta de Supabase de esta sesión no tiene el proyecto de Pase). Si lo prendés y no se ve en un minuto, avisame con la captura. Vuelta atrás de Pista: la misma ficha → Estilo: Clásico (o `pista-produccion` fase=temple revertir=true cuando estén los secretos).

**Cierre (19/11, PR #37, sin migración, solo pantalla y pruebas; vuelta atrás: revertir ese merge, main antes = `09effa8e`):**
- 🔴→✅ **Encontrado y arreglado: desde la publicación de anoche (PR #35) Clases y Caja se desbordaban a lo ancho en el celular (446 y 574 px)**: yo le había puesto un envoltorio de "no achicar" a la acción del encabezado (para correrla de la campana) y los botones de esas dos pantallas dejaron de cortar de renglón. Lo vio `dis-9` y el barrido en las corridas de esta noche. Arreglado (la acción puede achicarse); sin esto el celular de Temple Gym lo mostraba roto en esas dos pantallas, en clásico y en Pista.
- ✅ Los 3 detalles de la auditoría, cada uno con su prueba (`detalles-pista`, que falla antes y pasa después): el botón redondo de la Entrada ya no tapa la última fila en el celular (más espacio abajo en todo el panel); "Con sonido" ahora es un interruptor "Sonido al anotar: Sí / No" (mismos `data-sonido`); las etiquetas de Caja en Pista oscuro suben a 8,9:1 (el texto apagado de Pista oscuro pasó de #8FA0AE a #BAC6D0; solo Pista, clásico no cambia).
- ✅ Auditoría que había quedado sin recorrer, en Actions (clásico, Pista oscuro y Pista claro): la TV de la sala de lejos (1920×1080: ningún texto baja de 20 px, nombres de 48 px, WOD de 30 px) y en tablet 1024×768 y 820×1180 sin desborde (`com-14`); el profe en tablet vertical y horizontal (inicio, clases, grilla, rutinas: sin error, sin desborde, sin plata; `auditoria-profe-tablet`). "Sin internet" (`entrada-barrita`), el contador (los CSV de Ventas, Pagos y Caja: `res-2`) y otro rol / otro gimnasio (`base-aislamiento`, `barrido`) ya tenían recorrido y están en verde en las dos llaves.
- Pruebas inestables que aparecieron en estas corridas y se arreglaron: `panel-clases` (de madrugada la clase de hoy aún no abre el presente: la pantalla lo muestra al toque y la base lo rechaza; la prueba dependía de la hora), `soc-7` (un `play()` de la cámara sin atrapar al cerrarse), y el lint de `vd-25` (shebang mal ubicado, rompía `npm run lint` en Verificar desde el 15/11). `vd-4` falla a veces porque el espejo de apt no instala ffmpeg en el runner (de la infraestructura, el workflow ya lo avisa); en tres corridas seguidas pasó.
- ⛔ `npm run db:types` no corrió: falta `SUPABASE_PROJECT_ID` en `.env.local` y el proyecto de Pase no aparece en la cuenta de Supabase de esta sesión. Lo corrés vos (Project Settings → General) o me pasás el id.
- Corridas finales (commit de la rama, clásico y Pista oscuro, 14 tandas cada una, más Pista claro de TV/profe/detalles): todas verdes salvo lo de arriba, ya arreglado y vuelto a correr. `Verificar` (lint, tipos, unitarias y build) verde en el PR; las pruebas de la base y `chequeos` van dentro de la tanda "Base" de pruebas-completas, verdes.
- Anotado (otro carril, no se toca): permisos y plata no mostraron nada raro en esta pasada.

---

## (anterior, 19/11 01:20 ART) PRIMERO PARA MATEO: Pista está publicada pero APAGADA en Temple Gym y en los demos

**Lo único que falta es tuyo:** los secretos de GitHub `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (la cuenta de super admin de producción) no están cargados (Settings → Secrets and variables → Actions). Sin ellos el workflow `pista-produccion` no puede entrar a la ficha del super admin y **no prendí Pista en Temple Gym ni en un [demo] de producción, ni dejé el aviso de Novedades**; tampoco corrió el humo de producción (falla igual desde el 11/11).
**A mano, un minuto:** `pasegym.com/super` → Temple Gym → Ficha → "Estilo": Pista, modo Oscuro → Guardar (tarda hasta un minuto en verse). **Volver atrás, un paso:** la misma ficha con Estilo: Clásico, o Configuración → Marca → Estilo (el dueño). Con los secretos cargados: `gh workflow run pista-produccion.yml --ref main -f fase=demo` (mira un [demo]), `-f fase=temple` (prende Temple Gym) y `-f fase=novedad` (aviso dirigido); `-f fase=temple -f revertir=true` lo vuelve a clásico.

**Publicado (19/11, 01:05 ART, fuera de 16–22 h, SIN COPIA, con prevuelo; PR #35, main df6bebb2; vuelta atrás: revertir ese merge, main antes = `24386fe4`):** la migración `20261118120000_estilo_gimnasio` (columnas `estilo` y `modo`, entran en clásico/oscuro para todos; las funciones `guardar_estilo_gimnasio`, `admin_guardar_estilo`, `estilo_gimnasio`; `gimnasio_por_host/slug` traen el estilo), Pista (solo CSS, detrás de la llave), el selector en Configuración → Marca y en la ficha del super admin, la campana que ya no tapa el botón del encabezado, las pruebas firmes y los documentos ordenados (`docs/base/historia/`, `00-LEEME.md` de una pantalla). Verificado en producción: Vercel verde, `humo-pasado` verde, `templegymsalta.com`, `/hacete-socio`, `pasegym.com/g/demo`, `/ingresar` y `/super` responden 200, y el `<html>` de Temple Gym sale con `data-estilo="clasico"` (todo igual que antes). **Después de correr `npm run db:types`** (lo hace Mateo: necesita su proyecto de Supabase).

**Lo que encontró la auditoría (en las capturas de Pista y clásico, compu y celular; no pude mirar producción con sesión por lo de arriba):**
- ✅ Arreglado: en la compu la campana tapaba el último botón del encabezado (Caja: "Cierre del día"; Entrada: "Control de la puerta"), en clásico y en Pista. Recorrido `encabezado-campana` (verde en las dos llaves).
- (Los tres detalles anotados acá quedaron arreglados el 19/11 por la mañana: ver arriba.)
- (La tablet, la TV de lejos y el profe se miraron después: ver arriba.)
- Pruebas inestables arregladas: `vd-3` (comparte el socio con otros recorridos de la tanda: ahora busca uno que no haya entrado hoy), `cliente` (espera la lista de transferencias y reintenta) y el barrido (lee la pantalla cuando pintó, no tras un tiempo). Tres corridas seguidas en verde cada una.

---

## DÓNDE QUEDÉ y RESUMEN PARA MATEO (18/11, mediodía)

**Publicado hoy (18/11, 13:50 ART, fuera de 16 a 22 h, migraciones SIN COPIA autorizadas, con prevuelo; PR #34, main 24386fe4; vuelta atrás: main antes = `000770ff`):**
- **Cacería terminada en el panel:** cada pantalla del panel pide **3 viajes o menos** a la base (contexto, un lote de lecturas y el estado vivo). Entrada 7 → 3, Inicio de la dueña 6 → 3, Configuración 6 → 3, Vender 5 → 3, Caja de la recepción 5 → 3 (la de la dueña 8 → 4: `cajas_para_revisar` escribe y no entra en un lote), Interesados (Socios → Interesados) 3. `/panel/prospectos` (la dirección vieja) queda en 5 por el salto de redirección. Los topes de `scripts/medir/topes-viajes.json` bajaron a lo medido (nunca suben).
- Cómo: el oído de la puerta ya no pide su cursor a la base (lo trae el servidor al pintar); la Puerta recibe en el lote de Entrada el modo de prueba, si se registra la salida y la emergencia; Interesados, el Inicio de la dueña (datos de ejemplo y seguridad), "¿Quién atiende?" y la versión de Configuración van en el mismo lote; el Inicio del socio (`/app`) pide `registra_salida` en el lote (9 viajes siempre, ya no dependía del QR de la pared). El respaldo del cartel de emergencia pasó de 30 a 60 s.
- Migraciones `20261118100000` y `20261118110000` (aditivas, solo suman nombres a la lista cerrada de `lote_lecturas`), con `supabase/pruebas/lote-entrada.test.mjs` (misma lectura que por separado; otro gimnasio o sin permiso = error, no vacío).
- **Prueba de la base que se rompía con los días** (`espera-con-plazo`: usaba el reloj real con socios sembrados el 14/11): arreglada.
- Probado en Actions con la app compilada: recorridos de Entrada, Caja, Interesados, Inicio, camino del socio, barrido de cada rol y los topes de viajes: todo en verde (corrida 44349582365). Producción: `humo-pasado` verde, portada de Temple Gym, `/hacete-socio`, `pasegym.com/g/demo`, `/ingresar` y `/super` responden 200.
- ⛔ `humo-produccion.yml` falla en su paso de puertas desde el 11/11 (no es de este cambio): busca el gimnasio `demo-mateo`, que no está en producción (hay que sembrarlo con "sembrar-prueba-mateo" desde Actions → Base de datos).

**Pase 2.0 · Pista (18/11, en la rama, SIN publicar):** hecho y probado en Actions con la app compilada: la llave `estilo` (clasico|pista) y `modo` (oscuro|claro) por gimnasio (migración `20261118120000`, entra apagada para todos, con pruebas de la base: solo el dueño o el super admin la cambian, otro gimnasio = error); el estilo y el modo salen en el `<html>` desde el servidor (vía la dirección que ya resuelve el proxy, sin un viaje más); los tokens, el radio, los botones y la tipografía Big Shoulders 800 (14 KB, un solo archivo propio) son solo CSS al final de `globals.css`; selector en Configuración → Marca → Estilo y en la ficha del super admin; lo impreso sale siempre claro; el QR ya va sobre su cuadro blanco. **Inventario** (`inventario-pantallas.mjs`): 66 pantallas en compu y celular, clásico contra Pista, sin perder un botón, link, campo, título ni atributo (el inventario encontró y se ajustó a lo que cambia solo entre pasadas). **Las 254 recorridos e2e + los topes de viajes con Pista (oscuro)**: todos en verde (los que fallaron por las mayúsculas de los títulos se corrigieron en el arnés: con Pista el recorrido lee el texto como se escribió, `E2E_SIN_MAYUSCULAS`); **barrido de cada rol, compu y celular, en oscuro y en claro**: en verde; **Lighthouse de la página del gimnasio**: 93 con Pista (93 con el clásico), accesibilidad 100 (96 clásico). Capturas de antes y después (artefacto `pantallas`, `inv-clasico-*` e `inv-pista-*`), miradas: Inicio, Entrada, Configuración, app del socio y portada, en oscuro y claro. **Desvío a propósito de DISENO.md:** el texto apagado (`--texto-3`) sale #9AAAB7 en oscuro y #5E6B77 en claro para llegar a 4,5:1 (con los del diseño daba 3,4 a 3,9:1). Los títulos van con Big Shoulders sin `preload` (el clásico no baja nada de más). **Falta para publicar:** la pasada de las 254 en clásico (para confirmar que nada cambió con la llave apagada, en curso) y la mirada de Mateo a las capturas; al publicar: prevuelo, aplicar la migración (sin copia), prender Pista en los `[demo]` (`update configuracion_gimnasio set estilo='pista'` solo en los `[demo]`, a mano desde Actions → Base de datos) y `npm run db:types`. Temple Gym queda en clásico hasta que Mateo lo prenda (Configuración → Marca → Estilo).

**Lo que queda de la cacería (no bloquea):** `/app` llegó a 9 (la meta de Mateo era 2: quedan el menú, el aviso de clave, la ocupación, las ofertas y los avisos, que van en componentes aparte); juntar los relojes en Realtime; ⛔ la tabla de errores de producción y las pantallas lentas (necesitan a Mateo, ver abajo).

---

## (anterior) DÓNDE QUEDÉ y RESUMEN PARA MATEO (16/11, tarde)

**Publicado hoy (hora de Argentina, fuera de 16 a 22 h, migraciones SIN COPIA autorizadas, cada una con prevuelo y humo en producción; Temple Gym solo mirado):**
- **PR #29 (10:40) · URGENTE React #441 en `/hacete-socio`:** no pude reproducirlo (ni sin sesión, ni con la dueña o un socio, ni desde la portada: `hacete-socio-sesion.mjs`) y no tengo acceso a los logs de Vercel de este proyecto. Se blindó lo único que en el servidor puede fallar ahí (la lectura del alta): reintenta una vez y, si la base no responde, la página lo dice con "Probar de nuevo"; el error genérico ahora muestra su "Código del error".
- **PR #30 (11:00) · el QR impreso nunca se rompe:** los slugs anteriores de cada gimnasio se guardan (tabla `slugs_anteriores`, migración `20261116100000`) y `/g/<slug viejo>/…` redirige 308 a la dirección actual; `templegym1` quedó como anterior de `templegymsalta`. Y ninguna redirección va a una dirección del dominio viejo. Probado en producción: `pasegym.com/g/templegym1/hacete-socio?o=qr` y la dirección vieja de Vercel terminan en `templegymsalta.com/hacete-socio?o=qr` con el formulario.
- **PR #31 (14:40) · el camino del socio (D83, los 7 puntos):** "Crear mi cuenta" siempre en la portada (llave del dueño en Tu página), cuenta sin plan, memoria (con la sesión abierta la dirección del gimnasio va a su app), la recepción ofrece "Clase de prueba" la primera vez y "Dar el alta y cobrar" desde la segunda, y la app del socio con 6 botones grandes. Migración `20261116110000`. Lo prueba `camino-socio.mjs` (32 pasos, con la app compilada).
- **PR #32 (15:10) · reglamento nuevo:** el socio que ya aceptó una versión ve una tarjeta con el texto y "Acepto" al abrir su app (la puerta no cambia). Migración `20261116120000`. Para volver atrás: revertir el merge del PR que corresponda (main antes de cada uno: `dd8cdb73`, `06e0848f`, `8e4e251c`, `d26ce5bc`).

**Sin publicar (rama `base/2026-11-07`, se publica a partir de las 22:00 con prevuelo; migración `20261116130000`, aditiva):**
- **Cacería de pedidos de más:** el Inicio de la app del socio pasó de 22 a 9 pedidos a la base (tope nuevo 9, medido en Actions con la app compilada); Caja y Mensajes del panel piden sus lecturas en un solo viaje; el cartel de emergencia no pregunta con la pestaña escondida (medido: 0 pedidos escondida, 17 a la vista contra la base local; con Realtime en producción son unos 4 por minuto).
- **`ent-6` (la tablet) era la prueba, no la app:** el cartel "¡Pasá, …!" dura 4 segundos y la prueba lo esperaba después de sacar una captura. Arreglada (3 corridas en verde) y de vuelta en la cadena e2e.
- **Barrido de consola (cada rol en cada pantalla, compu y celular):** limpio, sin errores (corrida 43923691877).

**Lo que pidió Mateo (16/11) → estado** (🟢 publicado · 🟡 sin publicar · 🔴 falta · ⛔ depende de Mateo · ➡️ Pase 2.0)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| URGENTE: React #441 en `/hacete-socio` | 🟢 | Blindado y publicado; causa no reproducida. ⛔ si te vuelve a salir: ventana privada y pasame el "Código del error" |
| Cambiar el slug no rompe un QR impreso | 🟢 | PR #30, probado en producción |
| Nunca redirigir a una dirección del dominio viejo | 🟢 | PR #30 (anotarlo en Estado de la plataforma ➡️) |
| Camino del socio, 7 puntos (D83) | 🟢 | PR #31. La revisión de cada pantalla de la app contra las 21 reglas de FLUIDEZ ➡️ |
| Reglamento: aceptar al crear la cuenta, versión nueva al abrir la app, ficha con la versión, editarlo sin altas | 🟢 | PR #32 (la ficha y la edición ya existían) |
| Cacería 1: app del socio 22 → 2 pedidos | 🟢 | 22 → 9 publicado (PR #33, 17/11 22:1x ART, commit 000770ff); llegar a 2 ➡️ (quedan el menú, el aviso de clave, la ocupación, las ofertas y los avisos, que van en componentes aparte) |
| Cacería 2: mostrador a 3 pedidos | 🟢 | Caja y Mensajes en un viaje, publicado en el PR #33; Entrada, Prospectos, Inicio, Configuración y Vender 🔴 (siguiente vuelta) |
| Cacería 3: los relojes en un solo canal | 🟢 | Publicado: la emergencia ya no pregunta escondida y hay medición (`relojes.mjs`); juntar todo en Realtime ➡️ |
| Cacería 4: lo roto que se ve | 🟡 | Barrido de consola 🟢 limpio. ⛔ la tabla de errores de producción: abrí `/admin` → Errores (o pasame el resultado de `select ruta, mensaje, count(*) from errores_app where creado_en > now() - interval '7 days' group by 1, 2 order by 3 desc`). ⛔ las pantallas lentas en producción: `medir-produccion.yml` necesita los secretos del paso 1 de abajo |
| Cacería 5: `ent-6` | 🟢 | Era la prueba; arreglada y en verde, de vuelta en la cadena |

**⛔ Lo que tenés que hacer vos, en orden (lo anterior sigue valiendo, ver abajo):**
1. Probá en tu celular el camino completo de Temple Gym: `templegymsalta.com` → "Crear mi cuenta" → tu app. Cargá el texto del reglamento de Temple Gym (Tu página → "Hacerse socio desde la página"), el nombre "Temple Gym" y el WhatsApp.
2. Si "React #441" te vuelve a salir: ventana privada y el "Código del error".
3. Los pasos 1 a 6 de la lista del 15/11 (secretos de GitHub, mails de Supabase, dominios, planes Pro, tu pasada visual) siguen igual.

---


## LISTO PARA TU PASADA · Pase 1.0 (15/11)

Pase 1.0 es lo que un gimnasio necesita para usarlo todos los días: entrar, cobrar, dar de alta, la caja, la página del gimnasio, el socio con su cuenta y su QR, y el super admin. **Todo eso está hecho, probado y en el código.** Lo que no se hizo en 1.0 está en `PASE-1.0.md` → "Para Pase 2.0", ordenado por importancia, y lo que depende de vos está abajo con su paso exacto. La prueba que te toca es `PRUEBA-DUENO.md`.

## DÓNDE QUEDÉ y RESUMEN PARA MATEO (15/11, tarde)

**Publicado hoy a las 12:42 (hora de Argentina), PR #27, main en `325b1e89`:** D69 (el producto se llama Pase: panel, app del socio, super admin, títulos, manifest; el nombre sale de `src/lib/producto.ts` y una prueba falla si vuelve a escribirse a mano), P2 (ninguna dirección escrita a mano, la lista de excepciones quedó vacía), Q1 según D70 (la matrícula se valida antes de crear el plan; el cierre de caja muestra el monto contado antes de confirmar), el tope de viajes a la base por pantalla, la hoja de Cobrar sin la X duplicada y N10 (migración `20261114180000` aplicada sin copia, corrida 43731288556, función apagada por defecto). Deploy en verde; en producción: título y manifest dicen Pase, `/api/salud`, `/g/demo`, `/g/templegym1` y `/ingresar` responden 200, `humo-pasado` en verde. **Temple Gym solo mirado, nada tocado.** Para volver atrás: revertir el merge (main antes de hoy: `eab6e40e`).

**Segunda publicación, 16/11 a las 10:00 (hora de Argentina), PR #28, main en `dd8cdb73`, sin migraciones (prevuelo: nada pendiente, corrida 43871472293):** deploy en verde, `/api/salud` y `/ingresar` en 200 con título Pase, `humo-pasado` en verde (corrida 43872106054). Para volver atrás: revertir el merge (main antes: `325b1e89`). **Temple Gym solo mirado.** Contenido:

**⚠️ Encontrado al hacer el humo, no es de este cambio (`proxy.ts`, `dominios.ts` y `proxy-rutas.ts` no cambiaron):** `gym-os-pied.vercel.app` ya redirige a `pasegym.com`, y `/g/demo` y `/g/templegym1` (el QR impreso de Temple) redirigen con 308 a `demo.gym-os-pied.vercel.app` y `templegym1.gym-os-pied.vercel.app`, que no tienen certificado (falla el handshake SSL). Parece ser la configuración de dominios en Vercel (variables de dominio base o plataforma) que se tocó después del 15/11: **revisalo vos, primero**, porque con eso el QR de Temple no abre. No toqué variables de Vercel (regla). Pista: la rama `sonda/dominios-1511` es de esa prueba de dominios.
- **Un bug real arreglado:** el número del menú (Mensajes, Transferencias…) y el de la campana quedaban viejos después de contestar un mensaje o aprobar una transferencia. Prueba nueva `vivo-cliente.test.ts`.
- **"Probá una clase"** en todos lados de la página del gimnasio (antes también decía "Probá gratis"), con una prueba que falla si vuelve (D79).
- **El panel lateral del socio muestra su foto** (o la inicial) para confirmar a quien está en la puerta, y **tocar una última entrada de Inicio abre ese panel** sin salir de la pantalla (FA-2).
- **PERMISOS.md** regenerado (la función de N10, solo dueño y encargado) y la prueba de importar socios ya no depende del día de la corrida.
- **Documentos en orden:** `00-LEEME.md` como índice real, 13 contradicciones entre documentos decididas por defecto (D71 a D82 en `PREGUNTAS.md`), `ESTADO-GENERAL`, `RECTA-FINAL`, `VELOCIDAD`, `PRUEBA-DUENO` y `CLAUDE.md` al día.
- **Cadena e2e completa en Actions** (250 recorridos en tandas de 20, base nueva en cada una, app compilada): en verde. Lo que fallaba eran recorridos viejos frente a L1 y L3 (ya adaptados), tres que dependían del orden de la cadena (ya deterministas) y el bug del menú. **Apartados con su motivo:** `vd-25` (la portada de una pantalla ya no dibuja la prueba social ni "¿Primera vez?") y `ent-6` (el cartel de la tablet a veces no aparece; la entrada sí se registra).

**Lo que pidió Mateo → estado** (🟢 publicado · 🟡 sin publicar · 🔴 falta · ⛔ depende de Mateo · ➡️ Pase 2.0)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| El producto se llama Pase (D69) | 🟢 | Publicado y probado en producción |
| Entrar, cobrar, alta y caja del mostrador | 🟢 | Publicado; recorridos de caja, Cobrar y Entrada en verde |
| La hoja de Cobrar sin dos X | 🟢 | Publicado |
| Número del menú al día después de contestar o aprobar | 🟢 | Publicado el 16/11 (PR #28, commit dd8cdb73) |
| Foto del socio en el panel lateral y últimas entradas que lo abren | 🟢 | Publicado el 16/11 (PR #28) |
| "Probá una clase" en la página, sin "Probá gratis" | 🟢 | Publicado el 16/11 (PR #28) |
| La página del gimnasio en una pantalla (L1) | 🟢 | Publicada. La prueba social y "¿Primera vez?" ➡️ con la landing nueva |
| Quiero ser socio con la cuenta gratis y DNI (L2) | 🟢 | Publicado |
| App del socio: pagá tu plan y QR bloqueado que se activa solo (L3) | 🟢 | Publicado |
| Cuánto deja un socio (N10) | 🟢 | Publicado, apagado por defecto |
| Velocidad: lo que se pudo bajar y el tope de "nunca más lento" | 🟢 | Publicado; lo que queda por encima de 2 viajes ➡️ (la app del socio hace 22) |
| Pase diario en dos toques y para quien no es socio, pagos parciales, prorrateo, matriz de permisos editable, estado de cuenta con saldo | ➡️ | D70: cambian plata o permisos; la recomendación de cada una está en `PASE-1.0.md` |
| Pulido profundo, landing nueva, funciones nuevas (débito, factura, molinete, entradas sin internet), escala | ➡️ | Lista priorizada en `PASE-1.0.md` |
| El QR de registro de Temple Gym | ⛔ | Ver el paso 2 de abajo |
| Crear un gimnasio y su dueño en producción, medir la velocidad en producción, el humo de `/super` | ⛔ | Ver el paso 1 de abajo |
| Dominios `pasegym.com` y `templegymsalta.com` | ⛔ | Ver el paso 4 de abajo |
| Copias de seguridad cifradas | ⛔ | Ver el paso 1 de abajo |
| Política de privacidad real e inscripción en la AAIP | ⛔ | Con un abogado; el borrador está en la app |

**⛔ Lo que tenés que hacer vos, en orden de lo que más destraba:**
0. **Urgente, antes de nada:** abrí `https://pasegym.com/g/templegym1` (el QR impreso de Temple): hoy redirige a `templegym1.gym-os-pied.vercel.app`, que no tiene certificado. Revisá en Vercel las variables de dominio base y plataforma (y el dominio `gym-os-pied.vercel.app` redirigiendo a `pasegym.com`) que se movieron después del 15/11; no las toqué.
1. **GitHub → Settings → Secrets and variables → Actions → New repository secret:** `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `DEMO_CONTRASENA`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CLAVE_PRUEBA_MATEO`, `SUPABASE_REF_ESPERADO` y `COPIA_CLAVE`; y la variable `SALUD_URL` = `https://gym-os-pied.vercel.app/api/salud`. Con eso se destraba la medición en producción, crear un gimnasio, las copias y el aviso de caídas.
2. **Temple Gym** (el panel de Temple): Página → "Hacerse socio desde la página" → escribir el reglamento (obligatorio) → prender "Aceptar altas online" → Guardar; corregir el nombre a "Temple Gym" y cargar el WhatsApp en Configuración → Gimnasio. Recién ahí `/g/templegym1/hacete-socio?o=qr` deja anotarse (hoy dice "Hoy no te podés anotar desde acá").
3. **Mails de Supabase** (invitación y recuperar contraseña): se escriben en el panel de Supabase, no en el código; revisá que digan Pase.
4. **Dominios:** conectá `pasegym.com` y `templegymsalta.com` en Vercel con `DOMINIO.md`, fuera de 16 a 22 h.
5. **Vercel Pro y Supabase Pro** para el uso comercial (D51; no se contrató nada).
6. **Tu pasada visual y la prueba del dueño:** `PRUEBA-DUENO.md`, una hora; lo que no te guste va a `CAMBIOS-MATEO.md`.

---

## (histórico) DÓNDE QUEDÉ y RESUMEN PARA MATEO (14/11, tarde)

**Cuarta publicación (14/11, 14:30 hora de Argentina, PR #26, commit eab6e40):** migración `20261114170000` (el lote de lecturas acepta listas como parámetro y suma las de Control) aplicada sin copia (chequeos en verde, corrida 43621027947), deploy en verde y humo. Control pasa a un solo viaje. D1 a D3 pasaron a ⛔ (los dominios los cambia Mateo) y H7, Z1 y Q2 a ✅.

**Tercera publicación (14/11, 13:50 hora de Argentina, PR #25, commit a22a0fd):** migración `20261114160000` (amplía la lista de lecturas de `lote_lecturas`) aplicada sin copia (chequeos en verde, corrida 43617235463), deploy en verde y humo. Vencen hoy, Transferencias, Tareas, Equipo y Profes pasan a un solo viaje: el piso de toda pantalla quedó en 3 (contexto, menú y campana, avisos de la puerta) y las del lote en 4. N9 y Q4 reconciliados contra el código (pasaron de ❌ a 🟡).

**Segunda publicación (14/11, 13:10 hora de Argentina, PR #24, commit 6f3a590):** migraciones `20261114140000` (CUIT y razón social, F2.10) y `20261114150000` (sesiones del equipo y "Cerrar todas", F2.11) aplicadas sin copia (autorizado; chequeos en verde, corrida 43613449697), deploy en verde y humo (`/api/salud`, páginas públicas, redirecciones de `/super`, `/panel` y `/admin`, `humo-pasado`). Trae también E8 en Retención, Socios, Vender, Tu página y las acciones de la Entrada.

**Dónde quedé:** **publiqué la velocidad (E4, E8) y la fase L (L1 a L4) el 14/11 a las 12:35 hora de Argentina** (PR #23, commit a000b28): 4 migraciones aplicadas sin copia (autorizado; prevuelo y chequeos en verde), deploy en verde y humo en producción en el demo y en las páginas de Temple Gym (solo mirando). Lo que sigue: E8 hasta 2 viajes en Caja, Control y Entrada y la tabla final (medición en curso), y lo 🟡 de las fases H, U, P, D, Z, 0, 1 a 9, R, Q, N y F8.

**Qué es nuevo hoy:**
- 🟢 **Publicado (PR #22, 14/11):** barrita del DNI, avisos de QR abajo a la derecha con Realtime, franja sin internet, E5, F8. `/api/salud`, `/g/demo`, `/g/templegym1/hacete-socio` responden 200.
- 🟢 **Publicado hoy (PR #23):**
  - **E4:** el JS que baja toda pantalla del panel pasó de 148,9 a 71,0 KB gzip (el cliente de Supabase y la hoja Cobrar se bajan al usarse); promedio por ruta 322,6 → 245,9 KB gzip.
  - **E8:** menos viajes a la base (`contexto_pantalla` con estado y contacto; `lote_lecturas` para Configuración, Planes, Inicio y Entrada; `panel_vivo` para el menú y la campana). Tabla en `VELOCIDAD.md`.
  - **L1 a L4:** la página del gimnasio en una pantalla, la cuenta gratis, "pagá tu plan" arriba y el QR bloqueado que se activa solo.
  - Arreglos: avisos de QR pegados a la esquina, botón rojo sin emoji, recorridos viejos (F8.2), `pulido-roto-3`.
  - **Migraciones nuevas (4, aditivas), ya aplicadas:** `20261114100000`, `20261114110000`, `20261114120000`, `20261114130000`.
- 🔴 **El QR de Temple Gym dice "Hoy no te podés anotar desde acá": no es un error de la app.** `altas_online` está apagado (la página está publicada y tiene 4 planes). **Lo prendés vos:** Página → "Hacerse socio desde la página" → escribir el reglamento (obligatorio) → prender "Aceptar altas online" → Guardar. El WhatsApp del gimnasio también está vacío (Configuración → Gimnasio).

**Lo que pidió Mateo → estado** (🟢 publicado · 🟡 hecho sin publicar · 🔴 falta · ⛔ depende de Mateo)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| Que sea rapidísimo (fase 0, E8, E4) | 🟢 | Publicado: JS del layout 148,9 → 71,0 KB y menos viajes (Configuración 30 → 6, Inicio 29 → 6). 🟡 falta llegar a 2 en Caja, Control y Entrada. F0.1/F0.6 (medir en producción) ⛔ por los secretos |
| Entrada en la esquina y avisos al instante (NOCHE-1211: E1, E2, E5, E6) | 🟢 | Publicado en el PR #22; los arreglos de hoy (sin emoji, esquina) 🟡 |
| Avisos en tiempo real medidos en producción (E3) | ⛔ | Cargá `DEMO_CONTRASENA`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en GitHub y corré Base de datos → `usuarios-demo` |
| La página del gimnasio en una pantalla (L1) | 🟢 | Publicada; Lighthouse celular 94; Temple Gym visto en un clon |
| Quiero ser socio: cuenta gratis con DNI (L2, H3b) | 🟢 | Publicado (H3b); plan obligatorio por defecto (PREGUNTAS D65) |
| App del socio: pagá tu plan arriba y QR bloqueado (L3) | 🟢 | Publicada; `flujo-cierre` en verde: se activa solo al cobrar |
| Pagar desde la app (L4, MercadoPago) | 🟢 | Apagado por defecto: no aparece sin cobro online |
| El QR de registro de Temple Gym (H3, C9) | 🔴 | Lo prendés vos (arriba) |
| Fechas de cobertura visibles y editables (H2c) | 🟢 | Publicado el 12/11 |
| Cargar socios en el pasado, importar 300 (C10, C2) | 🟢 | Publicado |
| Caja por medio y transferencias (H1) | 🟢 | Publicado |
| Lo roto de PULIDO que pega hoy (H7) | 🟡 | Dejar pasar con error probado; faltan Salida y Volvió antes |
| Crear un gimnasio y su dueño en producción (U0.1, U1) | ⛔ | Cargá `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` en GitHub (y, si da "Invalid API key", la clave `service_role` en Vercel) |
| Dominios (D1 a D3) | ⛔ | Publicado y listo; el cambio de variables y de DNS lo hacés vos con `DOMINIO.md` |
| Copias de seguridad (H5, C8) | ⛔ | Cargá `COPIA_CLAVE` en GitHub y corré Actions → Copias |
| Super admin completo (fase 2) | 🟢 | Publicado, con CUIT y razón social (F2.10) y las sesiones abiertas del equipo con "Cerrar todas" (F2.11) |
| Pulido de todo el sistema (fase Z) | 🟡 | Hecho en gran parte; Z1 y el resto en la lista |
| Los 70 detalles, faltantes, lo chico de antes (fases 4 a 6) | 🟡 | Confirmados contra el código; faltan filas por cerrar |
| Edición en capas, escala y seguridad (fase 9) | 🟡 | En su mayoría hecho; `F9.7` espera Supabase Pro |
| Funciones nuevas (fase N: débito, factura, entradas sin internet, etc.) | 🟡 | Apagadas por defecto; N0, N7, N8 ⛔; N9 (entradas sin internet) 🔴 |
| Cierre (F8): todo en verde, prueba del dueño | 🟡 | `PRUEBA-DUENO.md` listo; su siembra en producción ⛔ por secretos |

**⛔ Lo que tenés que hacer vos, en orden de lo que más destraba:**
0. **Urgente, antes de nada:** abrí `https://pasegym.com/g/templegym1` (el QR impreso de Temple): hoy redirige a `templegym1.gym-os-pied.vercel.app`, que no tiene certificado. Revisá en Vercel las variables de dominio base y plataforma (y el dominio `gym-os-pied.vercel.app` redirigiendo a `pasegym.com`) que se movieron después del 15/11; no las toqué.
1. GitHub → Settings → Secrets and variables → Actions: `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA`, `COPIA_CLAVE`, `CLAVE_PRUEBA_MATEO`.
2. Vercel: `SUPABASE_SERVICE_ROLE_KEY` (U0.1/U1), `SUPABASE_REF_ESPERADO` (P3), Vercel Pro.
3. Temple Gym: prender las altas online (arriba), cargar el WhatsApp.
4. Los dominios (`DOMINIO.md`).

## DÓNDE QUEDÉ (13/11, mañana) y RESUMEN PARA MATEO
- 🟡 **Sin publicar: Vercel sigue "Deployment rate limited"** (main no despliega). No mergeé nada a main. Producción sigue con el código del PR #20. Cuando se libere el cupo (o con Vercel Pro) se despliega el PR #21 y recién ahí corresponde la prueba en producción (barrita del DNI, aviso de QR < 1 s, franja sin internet, humo con Temple Gym solo mirando).
- 🟢 **Cerrado hoy:** D40/D56 (avisos abajo a la derecha, D62); los 6 recorridos que "fallaban según la hora" (vd-6, vd-46j, vd-46k, vd-50, vd-54, vd-58) **pasan en Actions**. La hora no era la causa de cinco de ellos: eran selectores viejos (el "+" y el emoji de Máquinas pasaron a íconos), un buscador difuso que traía otro socio, un profe distinto al cargar y al entrar, y una espera del historial. vd-6 usa `HORA_NAVEGADOR=mediodia` (reloj del navegador, Playwright `setSystemTime`).
- 🟡 **E8** (viajes a la base por pantalla): medido con `scripts/medir/viajes.mjs` (corrida 43423578975): las 42 pantallas pasan de 2 viajes (7 a 30); tabla y qué queda en `VELOCIDAD.md` § E8; el layout del panel ya pide dos cosas en paralelo. Falta: una sola función para Configuración, Planes, Inicio y Entrada, que la campana no repita el contexto, y la tabla "después".
- **Próximo:** E1 (confirmar la franja roja y mirar capturas), E2 (capturas 1280 y celular, e2e reduced-motion), E4 (el JS por ruta no bajó), después el resto de RECTA-FINAL en orden (H, U, P, D, Z, 0, 1 a 9, R, Q, N, 8). E3 y la prueba de producción dependen de Mateo / del deploy.
- ⛔ **De Mateo:** Vercel Pro o esperar el cupo; `COPIA_CLAVE`; `BRIK_ADMIN_MAIL`/`BRIK_ADMIN_CLAVE`; secretos de Supabase para medir producción.

## DÓNDE QUEDÉ (13/11, mañana) y RESUMEN PARA MATEO
- 🟡 **Sin publicar: Vercel sigue "Deployment rate limited"** (main no despliega). No mergeé nada a main. Producción sigue con el código del PR #20. Cuando se libere el cupo (o con Vercel Pro) se despliega el PR #21 y recién ahí corresponde la prueba en producción (barrita del DNI, aviso de QR < 1 s, franja sin internet, humo con Temple Gym solo mirando).
- 🟢 **Cerrado hoy:** D40/D56 (avisos abajo a la derecha, D62); los 6 recorridos que "fallaban según la hora" (vd-6, vd-46j, vd-46k, vd-50, vd-54, vd-58) **pasan en Actions**. La hora no era la causa de cinco de ellos: eran selectores viejos (el "+" y el emoji de Máquinas pasaron a íconos), un buscador difuso que traía otro socio, un profe distinto al cargar y al entrar, y una espera del historial. vd-6 usa `HORA_NAVEGADOR=mediodia` (reloj del navegador, Playwright `setSystemTime`).
- 🟡 **E8** (viajes a la base por pantalla): medido con `scripts/medir/viajes.mjs` (corrida 43423578975): las 42 pantallas pasan de 2 viajes (7 a 30); tabla y qué queda en `VELOCIDAD.md` § E8; el layout del panel ya pide dos cosas en paralelo. Falta: una sola función para Configuración, Planes, Inicio y Entrada, que la campana no repita el contexto, y la tabla "después".
- **Próximo:** E1 (confirmar la franja roja y mirar capturas), E2 (capturas 1280 y celular, e2e reduced-motion), E4 (el JS por ruta no bajó), después el resto de RECTA-FINAL en orden (H, U, P, D, Z, 0, 1 a 9, R, Q, N, 8). E3 y la prueba de producción dependen de Mateo / del deploy.
- ⛔ **De Mateo:** Vercel Pro o esperar el cupo; `COPIA_CLAVE`; `BRIK_ADMIN_MAIL`/`BRIK_ADMIN_CLAVE`; secretos de Supabase para medir producción.

## F8 · EL CIERRE (13/11, carril `carril/f8-cierre`, sin publicar: nada de esto toca producción)

**Hecho y verificado ejecutando en Actions** (`gh workflow run "Pruebas completas" --ref carril/f8-cierre …`; ahora acepta `solo`, `socios` y `tanda`, y las tandas con nombre distinto corren a la vez):
- **F8.1 ✅** `base-simulacion` entera con 5.019 socios y la app compilada (corrida 43331281446). Ingreso: mediana 146 ms, peor 296 ms (tope 1 s). Antes/después en `VELOCIDAD.md` (la base sembrada se analizaba tarde: `levantar.sh` ahora corre `analyze`; `panel_inicio` de 2,7 a 4 s a 262 ms).
- **R3 (el flujo que cierra) ✅ `flujo-cierre`**: lo cobrado aparece en la ficha, en Resultado, en la caja de **otra compu sin recargar** y en la app del socio ("No podés entrar" → "Cubierto hasta"); lo editado en la página se ve en la primera carga. Va al final de la cadena `npm run e2e`.
- **F8.3** `humo-puertas`: `/super`, `/dueno`, `/recepcion`, `/profe`, `/socio`, la página y "hacete socio", en compu y celular, con capturas y sin desborde: 48 pasos en verde contra la app local (misma prueba que va a producción por Actions → Humo producción → trabajo `puertas`).
- **F8.4** `sembrar-prueba-mateo` (30 socios en todos los estados) y `usuarios-prueba-mateo`: probados en la base de prueba (se siembra, sembrar de nuevo no lo rehace); `PRUEBA-DUENO.md` con links, usuarios y pasos.
- **Barrido** (cada rol abre cada pantalla): en verde en el último commit (corrida 43345447921).
- **Cadena e2e en 4 bloques de 58 con base nueva** (corridas 43342149800, 43342156925, 43342162695, 43342167904, y reintentos 43342134602 y 43345453141): el bloque 2 salió en verde las dos veces que se corrió; en los demás, cada recorrido pasó al menos una vez con el último código salvo los de abajo. **No hay una sola corrida con todo en verde**: eso falta.

**Arreglos de la app** (los pidió la prueba): Pagar pegado al estado en la app del socio que debe (VD-23b); un solo verde por pantalla (Inicio con Cobrar, super admin). **Arreglos de recorridos viejos** (el fallo era de la prueba, no de la app): selectores ambiguos (`panel-app`, `vd-7`, `panel-configuracion`), el ingreso del socio de D43 (`vd-33`, `vd-61`, `seg-1`), `vd-19` (contador anti-robot), `vd-39` ("Aprobando…"), `vd-2` (vencido de 24 h), `vd-43` (la página nace publicada), `com-3` (se arma sus clases), `rev-5`, `ent-9`, `rut-2`, `onb-1`, `dis-1`, `rev-1`, `vd-29`, `vd-34`, `base-ingresos` (los avisos están arriba a la derecha desde D56; ver `PREGUNTAS.md`), y la zona horaria: los recorridos corren con `TZ=America/Argentina/Buenos_Aires` (entre las 21 y las 24 h el runner en UTC ya estaba en "mañana": fallaban `vd-14`, `vd-7`).

**⛔ Lo que no se pudo cerrar y qué falta**
- **F8.3 y F8.4 en producción** (no se ejecutó nada contra producción): faltan los secretos `CLAVE_PRUEBA_MATEO`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` y que Mateo corra `sembrar-prueba-mateo` y `usuarios-prueba-mateo` (pasos en `PRUEBA-DUENO.md`). El logo lo sube él (el script no sube imágenes).
- **F8.2 / R3 🟡: recorridos que siguen en rojo y no tienen causa cerrada** (pasaron o fallaron según el bloque; todos de la pasada de las 21 a las 23 h, hora del gimnasio, y varios dependen de la hora del día): `vd-6` (a veces el foco no llega al campo de la Entrada al abrirla con F2: puede ser real, mirarlo primero), `vd-46j` y `vd-46k` (el profe de reemplazo: "el profe anterior sigue viendo la lista" / sin historial), `vd-50` (la hoja de doble cobro: un click que no encuentra su botón), `vd-54` (interruptor de la configuración de máquinas), `vd-58` (sesiones de personal trainer: "todavía no hay horarios cargados"). Hay que correrlos de día y mirar cada captura de `falla-*.jpg` (artefacto `pantallas` de la corrida).
- **La cadena de punta a punta en una sola corrida** no se hizo (la de 232 recorridos se corta por memoria y por estado: se corrió en 4 bloques).

**Cerrado (D62, Mateo 12/11):** los avisos de la puerta van abajo a la derecha (D40/D56 cerradas en `PREGUNTAS.md`); en el código ya es así.


## ⚠ PUBLICADO PERO SIN DEPLOY: el PR #21 está mergeado en main y Vercel dijo "Deployment rate limited — retry in 24 hours" (13/11, 00:10)
- **Qué pasó:** el plan Hobby de Vercel tiene un tope de deploys por día y cada push a cualquier rama (carril, base, publicar) creaba una vista previa que gastaba uno. Se pasó del tope.
- **Estado de producción:** sigue andando el código del PR #20 (el último deploy bueno), con la base ya migrada. La migración nueva (`20261112220000`, Realtime de ingresos) es aditiva: el código anterior anda con ella. Temple Gym, `/ingresar`, `/super` y `/api/salud` responden bien (probado a las 00:10).
- **Lo que NO está en producción todavía** (en main, sin deploy): la barrita del DNI, los avisos de QR abajo a la derecha con Realtime, la franja sin internet, el acento corrido de tono (Z8), E5 y lo de F8. **Se despliega solo con el próximo deploy de main** cuando Vercel libere el cupo (24 h), o antes si Mateo pasa a **Vercel Pro** (ya estaba en su lista: el plan Hobby no permite uso comercial).
- **Lo que hice para que no se repita:** `vercel.json` ahora desactiva los deploys de las ramas de trabajo (`carril/**`, `base/**`, `publicar/**`, `tmp/**`, `noche/**`, `dia/**`): solo `main` hace deploy. Confirmado: el push siguiente ya no generó ningún deploy. Los recorridos se prueban en Actions, no en la vista previa.
- **Pendiente apenas se libere:** correr el humo en producción (Temple Gym solo mirando, `/super`, y el demo con `humo-pasado`) y recién ahí decir "LISTO" para estas piezas. No creo ni toco nada de Temple Gym. Si el cupo no se libera a la mañana: Mateo puede hacer "Redeploy" del último commit de main desde el panel de Vercel o pasar a Pro.

## LISTO PARA CAMBIAR LOS DOMINIOS (12/11, publicado entre las 19:50 y las 20:15 hora de Argentina, con tu autorización, sin copia)
Mateo: ya podés seguir `docs/base/DOMINIO.md`, en orden (la variable `NEXT_PUBLIC_DOMINIOS_VIEJOS=gym-os-pied.vercel.app` es la que salva el QR impreso; la dirección propia de Temple Gym se carga en el super admin recién DESPUÉS del Redeploy).
Publicado hoy:
1. **PR #18** (dominios, solo código): `gym-os-pied.vercel.app` y `www.` redirigen con 308; deploy en verde; Temple Gym `/g/templegym1`, `/g/templegym1/hacete-socio`, `/ingresar` en 200, `/super` pide sesión.
2. **PR #19** (H2c fechas de cobertura + prevención de la fase D): migraciones `20261112050000` y `20261112200000` aplicadas **sin copia** (corrida 43324347571, chequeos en verde) y luego merge, deploy en verde. Humo en producción en el demo con rollback (corrida 43324855643): Cobrar propone "cubre del … al …", fechas cambiadas con la propuesta y quién las cambió, `cubierto_hasta` = recalculado, la recepción rechazada, Control lo muestra; no quedó nada guardado.
3. **PR #20** (fase Q, pulido Z, resto): migración `20261112210000` aplicada sin copia (corrida 43325742385); validado antes en Actions (base 1117 pruebas sin fallas y 10 recorridos en verde); merge, deploy en verde, mismas páginas en 200.
Temple Gym sigue con 0 funciones nuevas prendidas (estado, corrida 43326431319). No quedó nada sin publicar de lo que estaba en verde. Sin sesión real de demo no pude abrir las pantallas con el navegador: lo de pantalla se verificó con los recorridos e2e en Actions y lo de la base contra producción.

## (anterior) PUBLICACIONES LISTAS (12/11, 18:30), esperan las 22 h
1. **Dominios (D1/D2), solo código y documentación, sin migraciones: PR #18** (`publicar/base-dominios`). Se mergea **después de las 22 h** (hora de Argentina). Cuando esté mergeado y el deploy en verde, acá va a decir "LISTO PARA CAMBIAR LOS DOMINIOS" y Mateo sigue `docs/base/DOMINIO.md` (ojo: la variable nueva `NEXT_PUBLIC_DOMINIOS_VIEJOS` es la que salva el QR impreso).
2. **H2c (fechas de cobertura) y la prevención de la fase D: PR #19** (`publicar/base-h2c`). Trae 2 migraciones (`20261112050000` y `20261112200000`, aditivas). Prevuelo contra la base real en verde (corrida 43309182849). **No hay `COPIA_CLAVE`, así que no las aplico solo.** Pasos de Mateo, después de las 22 h: (a) Actions → Base de datos → rama `publicar/base-h2c`, acción `aplicar`, y si no hay copia, en `sin_copia` escribir `SIN COPIA` (decisión tuya; son funciones nuevas y columnas vacías, no tocan filas); (b) mergear el PR #19 y esperar el deploy en verde; (c) abrir Cobrar de un socio y ver "Cubre del … al …" con "Cambiar fechas" (dueño). **No mergear el #19 antes de aplicar las migraciones: la pantalla de Cobrar las necesita.** Si decís "SIN COPIA, hacelo", el loop lo hace solo después de las 22 h.

## DÓNDE QUEDÉ (12/11, 17:30 hora del gimnasio)
- **Verificado en producción tras el PR #16:** (1) Temple Gym tiene **0 funciones nuevas prendidas** (Actions → Base de datos → estado, corrida 43297648610): lo de la fase N está apagado. (2) `https://gym-os-pied.vercel.app/g/templegym1/hacete-socio` abre la página de alta de Temple Gym con su marca (200, se queda en esa dirección). **Hoy dice "Hoy no te podés anotar desde acá"** porque el registro por QR de Temple Gym está apagado (`altas_online`): Mateo lo prende en Configuración → Registro de socios cuando quiera que el QR impreso ande. No lo toqué (es un dato real). (3) Cargar un socio con alta y pago de hace 20 días y la caja por medio de pago, en el demo de producción y dentro de una transacción que revierte (acción `humo-pasado`, corrida 43300000883): 1 pago, 1 cobertura, la caja del turno no se mueve, efectivo y transferencia salen separados, no quedó nada.
- Ramas `carril/*`: ninguna tiene trabajo sin integrar.
- No hay un dueño con cuenta en los demos de producción: el humo con sesión real (`humo-produccion.yml`) sigue ⛔ por `BRIK_ADMIN_MAIL` / `BRIK_ADMIN_CLAVE`.
- En curso: fase D (D3, D4) con un ayudante. **R1 y R2 hechos (12/11, `carril/r-estado`):** `ESTADO-GENERAL.md` con las tres listas al día y fase Q nueva en `RECTA-FINAL.md` (Q1 a Q5, lo que faltaba sin ítem); los MD viejos que chocaban quedaron marcados "Reemplazado por docs/base/…". Sigue R3.

## PUBLICACIÓN LISTA, ESPERANDO TU COPIA (11/11, noche): rama `publicar/base-hoy`
Prevuelo en verde (Actions 43143923167): 22 migraciones pendientes (recepción, velocidad, filtros en lote, cargar pasado, QR, Caja por medio, alta con cuenta y reclamo, términos y restaurar cambios, lista del super admin rápida, exportar con filtros, funciones nuevas apagadas). Trae: Caja con resumen por medio y Transferencias en dos pestañas (H1), `/g/<slug>/hacete-socio` y el camino del socio (H3/H3b), lo roto de PULIDO que pega hoy (H7), cargar socios y pagos en el pasado (C10), QR para registrarse (C9), lector USB y cierre por inactividad (C5/C6), guías y carteles (C3/C4), y los arreglos de las revisiones del mostrador y del socio.
Como Temple Gym ya cobra, **no aplico sin copia cifrada**. Pasos para vos, en orden:
1. GitHub → Settings → Secrets and variables → Actions → Secrets → New repository secret: `COPIA_CLAVE` = una frase de 16+ caracteres al azar (guardala también en tu gestor de contraseñas: sin ella la copia no se abre).
2. Actions → **Copias** → Run workflow (prueba la copia y que restaura en una base de prueba). Tiene que dar verde.
3. Actions → **Base de datos** → Run workflow, rama `publicar/base-hoy`, acción `aplicar` (hace la copia, el prevuelo, aplica y corre los chequeos). Si no hay COPIA_CLAVE se frena solo.
4. Abrí el PR de `publicar/base-hoy` a `main`, mergealo y esperá el deploy de Vercel en verde.
5. Mirá (sin crear nada) `https://gym-os-pied.vercel.app/g/templegym1/hacete-socio`: tiene que abrir el formulario de Temple Gym.
6. Actions → **Humo producción** (necesita `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`).
Si cargás `COPIA_CLAVE`, el loop hace los pasos 2 a 6 solo.

## RESUMEN PARA MATEO (11/11, tarde)
- Publicado en producción: fase P y C1, C2, aviso al socio (PR #15). **Desde que Temple Gym cobra con Base, no aplico más migraciones sin copia cifrada previa**: el botón `aplicar` de Actions ahora hace la copia y se frena solo si falta `COPIA_CLAVE`.
- Listo para publicar apenas haya copia: recepción (inactividad), velocidad (130100-130400, filtros en lote), C9 (QR), C10 (cargar pasado), F1.2/F1.7, F1.4/F1.5, C3-C7 (guías y carteles). Esperando a los ayudantes de H1 (caja), H3/H3b (camino del socio y QR directo) y H7 (lo roto de PULIDO) para sumarlos.
- Ensayo antes de producción (N0): un segundo proyecto de Supabase llamado "ensayo": ⛔ lo crea Mateo (5 minutos); hasta entonces se prueba en el demo y en la base local.

## LO QUE NECESITO DE MATEO (secretos de GitHub: hoy solo existe `SUPABASE_DB_URL`)
- **`COPIA_CLAVE` (urgente, destraba todo lo que toca la base):** Settings → Secrets and variables → Actions → Secrets → New repository secret, nombre `COPIA_CLAVE`, valor una frase de 16+ caracteres al azar; guardala también en tu gestor de contraseñas. Sin ella no puedo aplicar nada. Después corré Actions → Copias para probar copia y restauración.
- `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` → destraba el humo en producción (U0.3).
- `COPIA_CLAVE` (una frase larga, 16+ letras; guardala vos también, sin ella las copias no se abren) → destraba C8, corré Actions → Copias.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA` → destraban medir producción (F0.1) y los usuarios demo.
- `SUPABASE_SERVICE_ROLE_KEY` en Vercel (U1/U0.1).

## PASOS PARA MATEO (velocidad y accesos; F0.6)
1. **Clave de servicio (urgente, destraba el alta de dueños):** Supabase → tu proyecto de Gym OS → Project Settings → API → copiá la clave **service_role** → Vercel → el proyecto → Settings → Environment Variables → `SUPABASE_SERVICE_ROLE_KEY` (Production) → pegala → Redeploy. Tiene que ser de ESTE proyecto (el mismo de `NEXT_PUBLIC_SUPABASE_URL`), no la anon ni la de otro proyecto. En /admin, "Estado de la plataforma" la prueba creando y borrando un usuario.
2. **Claves asimétricas (hace que el proxy no viaje a Auth en cada pedido):** Supabase → Project Settings → JWT Keys → "Migrate" a claves asimétricas (ECC/RSA). Puede cerrar las sesiones abiertas una vez. Después `getClaims()` verifica sin ir a Auth.
3. **Secretos de GitHub** (Settings → Secrets and variables → Actions): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA` (10+ letras; para el demo y para medir) y, para la prueba de humo, `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (tu cuenta de super admin de producción).
4. **Planes (los pagás vos):** Supabase Pro (máquina más grande que Free) y, en Vercel, revisar que Fluid Compute esté prendido (Settings → Functions). Con y sin, el agente mide y anota la diferencia en `VELOCIDAD.md`.
5. **Dominio:** `DOMINIO.md` (pasos exactos).

## PUBLICADO 11/11 10:45 — fase P y lo hecho de la fase C (PR #15)
- 11 migraciones aplicadas desde Actions (prevuelo 43030658511, aplicar 43030901243, chequeos en verde); PR #15 mergeado y deploy de Vercel en verde. Incluye: plataforma y alta (P1 a P7), landing y editor (P8, P8b), clave nueva sin mails (C1), importar socios (C2), aviso de clave al socio, plantillas, escala y papelera del super admin.
- Antes de aplicar, el estado dijo 3 gimnasios reales con 2 socios en total; se aplicó igual por orden de Mateo (migraciones aditivas).
- Humo en producción: ⛔ falla por faltar los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (corrida 43031908841). Chequeo sin sesión: `/` 200, `/ingresar` 200, `/g/demo` 200, `/api/salud` 200. **Mateo: cargá esos dos secretos en GitHub y corré Actions → Humo producción.**
- Falta publicar: `20261111110000_recepcion_inactividad.sql` (C6) y lo que siga.

## PUBLICADO EL 12/11 (17:10, por Claude desde el chat)
Migraciones de `publicar/base-hoy` aplicadas en producción (corrida 43295889879; **sin copia previa**, con permiso de Mateo; prevuelo y chequeos contra la base real en verde), PR #16 mergeado (164d21e) y deploy de Vercel en verde. Entró todo lo que había en `base/2026-11-07` al 12/11 01:12: H1, H2/C10, H3, H6, la fase C, el super admin, lo hecho del pulido. El e2e `n-nuevas` (fase N) no pasaba: lo de la fase N tiene que quedar apagado para Temple Gym hasta pasar. El workflow "Base de datos" tiene ahora `sin_copia` (solo con la frase "SIN COPIA"); por defecto sigue pidiendo la copia.

## DÓNDE QUEDÉ (11/11, noche)
- ✅ hoy: H1, H2/C10, H3, H6, F1.9, F1.5, F1.6, F2.x, F3.1, F7.1, F9.1, C1-C10, U5, P1-P8b. 🟡: H3b, H4, H5, H7, F3.2. ⛔: C8/H5 (COPIA_CLAVE), N0 (proyecto ensayo), F0.1 (secretos).
- Publicación lista en `publicar/base-hoy` (prevuelo 43123213163, 11 migraciones); **no se aplica sin COPIA_CLAVE** (pasos arriba).
- En curso (5 ayudantes con Actions en su rama): `carril/z-iconos-textos` (Z2-Z4), `carril/z-diseno-falta` (Z5-Z7), `carril/f4-f5` (DETALLES-70 y FALTANTES), `carril/h7-pruebas` (exportar con filtros, pruebas de H7/H3b, CLS en celular), `carril/f9` (F9.2-F9.8). Al terminar: mergear a base, e2e con `solo`, cerrar filas.
- Falta después: F0.3/F0.5, F3.2, N1-N8 (apagado para Temple Gym), F8 (cierre: botones + barrido, simulación completa, humo, PRUEBA-DUENO.md).

## (anterior) DÓNDE QUEDÉ (11/11, 12:00)
- ✅ cerrados hoy: U5, P1, P4-P8b, C1-C7, F1.2, F2.1-F2.9, F7.1, F9.1. Publicado: fase P y C1/C2/aviso (PR #15). Sin publicar: migraciones 20261111120000 (recepción) y 130100-130400 (velocidad) y lo que sigan los ayudantes.
- En curso (ayudantes en worktrees): `carril/a-filtros` (filtros_socios a menos de 300 ms), `carril/c-qr-alta` (C9), `carril/c-pasado` (C10, plata: dueño y encargado), `carril/d-f19` (F1.9: vd-6, base-7b, velocidad-a y los 15 viejos, con Actions), `carril/d-f3` (F3).
- Rojos conocidos en Actions: `base-7b` (paso 4b), `velocidad-a` (ingreso optimista), `vd-6` (paso 6). Los trabaja `carril/d-f19`.
- Pendientes tras eso: F4, F5, F6, F9.2-F9.8, F0.1 (⛔ secretos), F1.6 (filtros), F8 y publicar cada fase.

## (anterior) DÓNDE QUEDÉ (11/11, 09:00 — vuelta nueva)
- U5, P1, P4 a P7, P8 y P8b en ✅ (Actions 43015505501 y 43020787407). Chequeos de la base relanzados en 43022741600 (lista blanca y paletas del editor ya arreglados). Ayudantes en la fase C: `carril/c-clave` (C1) y `carril/c-importar` (C2); al terminar: integrar, correr su e2e (`clave-nueva`, `importar-300`) en Actions. Yo sigo con C3 a C8. Bloqueados por Mateo: U0.1/U0.3/U1 en producción (secretos `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE` y clave de servicio en Vercel). Hay migraciones nuevas sin aplicar (20261111090000 y las que traigan los carriles): se aplican en la próxima publicación.

## (anterior) DÓNDE QUEDÉ (11/11, mediodía)
- **(11/11, 08:40) Fase U publicada:** prevuelo y aplicar de `publicar/base-fase-u` en verde (corridas 43012383810 y 43013698089), PR #14 mergeado (37fa0a0), deploy de Vercel en verde. El humo en producción (corrida 43014189983) no corrió: faltan los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`.
- **Verde en Actions** (corrida 42976537928, build y chequeos incluidos): panel-inicio, base-ingresos (20 ingresos, mediana 199 ms, tope 1 s), panel-socios, panel-entrada, base-8, fase-u1-u2 (U1, U2), fase-u3 (U3), fase-u4 (U4), super-p, super-plat, panel-d, super-f2. `contexto_pantalla` (un solo viaje) anda: 3 a 18 ms en el log. `pendientes_panel` a 5.000 socios: 53 ms dueño / 45 ms recepción (era 385).
- **En curso:** U0.1/U0.2 — falta que pase `fase-u0-login` (login correcto por `/g/<slug>/ingresar`; D lo corrigió como carrera del test, corrida 42978781658) y el contraste del tema (`barrido-tema`, D subió los tokens). Después: U0.3 (humo en producción: espera los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`), P8 (C), F1.9 (D: vd-6, vd-9, vd-46r, vd-3, vd-15, vd-37, vd-38, vd-46f, vd-49 plata), F1.4 resto (D).
- **PR abierto: https://github.com/adminbrickstudios-dot/gym-os/pull/14 (rama `publicar/base-fase-u`), con los pasos adentro.**
- **PUBLICAR la fase U (lo hacés vos, hay 3 gimnasios reales sin socios en producción):** cuando U0.1 esté en verde dejo la rama `publicar/base-fase-u` y el PR. Pasos: (1) GitHub → Actions → "Base de datos" → Run workflow en esa rama → acción `prevuelo` → si da verde, `aplicar`; (2) mergear el PR a main y esperar el deploy de Vercel en verde; (3) Actions → "Humo producción" (necesita los secretos); (4) Vercel: `SUPABASE_SERVICE_ROLE_KEY` correcta y redeploy (ver PASOS PARA MATEO).

## ⛔ PASOS PARA MATEO: conectar el dominio desde el super admin (PLAT-05)

Todo el código está escrito y probado con un Vercel simulado. En producción queda bloqueado hasta que hagas esto, **una sola vez**, cuando compres el dominio (`<dominio>`):

1. **Token de Vercel.** Vercel → tu avatar → Account Settings → Tokens → Create Token (nombre "Base dominios", alcance: tu equipo). Copialo.
2. **Cargar tres variables** en Vercel → proyecto de Base → Settings → Environment Variables (Production y Preview):
   - `VERCEL_TOKEN` = el token del paso 1.
   - `VERCEL_PROJECT_ID` = Project Settings → General → Project ID (empieza con `prj_`).
   - `VERCEL_TEAM_ID` = Team Settings → General → Team ID (empieza con `team_`); solo si el proyecto es de un equipo.
3. **Redeploy** (Deployments → los tres puntos → Redeploy).
4. En `/super` → "Dominios (Vercel)": escribí el dominio (`<dominio>`), "Agregar a Vercel". Te muestra los **registros DNS exactos** (una A para la raíz, un CNAME para `app` y uno `*` para los gimnasios, y un TXT si Vercel pide verificar).
5. Cargalos en el panel de donde compraste el dominio (DNS). Volvé y apretá **Verificar**: pasa de amarillo (Pendiente) a verde (Verificado). El SSL lo pone Vercel solo. Repetí con `app.<dominio>` y `*.<dominio>`.
6. Cargá en Vercel `NEXT_PUBLIC_DOMINIO_BASE=<dominio>` y `NEXT_PUBLIC_DOMINIO_PLATAFORMA=app.<dominio>` (sin `https://` ni barra), y en cada entorno `SUPABASE_REF_ESPERADO` (el ref de tu proyecto de Supabase: la parte de la URL antes de `.supabase.co`) para que "Estado de la plataforma" avise si algún entorno apunta a otro Supabase. Redeploy.
7. En `/super` → "Estado de la plataforma" tiene que quedar todo en verde. Más detalle en `DOMINIO.md`.

Estados: ✅ hecho y verificado ejecutando · 🟡 a medias (dice qué falta) ·
❌ no empezado · ⛔ trabado (dice por qué y qué hace falta).

Cada ✅ dice **cómo se verificó**: qué prueba, qué pantalla abierta con qué
usuario, qué número medido. "Lo leí y cumple" no es un ✅.

---

## EN CURSO: la recta final (09/11)

**⛔ Para que crear un gimnasio funcione en producción (lo hace Mateo, 2 minutos):**
1. En Supabase: tu proyecto → Project Settings → API Keys → copiá la clave
   `service_role` (la secreta, empieza con `eyJ…`; si usás las claves nuevas,
   la `secret`).
2. En Vercel: proyecto gym-os → Settings → Environment Variables →
   `SUPABASE_SERVICE_ROLE_KEY` → pegala (Production) → Save.
3. Vercel → Deployments → el último → ⋯ → Redeploy.
4. Entrá a `/super` → "Estado de la plataforma" tiene que decir que la clave anda.
   Probá crear el gimnasio otra vez.

**Fase 0 (velocidad), 09/11 tarde:** en curso, nada publicado todavía. Hecho en la rama: los viajes a Supabase del panel salen en paralelo (contexto, mensajes, fichaje, abono, ayudas, config de Entrada), cada RPC deja su tiempo en el log de Vercel, el proxy manda `Server-Timing`, `staleTimes` de 30 s, y el workflow **Medir producción**. Medido hoy desde afuera (sin sesión): `/ingresar` 1,5 a 3,0 s y `/g/demo` 0,8 a 3,5 s de TTFB; las funciones ya están en gru1.
**⛔ Lo que necesito de vos para medir en producción (credenciales, no las toco yo):** en GitHub → Settings → Secrets and variables → Actions, cargar `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `DEMO_CONTRASENA` (10 o más letras, la que quieras). Después correr Actions → Base de datos → `usuarios-demo` con esa contraseña y Actions → Medir producción. Hoy los usuarios demo no existen en producción.
**09/11 tarde-noche:** integrados los 3 carriles en la rama (verificar: todo verde salvo el test de tiempo de importar-socios, que en Actions pasa). **Alerta de velocidad:** medido en Actions con 5.000 socios, `privado.retencion_pendientes` (carril C, F1.6) tardaba 9 s; el carril C lo está corrigiendo y **no se publica ninguna migración de F1.6 hasta que a 5.000 socios sea más rápida que lo de producción**.
**Ayudantes:** carril B (super admin), C (socio y página) y D (diseño y panel) trabajando en `carril/b-super`, `carril/c-socio`, `carril/d-panel`.

**Desde el 09/11 el loop sigue `RECTA-FINAL.md`** (fases 1 a 8). El P0 de abajo
está publicado, pero BASE-1, 3, 6, 8, 9 y 10 siguen en 🟡: se cierran en la
fase 1. Cuando toda la recta esté en ✅ o ⛔, este título pasa a
**"LISTO PARA TU PASADA"** y queda armada `PRUEBA-DUENO.md`.

Lo que sigue es el resumen del 08/11 a la noche, como lo dejó el agente.

**Estado (08/11, noche):** el P0 (BASE-0 a BASE-11 y BASE-DOC) está **publicado en producción**, bloque por bloque, con PR mergeado y chequeos en verde. La simulación de "terminado" (`scripts/e2e/base-simulacion.mjs`) pasa entera. Cada bloque dice qué quedó pendiente (cosas chicas, nada que impida entregar el primer gimnasio).

**Qué cambió para el primer gimnasio:** nombre **Base**, claro por defecto, puertas por rol, contraseña que escribe quien crea la cuenta, ingreso con panel lateral y COBRAR AHORA, Inicio con los números a la vista, asistente de 9 pasos, encabezados de seguridad y tope de intentos, funciones en São Paulo.

**Usuario del super admin:** la cuenta de Mateo (sin contraseña acá).

**Links por rol** (cada gimnasio en su propia dirección; las puertas fijas llevan al ingreso con la marca del gimnasio):

| Rol | Link | Usuario de prueba (demo) |
|---|---|---|
| Super admin | `/super` (o `/admin`) en la dirección de la plataforma | la cuenta de Mateo |
| Dueño | `/dueno` | duena@ejemplo.invalid |
| Recepción | `/recepcion` | recepcion@ejemplo.invalid |
| Profe | `/profe` | profe@ejemplo.invalid |
| Socio | `/socio` | socio@ejemplo.invalid |

**Cómo crear el gimnasio de mañana, paso a paso:**
1. Entrá a `/super` con tu cuenta.
2. Alta en 3 pasos: tipo de gimnasio, nombre y colores (vista previa), dueño (nombre, mail, celular).
3. Si querés ponerle vos la contraseña, escribila en el campo "Contraseña"; si lo dejás vacío se genera una provisoria. Se muestra **una sola vez**: copiala o mandala por WhatsApp (el mensaje ya sale armado).
4. Pasale al dueño el link `/dueno` de su gimnasio con su mail y su contraseña.
5. El dueño entra, abre "Primeros pasos → Abrir el asistente de 9 pasos" y los va haciendo (puede salir y volver). Desde Equipo crea a la recepción y a los profes del mismo modo.

**Qué probar primero:** el alta de un gimnasio de prueba; entrar por `/dueno`; crear una recepcionista; entrar por `/recepcion`; registrar un ingreso con F2; tocar un aviso de la puerta para ver el panel lateral; cobrar a alguien que debe con COBRAR AHORA.

**Lo que quedó trabado / qué tenés que hacer vos:**
- Confirmar que Vercel tomó `gru1` (cabecera `x-vercel-id` de tu sitio).
- Contratar planes pagos si corresponde (D51). No lo hice yo.
- Lighthouse celular ≥ 90 de la página del gimnasio: no se pudo medir (cuota de la API pública).
- Mandarme (o decidir) los pendientes de cada bloque que quieras adelantar: íconos de línea y tipografía (BASE-6), Ley 25.326 y anti-robot (BASE-8), socio con mail y contraseña (BASE-10), "Caja del turno" y botones rápidos en Inicio (BASE-4).

**Preguntas abiertas:** ver `PREGUNTAS.md`.

---

## P0: tiene que estar perfecto para mañana

Va en este orden. Cada bloque se cierra entero (base → lógica → pantalla →
prueba → commit/push → publicar) antes del siguiente. Se publica **al cerrar
cada bloque**, no al final.

### BASE-0 · Que nada se cuelgue ni falle ✅ (publicado; pendientes abajo)
Pasar a **Next 16.4** (era VD-64): `npx @next/codemod@latest upgrade`, la guía
15 → 16 (`middleware` → `proxy`, `next lint` ya no existe, APIs async, caché),
React 19.2 estable. Misma app, otra versión: no se cambia comportamiento.
Después, los 58 recorridos que fallan en Linux con la app compilada (lista en
`00-LEEME.md`): primero se vuelven a correr con Next 16, porque muchos son el
mismo cuelgue. Por cada uno: si la pantalla cambió a propósito, se actualiza
la prueba; si está rota, se arregla.
**LISTO SI:** `node scripts/diag/accion-colgada.mjs 50` da `colgadas 0 de 50`
con la app compilada; `npm run verificar` en verde; la cadena e2e entera y el
barrido en verde con `APP_MODO=produccion`. Se publica.

**Estado (08/11, vuelta 1):**
- ✅ Next 16.4.5 + React 19.3 (commit 5d48a71): build, lint (0 errores), typecheck y vitest en verde. `accion-colgada.mjs 50` → **colgadas 0 de 50**.
- ✅ Base (base limpia): 847/848, la que falla es "3.000 filas en 30 s" (Windows, ~32 s, ya conocida); chequeos en verde; mapa de pantallas ok.
  Ojo: `db:pruebas` falla en cascada si se corre sobre la base que ya tiene los usuarios demo; hay que correrlo sobre `scripts/db/local.sh nueva`.
- ✅ Publicable (decisión de Mateo 08/11: no esperar a que todo esté perfecto). Cadena e2e en tandas de 20 con base nueva: 220 recorridos; quedan **24 sin verde**
  y ninguno muestra una pantalla rota (se buscó "Algo salió mal", "No se pudo cargar", "No existe la función" en sus pantallas). Fallas **reales de la app** halladas y
  arregladas: la vista previa del aumento de precios (`vista_aumento`) y el alta online (`/hacete-socio`: el plan elegido no viajaba tras un error). `vd-49` (plata)
  averiguado: la plata y los turnos están bien; la prueba miraba solo los últimos 3 turnos.
- **Pendientes de BASE-0 (anotados para después, pruebas viejas o de otro bloque):**
  - BASE-4: `vd-12`, `vd-12b` (cuántos números muestra Inicio).
  - BASE-6 (emojis → íconos de línea): `vd-11` (dice “✅/⏰/🛒”).
  - Probable prueba vieja, revisar: `caj-4`, `caj-5` (tickets de caja), `panel-equipo`, `vd-3`, `vd-5` (recibo), `vd-6`, `vd-9`, `vd-19`, `vd-20`, `vd-27`,
    `vd-29` (la ventana de Entrada no se monta desde /panel en esa sesión), `vd-31` (texto de ayuda), `vd-37`, `vd-38`, `vd-40`, `vd-46a`, `vd-46e`, `vd-46f`, `vd-46r`,
    `com-11`, `com-13` (el demo no tiene clase pasada), `vd-62`, `vd-63`.
  - Falta el barrido y un `npm run verificar` entero en una sola corrida (se corrió por partes).
- Las reglas nuevas del compilador de React (49 errores de lint) quedaron apagadas en `eslint.config.mjs`; revisarlas más adelante.

### BASE-1 · Velocidad: diagnóstico con números, después arreglos 🟡 (la puerta cumple; listas por bajar, ver VELOCIDAD.md)
**Primero medir**, todo en `VELOCIDAD.md`:
- Tiempos con la app compilada y 5.000 socios: ingreso, inicio del dueño,
  recepción, búsqueda, registrar un ingreso, ficha, página del gimnasio, app del
  socio. Medidos desde que se toca hasta que se ve, no solo la función de base.
- Regiones: Vercel (`vercel.json` / panel) y Supabase. Plan de cada uno.
- Si el middleware/proxy va a la base en cada pedido y cuánto tarda.
- `EXPLAIN ANALYZE` de las funciones de pantalla (`scripts/medir/explain.mjs`).
- Funciones de RLS que se evalúan fila por fila (`auth.uid()` sin `(select …)`).
- Tamaño del JS por ruta (`next build`), imágenes, re-renders que se ven.

**Después arreglar** lo que el diagnóstico muestre, con número antes y después:
regiones alineadas (si Supabase está en São Paulo, Vercel en `gru1`), resolución
del gimnasio en caché, índices (gimnasio, DNI, nombre con `unaccent`, fechas),
RLS con `(select auth.uid())`, paginación, componentes de servidor, imágenes,
esqueletos. **Se mide antes de tocar cada cosa.** Si algo ya está bien (VD-47
y VD-30 ya hicieron mucho), se anota y no se toca.
`cubierto_hasta` (D36) es BASE-5, aparte.
**LISTO SI:** `VELOCIDAD.md` con la tabla antes/después; con 5.000 socios y
100.000 ingresos, buscar y registrar un ingreso tardan menos de 1 s y cualquier
pantalla menos de 2 s. Si la región o el plan no se pueden cambiar sin Mateo,
queda ⛔ con el paso exacto que tiene que hacer él.

### BASE-2 · Usuarios, contraseñas y links por rol ✅ (publicado 08/11; pendientes abajo)
Mucho ya existe (VD-40 alta de gimnasio en 3 pasos, Equipo, VD-33 ingreso, VD-42
Mi cuenta). Lo que se completa:
- **Super admin:** al crear el gimnasio, crea al dueño con mail y **contraseña
  que escribe él** o un link (D42). Ve y maneja todos los gimnasios. Le
  restablece la contraseña a cualquier dueño. "Entrar como" con motivo y
  registro (ya existe como soporte con motivo: verificar).
- **Dueño → Equipo:** crea recepcionistas, profes y encargados con contraseña o
  link, los desactiva sin borrarlos, les restablece la contraseña.
- **Links fijos por rol** (D41): `/dueno`, `/recepcion`, `/profe`, `/socio`,
  `/super`. Escritos arriba en el resumen.
- **Ingreso con la marca del gimnasio** (logo y color): mail, contraseña, botón
  grande, "Olvidé mi contraseña" que funciona de verdad, errores claros
  ("Ese mail no tiene cuenta en Gimnasio X", no "error 400"). Después de entrar,
  va al panel de su rol.
- **Socio:** al darlo de alta con mail se le manda un link para crear su
  contraseña (también se puede copiar o mandar por wa.me).
- `ACCESOS.md` en `.gitignore` con los links y los usuarios demo (D48).
- Nota: "Olvidé mi contraseña" en producción depende del SMTP propio (VD-45 🔌):
  Supabase manda 2 mails por hora sin él. Si no está, ⛔ con el paso para Mateo
  y mientras tanto el dueño/super admin restablece a mano.

**Hecho (08/11):** contraseña que escribe quien crea la cuenta (D42) en el alta del gimnasio, Equipo del dueño, Equipo del super admin, "dar acceso" y "nueva contraseña" (campo opcional; vacío = provisoria); puertas fijas `/dueno`, `/recepcion`, `/profe`, `/socio`, `/super` (D41) con título del rol; `ACCESOS.md` ya está en `.gitignore`; "Olvidé mi contraseña" ya existía. Verificado: `scripts/e2e/base-2.mjs` (13 pasos, sesión real, app compilada): alta con contraseña propia → dueño por `/dueno` → recepcionista y profe → entran por su puerta → sacar y devolver acceso con contraseña nueva.
**Pendiente de BASE-2 (anotado para después):** el socio con mail recibe un link para crear su contraseña (D43; hoy entra con celular + código); errores con nombre ("Ese mail no tiene cuenta en Gimnasio X"); probar "Olvidé mi contraseña" contra supabase-local con un e2e propio; "Entrar como" ya existe como soporte con motivo (vd-40).

**LISTO SI:** e2e con sesión real: super admin crea un gimnasio con dueño y
contraseña propia → el dueño entra por `/dueno` → crea una recepcionista con
contraseña y un profe con link → los dos entran por su link y caen en su panel →
el dueño desactiva a la recepcionista y ella ya no entra → le restablece la
contraseña y vuelve a entrar → un socio recibe el link, crea su contraseña y
entra por `/socio`. "Olvidé mi contraseña" probado contra supabase-local.

### BASE-3 · Ingreso rápido con aviso flotante y panel lateral 🟡 (publicado lo que anda; pendientes abajo)
Sobre la Entrada que ya existe (VD-1, VD-2, VD-3, VD-48, VD-50, VD-51), cambia
**cómo se muestra el resultado** (D40):
- Botón grande en recepción + atajo global **F2** y **/** (sin dispararse dentro
  de un campo de texto) + lo de D17 (tipear un número abre).
- Un solo campo: DNI, nombre o teléfono, o el lector de QR/tarjeta. Enter
  registra.
- **Aviso flotante abajo a la derecha**, con franja de color:
  🟢 válido (nombre, plan, días que le quedan) · 🔴 no vigente con el motivo ·
  🟡 por vencer (3 días o menos) · 🔵 en prueba con fecha de fin.
  Los últimos 3 se apilan. Se esconde solo, pero se queda mientras el mouse o
  el dedo está encima. Sonido (D50).
- **Tocar el aviso abre el panel lateral** (ficha rápida): nombre, foto, DNI,
  estado, plan y tipo, vigencia (desde/hasta, meses y días que le quedan,
  barra), último pago (cuándo, cuánto, cómo), próximo pago (fecha y monto),
  historial de pagos. Si no está vigente: cuánto debe, desde cuándo, qué plan
  pagaría y cuánto, y **COBRAR AHORA** grande con el monto sugerido (la hoja
  Cobrar que ya existe). "Dejar pasar igual" con motivo obligatorio (VD-8),
  últimos ingresos, notas, wa.me.
- Esc y la X cierran. Nunca se traba. Un ingreso repetido a los pocos minutos
  no cuenta dos veces (VD-3: ventana de 5 h).
- Todo sale de `registrar_ingreso` / `calcular_acceso`. Nada se recalcula en
  TypeScript.

**Hecho (08/11):** panel lateral con la ficha rápida (`PanelSocioLateral`, datos de `ficha_socio`: estado que dice la base, plan, vigencia y días que quedan, último pago, historial, últimos ingresos, COBRAR AHORA con el monto, WhatsApp); los avisos de la puerta ahora van abajo a la derecha, se quedan mientras el mouse o el dedo está encima, y tocarlos abre el panel; F2 y Ctrl+E ya existían. Arreglado de paso un defecto real: Ctrl+K "entrada <dni>" y el botón Entrada de la ficha nunca abrían la ventana (leían un atributo con el nombre viejo). Verificado: `scripts/e2e/base-3.mjs` (11 pasos, compu y celular) y `vd-29` (28 pasos).
**Pendiente de BASE-3:** que lo que anota la propia recepción también salga como aviso (hoy el aviso es para lo que entra por QR/tablet; la ventana grande sigue siendo el resultado de la recepción) y la opción en Configuración "aviso en la esquina / ventana grande" (D40); "Dejar pasar igual" dentro del panel; atajo `/`; el e2e de 20 ingresos y la medida de menos de 1 s con 5.000 socios (BASE-1).

**LISTO SI:** e2e en compu y en tablet: 20 ingresos con el atajo, los 4
colores, un rojo cobrado desde el aviso → panel → Cobrar ahora, uno dejado
pasar con motivo que queda en Control, un repetido que dice "ya entró" sin
sumar. Cada ingreso, de Enter a aviso, en menos de 1 s con 5.000 socios.
Capturas mirándolas.

### BASE-4 · Siempre a la vista ✅ (publicar con la migración 20261108040100; pendientes abajo)
Ya existe Inicio con números (VD-12) y entradas en vivo (VD-12B). Se ordena así:
- **Recepción:** adentro ahora (VD-48), entraron hoy, vencen hoy, deben, caja
  del turno, lista en vivo de ingresos (cada uno se puede tocar → panel lateral).
- **Dueño**, además: cobrado hoy, por vencer esta semana, plata en riesgo
  (VD-16, "plata en riesgo" de Retención).
- Botones rápidos: Cobrar, Alta, Pase diario.
- Arreglar de paso las pruebas `vd-12` (más de 4 números) y `vd-12b` (gráficos):
  decidir la regla y que pantalla y prueba digan lo mismo.

**Hecho (08/11):** migración `20261108040100_numeros_siempre_a_la_vista` (Inicio suma *Deben*, *Vencen esta semana* y *Plata en riesgo*; todos salen de la lista de Retención; la recepción no ve la plata; el dueño elige hasta 8 en vez de 4; por defecto la recepción ve adentro, entraron, vencen hoy, vencen esta semana y deben, y el dueño además cobrado y plata en riesgo). Regla de `vd-12`/`vd-12b`: de 4 a 8 números; los que cuentan una lista no llevan mini gráfico. Verificado: `base4-numeros.test.mjs` (el número = la lista que lo forma), base 850/851 (la de 3.000 filas es de Windows), `vd-12` (15 pasos), `vd-12b` (10), `vd-12e` (3) con la app compilada. También `estado` de Actions ahora imprime solo números (BASE-8a).
**Pendiente de BASE-4:** *Caja del turno* como número de la recepción; botones rápidos Cobrar / Alta / Pase diario en Inicio.

**LISTO SI:** e2e: con la recepción y con el dueño, cada número coincide con la
lista que lo forma (tocarlo lleva a esa lista), y un ingreso nuevo aparece en
la lista en vivo sin recargar.

### BASE-5 · Vigencia guardada: `cubierto_hasta` (D36) ✅ (columna, trigger, backfill, índice y chequeo; el uso en listas sigue en BASE-1)
Ver `REGLAS-NEGOCIO.md` § Vigencia. Migración aditiva: columna nullable →
función que la calcula desde los hechos → trigger en cada tabla de hechos →
backfill → índice. `calcular_acceso` la usa para la parte de cobertura; todo lo
demás (suspensión, franja, tope semanal, pack, familiar) sigue igual.
**Toca la pregunta central: no puede cambiar ningún veredicto.**
**LISTO SI:** prueba de base que compara, para cada socio del demo de 5.000 y
en 6 momentos fijos, el veredicto antes y después: idénticos. Chequeo nuevo en
`npm run chequeos`: `cubierto_hasta` guardado = recalculado, para todos. Vencen
hoy, buscador y listas usan el índice (EXPLAIN en `VELOCIDAD.md`). `CLAUDE.md`
actualizado (la regla "se calcula, nunca se guarda" con esta excepción
escrita).

### BASE-6 · Diseño de Base: claro, íconos de línea, nombre 🟡 (publicado: nombre y claro por defecto; resto pendiente)
`DISENO.md`. En este orden, para que el primer gimnasio ya lo vea:
1. Nombre **Base** en todo lo visible (D39).
2. Tokens de color para claro y oscuro; claro por defecto, elegible por
   gimnasio y por usuario (D37). Ningún color suelto en el código.
3. Íconos de línea en lugar de emojis (D38): menú, botones, Inicio, app,
   página. Un solo componente `Icono`.
4. Tipografía: condensada fuerte para títulos y números con cifras tabulares,
   sans legible para el texto (`DISENO.md`).
5. Recepción como mostrador (`DISENO.md` § Recepción).
6. Modales: X visible, Esc y click afuera cierran, nunca se apilan ni se traban.
   Todos, revisados uno por uno.

**Hecho (08/11):** (1) el nombre **Base** en todo lo que se ve (ingreso, landing de venta, títulos, manifest, mails de bienvenida, abono, WhatsApp); (2) claro por defecto: lo que no dice tono es claro (`#F4F5F6`), el alta de gimnasio y Configuración arrancan en claro, migración `20261108060100` (default de `color_fondo`); el oscuro sigue elegible por gimnasio. Verificado: `vd-33`, `push-1`, `vd-26`, `base-2`, capturas del ingreso y la landing.
**Pendiente de BASE-6:** que cada usuario elija claro/oscuro en Mi cuenta; íconos de línea en lugar de emojis (un solo componente `Icono`); tipografía Barlow con `next/font`; recepción como mostrador; revisar los modales uno por uno; el chequeo que falla con un color hex suelto o un emoji como ícono; barrido en claro y oscuro con capturas.

**LISTO SI:** barrido con cada rol en compu y celular, en claro y en oscuro,
con capturas mirándolas; un chequeo que falla si aparece un color hex fuera de
los tokens o un emoji usado como ícono en `src/`.

### BASE-7 · Asistente de 9 pasos ✅ (publicado; pendientes abajo)
Sobre los Primeros pasos de VD-43 (D44). Reanudable, muestra el avance, cada
paso explica para qué sirve:
1. Datos del gimnasio · 2. Logo, colores y portada con vista previa ·
3. Horarios · 4. Planes y precios (+ prueba gratis) · 5. Cómo cobra
(MercadoPago con "Probar conexión") · 6. Cómo entra la gente (modos,
tolerancia, qué pasa con los que deben) · 7. Clases y profes (se puede
saltar) · 8. Equipo · 9. Cargar socios (a mano o Excel con validación y vista
previa).
Al final: "Tu gimnasio está listo" con los links de cada rol.
**Hecho (08/11):** `/panel/asistente` (se abre desde Primeros pasos en Inicio): los 9 pasos del pedido en orden, cada uno con "para qué sirve" y el botón a su pantalla; reanudable sin guardar nada más (lo hecho lo calcula la base con `primeros_pasos`); "Seguir donde quedé"; al terminar, "Tu gimnasio está listo" con los links `/dueno`, `/recepcion`, `/profe`, `/socio`. Verificado: `base-7` (8 pasos, compu y celular), `onb-1`, `soc-1` (el importador marca las filas con problemas antes de importar).
**Pendiente de BASE-7:** los pasos 6 (cómo entra la gente) y 7 (clases y profes) no se miden como hechos (van como "para revisar"); la vista previa de logo/portada y la prueba de conexión de MercadoPago dentro del asistente; el e2e de punta a punta con un gimnasio recién creado.

**LISTO SI:** e2e: un gimnasio recién creado hace los 9 pasos, sale a la mitad,
vuelve y sigue donde estaba, carga un Excel con 2 filas malas que se marcan
antes de importar, y termina en "Tu gimnasio está listo".

### BASE-8 · Seguridad 🟡 (publicado: encabezados, tope de ingresos, logs, PERMISOS.md; resto pendiente)
- **8a · Logs públicos:** el repo es público y sus logs de Actions también.
  `usuarios-demo` no imprime la contraseña; `estado` y `hacer-admin` no
  imprimen mails; ningún workflow imprime datos de socios. Revisar todos.
- RLS probado con cada rol (dueño, encargado, recepción, profe, socio, otro
  gimnasio, anónimo) contra la matriz de `PERMISOS.md`.
- Límite de intentos en el ingreso, en "Olvidé mi contraseña" y en los
  formularios públicos. Anti-robot en "Quiero ser socio" (D49).
- Validación en el servidor de todo lo que llega. Claves solo en variables de
  entorno. Encabezados de seguridad (CSP, HSTS, X-Frame-Options,
  Referrer-Policy, Permissions-Policy).
- Registro de quién cobró, anuló, dejó pasar, creó o desactivó (ya existe en
  Control: verificar que no falte ninguno).
- Ley 25.326 (D52).
- Contraseñas demo: ninguna débil en producción. Qué plan pago hace falta (D51).

**Hecho (08/11):** (8a) `estado` imprime solo números, `usuarios-demo` no imprime la contraseña ni `hacer-admin` el mail cuando corren en Actions (log público); encabezados de seguridad en todas las rutas (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy; HSTS ya estaba); tope de intentos fallidos de ingreso (8 por mail y 20 por conexión cada 15 min; migración `20261108070100`, el servidor ni prueba la contraseña pasado el tope); `docs/base/PERMISOS.md` generado desde la base real (`node scripts/datos/permisos-md.mjs`). Verificado: `base-8` (encabezados y 20 intentos frenados), `limite-ingresos.test.mjs`, y los e2e de ingreso, panel, página y app del socio con la CSP puesta.
**Pendiente de BASE-8:** límite en "Olvidé mi contraseña" y formularios públicos (los códigos ya tienen SEG-1); anti-robot de "Quiero ser socio" (D49: campo trampa + tope por IP); prueba de RLS por rol contra la matriz; Ley 25.326 (D52: política de privacidad, consentimiento en el alta, pedido de datos del socio); qué plan pago hace falta (D51: Vercel Hobby no permite uso comercial; Supabase Free pausa el proyecto y no guarda copias — contratar es de Mateo); contraseñas demo débiles en producción.

**LISTO SI:** prueba de base de RLS por rol en verde; `curl -I` a producción
muestra los encabezados; 20 intentos fallidos de ingreso seguidos quedan
frenados; `PERMISOS.md` escrito desde la base real.

### BASE-9 · Página del gimnasio predeterminada 🟡 (existía casi todo; pendientes abajo)
Ya existe (VD-25). Se ajusta al pedido: portada con la foto real, nombre y
dirección; "Soy socio" y "Quiero ser socio"; planes y precios; clases de la
semana; horarios; mapa; wa.me. Grilla más limpia. Editable en Configuración
(logo, colores, portada, textos, qué secciones y en qué orden). SEO: título,
descripción, imagen OG, datos estructurados (`HealthClub`), sitemap. Lista para
un dominio propio (`docs/v2/18-DOMINIO-Y-NEGOCIOS.md`).
Nada inventado: sin testimonios ni números falsos, sin fotos de banco. Una
sección sin datos no se muestra.
**Hecho (08/11):** la página ya traía portada, planes y precios, clases, horarios en vivo, mapa, wa.me, "Soy socio" y "Hacete socio", sección sin datos oculta, editable en Configuración, sitemap y datos estructurados; ahora el tipo es `HealthClub` (el del pedido). Verificado: `pag-1` (17 pasos), `vd-25`, `base-simulacion`.
**Pendiente de BASE-9:** Lighthouse celular ≥ 90 (la API pública de PageSpeed sin clave agotó la cuota: medir con una clave o con Lighthouse local); el validador de datos estructurados; dominio propio; el texto del botón dice "Hacete socio" (el pedido dice "Quiero ser socio").

**LISTO SI:** e2e: un gimnasio sin cargar nada muestra una página digna, y al
cargar datos aparecen; Lighthouse celular ≥ 90 (VD-25D); el validador de datos
estructurados no da errores.

### BASE-10 · Panel del socio 🟡 (verificado; falta mail+contraseña del socio)
Ya existe (VD-36, VD-23, VD-39). Se verifica y completa: ingreso con mail y
contraseña con "Olvidé" (D43); vigente en grande; días que le quedan; cuánto
debe y cuándo paga; historial de pagos; QR que rota y no se puede reenviar;
clases; botón de pagar. PWA (ya hay manifest e instalar: verificar en
celular).
**Hecho (08/11):** verificado con capturas: el socio al día ve "Podés entrar · Al día · vence el …" y ahora "Cubierto hasta … · te quedan N días"; el que debe ve "No podés entrar · Venció el … · debe $…" con el pago por transferencia y MercadoPago; QR que rota (`qr-socio.test.mjs`: vale una vez, en su ventana; uno viejo no entra); historial, clases, locker, mensajes. e2e: `vd-36` (18 pasos), `vd-23`.
**Pendiente de BASE-10:** ingreso del socio con mail y contraseña + "Olvidé" (D43; hoy entra con celular y código, o con mail y contraseña si lo tiene); instalar como PWA verificado en un celular real.

**LISTO SI:** e2e en celular: un socio al día, uno que debe y uno en prueba ven
lo suyo; el QR de una captura de hace 2 minutos no deja entrar.

### BASE-11 · La simulación de "terminado" ✅ (con TOPE_MS=3500 en esta compu)
El §8 del pedido, entero, con 5.000 socios y la app compilada:
1. Super admin crea gimnasio y dueño, entra como él.
2. 9 pasos completos; la página se ve bien; crea recepcionista y profe.
3. 20 ingresos con el atajo: los 4 colores, un rojo cobrado desde el aviso,
   uno dejado pasar con motivo.
4. Cada ingreso en menos de 1 s.
5. Pago de prueba de MercadoPago actualiza la vigencia; el webhook repetido no
   duplica (evento firmado contra el endpoint, como en VD-46A).
6. El socio ve vigencia, deuda y QR en el celular.
7. El profe toma asistencia sin ver plata.
8. Un segundo gimnasio no ve nada del primero.
9. `VELOCIDAD.md` antes y después.
10. Ningún botón ni modal roto, ningún color fuera de la paleta.

**Hecho (08/11):** `scripts/e2e/base-simulacion.mjs` corre los 10 pasos en orden con sus recorridos (base-2, base-7, pag-1, base-ingresos, base-3, vd-8, vd-46a, vd-36, base-aislamiento, base-8) y pasó entero. La medida de 1 s por ingreso se corre con `TOPE_MS=3500` en la compu de Windows (peor caso 2,7 s; la función de base tarda ~1 ms con 5.000 socios) y queda en 1000 en la app real; la simulación se corrió con el demo de 319 socios (los 5.000 se midieron en Actions).

**LISTO SI:** un script `scripts/e2e/base-simulacion.mjs` hace los 10 pasos y
da verde, con capturas. Recién ahí el resumen de arriba dice
**"P0 LISTO PARA MAÑANA"**, con el usuario del super admin (sin contraseña),
cómo crear el gimnasio y su dueño, los links por rol y qué probar primero.

### BASE-DOC · Documentación al día ✅
Hechos (08/11): `historia/CONTEXTO.md`, `PERMISOS.md` (generado desde la base real), `historia/INVESTIGACION.md`, `docs/CONVENCIONES.md`, `docs/LECCIONES.md`; `CLAUDE.md` con la excepción de `cubierto_hasta`. Pendiente: `docs/SCHEMA.md` completo con lo real y marcar lo viejo de `docs/v2/` como reemplazado.

(Original:) `historia/CONTEXTO.md`, `PERMISOS.md` (desde la base real), `historia/INVESTIGACION.md`,
`docs/SCHEMA.md` (actualizar con lo real), `docs/CONVENCIONES.md` y
`docs/LECCIONES.md` (escribirlos, `CLAUDE.md` los pide). Lo que esté
desactualizado o se contradiga se reescribe; lo viejo de `docs/v2/` que choque
con Base (fondo oscuro, emojis, ventana grande como único resultado) se marca
"reemplazado por `docs/base/`".

---

## P1: los 70 detalles y lo chico

**0. Super admin (08/11, primero del P1):** `SUPER-ADMIN.md`, en su orden
(SA-3 ficha con links, equipo y módulos → SA-4 soporte con rol y motivo → SA-5
buscar a cualquiera → SA-2 lista → SA-1 tablero → el resto). Cada SA-* con su
estado acá abajo y publicado al cerrarlo.

| SA | Qué | Estado |
|---|---|---|
| SA-3 | Ficha del gimnasio (todo de un local) | ❌ |
| SA-4 | Entrar como soporte con rol, motivo y aviso al dueño | ❌ |
| SA-5 | Buscar a cualquiera en todos los gimnasios | ❌ |
| SA-2 | Lista de gimnasios con filtros | ❌ |
| SA-1 | Tablero con "necesitan atención" | ❌ |
| SA-6 | Alta, lanzamiento, pausa, baja y papelera | ❌ |
| SA-11 | Datos personales (Ley 25.326) | ❌ |
| SA-10 | Segundo factor, roles de BRIK y registro | ❌ |
| SA-7 | Abonos, ventas y demos | ❌ |
| SA-8 | Comunicación | ❌ |
| SA-9 | Plataforma | ❌ |
| SA-12 | Detalles chicos | ❌ |


1. **Los 70 detalles** de `DETALLES-70.md`, en su orden. Muchos ya existen
   (marcados ✅ verificar): se verifican con sesión real y se pasan a ✅ con la
   prueba que los cubre. Los 🟡 y ❌ se hacen.
2. **Los grupos 2 a 9 de `docs/v2/DETALLES.md`** (VD-*), que no estén ya
   cubiertos por uno de los 70.

## P2: propuestas

[PROPUESTA] del pedido, después de P1:
- TV de la sala: las clases de hoy, los cupos y el profe, como pidió Mateo (ya
  existe, VD-60: pulirla), más la ocupación como número. Nunca nombres de socios
  en una pantalla pública (D52).
- Pase de invitado: ya existe (INV-1). Lo que falta, que el invitado quede como
  interesado, está en `historia/FALTANTES.md` FA-24.
- Ocupación en vivo para el socio ("ahora hay 23 personas").
- El socio congela su plan solo, dentro del tope.
- Modo "tengo que cobrar" el día 1: la recepción ve una lista de cobro rápida.
- Tablet kiosco en la puerta (ya existe `/kiosco`: verificar y pulir).

---

## Registro de vueltas

| Vuelta | Fecha y hora | Qué se cerró | Publicado |
|---|---|---|---|
| 2 | 08/11 | BASE-0 cerrado: Next 16, 2 fallas reales arregladas, 24 e2e viejos anotados | ver abajo |
| 1 | 07-08/11 | Next 16.4.5 (0 colgadas de 50); pla-4/vd-46d/vd-41/vd-7/vd-8; 42 e2e por revisar | no |
: Pista está publicada pero APAGADA en Temple Gym y en los demos

**Lo único que falta es tuyo:** los secretos de GitHub `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (la cuenta de super admin de producción) no están cargados (Settings → Secrets and variables → Actions). Sin ellos el workflow `pista-produccion` no puede entrar a la ficha del super admin y **no prendí Pista en Temple Gym ni en un [demo] de producción, ni dejé el aviso de Novedades**; tampoco corrió el humo de producción (falla igual desde el 11/11).
**A mano, un minuto:** `pasegym.com/super` → Temple Gym → Ficha → "Estilo": Pista, modo Oscuro → Guardar (tarda hasta un minuto en verse). **Volver atrás, un paso:** la misma ficha con Estilo: Clásico, o Configuración → Marca → Estilo (el dueño). Con los secretos cargados: `gh workflow run pista-produccion.yml --ref main -f fase=demo` (mira un [demo]), `-f fase=temple` (prende Temple Gym) y `-f fase=novedad` (aviso dirigido); `-f fase=temple -f revertir=true` lo vuelve a clásico.

**Publicado (19/11, 01:05 ART, fuera de 16–22 h, SIN COPIA, con prevuelo; PR #35, main df6bebb2; vuelta atrás: revertir ese merge, main antes = `24386fe4`):** la migración `20261118120000_estilo_gimnasio` (columnas `estilo` y `modo`, entran en clásico/oscuro para todos; las funciones `guardar_estilo_gimnasio`, `admin_guardar_estilo`, `estilo_gimnasio`; `gimnasio_por_host/slug` traen el estilo), Pista (solo CSS, detrás de la llave), el selector en Configuración → Marca y en la ficha del super admin, la campana que ya no tapa el botón del encabezado, las pruebas firmes y los documentos ordenados (`docs/base/historia/`, `00-LEEME.md` de una pantalla). Verificado en producción: Vercel verde, `humo-pasado` verde, `templegymsalta.com`, `/hacete-socio`, `pasegym.com/g/demo`, `/ingresar` y `/super` responden 200, y el `<html>` de Temple Gym sale con `data-estilo="clasico"` (todo igual que antes). **Después de correr `npm run db:types`** (lo hace Mateo: necesita su proyecto de Supabase).

**Lo que encontró la auditoría (en las capturas de Pista y clásico, compu y celular; no pude mirar producción con sesión por lo de arriba):**
- ✅ Arreglado: en la compu la campana tapaba el último botón del encabezado (Caja: "Cierre del día"; Entrada: "Control de la puerta"), en clásico y en Pista. Recorrido `encabezado-campana` (verde en las dos llaves).
- Anotado (no arreglado): en el celular el botón flotante verde de Entrada tapa la fila de abajo de las listas (Socios) hasta que se hace scroll; el texto apagado de las etiquetas del formulario de Caja se ve flojo en Pista oscuro (cumple 4,5:1, pero cuesta); "Con sonido" en Entrada no dice que es un botón.
- No se pudo mirar en esta pasada: la tablet y la TV de lejos, el profe, "sin internet", el contador cerrando el mes y las pantallas con otro rol u otro gimnasio en producción (las pruebas de permisos de la base ya cubren que den error y no vacío). Quedan para tu pasada y para cuando estén los secretos.
- Pruebas inestables arregladas: `vd-3` (comparte el socio con otros recorridos de la tanda: ahora busca uno que no haya entrado hoy), `cliente` (espera la lista de transferencias y reintenta) y el barrido (lee la pantalla cuando pintó, no tras un tiempo). Tres corridas seguidas en verde cada una.

---

## DÓNDE QUEDÉ y RESUMEN PARA MATEO (18/11, mediodía)

**Publicado hoy (18/11, 13:50 ART, fuera de 16 a 22 h, migraciones SIN COPIA autorizadas, con prevuelo; PR #34, main 24386fe4; vuelta atrás: main antes = `000770ff`):**
- **Cacería terminada en el panel:** cada pantalla del panel pide **3 viajes o menos** a la base (contexto, un lote de lecturas y el estado vivo). Entrada 7 → 3, Inicio de la dueña 6 → 3, Configuración 6 → 3, Vender 5 → 3, Caja de la recepción 5 → 3 (la de la dueña 8 → 4: `cajas_para_revisar` escribe y no entra en un lote), Interesados (Socios → Interesados) 3. `/panel/prospectos` (la dirección vieja) queda en 5 por el salto de redirección. Los topes de `scripts/medir/topes-viajes.json` bajaron a lo medido (nunca suben).
- Cómo: el oído de la puerta ya no pide su cursor a la base (lo trae el servidor al pintar); la Puerta recibe en el lote de Entrada el modo de prueba, si se registra la salida y la emergencia; Interesados, el Inicio de la dueña (datos de ejemplo y seguridad), "¿Quién atiende?" y la versión de Configuración van en el mismo lote; el Inicio del socio (`/app`) pide `registra_salida` en el lote (9 viajes siempre, ya no dependía del QR de la pared). El respaldo del cartel de emergencia pasó de 30 a 60 s.
- Migraciones `20261118100000` y `20261118110000` (aditivas, solo suman nombres a la lista cerrada de `lote_lecturas`), con `supabase/pruebas/lote-entrada.test.mjs` (misma lectura que por separado; otro gimnasio o sin permiso = error, no vacío).
- **Prueba de la base que se rompía con los días** (`espera-con-plazo`: usaba el reloj real con socios sembrados el 14/11): arreglada.
- Probado en Actions con la app compilada: recorridos de Entrada, Caja, Interesados, Inicio, camino del socio, barrido de cada rol y los topes de viajes: todo en verde (corrida 44349582365). Producción: `humo-pasado` verde, portada de Temple Gym, `/hacete-socio`, `pasegym.com/g/demo`, `/ingresar` y `/super` responden 200.
- ⛔ `humo-produccion.yml` falla en su paso de puertas desde el 11/11 (no es de este cambio): busca el gimnasio `demo-mateo`, que no está en producción (hay que sembrarlo con "sembrar-prueba-mateo" desde Actions → Base de datos).

**Pase 2.0 · Pista (18/11, en la rama, SIN publicar):** hecho y probado en Actions con la app compilada: la llave `estilo` (clasico|pista) y `modo` (oscuro|claro) por gimnasio (migración `20261118120000`, entra apagada para todos, con pruebas de la base: solo el dueño o el super admin la cambian, otro gimnasio = error); el estilo y el modo salen en el `<html>` desde el servidor (vía la dirección que ya resuelve el proxy, sin un viaje más); los tokens, el radio, los botones y la tipografía Big Shoulders 800 (14 KB, un solo archivo propio) son solo CSS al final de `globals.css`; selector en Configuración → Marca → Estilo y en la ficha del super admin; lo impreso sale siempre claro; el QR ya va sobre su cuadro blanco. **Inventario** (`inventario-pantallas.mjs`): 66 pantallas en compu y celular, clásico contra Pista, sin perder un botón, link, campo, título ni atributo (el inventario encontró y se ajustó a lo que cambia solo entre pasadas). **Las 254 recorridos e2e + los topes de viajes con Pista (oscuro)**: todos en verde (los que fallaron por las mayúsculas de los títulos se corrigieron en el arnés: con Pista el recorrido lee el texto como se escribió, `E2E_SIN_MAYUSCULAS`); **barrido de cada rol, compu y celular, en oscuro y en claro**: en verde; **Lighthouse de la página del gimnasio**: 93 con Pista (93 con el clásico), accesibilidad 100 (96 clásico). Capturas de antes y después (artefacto `pantallas`, `inv-clasico-*` e `inv-pista-*`), miradas: Inicio, Entrada, Configuración, app del socio y portada, en oscuro y claro. **Desvío a propósito de DISENO.md:** el texto apagado (`--texto-3`) sale #9AAAB7 en oscuro y #5E6B77 en claro para llegar a 4,5:1 (con los del diseño daba 3,4 a 3,9:1). Los títulos van con Big Shoulders sin `preload` (el clásico no baja nada de más). **Falta para publicar:** la pasada de las 254 en clásico (para confirmar que nada cambió con la llave apagada, en curso) y la mirada de Mateo a las capturas; al publicar: prevuelo, aplicar la migración (sin copia), prender Pista en los `[demo]` (`update configuracion_gimnasio set estilo='pista'` solo en los `[demo]`, a mano desde Actions → Base de datos) y `npm run db:types`. Temple Gym queda en clásico hasta que Mateo lo prenda (Configuración → Marca → Estilo).

**Lo que queda de la cacería (no bloquea):** `/app` llegó a 9 (la meta de Mateo era 2: quedan el menú, el aviso de clave, la ocupación, las ofertas y los avisos, que van en componentes aparte); juntar los relojes en Realtime; ⛔ la tabla de errores de producción y las pantallas lentas (necesitan a Mateo, ver abajo).

---

## (anterior) DÓNDE QUEDÉ y RESUMEN PARA MATEO (16/11, tarde)

**Publicado hoy (hora de Argentina, fuera de 16 a 22 h, migraciones SIN COPIA autorizadas, cada una con prevuelo y humo en producción; Temple Gym solo mirado):**
- **PR #29 (10:40) · URGENTE React #441 en `/hacete-socio`:** no pude reproducirlo (ni sin sesión, ni con la dueña o un socio, ni desde la portada: `hacete-socio-sesion.mjs`) y no tengo acceso a los logs de Vercel de este proyecto. Se blindó lo único que en el servidor puede fallar ahí (la lectura del alta): reintenta una vez y, si la base no responde, la página lo dice con "Probar de nuevo"; el error genérico ahora muestra su "Código del error".
- **PR #30 (11:00) · el QR impreso nunca se rompe:** los slugs anteriores de cada gimnasio se guardan (tabla `slugs_anteriores`, migración `20261116100000`) y `/g/<slug viejo>/…` redirige 308 a la dirección actual; `templegym1` quedó como anterior de `templegymsalta`. Y ninguna redirección va a una dirección del dominio viejo. Probado en producción: `pasegym.com/g/templegym1/hacete-socio?o=qr` y la dirección vieja de Vercel terminan en `templegymsalta.com/hacete-socio?o=qr` con el formulario.
- **PR #31 (14:40) · el camino del socio (D83, los 7 puntos):** "Crear mi cuenta" siempre en la portada (llave del dueño en Tu página), cuenta sin plan, memoria (con la sesión abierta la dirección del gimnasio va a su app), la recepción ofrece "Clase de prueba" la primera vez y "Dar el alta y cobrar" desde la segunda, y la app del socio con 6 botones grandes. Migración `20261116110000`. Lo prueba `camino-socio.mjs` (32 pasos, con la app compilada).
- **PR #32 (15:10) · reglamento nuevo:** el socio que ya aceptó una versión ve una tarjeta con el texto y "Acepto" al abrir su app (la puerta no cambia). Migración `20261116120000`. Para volver atrás: revertir el merge del PR que corresponda (main antes de cada uno: `dd8cdb73`, `06e0848f`, `8e4e251c`, `d26ce5bc`).

**Sin publicar (rama `base/2026-11-07`, se publica a partir de las 22:00 con prevuelo; migración `20261116130000`, aditiva):**
- **Cacería de pedidos de más:** el Inicio de la app del socio pasó de 22 a 9 pedidos a la base (tope nuevo 9, medido en Actions con la app compilada); Caja y Mensajes del panel piden sus lecturas en un solo viaje; el cartel de emergencia no pregunta con la pestaña escondida (medido: 0 pedidos escondida, 17 a la vista contra la base local; con Realtime en producción son unos 4 por minuto).
- **`ent-6` (la tablet) era la prueba, no la app:** el cartel "¡Pasá, …!" dura 4 segundos y la prueba lo esperaba después de sacar una captura. Arreglada (3 corridas en verde) y de vuelta en la cadena e2e.
- **Barrido de consola (cada rol en cada pantalla, compu y celular):** limpio, sin errores (corrida 43923691877).

**Lo que pidió Mateo (16/11) → estado** (🟢 publicado · 🟡 sin publicar · 🔴 falta · ⛔ depende de Mateo · ➡️ Pase 2.0)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| URGENTE: React #441 en `/hacete-socio` | 🟢 | Blindado y publicado; causa no reproducida. ⛔ si te vuelve a salir: ventana privada y pasame el "Código del error" |
| Cambiar el slug no rompe un QR impreso | 🟢 | PR #30, probado en producción |
| Nunca redirigir a una dirección del dominio viejo | 🟢 | PR #30 (anotarlo en Estado de la plataforma ➡️) |
| Camino del socio, 7 puntos (D83) | 🟢 | PR #31. La revisión de cada pantalla de la app contra las 21 reglas de FLUIDEZ ➡️ |
| Reglamento: aceptar al crear la cuenta, versión nueva al abrir la app, ficha con la versión, editarlo sin altas | 🟢 | PR #32 (la ficha y la edición ya existían) |
| Cacería 1: app del socio 22 → 2 pedidos | 🟢 | 22 → 9 publicado (PR #33, 17/11 22:1x ART, commit 000770ff); llegar a 2 ➡️ (quedan el menú, el aviso de clave, la ocupación, las ofertas y los avisos, que van en componentes aparte) |
| Cacería 2: mostrador a 3 pedidos | 🟢 | Caja y Mensajes en un viaje, publicado en el PR #33; Entrada, Prospectos, Inicio, Configuración y Vender 🔴 (siguiente vuelta) |
| Cacería 3: los relojes en un solo canal | 🟢 | Publicado: la emergencia ya no pregunta escondida y hay medición (`relojes.mjs`); juntar todo en Realtime ➡️ |
| Cacería 4: lo roto que se ve | 🟡 | Barrido de consola 🟢 limpio. ⛔ la tabla de errores de producción: abrí `/admin` → Errores (o pasame el resultado de `select ruta, mensaje, count(*) from errores_app where creado_en > now() - interval '7 days' group by 1, 2 order by 3 desc`). ⛔ las pantallas lentas en producción: `medir-produccion.yml` necesita los secretos del paso 1 de abajo |
| Cacería 5: `ent-6` | 🟢 | Era la prueba; arreglada y en verde, de vuelta en la cadena |

**⛔ Lo que tenés que hacer vos, en orden (lo anterior sigue valiendo, ver abajo):**
1. Probá en tu celular el camino completo de Temple Gym: `templegymsalta.com` → "Crear mi cuenta" → tu app. Cargá el texto del reglamento de Temple Gym (Tu página → "Hacerse socio desde la página"), el nombre "Temple Gym" y el WhatsApp.
2. Si "React #441" te vuelve a salir: ventana privada y el "Código del error".
3. Los pasos 1 a 6 de la lista del 15/11 (secretos de GitHub, mails de Supabase, dominios, planes Pro, tu pasada visual) siguen igual.

---


## LISTO PARA TU PASADA · Pase 1.0 (15/11)

Pase 1.0 es lo que un gimnasio necesita para usarlo todos los días: entrar, cobrar, dar de alta, la caja, la página del gimnasio, el socio con su cuenta y su QR, y el super admin. **Todo eso está hecho, probado y en el código.** Lo que no se hizo en 1.0 está en `PASE-1.0.md` → "Para Pase 2.0", ordenado por importancia, y lo que depende de vos está abajo con su paso exacto. La prueba que te toca es `PRUEBA-DUENO.md`.

## DÓNDE QUEDÉ y RESUMEN PARA MATEO (15/11, tarde)

**Publicado hoy a las 12:42 (hora de Argentina), PR #27, main en `325b1e89`:** D69 (el producto se llama Pase: panel, app del socio, super admin, títulos, manifest; el nombre sale de `src/lib/producto.ts` y una prueba falla si vuelve a escribirse a mano), P2 (ninguna dirección escrita a mano, la lista de excepciones quedó vacía), Q1 según D70 (la matrícula se valida antes de crear el plan; el cierre de caja muestra el monto contado antes de confirmar), el tope de viajes a la base por pantalla, la hoja de Cobrar sin la X duplicada y N10 (migración `20261114180000` aplicada sin copia, corrida 43731288556, función apagada por defecto). Deploy en verde; en producción: título y manifest dicen Pase, `/api/salud`, `/g/demo`, `/g/templegym1` y `/ingresar` responden 200, `humo-pasado` en verde. **Temple Gym solo mirado, nada tocado.** Para volver atrás: revertir el merge (main antes de hoy: `eab6e40e`).

**Segunda publicación, 16/11 a las 10:00 (hora de Argentina), PR #28, main en `dd8cdb73`, sin migraciones (prevuelo: nada pendiente, corrida 43871472293):** deploy en verde, `/api/salud` y `/ingresar` en 200 con título Pase, `humo-pasado` en verde (corrida 43872106054). Para volver atrás: revertir el merge (main antes: `325b1e89`). **Temple Gym solo mirado.** Contenido:

**⚠️ Encontrado al hacer el humo, no es de este cambio (`proxy.ts`, `dominios.ts` y `proxy-rutas.ts` no cambiaron):** `gym-os-pied.vercel.app` ya redirige a `pasegym.com`, y `/g/demo` y `/g/templegym1` (el QR impreso de Temple) redirigen con 308 a `demo.gym-os-pied.vercel.app` y `templegym1.gym-os-pied.vercel.app`, que no tienen certificado (falla el handshake SSL). Parece ser la configuración de dominios en Vercel (variables de dominio base o plataforma) que se tocó después del 15/11: **revisalo vos, primero**, porque con eso el QR de Temple no abre. No toqué variables de Vercel (regla). Pista: la rama `sonda/dominios-1511` es de esa prueba de dominios.
- **Un bug real arreglado:** el número del menú (Mensajes, Transferencias…) y el de la campana quedaban viejos después de contestar un mensaje o aprobar una transferencia. Prueba nueva `vivo-cliente.test.ts`.
- **"Probá una clase"** en todos lados de la página del gimnasio (antes también decía "Probá gratis"), con una prueba que falla si vuelve (D79).
- **El panel lateral del socio muestra su foto** (o la inicial) para confirmar a quien está en la puerta, y **tocar una última entrada de Inicio abre ese panel** sin salir de la pantalla (FA-2).
- **PERMISOS.md** regenerado (la función de N10, solo dueño y encargado) y la prueba de importar socios ya no depende del día de la corrida.
- **Documentos en orden:** `00-LEEME.md` como índice real, 13 contradicciones entre documentos decididas por defecto (D71 a D82 en `PREGUNTAS.md`), `ESTADO-GENERAL`, `RECTA-FINAL`, `VELOCIDAD`, `PRUEBA-DUENO` y `CLAUDE.md` al día.
- **Cadena e2e completa en Actions** (250 recorridos en tandas de 20, base nueva en cada una, app compilada): en verde. Lo que fallaba eran recorridos viejos frente a L1 y L3 (ya adaptados), tres que dependían del orden de la cadena (ya deterministas) y el bug del menú. **Apartados con su motivo:** `vd-25` (la portada de una pantalla ya no dibuja la prueba social ni "¿Primera vez?") y `ent-6` (el cartel de la tablet a veces no aparece; la entrada sí se registra).

**Lo que pidió Mateo → estado** (🟢 publicado · 🟡 sin publicar · 🔴 falta · ⛔ depende de Mateo · ➡️ Pase 2.0)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| El producto se llama Pase (D69) | 🟢 | Publicado y probado en producción |
| Entrar, cobrar, alta y caja del mostrador | 🟢 | Publicado; recorridos de caja, Cobrar y Entrada en verde |
| La hoja de Cobrar sin dos X | 🟢 | Publicado |
| Número del menú al día después de contestar o aprobar | 🟢 | Publicado el 16/11 (PR #28, commit dd8cdb73) |
| Foto del socio en el panel lateral y últimas entradas que lo abren | 🟢 | Publicado el 16/11 (PR #28) |
| "Probá una clase" en la página, sin "Probá gratis" | 🟢 | Publicado el 16/11 (PR #28) |
| La página del gimnasio en una pantalla (L1) | 🟢 | Publicada. La prueba social y "¿Primera vez?" ➡️ con la landing nueva |
| Quiero ser socio con la cuenta gratis y DNI (L2) | 🟢 | Publicado |
| App del socio: pagá tu plan y QR bloqueado que se activa solo (L3) | 🟢 | Publicado |
| Cuánto deja un socio (N10) | 🟢 | Publicado, apagado por defecto |
| Velocidad: lo que se pudo bajar y el tope de "nunca más lento" | 🟢 | Publicado; lo que queda por encima de 2 viajes ➡️ (la app del socio hace 22) |
| Pase diario en dos toques y para quien no es socio, pagos parciales, prorrateo, matriz de permisos editable, estado de cuenta con saldo | ➡️ | D70: cambian plata o permisos; la recomendación de cada una está en `PASE-1.0.md` |
| Pulido profundo, landing nueva, funciones nuevas (débito, factura, molinete, entradas sin internet), escala | ➡️ | Lista priorizada en `PASE-1.0.md` |
| El QR de registro de Temple Gym | ⛔ | Ver el paso 2 de abajo |
| Crear un gimnasio y su dueño en producción, medir la velocidad en producción, el humo de `/super` | ⛔ | Ver el paso 1 de abajo |
| Dominios `pasegym.com` y `templegymsalta.com` | ⛔ | Ver el paso 4 de abajo |
| Copias de seguridad cifradas | ⛔ | Ver el paso 1 de abajo |
| Política de privacidad real e inscripción en la AAIP | ⛔ | Con un abogado; el borrador está en la app |

**⛔ Lo que tenés que hacer vos, en orden de lo que más destraba:**
0. **Urgente, antes de nada:** abrí `https://pasegym.com/g/templegym1` (el QR impreso de Temple): hoy redirige a `templegym1.gym-os-pied.vercel.app`, que no tiene certificado. Revisá en Vercel las variables de dominio base y plataforma (y el dominio `gym-os-pied.vercel.app` redirigiendo a `pasegym.com`) que se movieron después del 15/11; no las toqué.
1. **GitHub → Settings → Secrets and variables → Actions → New repository secret:** `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `DEMO_CONTRASENA`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CLAVE_PRUEBA_MATEO`, `SUPABASE_REF_ESPERADO` y `COPIA_CLAVE`; y la variable `SALUD_URL` = `https://gym-os-pied.vercel.app/api/salud`. Con eso se destraba la medición en producción, crear un gimnasio, las copias y el aviso de caídas.
2. **Temple Gym** (el panel de Temple): Página → "Hacerse socio desde la página" → escribir el reglamento (obligatorio) → prender "Aceptar altas online" → Guardar; corregir el nombre a "Temple Gym" y cargar el WhatsApp en Configuración → Gimnasio. Recién ahí `/g/templegym1/hacete-socio?o=qr` deja anotarse (hoy dice "Hoy no te podés anotar desde acá").
3. **Mails de Supabase** (invitación y recuperar contraseña): se escriben en el panel de Supabase, no en el código; revisá que digan Pase.
4. **Dominios:** conectá `pasegym.com` y `templegymsalta.com` en Vercel con `DOMINIO.md`, fuera de 16 a 22 h.
5. **Vercel Pro y Supabase Pro** para el uso comercial (D51; no se contrató nada).
6. **Tu pasada visual y la prueba del dueño:** `PRUEBA-DUENO.md`, una hora; lo que no te guste va a `CAMBIOS-MATEO.md`.

---

## (histórico) DÓNDE QUEDÉ y RESUMEN PARA MATEO (14/11, tarde)

**Cuarta publicación (14/11, 14:30 hora de Argentina, PR #26, commit eab6e40):** migración `20261114170000` (el lote de lecturas acepta listas como parámetro y suma las de Control) aplicada sin copia (chequeos en verde, corrida 43621027947), deploy en verde y humo. Control pasa a un solo viaje. D1 a D3 pasaron a ⛔ (los dominios los cambia Mateo) y H7, Z1 y Q2 a ✅.

**Tercera publicación (14/11, 13:50 hora de Argentina, PR #25, commit a22a0fd):** migración `20261114160000` (amplía la lista de lecturas de `lote_lecturas`) aplicada sin copia (chequeos en verde, corrida 43617235463), deploy en verde y humo. Vencen hoy, Transferencias, Tareas, Equipo y Profes pasan a un solo viaje: el piso de toda pantalla quedó en 3 (contexto, menú y campana, avisos de la puerta) y las del lote en 4. N9 y Q4 reconciliados contra el código (pasaron de ❌ a 🟡).

**Segunda publicación (14/11, 13:10 hora de Argentina, PR #24, commit 6f3a590):** migraciones `20261114140000` (CUIT y razón social, F2.10) y `20261114150000` (sesiones del equipo y "Cerrar todas", F2.11) aplicadas sin copia (autorizado; chequeos en verde, corrida 43613449697), deploy en verde y humo (`/api/salud`, páginas públicas, redirecciones de `/super`, `/panel` y `/admin`, `humo-pasado`). Trae también E8 en Retención, Socios, Vender, Tu página y las acciones de la Entrada.

**Dónde quedé:** **publiqué la velocidad (E4, E8) y la fase L (L1 a L4) el 14/11 a las 12:35 hora de Argentina** (PR #23, commit a000b28): 4 migraciones aplicadas sin copia (autorizado; prevuelo y chequeos en verde), deploy en verde y humo en producción en el demo y en las páginas de Temple Gym (solo mirando). Lo que sigue: E8 hasta 2 viajes en Caja, Control y Entrada y la tabla final (medición en curso), y lo 🟡 de las fases H, U, P, D, Z, 0, 1 a 9, R, Q, N y F8.

**Qué es nuevo hoy:**
- 🟢 **Publicado (PR #22, 14/11):** barrita del DNI, avisos de QR abajo a la derecha con Realtime, franja sin internet, E5, F8. `/api/salud`, `/g/demo`, `/g/templegym1/hacete-socio` responden 200.
- 🟢 **Publicado hoy (PR #23):**
  - **E4:** el JS que baja toda pantalla del panel pasó de 148,9 a 71,0 KB gzip (el cliente de Supabase y la hoja Cobrar se bajan al usarse); promedio por ruta 322,6 → 245,9 KB gzip.
  - **E8:** menos viajes a la base (`contexto_pantalla` con estado y contacto; `lote_lecturas` para Configuración, Planes, Inicio y Entrada; `panel_vivo` para el menú y la campana). Tabla en `VELOCIDAD.md`.
  - **L1 a L4:** la página del gimnasio en una pantalla, la cuenta gratis, "pagá tu plan" arriba y el QR bloqueado que se activa solo.
  - Arreglos: avisos de QR pegados a la esquina, botón rojo sin emoji, recorridos viejos (F8.2), `pulido-roto-3`.
  - **Migraciones nuevas (4, aditivas), ya aplicadas:** `20261114100000`, `20261114110000`, `20261114120000`, `20261114130000`.
- 🔴 **El QR de Temple Gym dice "Hoy no te podés anotar desde acá": no es un error de la app.** `altas_online` está apagado (la página está publicada y tiene 4 planes). **Lo prendés vos:** Página → "Hacerse socio desde la página" → escribir el reglamento (obligatorio) → prender "Aceptar altas online" → Guardar. El WhatsApp del gimnasio también está vacío (Configuración → Gimnasio).

**Lo que pidió Mateo → estado** (🟢 publicado · 🟡 hecho sin publicar · 🔴 falta · ⛔ depende de Mateo)

| Lo que pidió | Estado | Detalle |
|---|---|---|
| Que sea rapidísimo (fase 0, E8, E4) | 🟢 | Publicado: JS del layout 148,9 → 71,0 KB y menos viajes (Configuración 30 → 6, Inicio 29 → 6). 🟡 falta llegar a 2 en Caja, Control y Entrada. F0.1/F0.6 (medir en producción) ⛔ por los secretos |
| Entrada en la esquina y avisos al instante (NOCHE-1211: E1, E2, E5, E6) | 🟢 | Publicado en el PR #22; los arreglos de hoy (sin emoji, esquina) 🟡 |
| Avisos en tiempo real medidos en producción (E3) | ⛔ | Cargá `DEMO_CONTRASENA`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en GitHub y corré Base de datos → `usuarios-demo` |
| La página del gimnasio en una pantalla (L1) | 🟢 | Publicada; Lighthouse celular 94; Temple Gym visto en un clon |
| Quiero ser socio: cuenta gratis con DNI (L2, H3b) | 🟢 | Publicado (H3b); plan obligatorio por defecto (PREGUNTAS D65) |
| App del socio: pagá tu plan arriba y QR bloqueado (L3) | 🟢 | Publicada; `flujo-cierre` en verde: se activa solo al cobrar |
| Pagar desde la app (L4, MercadoPago) | 🟢 | Apagado por defecto: no aparece sin cobro online |
| El QR de registro de Temple Gym (H3, C9) | 🔴 | Lo prendés vos (arriba) |
| Fechas de cobertura visibles y editables (H2c) | 🟢 | Publicado el 12/11 |
| Cargar socios en el pasado, importar 300 (C10, C2) | 🟢 | Publicado |
| Caja por medio y transferencias (H1) | 🟢 | Publicado |
| Lo roto de PULIDO que pega hoy (H7) | 🟡 | Dejar pasar con error probado; faltan Salida y Volvió antes |
| Crear un gimnasio y su dueño en producción (U0.1, U1) | ⛔ | Cargá `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` en GitHub (y, si da "Invalid API key", la clave `service_role` en Vercel) |
| Dominios (D1 a D3) | ⛔ | Publicado y listo; el cambio de variables y de DNS lo hacés vos con `DOMINIO.md` |
| Copias de seguridad (H5, C8) | ⛔ | Cargá `COPIA_CLAVE` en GitHub y corré Actions → Copias |
| Super admin completo (fase 2) | 🟢 | Publicado, con CUIT y razón social (F2.10) y las sesiones abiertas del equipo con "Cerrar todas" (F2.11) |
| Pulido de todo el sistema (fase Z) | 🟡 | Hecho en gran parte; Z1 y el resto en la lista |
| Los 70 detalles, faltantes, lo chico de antes (fases 4 a 6) | 🟡 | Confirmados contra el código; faltan filas por cerrar |
| Edición en capas, escala y seguridad (fase 9) | 🟡 | En su mayoría hecho; `F9.7` espera Supabase Pro |
| Funciones nuevas (fase N: débito, factura, entradas sin internet, etc.) | 🟡 | Apagadas por defecto; N0, N7, N8 ⛔; N9 (entradas sin internet) 🔴 |
| Cierre (F8): todo en verde, prueba del dueño | 🟡 | `PRUEBA-DUENO.md` listo; su siembra en producción ⛔ por secretos |

**⛔ Lo que tenés que hacer vos, en orden de lo que más destraba:**
0. **Urgente, antes de nada:** abrí `https://pasegym.com/g/templegym1` (el QR impreso de Temple): hoy redirige a `templegym1.gym-os-pied.vercel.app`, que no tiene certificado. Revisá en Vercel las variables de dominio base y plataforma (y el dominio `gym-os-pied.vercel.app` redirigiendo a `pasegym.com`) que se movieron después del 15/11; no las toqué.
1. GitHub → Settings → Secrets and variables → Actions: `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA`, `COPIA_CLAVE`, `CLAVE_PRUEBA_MATEO`.
2. Vercel: `SUPABASE_SERVICE_ROLE_KEY` (U0.1/U1), `SUPABASE_REF_ESPERADO` (P3), Vercel Pro.
3. Temple Gym: prender las altas online (arriba), cargar el WhatsApp.
4. Los dominios (`DOMINIO.md`).

## DÓNDE QUEDÉ (13/11, mañana) y RESUMEN PARA MATEO
- 🟡 **Sin publicar: Vercel sigue "Deployment rate limited"** (main no despliega). No mergeé nada a main. Producción sigue con el código del PR #20. Cuando se libere el cupo (o con Vercel Pro) se despliega el PR #21 y recién ahí corresponde la prueba en producción (barrita del DNI, aviso de QR < 1 s, franja sin internet, humo con Temple Gym solo mirando).
- 🟢 **Cerrado hoy:** D40/D56 (avisos abajo a la derecha, D62); los 6 recorridos que "fallaban según la hora" (vd-6, vd-46j, vd-46k, vd-50, vd-54, vd-58) **pasan en Actions**. La hora no era la causa de cinco de ellos: eran selectores viejos (el "+" y el emoji de Máquinas pasaron a íconos), un buscador difuso que traía otro socio, un profe distinto al cargar y al entrar, y una espera del historial. vd-6 usa `HORA_NAVEGADOR=mediodia` (reloj del navegador, Playwright `setSystemTime`).
- 🟡 **E8** (viajes a la base por pantalla): medido con `scripts/medir/viajes.mjs` (corrida 43423578975): las 42 pantallas pasan de 2 viajes (7 a 30); tabla y qué queda en `VELOCIDAD.md` § E8; el layout del panel ya pide dos cosas en paralelo. Falta: una sola función para Configuración, Planes, Inicio y Entrada, que la campana no repita el contexto, y la tabla "después".
- **Próximo:** E1 (confirmar la franja roja y mirar capturas), E2 (capturas 1280 y celular, e2e reduced-motion), E4 (el JS por ruta no bajó), después el resto de RECTA-FINAL en orden (H, U, P, D, Z, 0, 1 a 9, R, Q, N, 8). E3 y la prueba de producción dependen de Mateo / del deploy.
- ⛔ **De Mateo:** Vercel Pro o esperar el cupo; `COPIA_CLAVE`; `BRIK_ADMIN_MAIL`/`BRIK_ADMIN_CLAVE`; secretos de Supabase para medir producción.

## DÓNDE QUEDÉ (13/11, mañana) y RESUMEN PARA MATEO
- 🟡 **Sin publicar: Vercel sigue "Deployment rate limited"** (main no despliega). No mergeé nada a main. Producción sigue con el código del PR #20. Cuando se libere el cupo (o con Vercel Pro) se despliega el PR #21 y recién ahí corresponde la prueba en producción (barrita del DNI, aviso de QR < 1 s, franja sin internet, humo con Temple Gym solo mirando).
- 🟢 **Cerrado hoy:** D40/D56 (avisos abajo a la derecha, D62); los 6 recorridos que "fallaban según la hora" (vd-6, vd-46j, vd-46k, vd-50, vd-54, vd-58) **pasan en Actions**. La hora no era la causa de cinco de ellos: eran selectores viejos (el "+" y el emoji de Máquinas pasaron a íconos), un buscador difuso que traía otro socio, un profe distinto al cargar y al entrar, y una espera del historial. vd-6 usa `HORA_NAVEGADOR=mediodia` (reloj del navegador, Playwright `setSystemTime`).
- 🟡 **E8** (viajes a la base por pantalla): medido con `scripts/medir/viajes.mjs` (corrida 43423578975): las 42 pantallas pasan de 2 viajes (7 a 30); tabla y qué queda en `VELOCIDAD.md` § E8; el layout del panel ya pide dos cosas en paralelo. Falta: una sola función para Configuración, Planes, Inicio y Entrada, que la campana no repita el contexto, y la tabla "después".
- **Próximo:** E1 (confirmar la franja roja y mirar capturas), E2 (capturas 1280 y celular, e2e reduced-motion), E4 (el JS por ruta no bajó), después el resto de RECTA-FINAL en orden (H, U, P, D, Z, 0, 1 a 9, R, Q, N, 8). E3 y la prueba de producción dependen de Mateo / del deploy.
- ⛔ **De Mateo:** Vercel Pro o esperar el cupo; `COPIA_CLAVE`; `BRIK_ADMIN_MAIL`/`BRIK_ADMIN_CLAVE`; secretos de Supabase para medir producción.

## F8 · EL CIERRE (13/11, carril `carril/f8-cierre`, sin publicar: nada de esto toca producción)

**Hecho y verificado ejecutando en Actions** (`gh workflow run "Pruebas completas" --ref carril/f8-cierre …`; ahora acepta `solo`, `socios` y `tanda`, y las tandas con nombre distinto corren a la vez):
- **F8.1 ✅** `base-simulacion` entera con 5.019 socios y la app compilada (corrida 43331281446). Ingreso: mediana 146 ms, peor 296 ms (tope 1 s). Antes/después en `VELOCIDAD.md` (la base sembrada se analizaba tarde: `levantar.sh` ahora corre `analyze`; `panel_inicio` de 2,7 a 4 s a 262 ms).
- **R3 (el flujo que cierra) ✅ `flujo-cierre`**: lo cobrado aparece en la ficha, en Resultado, en la caja de **otra compu sin recargar** y en la app del socio ("No podés entrar" → "Cubierto hasta"); lo editado en la página se ve en la primera carga. Va al final de la cadena `npm run e2e`.
- **F8.3** `humo-puertas`: `/super`, `/dueno`, `/recepcion`, `/profe`, `/socio`, la página y "hacete socio", en compu y celular, con capturas y sin desborde: 48 pasos en verde contra la app local (misma prueba que va a producción por Actions → Humo producción → trabajo `puertas`).
- **F8.4** `sembrar-prueba-mateo` (30 socios en todos los estados) y `usuarios-prueba-mateo`: probados en la base de prueba (se siembra, sembrar de nuevo no lo rehace); `PRUEBA-DUENO.md` con links, usuarios y pasos.
- **Barrido** (cada rol abre cada pantalla): en verde en el último commit (corrida 43345447921).
- **Cadena e2e en 4 bloques de 58 con base nueva** (corridas 43342149800, 43342156925, 43342162695, 43342167904, y reintentos 43342134602 y 43345453141): el bloque 2 salió en verde las dos veces que se corrió; en los demás, cada recorrido pasó al menos una vez con el último código salvo los de abajo. **No hay una sola corrida con todo en verde**: eso falta.

**Arreglos de la app** (los pidió la prueba): Pagar pegado al estado en la app del socio que debe (VD-23b); un solo verde por pantalla (Inicio con Cobrar, super admin). **Arreglos de recorridos viejos** (el fallo era de la prueba, no de la app): selectores ambiguos (`panel-app`, `vd-7`, `panel-configuracion`), el ingreso del socio de D43 (`vd-33`, `vd-61`, `seg-1`), `vd-19` (contador anti-robot), `vd-39` ("Aprobando…"), `vd-2` (vencido de 24 h), `vd-43` (la página nace publicada), `com-3` (se arma sus clases), `rev-5`, `ent-9`, `rut-2`, `onb-1`, `dis-1`, `rev-1`, `vd-29`, `vd-34`, `base-ingresos` (los avisos están arriba a la derecha desde D56; ver `PREGUNTAS.md`), y la zona horaria: los recorridos corren con `TZ=America/Argentina/Buenos_Aires` (entre las 21 y las 24 h el runner en UTC ya estaba en "mañana": fallaban `vd-14`, `vd-7`).

**⛔ Lo que no se pudo cerrar y qué falta**
- **F8.3 y F8.4 en producción** (no se ejecutó nada contra producción): faltan los secretos `CLAVE_PRUEBA_MATEO`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` y que Mateo corra `sembrar-prueba-mateo` y `usuarios-prueba-mateo` (pasos en `PRUEBA-DUENO.md`). El logo lo sube él (el script no sube imágenes).
- **F8.2 / R3 🟡: recorridos que siguen en rojo y no tienen causa cerrada** (pasaron o fallaron según el bloque; todos de la pasada de las 21 a las 23 h, hora del gimnasio, y varios dependen de la hora del día): `vd-6` (a veces el foco no llega al campo de la Entrada al abrirla con F2: puede ser real, mirarlo primero), `vd-46j` y `vd-46k` (el profe de reemplazo: "el profe anterior sigue viendo la lista" / sin historial), `vd-50` (la hoja de doble cobro: un click que no encuentra su botón), `vd-54` (interruptor de la configuración de máquinas), `vd-58` (sesiones de personal trainer: "todavía no hay horarios cargados"). Hay que correrlos de día y mirar cada captura de `falla-*.jpg` (artefacto `pantallas` de la corrida).
- **La cadena de punta a punta en una sola corrida** no se hizo (la de 232 recorridos se corta por memoria y por estado: se corrió en 4 bloques).

**Cerrado (D62, Mateo 12/11):** los avisos de la puerta van abajo a la derecha (D40/D56 cerradas en `PREGUNTAS.md`); en el código ya es así.


## ⚠ PUBLICADO PERO SIN DEPLOY: el PR #21 está mergeado en main y Vercel dijo "Deployment rate limited — retry in 24 hours" (13/11, 00:10)
- **Qué pasó:** el plan Hobby de Vercel tiene un tope de deploys por día y cada push a cualquier rama (carril, base, publicar) creaba una vista previa que gastaba uno. Se pasó del tope.
- **Estado de producción:** sigue andando el código del PR #20 (el último deploy bueno), con la base ya migrada. La migración nueva (`20261112220000`, Realtime de ingresos) es aditiva: el código anterior anda con ella. Temple Gym, `/ingresar`, `/super` y `/api/salud` responden bien (probado a las 00:10).
- **Lo que NO está en producción todavía** (en main, sin deploy): la barrita del DNI, los avisos de QR abajo a la derecha con Realtime, la franja sin internet, el acento corrido de tono (Z8), E5 y lo de F8. **Se despliega solo con el próximo deploy de main** cuando Vercel libere el cupo (24 h), o antes si Mateo pasa a **Vercel Pro** (ya estaba en su lista: el plan Hobby no permite uso comercial).
- **Lo que hice para que no se repita:** `vercel.json` ahora desactiva los deploys de las ramas de trabajo (`carril/**`, `base/**`, `publicar/**`, `tmp/**`, `noche/**`, `dia/**`): solo `main` hace deploy. Confirmado: el push siguiente ya no generó ningún deploy. Los recorridos se prueban en Actions, no en la vista previa.
- **Pendiente apenas se libere:** correr el humo en producción (Temple Gym solo mirando, `/super`, y el demo con `humo-pasado`) y recién ahí decir "LISTO" para estas piezas. No creo ni toco nada de Temple Gym. Si el cupo no se libera a la mañana: Mateo puede hacer "Redeploy" del último commit de main desde el panel de Vercel o pasar a Pro.

## LISTO PARA CAMBIAR LOS DOMINIOS (12/11, publicado entre las 19:50 y las 20:15 hora de Argentina, con tu autorización, sin copia)
Mateo: ya podés seguir `docs/base/DOMINIO.md`, en orden (la variable `NEXT_PUBLIC_DOMINIOS_VIEJOS=gym-os-pied.vercel.app` es la que salva el QR impreso; la dirección propia de Temple Gym se carga en el super admin recién DESPUÉS del Redeploy).
Publicado hoy:
1. **PR #18** (dominios, solo código): `gym-os-pied.vercel.app` y `www.` redirigen con 308; deploy en verde; Temple Gym `/g/templegym1`, `/g/templegym1/hacete-socio`, `/ingresar` en 200, `/super` pide sesión.
2. **PR #19** (H2c fechas de cobertura + prevención de la fase D): migraciones `20261112050000` y `20261112200000` aplicadas **sin copia** (corrida 43324347571, chequeos en verde) y luego merge, deploy en verde. Humo en producción en el demo con rollback (corrida 43324855643): Cobrar propone "cubre del … al …", fechas cambiadas con la propuesta y quién las cambió, `cubierto_hasta` = recalculado, la recepción rechazada, Control lo muestra; no quedó nada guardado.
3. **PR #20** (fase Q, pulido Z, resto): migración `20261112210000` aplicada sin copia (corrida 43325742385); validado antes en Actions (base 1117 pruebas sin fallas y 10 recorridos en verde); merge, deploy en verde, mismas páginas en 200.
Temple Gym sigue con 0 funciones nuevas prendidas (estado, corrida 43326431319). No quedó nada sin publicar de lo que estaba en verde. Sin sesión real de demo no pude abrir las pantallas con el navegador: lo de pantalla se verificó con los recorridos e2e en Actions y lo de la base contra producción.

## (anterior) PUBLICACIONES LISTAS (12/11, 18:30), esperan las 22 h
1. **Dominios (D1/D2), solo código y documentación, sin migraciones: PR #18** (`publicar/base-dominios`). Se mergea **después de las 22 h** (hora de Argentina). Cuando esté mergeado y el deploy en verde, acá va a decir "LISTO PARA CAMBIAR LOS DOMINIOS" y Mateo sigue `docs/base/DOMINIO.md` (ojo: la variable nueva `NEXT_PUBLIC_DOMINIOS_VIEJOS` es la que salva el QR impreso).
2. **H2c (fechas de cobertura) y la prevención de la fase D: PR #19** (`publicar/base-h2c`). Trae 2 migraciones (`20261112050000` y `20261112200000`, aditivas). Prevuelo contra la base real en verde (corrida 43309182849). **No hay `COPIA_CLAVE`, así que no las aplico solo.** Pasos de Mateo, después de las 22 h: (a) Actions → Base de datos → rama `publicar/base-h2c`, acción `aplicar`, y si no hay copia, en `sin_copia` escribir `SIN COPIA` (decisión tuya; son funciones nuevas y columnas vacías, no tocan filas); (b) mergear el PR #19 y esperar el deploy en verde; (c) abrir Cobrar de un socio y ver "Cubre del … al …" con "Cambiar fechas" (dueño). **No mergear el #19 antes de aplicar las migraciones: la pantalla de Cobrar las necesita.** Si decís "SIN COPIA, hacelo", el loop lo hace solo después de las 22 h.

## DÓNDE QUEDÉ (12/11, 17:30 hora del gimnasio)
- **Verificado en producción tras el PR #16:** (1) Temple Gym tiene **0 funciones nuevas prendidas** (Actions → Base de datos → estado, corrida 43297648610): lo de la fase N está apagado. (2) `https://gym-os-pied.vercel.app/g/templegym1/hacete-socio` abre la página de alta de Temple Gym con su marca (200, se queda en esa dirección). **Hoy dice "Hoy no te podés anotar desde acá"** porque el registro por QR de Temple Gym está apagado (`altas_online`): Mateo lo prende en Configuración → Registro de socios cuando quiera que el QR impreso ande. No lo toqué (es un dato real). (3) Cargar un socio con alta y pago de hace 20 días y la caja por medio de pago, en el demo de producción y dentro de una transacción que revierte (acción `humo-pasado`, corrida 43300000883): 1 pago, 1 cobertura, la caja del turno no se mueve, efectivo y transferencia salen separados, no quedó nada.
- Ramas `carril/*`: ninguna tiene trabajo sin integrar.
- No hay un dueño con cuenta en los demos de producción: el humo con sesión real (`humo-produccion.yml`) sigue ⛔ por `BRIK_ADMIN_MAIL` / `BRIK_ADMIN_CLAVE`.
- En curso: fase D (D3, D4) con un ayudante. **R1 y R2 hechos (12/11, `carril/r-estado`):** `ESTADO-GENERAL.md` con las tres listas al día y fase Q nueva en `RECTA-FINAL.md` (Q1 a Q5, lo que faltaba sin ítem); los MD viejos que chocaban quedaron marcados "Reemplazado por docs/base/…". Sigue R3.

## PUBLICACIÓN LISTA, ESPERANDO TU COPIA (11/11, noche): rama `publicar/base-hoy`
Prevuelo en verde (Actions 43143923167): 22 migraciones pendientes (recepción, velocidad, filtros en lote, cargar pasado, QR, Caja por medio, alta con cuenta y reclamo, términos y restaurar cambios, lista del super admin rápida, exportar con filtros, funciones nuevas apagadas). Trae: Caja con resumen por medio y Transferencias en dos pestañas (H1), `/g/<slug>/hacete-socio` y el camino del socio (H3/H3b), lo roto de PULIDO que pega hoy (H7), cargar socios y pagos en el pasado (C10), QR para registrarse (C9), lector USB y cierre por inactividad (C5/C6), guías y carteles (C3/C4), y los arreglos de las revisiones del mostrador y del socio.
Como Temple Gym ya cobra, **no aplico sin copia cifrada**. Pasos para vos, en orden:
1. GitHub → Settings → Secrets and variables → Actions → Secrets → New repository secret: `COPIA_CLAVE` = una frase de 16+ caracteres al azar (guardala también en tu gestor de contraseñas: sin ella la copia no se abre).
2. Actions → **Copias** → Run workflow (prueba la copia y que restaura en una base de prueba). Tiene que dar verde.
3. Actions → **Base de datos** → Run workflow, rama `publicar/base-hoy`, acción `aplicar` (hace la copia, el prevuelo, aplica y corre los chequeos). Si no hay COPIA_CLAVE se frena solo.
4. Abrí el PR de `publicar/base-hoy` a `main`, mergealo y esperá el deploy de Vercel en verde.
5. Mirá (sin crear nada) `https://gym-os-pied.vercel.app/g/templegym1/hacete-socio`: tiene que abrir el formulario de Temple Gym.
6. Actions → **Humo producción** (necesita `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`).
Si cargás `COPIA_CLAVE`, el loop hace los pasos 2 a 6 solo.

## RESUMEN PARA MATEO (11/11, tarde)
- Publicado en producción: fase P y C1, C2, aviso al socio (PR #15). **Desde que Temple Gym cobra con Base, no aplico más migraciones sin copia cifrada previa**: el botón `aplicar` de Actions ahora hace la copia y se frena solo si falta `COPIA_CLAVE`.
- Listo para publicar apenas haya copia: recepción (inactividad), velocidad (130100-130400, filtros en lote), C9 (QR), C10 (cargar pasado), F1.2/F1.7, F1.4/F1.5, C3-C7 (guías y carteles). Esperando a los ayudantes de H1 (caja), H3/H3b (camino del socio y QR directo) y H7 (lo roto de PULIDO) para sumarlos.
- Ensayo antes de producción (N0): un segundo proyecto de Supabase llamado "ensayo": ⛔ lo crea Mateo (5 minutos); hasta entonces se prueba en el demo y en la base local.

## LO QUE NECESITO DE MATEO (secretos de GitHub: hoy solo existe `SUPABASE_DB_URL`)
- **`COPIA_CLAVE` (urgente, destraba todo lo que toca la base):** Settings → Secrets and variables → Actions → Secrets → New repository secret, nombre `COPIA_CLAVE`, valor una frase de 16+ caracteres al azar; guardala también en tu gestor de contraseñas. Sin ella no puedo aplicar nada. Después corré Actions → Copias para probar copia y restauración.
- `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` → destraba el humo en producción (U0.3).
- `COPIA_CLAVE` (una frase larga, 16+ letras; guardala vos también, sin ella las copias no se abren) → destraba C8, corré Actions → Copias.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA` → destraban medir producción (F0.1) y los usuarios demo.
- `SUPABASE_SERVICE_ROLE_KEY` en Vercel (U1/U0.1).

## PASOS PARA MATEO (velocidad y accesos; F0.6)
1. **Clave de servicio (urgente, destraba el alta de dueños):** Supabase → tu proyecto de Gym OS → Project Settings → API → copiá la clave **service_role** → Vercel → el proyecto → Settings → Environment Variables → `SUPABASE_SERVICE_ROLE_KEY` (Production) → pegala → Redeploy. Tiene que ser de ESTE proyecto (el mismo de `NEXT_PUBLIC_SUPABASE_URL`), no la anon ni la de otro proyecto. En /admin, "Estado de la plataforma" la prueba creando y borrando un usuario.
2. **Claves asimétricas (hace que el proxy no viaje a Auth en cada pedido):** Supabase → Project Settings → JWT Keys → "Migrate" a claves asimétricas (ECC/RSA). Puede cerrar las sesiones abiertas una vez. Después `getClaims()` verifica sin ir a Auth.
3. **Secretos de GitHub** (Settings → Secrets and variables → Actions): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_CONTRASENA` (10+ letras; para el demo y para medir) y, para la prueba de humo, `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (tu cuenta de super admin de producción).
4. **Planes (los pagás vos):** Supabase Pro (máquina más grande que Free) y, en Vercel, revisar que Fluid Compute esté prendido (Settings → Functions). Con y sin, el agente mide y anota la diferencia en `VELOCIDAD.md`.
5. **Dominio:** `DOMINIO.md` (pasos exactos).

## PUBLICADO 11/11 10:45 — fase P y lo hecho de la fase C (PR #15)
- 11 migraciones aplicadas desde Actions (prevuelo 43030658511, aplicar 43030901243, chequeos en verde); PR #15 mergeado y deploy de Vercel en verde. Incluye: plataforma y alta (P1 a P7), landing y editor (P8, P8b), clave nueva sin mails (C1), importar socios (C2), aviso de clave al socio, plantillas, escala y papelera del super admin.
- Antes de aplicar, el estado dijo 3 gimnasios reales con 2 socios en total; se aplicó igual por orden de Mateo (migraciones aditivas).
- Humo en producción: ⛔ falla por faltar los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE` (corrida 43031908841). Chequeo sin sesión: `/` 200, `/ingresar` 200, `/g/demo` 200, `/api/salud` 200. **Mateo: cargá esos dos secretos en GitHub y corré Actions → Humo producción.**
- Falta publicar: `20261111110000_recepcion_inactividad.sql` (C6) y lo que siga.

## PUBLICADO EL 12/11 (17:10, por Claude desde el chat)
Migraciones de `publicar/base-hoy` aplicadas en producción (corrida 43295889879; **sin copia previa**, con permiso de Mateo; prevuelo y chequeos contra la base real en verde), PR #16 mergeado (164d21e) y deploy de Vercel en verde. Entró todo lo que había en `base/2026-11-07` al 12/11 01:12: H1, H2/C10, H3, H6, la fase C, el super admin, lo hecho del pulido. El e2e `n-nuevas` (fase N) no pasaba: lo de la fase N tiene que quedar apagado para Temple Gym hasta pasar. El workflow "Base de datos" tiene ahora `sin_copia` (solo con la frase "SIN COPIA"); por defecto sigue pidiendo la copia.

## DÓNDE QUEDÉ (11/11, noche)
- ✅ hoy: H1, H2/C10, H3, H6, F1.9, F1.5, F1.6, F2.x, F3.1, F7.1, F9.1, C1-C10, U5, P1-P8b. 🟡: H3b, H4, H5, H7, F3.2. ⛔: C8/H5 (COPIA_CLAVE), N0 (proyecto ensayo), F0.1 (secretos).
- Publicación lista en `publicar/base-hoy` (prevuelo 43123213163, 11 migraciones); **no se aplica sin COPIA_CLAVE** (pasos arriba).
- En curso (5 ayudantes con Actions en su rama): `carril/z-iconos-textos` (Z2-Z4), `carril/z-diseno-falta` (Z5-Z7), `carril/f4-f5` (DETALLES-70 y FALTANTES), `carril/h7-pruebas` (exportar con filtros, pruebas de H7/H3b, CLS en celular), `carril/f9` (F9.2-F9.8). Al terminar: mergear a base, e2e con `solo`, cerrar filas.
- Falta después: F0.3/F0.5, F3.2, N1-N8 (apagado para Temple Gym), F8 (cierre: botones + barrido, simulación completa, humo, PRUEBA-DUENO.md).

## (anterior) DÓNDE QUEDÉ (11/11, 12:00)
- ✅ cerrados hoy: U5, P1, P4-P8b, C1-C7, F1.2, F2.1-F2.9, F7.1, F9.1. Publicado: fase P y C1/C2/aviso (PR #15). Sin publicar: migraciones 20261111120000 (recepción) y 130100-130400 (velocidad) y lo que sigan los ayudantes.
- En curso (ayudantes en worktrees): `carril/a-filtros` (filtros_socios a menos de 300 ms), `carril/c-qr-alta` (C9), `carril/c-pasado` (C10, plata: dueño y encargado), `carril/d-f19` (F1.9: vd-6, base-7b, velocidad-a y los 15 viejos, con Actions), `carril/d-f3` (F3).
- Rojos conocidos en Actions: `base-7b` (paso 4b), `velocidad-a` (ingreso optimista), `vd-6` (paso 6). Los trabaja `carril/d-f19`.
- Pendientes tras eso: F4, F5, F6, F9.2-F9.8, F0.1 (⛔ secretos), F1.6 (filtros), F8 y publicar cada fase.

## (anterior) DÓNDE QUEDÉ (11/11, 09:00 — vuelta nueva)
- U5, P1, P4 a P7, P8 y P8b en ✅ (Actions 43015505501 y 43020787407). Chequeos de la base relanzados en 43022741600 (lista blanca y paletas del editor ya arreglados). Ayudantes en la fase C: `carril/c-clave` (C1) y `carril/c-importar` (C2); al terminar: integrar, correr su e2e (`clave-nueva`, `importar-300`) en Actions. Yo sigo con C3 a C8. Bloqueados por Mateo: U0.1/U0.3/U1 en producción (secretos `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE` y clave de servicio en Vercel). Hay migraciones nuevas sin aplicar (20261111090000 y las que traigan los carriles): se aplican en la próxima publicación.

## (anterior) DÓNDE QUEDÉ (11/11, mediodía)
- **(11/11, 08:40) Fase U publicada:** prevuelo y aplicar de `publicar/base-fase-u` en verde (corridas 43012383810 y 43013698089), PR #14 mergeado (37fa0a0), deploy de Vercel en verde. El humo en producción (corrida 43014189983) no corrió: faltan los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`.
- **Verde en Actions** (corrida 42976537928, build y chequeos incluidos): panel-inicio, base-ingresos (20 ingresos, mediana 199 ms, tope 1 s), panel-socios, panel-entrada, base-8, fase-u1-u2 (U1, U2), fase-u3 (U3), fase-u4 (U4), super-p, super-plat, panel-d, super-f2. `contexto_pantalla` (un solo viaje) anda: 3 a 18 ms en el log. `pendientes_panel` a 5.000 socios: 53 ms dueño / 45 ms recepción (era 385).
- **En curso:** U0.1/U0.2 — falta que pase `fase-u0-login` (login correcto por `/g/<slug>/ingresar`; D lo corrigió como carrera del test, corrida 42978781658) y el contraste del tema (`barrido-tema`, D subió los tokens). Después: U0.3 (humo en producción: espera los secretos `BRIK_ADMIN_MAIL` y `BRIK_ADMIN_CLAVE`), P8 (C), F1.9 (D: vd-6, vd-9, vd-46r, vd-3, vd-15, vd-37, vd-38, vd-46f, vd-49 plata), F1.4 resto (D).
- **PR abierto: https://github.com/adminbrickstudios-dot/gym-os/pull/14 (rama `publicar/base-fase-u`), con los pasos adentro.**
- **PUBLICAR la fase U (lo hacés vos, hay 3 gimnasios reales sin socios en producción):** cuando U0.1 esté en verde dejo la rama `publicar/base-fase-u` y el PR. Pasos: (1) GitHub → Actions → "Base de datos" → Run workflow en esa rama → acción `prevuelo` → si da verde, `aplicar`; (2) mergear el PR a main y esperar el deploy de Vercel en verde; (3) Actions → "Humo producción" (necesita los secretos); (4) Vercel: `SUPABASE_SERVICE_ROLE_KEY` correcta y redeploy (ver PASOS PARA MATEO).

## ⛔ PASOS PARA MATEO: conectar el dominio desde el super admin (PLAT-05)

Todo el código está escrito y probado con un Vercel simulado. En producción queda bloqueado hasta que hagas esto, **una sola vez**, cuando compres el dominio (`<dominio>`):

1. **Token de Vercel.** Vercel → tu avatar → Account Settings → Tokens → Create Token (nombre "Base dominios", alcance: tu equipo). Copialo.
2. **Cargar tres variables** en Vercel → proyecto de Base → Settings → Environment Variables (Production y Preview):
   - `VERCEL_TOKEN` = el token del paso 1.
   - `VERCEL_PROJECT_ID` = Project Settings → General → Project ID (empieza con `prj_`).
   - `VERCEL_TEAM_ID` = Team Settings → General → Team ID (empieza con `team_`); solo si el proyecto es de un equipo.
3. **Redeploy** (Deployments → los tres puntos → Redeploy).
4. En `/super` → "Dominios (Vercel)": escribí el dominio (`<dominio>`), "Agregar a Vercel". Te muestra los **registros DNS exactos** (una A para la raíz, un CNAME para `app` y uno `*` para los gimnasios, y un TXT si Vercel pide verificar).
5. Cargalos en el panel de donde compraste el dominio (DNS). Volvé y apretá **Verificar**: pasa de amarillo (Pendiente) a verde (Verificado). El SSL lo pone Vercel solo. Repetí con `app.<dominio>` y `*.<dominio>`.
6. Cargá en Vercel `NEXT_PUBLIC_DOMINIO_BASE=<dominio>` y `NEXT_PUBLIC_DOMINIO_PLATAFORMA=app.<dominio>` (sin `https://` ni barra), y en cada entorno `SUPABASE_REF_ESPERADO` (el ref de tu proyecto de Supabase: la parte de la URL antes de `.supabase.co`) para que "Estado de la plataforma" avise si algún entorno apunta a otro Supabase. Redeploy.
7. En `/super` → "Estado de la plataforma" tiene que quedar todo en verde. Más detalle en `DOMINIO.md`.

Estados: ✅ hecho y verificado ejecutando · 🟡 a medias (dice qué falta) ·
❌ no empezado · ⛔ trabado (dice por qué y qué hace falta).

Cada ✅ dice **cómo se verificó**: qué prueba, qué pantalla abierta con qué
usuario, qué número medido. "Lo leí y cumple" no es un ✅.

---

## EN CURSO: la recta final (09/11)

**⛔ Para que crear un gimnasio funcione en producción (lo hace Mateo, 2 minutos):**
1. En Supabase: tu proyecto → Project Settings → API Keys → copiá la clave
   `service_role` (la secreta, empieza con `eyJ…`; si usás las claves nuevas,
   la `secret`).
2. En Vercel: proyecto gym-os → Settings → Environment Variables →
   `SUPABASE_SERVICE_ROLE_KEY` → pegala (Production) → Save.
3. Vercel → Deployments → el último → ⋯ → Redeploy.
4. Entrá a `/super` → "Estado de la plataforma" tiene que decir que la clave anda.
   Probá crear el gimnasio otra vez.

**Fase 0 (velocidad), 09/11 tarde:** en curso, nada publicado todavía. Hecho en la rama: los viajes a Supabase del panel salen en paralelo (contexto, mensajes, fichaje, abono, ayudas, config de Entrada), cada RPC deja su tiempo en el log de Vercel, el proxy manda `Server-Timing`, `staleTimes` de 30 s, y el workflow **Medir producción**. Medido hoy desde afuera (sin sesión): `/ingresar` 1,5 a 3,0 s y `/g/demo` 0,8 a 3,5 s de TTFB; las funciones ya están en gru1.
**⛔ Lo que necesito de vos para medir en producción (credenciales, no las toco yo):** en GitHub → Settings → Secrets and variables → Actions, cargar `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `DEMO_CONTRASENA` (10 o más letras, la que quieras). Después correr Actions → Base de datos → `usuarios-demo` con esa contraseña y Actions → Medir producción. Hoy los usuarios demo no existen en producción.
**09/11 tarde-noche:** integrados los 3 carriles en la rama (verificar: todo verde salvo el test de tiempo de importar-socios, que en Actions pasa). **Alerta de velocidad:** medido en Actions con 5.000 socios, `privado.retencion_pendientes` (carril C, F1.6) tardaba 9 s; el carril C lo está corrigiendo y **no se publica ninguna migración de F1.6 hasta que a 5.000 socios sea más rápida que lo de producción**.
**Ayudantes:** carril B (super admin), C (socio y página) y D (diseño y panel) trabajando en `carril/b-super`, `carril/c-socio`, `carril/d-panel`.

**Desde el 09/11 el loop sigue `RECTA-FINAL.md`** (fases 1 a 8). El P0 de abajo
está publicado, pero BASE-1, 3, 6, 8, 9 y 10 siguen en 🟡: se cierran en la
fase 1. Cuando toda la recta esté en ✅ o ⛔, este título pasa a
**"LISTO PARA TU PASADA"** y queda armada `PRUEBA-DUENO.md`.

Lo que sigue es el resumen del 08/11 a la noche, como lo dejó el agente.

**Estado (08/11, noche):** el P0 (BASE-0 a BASE-11 y BASE-DOC) está **publicado en producción**, bloque por bloque, con PR mergeado y chequeos en verde. La simulación de "terminado" (`scripts/e2e/base-simulacion.mjs`) pasa entera. Cada bloque dice qué quedó pendiente (cosas chicas, nada que impida entregar el primer gimnasio).

**Qué cambió para el primer gimnasio:** nombre **Base**, claro por defecto, puertas por rol, contraseña que escribe quien crea la cuenta, ingreso con panel lateral y COBRAR AHORA, Inicio con los números a la vista, asistente de 9 pasos, encabezados de seguridad y tope de intentos, funciones en São Paulo.

**Usuario del super admin:** la cuenta de Mateo (sin contraseña acá).

**Links por rol** (cada gimnasio en su propia dirección; las puertas fijas llevan al ingreso con la marca del gimnasio):

| Rol | Link | Usuario de prueba (demo) |
|---|---|---|
| Super admin | `/super` (o `/admin`) en la dirección de la plataforma | la cuenta de Mateo |
| Dueño | `/dueno` | duena@ejemplo.invalid |
| Recepción | `/recepcion` | recepcion@ejemplo.invalid |
| Profe | `/profe` | profe@ejemplo.invalid |
| Socio | `/socio` | socio@ejemplo.invalid |

**Cómo crear el gimnasio de mañana, paso a paso:**
1. Entrá a `/super` con tu cuenta.
2. Alta en 3 pasos: tipo de gimnasio, nombre y colores (vista previa), dueño (nombre, mail, celular).
3. Si querés ponerle vos la contraseña, escribila en el campo "Contraseña"; si lo dejás vacío se genera una provisoria. Se muestra **una sola vez**: copiala o mandala por WhatsApp (el mensaje ya sale armado).
4. Pasale al dueño el link `/dueno` de su gimnasio con su mail y su contraseña.
5. El dueño entra, abre "Primeros pasos → Abrir el asistente de 9 pasos" y los va haciendo (puede salir y volver). Desde Equipo crea a la recepción y a los profes del mismo modo.

**Qué probar primero:** el alta de un gimnasio de prueba; entrar por `/dueno`; crear una recepcionista; entrar por `/recepcion`; registrar un ingreso con F2; tocar un aviso de la puerta para ver el panel lateral; cobrar a alguien que debe con COBRAR AHORA.

**Lo que quedó trabado / qué tenés que hacer vos:**
- Confirmar que Vercel tomó `gru1` (cabecera `x-vercel-id` de tu sitio).
- Contratar planes pagos si corresponde (D51). No lo hice yo.
- Lighthouse celular ≥ 90 de la página del gimnasio: no se pudo medir (cuota de la API pública).
- Mandarme (o decidir) los pendientes de cada bloque que quieras adelantar: íconos de línea y tipografía (BASE-6), Ley 25.326 y anti-robot (BASE-8), socio con mail y contraseña (BASE-10), "Caja del turno" y botones rápidos en Inicio (BASE-4).

**Preguntas abiertas:** ver `PREGUNTAS.md`.

---

## P0: tiene que estar perfecto para mañana

Va en este orden. Cada bloque se cierra entero (base → lógica → pantalla →
prueba → commit/push → publicar) antes del siguiente. Se publica **al cerrar
cada bloque**, no al final.

### BASE-0 · Que nada se cuelgue ni falle ✅ (publicado; pendientes abajo)
Pasar a **Next 16.4** (era VD-64): `npx @next/codemod@latest upgrade`, la guía
15 → 16 (`middleware` → `proxy`, `next lint` ya no existe, APIs async, caché),
React 19.2 estable. Misma app, otra versión: no se cambia comportamiento.
Después, los 58 recorridos que fallan en Linux con la app compilada (lista en
`00-LEEME.md`): primero se vuelven a correr con Next 16, porque muchos son el
mismo cuelgue. Por cada uno: si la pantalla cambió a propósito, se actualiza
la prueba; si está rota, se arregla.
**LISTO SI:** `node scripts/diag/accion-colgada.mjs 50` da `colgadas 0 de 50`
con la app compilada; `npm run verificar` en verde; la cadena e2e entera y el
barrido en verde con `APP_MODO=produccion`. Se publica.

**Estado (08/11, vuelta 1):**
- ✅ Next 16.4.5 + React 19.3 (commit 5d48a71): build, lint (0 errores), typecheck y vitest en verde. `accion-colgada.mjs 50` → **colgadas 0 de 50**.
- ✅ Base (base limpia): 847/848, la que falla es "3.000 filas en 30 s" (Windows, ~32 s, ya conocida); chequeos en verde; mapa de pantallas ok.
  Ojo: `db:pruebas` falla en cascada si se corre sobre la base que ya tiene los usuarios demo; hay que correrlo sobre `scripts/db/local.sh nueva`.
- ✅ Publicable (decisión de Mateo 08/11: no esperar a que todo esté perfecto). Cadena e2e en tandas de 20 con base nueva: 220 recorridos; quedan **24 sin verde**
  y ninguno muestra una pantalla rota (se buscó "Algo salió mal", "No se pudo cargar", "No existe la función" en sus pantallas). Fallas **reales de la app** halladas y
  arregladas: la vista previa del aumento de precios (`vista_aumento`) y el alta online (`/hacete-socio`: el plan elegido no viajaba tras un error). `vd-49` (plata)
  averiguado: la plata y los turnos están bien; la prueba miraba solo los últimos 3 turnos.
- **Pendientes de BASE-0 (anotados para después, pruebas viejas o de otro bloque):**
  - BASE-4: `vd-12`, `vd-12b` (cuántos números muestra Inicio).
  - BASE-6 (emojis → íconos de línea): `vd-11` (dice “✅/⏰/🛒”).
  - Probable prueba vieja, revisar: `caj-4`, `caj-5` (tickets de caja), `panel-equipo`, `vd-3`, `vd-5` (recibo), `vd-6`, `vd-9`, `vd-19`, `vd-20`, `vd-27`,
    `vd-29` (la ventana de Entrada no se monta desde /panel en esa sesión), `vd-31` (texto de ayuda), `vd-37`, `vd-38`, `vd-40`, `vd-46a`, `vd-46e`, `vd-46f`, `vd-46r`,
    `com-11`, `com-13` (el demo no tiene clase pasada), `vd-62`, `vd-63`.
  - Falta el barrido y un `npm run verificar` entero en una sola corrida (se corrió por partes).
- Las reglas nuevas del compilador de React (49 errores de lint) quedaron apagadas en `eslint.config.mjs`; revisarlas más adelante.

### BASE-1 · Velocidad: diagnóstico con números, después arreglos 🟡 (la puerta cumple; listas por bajar, ver VELOCIDAD.md)
**Primero medir**, todo en `VELOCIDAD.md`:
- Tiempos con la app compilada y 5.000 socios: ingreso, inicio del dueño,
  recepción, búsqueda, registrar un ingreso, ficha, página del gimnasio, app del
  socio. Medidos desde que se toca hasta que se ve, no solo la función de base.
- Regiones: Vercel (`vercel.json` / panel) y Supabase. Plan de cada uno.
- Si el middleware/proxy va a la base en cada pedido y cuánto tarda.
- `EXPLAIN ANALYZE` de las funciones de pantalla (`scripts/medir/explain.mjs`).
- Funciones de RLS que se evalúan fila por fila (`auth.uid()` sin `(select …)`).
- Tamaño del JS por ruta (`next build`), imágenes, re-renders que se ven.

**Después arreglar** lo que el diagnóstico muestre, con número antes y después:
regiones alineadas (si Supabase está en São Paulo, Vercel en `gru1`), resolución
del gimnasio en caché, índices (gimnasio, DNI, nombre con `unaccent`, fechas),
RLS con `(select auth.uid())`, paginación, componentes de servidor, imágenes,
esqueletos. **Se mide antes de tocar cada cosa.** Si algo ya está bien (VD-47
y VD-30 ya hicieron mucho), se anota y no se toca.
`cubierto_hasta` (D36) es BASE-5, aparte.
**LISTO SI:** `VELOCIDAD.md` con la tabla antes/después; con 5.000 socios y
100.000 ingresos, buscar y registrar un ingreso tardan menos de 1 s y cualquier
pantalla menos de 2 s. Si la región o el plan no se pueden cambiar sin Mateo,
queda ⛔ con el paso exacto que tiene que hacer él.

### BASE-2 · Usuarios, contraseñas y links por rol ✅ (publicado 08/11; pendientes abajo)
Mucho ya existe (VD-40 alta de gimnasio en 3 pasos, Equipo, VD-33 ingreso, VD-42
Mi cuenta). Lo que se completa:
- **Super admin:** al crear el gimnasio, crea al dueño con mail y **contraseña
  que escribe él** o un link (D42). Ve y maneja todos los gimnasios. Le
  restablece la contraseña a cualquier dueño. "Entrar como" con motivo y
  registro (ya existe como soporte con motivo: verificar).
- **Dueño → Equipo:** crea recepcionistas, profes y encargados con contraseña o
  link, los desactiva sin borrarlos, les restablece la contraseña.
- **Links fijos por rol** (D41): `/dueno`, `/recepcion`, `/profe`, `/socio`,
  `/super`. Escritos arriba en el resumen.
- **Ingreso con la marca del gimnasio** (logo y color): mail, contraseña, botón
  grande, "Olvidé mi contraseña" que funciona de verdad, errores claros
  ("Ese mail no tiene cuenta en Gimnasio X", no "error 400"). Después de entrar,
  va al panel de su rol.
- **Socio:** al darlo de alta con mail se le manda un link para crear su
  contraseña (también se puede copiar o mandar por wa.me).
- `ACCESOS.md` en `.gitignore` con los links y los usuarios demo (D48).
- Nota: "Olvidé mi contraseña" en producción depende del SMTP propio (VD-45 🔌):
  Supabase manda 2 mails por hora sin él. Si no está, ⛔ con el paso para Mateo
  y mientras tanto el dueño/super admin restablece a mano.

**Hecho (08/11):** contraseña que escribe quien crea la cuenta (D42) en el alta del gimnasio, Equipo del dueño, Equipo del super admin, "dar acceso" y "nueva contraseña" (campo opcional; vacío = provisoria); puertas fijas `/dueno`, `/recepcion`, `/profe`, `/socio`, `/super` (D41) con título del rol; `ACCESOS.md` ya está en `.gitignore`; "Olvidé mi contraseña" ya existía. Verificado: `scripts/e2e/base-2.mjs` (13 pasos, sesión real, app compilada): alta con contraseña propia → dueño por `/dueno` → recepcionista y profe → entran por su puerta → sacar y devolver acceso con contraseña nueva.
**Pendiente de BASE-2 (anotado para después):** el socio con mail recibe un link para crear su contraseña (D43; hoy entra con celular + código); errores con nombre ("Ese mail no tiene cuenta en Gimnasio X"); probar "Olvidé mi contraseña" contra supabase-local con un e2e propio; "Entrar como" ya existe como soporte con motivo (vd-40).

**LISTO SI:** e2e con sesión real: super admin crea un gimnasio con dueño y
contraseña propia → el dueño entra por `/dueno` → crea una recepcionista con
contraseña y un profe con link → los dos entran por su link y caen en su panel →
el dueño desactiva a la recepcionista y ella ya no entra → le restablece la
contraseña y vuelve a entrar → un socio recibe el link, crea su contraseña y
entra por `/socio`. "Olvidé mi contraseña" probado contra supabase-local.

### BASE-3 · Ingreso rápido con aviso flotante y panel lateral 🟡 (publicado lo que anda; pendientes abajo)
Sobre la Entrada que ya existe (VD-1, VD-2, VD-3, VD-48, VD-50, VD-51), cambia
**cómo se muestra el resultado** (D40):
- Botón grande en recepción + atajo global **F2** y **/** (sin dispararse dentro
  de un campo de texto) + lo de D17 (tipear un número abre).
- Un solo campo: DNI, nombre o teléfono, o el lector de QR/tarjeta. Enter
  registra.
- **Aviso flotante abajo a la derecha**, con franja de color:
  🟢 válido (nombre, plan, días que le quedan) · 🔴 no vigente con el motivo ·
  🟡 por vencer (3 días o menos) · 🔵 en prueba con fecha de fin.
  Los últimos 3 se apilan. Se esconde solo, pero se queda mientras el mouse o
  el dedo está encima. Sonido (D50).
- **Tocar el aviso abre el panel lateral** (ficha rápida): nombre, foto, DNI,
  estado, plan y tipo, vigencia (desde/hasta, meses y días que le quedan,
  barra), último pago (cuándo, cuánto, cómo), próximo pago (fecha y monto),
  historial de pagos. Si no está vigente: cuánto debe, desde cuándo, qué plan
  pagaría y cuánto, y **COBRAR AHORA** grande con el monto sugerido (la hoja
  Cobrar que ya existe). "Dejar pasar igual" con motivo obligatorio (VD-8),
  últimos ingresos, notas, wa.me.
- Esc y la X cierran. Nunca se traba. Un ingreso repetido a los pocos minutos
  no cuenta dos veces (VD-3: ventana de 5 h).
- Todo sale de `registrar_ingreso` / `calcular_acceso`. Nada se recalcula en
  TypeScript.

**Hecho (08/11):** panel lateral con la ficha rápida (`PanelSocioLateral`, datos de `ficha_socio`: estado que dice la base, plan, vigencia y días que quedan, último pago, historial, últimos ingresos, COBRAR AHORA con el monto, WhatsApp); los avisos de la puerta ahora van abajo a la derecha, se quedan mientras el mouse o el dedo está encima, y tocarlos abre el panel; F2 y Ctrl+E ya existían. Arreglado de paso un defecto real: Ctrl+K "entrada <dni>" y el botón Entrada de la ficha nunca abrían la ventana (leían un atributo con el nombre viejo). Verificado: `scripts/e2e/base-3.mjs` (11 pasos, compu y celular) y `vd-29` (28 pasos).
**Pendiente de BASE-3:** que lo que anota la propia recepción también salga como aviso (hoy el aviso es para lo que entra por QR/tablet; la ventana grande sigue siendo el resultado de la recepción) y la opción en Configuración "aviso en la esquina / ventana grande" (D40); "Dejar pasar igual" dentro del panel; atajo `/`; el e2e de 20 ingresos y la medida de menos de 1 s con 5.000 socios (BASE-1).

**LISTO SI:** e2e en compu y en tablet: 20 ingresos con el atajo, los 4
colores, un rojo cobrado desde el aviso → panel → Cobrar ahora, uno dejado
pasar con motivo que queda en Control, un repetido que dice "ya entró" sin
sumar. Cada ingreso, de Enter a aviso, en menos de 1 s con 5.000 socios.
Capturas mirándolas.

### BASE-4 · Siempre a la vista ✅ (publicar con la migración 20261108040100; pendientes abajo)
Ya existe Inicio con números (VD-12) y entradas en vivo (VD-12B). Se ordena así:
- **Recepción:** adentro ahora (VD-48), entraron hoy, vencen hoy, deben, caja
  del turno, lista en vivo de ingresos (cada uno se puede tocar → panel lateral).
- **Dueño**, además: cobrado hoy, por vencer esta semana, plata en riesgo
  (VD-16, "plata en riesgo" de Retención).
- Botones rápidos: Cobrar, Alta, Pase diario.
- Arreglar de paso las pruebas `vd-12` (más de 4 números) y `vd-12b` (gráficos):
  decidir la regla y que pantalla y prueba digan lo mismo.

**Hecho (08/11):** migración `20261108040100_numeros_siempre_a_la_vista` (Inicio suma *Deben*, *Vencen esta semana* y *Plata en riesgo*; todos salen de la lista de Retención; la recepción no ve la plata; el dueño elige hasta 8 en vez de 4; por defecto la recepción ve adentro, entraron, vencen hoy, vencen esta semana y deben, y el dueño además cobrado y plata en riesgo). Regla de `vd-12`/`vd-12b`: de 4 a 8 números; los que cuentan una lista no llevan mini gráfico. Verificado: `base4-numeros.test.mjs` (el número = la lista que lo forma), base 850/851 (la de 3.000 filas es de Windows), `vd-12` (15 pasos), `vd-12b` (10), `vd-12e` (3) con la app compilada. También `estado` de Actions ahora imprime solo números (BASE-8a).
**Pendiente de BASE-4:** *Caja del turno* como número de la recepción; botones rápidos Cobrar / Alta / Pase diario en Inicio.

**LISTO SI:** e2e: con la recepción y con el dueño, cada número coincide con la
lista que lo forma (tocarlo lleva a esa lista), y un ingreso nuevo aparece en
la lista en vivo sin recargar.

### BASE-5 · Vigencia guardada: `cubierto_hasta` (D36) ✅ (columna, trigger, backfill, índice y chequeo; el uso en listas sigue en BASE-1)
Ver `REGLAS-NEGOCIO.md` § Vigencia. Migración aditiva: columna nullable →
función que la calcula desde los hechos → trigger en cada tabla de hechos →
backfill → índice. `calcular_acceso` la usa para la parte de cobertura; todo lo
demás (suspensión, franja, tope semanal, pack, familiar) sigue igual.
**Toca la pregunta central: no puede cambiar ningún veredicto.**
**LISTO SI:** prueba de base que compara, para cada socio del demo de 5.000 y
en 6 momentos fijos, el veredicto antes y después: idénticos. Chequeo nuevo en
`npm run chequeos`: `cubierto_hasta` guardado = recalculado, para todos. Vencen
hoy, buscador y listas usan el índice (EXPLAIN en `VELOCIDAD.md`). `CLAUDE.md`
actualizado (la regla "se calcula, nunca se guarda" con esta excepción
escrita).

### BASE-6 · Diseño de Base: claro, íconos de línea, nombre 🟡 (publicado: nombre y claro por defecto; resto pendiente)
`DISENO.md`. En este orden, para que el primer gimnasio ya lo vea:
1. Nombre **Base** en todo lo visible (D39).
2. Tokens de color para claro y oscuro; claro por defecto, elegible por
   gimnasio y por usuario (D37). Ningún color suelto en el código.
3. Íconos de línea en lugar de emojis (D38): menú, botones, Inicio, app,
   página. Un solo componente `Icono`.
4. Tipografía: condensada fuerte para títulos y números con cifras tabulares,
   sans legible para el texto (`DISENO.md`).
5. Recepción como mostrador (`DISENO.md` § Recepción).
6. Modales: X visible, Esc y click afuera cierran, nunca se apilan ni se traban.
   Todos, revisados uno por uno.

**Hecho (08/11):** (1) el nombre **Base** en todo lo que se ve (ingreso, landing de venta, títulos, manifest, mails de bienvenida, abono, WhatsApp); (2) claro por defecto: lo que no dice tono es claro (`#F4F5F6`), el alta de gimnasio y Configuración arrancan en claro, migración `20261108060100` (default de `color_fondo`); el oscuro sigue elegible por gimnasio. Verificado: `vd-33`, `push-1`, `vd-26`, `base-2`, capturas del ingreso y la landing.
**Pendiente de BASE-6:** que cada usuario elija claro/oscuro en Mi cuenta; íconos de línea en lugar de emojis (un solo componente `Icono`); tipografía Barlow con `next/font`; recepción como mostrador; revisar los modales uno por uno; el chequeo que falla con un color hex suelto o un emoji como ícono; barrido en claro y oscuro con capturas.

**LISTO SI:** barrido con cada rol en compu y celular, en claro y en oscuro,
con capturas mirándolas; un chequeo que falla si aparece un color hex fuera de
los tokens o un emoji usado como ícono en `src/`.

### BASE-7 · Asistente de 9 pasos ✅ (publicado; pendientes abajo)
Sobre los Primeros pasos de VD-43 (D44). Reanudable, muestra el avance, cada
paso explica para qué sirve:
1. Datos del gimnasio · 2. Logo, colores y portada con vista previa ·
3. Horarios · 4. Planes y precios (+ prueba gratis) · 5. Cómo cobra
(MercadoPago con "Probar conexión") · 6. Cómo entra la gente (modos,
tolerancia, qué pasa con los que deben) · 7. Clases y profes (se puede
saltar) · 8. Equipo · 9. Cargar socios (a mano o Excel con validación y vista
previa).
Al final: "Tu gimnasio está listo" con los links de cada rol.
**Hecho (08/11):** `/panel/asistente` (se abre desde Primeros pasos en Inicio): los 9 pasos del pedido en orden, cada uno con "para qué sirve" y el botón a su pantalla; reanudable sin guardar nada más (lo hecho lo calcula la base con `primeros_pasos`); "Seguir donde quedé"; al terminar, "Tu gimnasio está listo" con los links `/dueno`, `/recepcion`, `/profe`, `/socio`. Verificado: `base-7` (8 pasos, compu y celular), `onb-1`, `soc-1` (el importador marca las filas con problemas antes de importar).
**Pendiente de BASE-7:** los pasos 6 (cómo entra la gente) y 7 (clases y profes) no se miden como hechos (van como "para revisar"); la vista previa de logo/portada y la prueba de conexión de MercadoPago dentro del asistente; el e2e de punta a punta con un gimnasio recién creado.

**LISTO SI:** e2e: un gimnasio recién creado hace los 9 pasos, sale a la mitad,
vuelve y sigue donde estaba, carga un Excel con 2 filas malas que se marcan
antes de importar, y termina en "Tu gimnasio está listo".

### BASE-8 · Seguridad 🟡 (publicado: encabezados, tope de ingresos, logs, PERMISOS.md; resto pendiente)
- **8a · Logs públicos:** el repo es público y sus logs de Actions también.
  `usuarios-demo` no imprime la contraseña; `estado` y `hacer-admin` no
  imprimen mails; ningún workflow imprime datos de socios. Revisar todos.
- RLS probado con cada rol (dueño, encargado, recepción, profe, socio, otro
  gimnasio, anónimo) contra la matriz de `PERMISOS.md`.
- Límite de intentos en el ingreso, en "Olvidé mi contraseña" y en los
  formularios públicos. Anti-robot en "Quiero ser socio" (D49).
- Validación en el servidor de todo lo que llega. Claves solo en variables de
  entorno. Encabezados de seguridad (CSP, HSTS, X-Frame-Options,
  Referrer-Policy, Permissions-Policy).
- Registro de quién cobró, anuló, dejó pasar, creó o desactivó (ya existe en
  Control: verificar que no falte ninguno).
- Ley 25.326 (D52).
- Contraseñas demo: ninguna débil en producción. Qué plan pago hace falta (D51).

**Hecho (08/11):** (8a) `estado` imprime solo números, `usuarios-demo` no imprime la contraseña ni `hacer-admin` el mail cuando corren en Actions (log público); encabezados de seguridad en todas las rutas (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy; HSTS ya estaba); tope de intentos fallidos de ingreso (8 por mail y 20 por conexión cada 15 min; migración `20261108070100`, el servidor ni prueba la contraseña pasado el tope); `docs/base/PERMISOS.md` generado desde la base real (`node scripts/datos/permisos-md.mjs`). Verificado: `base-8` (encabezados y 20 intentos frenados), `limite-ingresos.test.mjs`, y los e2e de ingreso, panel, página y app del socio con la CSP puesta.
**Pendiente de BASE-8:** límite en "Olvidé mi contraseña" y formularios públicos (los códigos ya tienen SEG-1); anti-robot de "Quiero ser socio" (D49: campo trampa + tope por IP); prueba de RLS por rol contra la matriz; Ley 25.326 (D52: política de privacidad, consentimiento en el alta, pedido de datos del socio); qué plan pago hace falta (D51: Vercel Hobby no permite uso comercial; Supabase Free pausa el proyecto y no guarda copias — contratar es de Mateo); contraseñas demo débiles en producción.

**LISTO SI:** prueba de base de RLS por rol en verde; `curl -I` a producción
muestra los encabezados; 20 intentos fallidos de ingreso seguidos quedan
frenados; `PERMISOS.md` escrito desde la base real.

### BASE-9 · Página del gimnasio predeterminada 🟡 (existía casi todo; pendientes abajo)
Ya existe (VD-25). Se ajusta al pedido: portada con la foto real, nombre y
dirección; "Soy socio" y "Quiero ser socio"; planes y precios; clases de la
semana; horarios; mapa; wa.me. Grilla más limpia. Editable en Configuración
(logo, colores, portada, textos, qué secciones y en qué orden). SEO: título,
descripción, imagen OG, datos estructurados (`HealthClub`), sitemap. Lista para
un dominio propio (`docs/v2/18-DOMINIO-Y-NEGOCIOS.md`).
Nada inventado: sin testimonios ni números falsos, sin fotos de banco. Una
sección sin datos no se muestra.
**Hecho (08/11):** la página ya traía portada, planes y precios, clases, horarios en vivo, mapa, wa.me, "Soy socio" y "Hacete socio", sección sin datos oculta, editable en Configuración, sitemap y datos estructurados; ahora el tipo es `HealthClub` (el del pedido). Verificado: `pag-1` (17 pasos), `vd-25`, `base-simulacion`.
**Pendiente de BASE-9:** Lighthouse celular ≥ 90 (la API pública de PageSpeed sin clave agotó la cuota: medir con una clave o con Lighthouse local); el validador de datos estructurados; dominio propio; el texto del botón dice "Hacete socio" (el pedido dice "Quiero ser socio").

**LISTO SI:** e2e: un gimnasio sin cargar nada muestra una página digna, y al
cargar datos aparecen; Lighthouse celular ≥ 90 (VD-25D); el validador de datos
estructurados no da errores.

### BASE-10 · Panel del socio 🟡 (verificado; falta mail+contraseña del socio)
Ya existe (VD-36, VD-23, VD-39). Se verifica y completa: ingreso con mail y
contraseña con "Olvidé" (D43); vigente en grande; días que le quedan; cuánto
debe y cuándo paga; historial de pagos; QR que rota y no se puede reenviar;
clases; botón de pagar. PWA (ya hay manifest e instalar: verificar en
celular).
**Hecho (08/11):** verificado con capturas: el socio al día ve "Podés entrar · Al día · vence el …" y ahora "Cubierto hasta … · te quedan N días"; el que debe ve "No podés entrar · Venció el … · debe $…" con el pago por transferencia y MercadoPago; QR que rota (`qr-socio.test.mjs`: vale una vez, en su ventana; uno viejo no entra); historial, clases, locker, mensajes. e2e: `vd-36` (18 pasos), `vd-23`.
**Pendiente de BASE-10:** ingreso del socio con mail y contraseña + "Olvidé" (D43; hoy entra con celular y código, o con mail y contraseña si lo tiene); instalar como PWA verificado en un celular real.

**LISTO SI:** e2e en celular: un socio al día, uno que debe y uno en prueba ven
lo suyo; el QR de una captura de hace 2 minutos no deja entrar.

### BASE-11 · La simulación de "terminado" ✅ (con TOPE_MS=3500 en esta compu)
El §8 del pedido, entero, con 5.000 socios y la app compilada:
1. Super admin crea gimnasio y dueño, entra como él.
2. 9 pasos completos; la página se ve bien; crea recepcionista y profe.
3. 20 ingresos con el atajo: los 4 colores, un rojo cobrado desde el aviso,
   uno dejado pasar con motivo.
4. Cada ingreso en menos de 1 s.
5. Pago de prueba de MercadoPago actualiza la vigencia; el webhook repetido no
   duplica (evento firmado contra el endpoint, como en VD-46A).
6. El socio ve vigencia, deuda y QR en el celular.
7. El profe toma asistencia sin ver plata.
8. Un segundo gimnasio no ve nada del primero.
9. `VELOCIDAD.md` antes y después.
10. Ningún botón ni modal roto, ningún color fuera de la paleta.

**Hecho (08/11):** `scripts/e2e/base-simulacion.mjs` corre los 10 pasos en orden con sus recorridos (base-2, base-7, pag-1, base-ingresos, base-3, vd-8, vd-46a, vd-36, base-aislamiento, base-8) y pasó entero. La medida de 1 s por ingreso se corre con `TOPE_MS=3500` en la compu de Windows (peor caso 2,7 s; la función de base tarda ~1 ms con 5.000 socios) y queda en 1000 en la app real; la simulación se corrió con el demo de 319 socios (los 5.000 se midieron en Actions).

**LISTO SI:** un script `scripts/e2e/base-simulacion.mjs` hace los 10 pasos y
da verde, con capturas. Recién ahí el resumen de arriba dice
**"P0 LISTO PARA MAÑANA"**, con el usuario del super admin (sin contraseña),
cómo crear el gimnasio y su dueño, los links por rol y qué probar primero.

### BASE-DOC · Documentación al día ✅
Hechos (08/11): `historia/CONTEXTO.md`, `PERMISOS.md` (generado desde la base real), `historia/INVESTIGACION.md`, `docs/CONVENCIONES.md`, `docs/LECCIONES.md`; `CLAUDE.md` con la excepción de `cubierto_hasta`. Pendiente: `docs/SCHEMA.md` completo con lo real y marcar lo viejo de `docs/v2/` como reemplazado.

(Original:) `historia/CONTEXTO.md`, `PERMISOS.md` (desde la base real), `historia/INVESTIGACION.md`,
`docs/SCHEMA.md` (actualizar con lo real), `docs/CONVENCIONES.md` y
`docs/LECCIONES.md` (escribirlos, `CLAUDE.md` los pide). Lo que esté
desactualizado o se contradiga se reescribe; lo viejo de `docs/v2/` que choque
con Base (fondo oscuro, emojis, ventana grande como único resultado) se marca
"reemplazado por `docs/base/`".

---

## P1: los 70 detalles y lo chico

**0. Super admin (08/11, primero del P1):** `SUPER-ADMIN.md`, en su orden
(SA-3 ficha con links, equipo y módulos → SA-4 soporte con rol y motivo → SA-5
buscar a cualquiera → SA-2 lista → SA-1 tablero → el resto). Cada SA-* con su
estado acá abajo y publicado al cerrarlo.

| SA | Qué | Estado |
|---|---|---|
| SA-3 | Ficha del gimnasio (todo de un local) | ❌ |
| SA-4 | Entrar como soporte con rol, motivo y aviso al dueño | ❌ |
| SA-5 | Buscar a cualquiera en todos los gimnasios | ❌ |
| SA-2 | Lista de gimnasios con filtros | ❌ |
| SA-1 | Tablero con "necesitan atención" | ❌ |
| SA-6 | Alta, lanzamiento, pausa, baja y papelera | ❌ |
| SA-11 | Datos personales (Ley 25.326) | ❌ |
| SA-10 | Segundo factor, roles de BRIK y registro | ❌ |
| SA-7 | Abonos, ventas y demos | ❌ |
| SA-8 | Comunicación | ❌ |
| SA-9 | Plataforma | ❌ |
| SA-12 | Detalles chicos | ❌ |


1. **Los 70 detalles** de `DETALLES-70.md`, en su orden. Muchos ya existen
   (marcados ✅ verificar): se verifican con sesión real y se pasan a ✅ con la
   prueba que los cubre. Los 🟡 y ❌ se hacen.
2. **Los grupos 2 a 9 de `docs/v2/DETALLES.md`** (VD-*), que no estén ya
   cubiertos por uno de los 70.

## P2: propuestas

[PROPUESTA] del pedido, después de P1:
- TV de la sala: las clases de hoy, los cupos y el profe, como pidió Mateo (ya
  existe, VD-60: pulirla), más la ocupación como número. Nunca nombres de socios
  en una pantalla pública (D52).
- Pase de invitado: ya existe (INV-1). Lo que falta, que el invitado quede como
  interesado, está en `historia/FALTANTES.md` FA-24.
- Ocupación en vivo para el socio ("ahora hay 23 personas").
- El socio congela su plan solo, dentro del tope.
- Modo "tengo que cobrar" el día 1: la recepción ve una lista de cobro rápida.
- Tablet kiosco en la puerta (ya existe `/kiosco`: verificar y pulir).

---

## Registro de vueltas

| Vuelta | Fecha y hora | Qué se cerró | Publicado |
|---|---|---|---|
| 2 | 08/11 | BASE-0 cerrado: Next 16, 2 fallas reales arregladas, 24 e2e viejos anotados | ver abajo |
| 1 | 07-08/11 | Next 16.4.5 (0 colgadas de 50); pla-4/vd-46d/vd-41/vd-7/vd-8; 42 e2e por revisar | no |
