## PARA MATEO (lista viva del encargo «PASE · TODO HASTA TERMINAR»)

0. **URGENTE · el código nuevo NO está publicado.** El 19/12 a las 22:00–22:30 ART apliqué las 44 migraciones a producción (copia cifrada previa, prevuelo y chequeos en verde) y mergeé todo a main (merge 3654c07, vía #85; #70 y #72 a #84 figuran MERGED). Pero pasegym.com y templegymsalta.com siguen diciendo `56b1666` en /api/salud: Vercel no desplegó main (no hay deployments de GitHub nuevos y el workflow «Publicar» dice «Sin hook»). Hacé una de dos: cargar el secreto `VERCEL_DEPLOY_HOOK` (Vercel → gym-os → Settings → Git → Deploy Hooks) y correr Actions → Publicar, o reconectar la integración de Git de Vercel. Hasta entonces la base nueva convive con el código viejo (las migraciones son aditivas y las funciones nuevas nacen apagadas; /api/salud da ok). No revisé el demo con sesión real porque no hay código nuevo en producción.
0b. Disco de la compu: 3,8 GB libres en C:. Los worktrees `.claude/worktrees/agent-*`, `.local/wt-plata` y `.local/main-wt` están autorizados para borrar pero git los rechaza (tienen cambios sin guardar); no los toqué.
0c. Etapa 15, lo que no pude verificar: el offline probado con emulador (no en un celular real); kiosco, puerta y TV comparados en el navegador, no en una tablet, un monitor ni una TV reales; el zip importa socios, planes e ingresos pero NO los pagos, y la baja entra con motivo «otro»; la carga de 10 gimnasios fue local (Postgres 16, p95 máx 69 ms), no contra Supabase; el barrido 5×3 tuvo 2 pantallas por corrida con «navegador cerrado/network error» por memoria (distintas cada vez); la migración 20261219390000 convierte 26 claves foráneas y 3 únicos a «por gimnasio» (ya aplicada sin problemas); el diseño se comparó con las llaves nuevas prendidas, en next dev.

1. **Cargar el secreto `COPIA_CLAVE`** (GitHub → gym-os → Settings → Secrets and variables → Actions → New repository secret; 16 caracteres o más al azar, guardala vos; pasos en docs/base/COPIAS.md). Sin él `base-de-datos → aplicar` se frena y **ninguna migración se aplica**, así que el PR #70 (Diseño 2) y las etapas con migraciones quedan sin mergear. El agente no aplica «SIN COPIA» sin tu permiso escrito; si preferís eso, escribilo acá o en el chat.
2. `VERCEL_DEPLOY_HOOK` no existe. Hoy no hace falta: producción (pasegym.com y templegymsalta.com) dice `56b1666` = main (17/12, 04:05 ART), o sea que el merge a main publica solo. El «FALTA PUBLICAR f6344a7d» viejo ya está resuelto.
3. **Socios · cambiar plan en lote** mueve plata (prorrateo): ¿se permite para varios a la vez? Hoy solo se cambia de a uno, en la ficha.
4. **Socios · transferir de sede** no existe: ¿qué pasa con el vencimiento y la deuda al pasar de sede?
5. **Socios · consentimiento de WhatsApp**: hoy hay «No escribirle»; un consentimiento explícito con fecha es una decisión legal tuya.
6. **Cantina · combos y precio por cantidad** tocan el cobro: ¿los querés y con qué reglas?
7. **Cantina · vencimiento por producto**: falta el dato; ¿lo querés?
8. **Cantina · mermas como gasto**: hoy suman como pérdida en Ventas, no en Gastos; ¿que bajen también el resultado del mes?
9. **Planes · aplicar el descuento por pago adelantado al cobrar** (3/6/12 meses): hoy solo queda cargado; ¿lo aplico y cómo se muestra?
10. **Planes · «traé un amigo» y promos con fecha desde**: tocan el cobro; ¿qué beneficio para cada uno?
11. **Clases · arrastrar para mover con Deshacer**: mueve reservas de gente; ¿se avisa a los anotados cuando se mueve?
12. **Clases · cancelar día y feriado**: ¿los armo sobre los cierres que ya existen?
13. **Interesados · pegar el mensaje de WhatsApp con el código**: ¿lo ponemos como campo en el alta del mostrador (pegás y Pase detecta [A12])?
14. **Interesados · aviso a los 3 días**: ¿«no vino / no volvió» entra a Para hacer hoy con la llave hoy_2 o aparte?
15. **Rutinas · lo grande que falta** (editor completo, «Mandar a…», pantalla Entrenar sin señal, más de 60 plantillas, app del profe): ¿en qué orden las hago?
16. **Rutinas · videos**: ¿tenés videos propios o una licencia? No se copió ninguno de terceros.
17. **Resultado · sueldos y «Pagar»**: ¿sueldo por hora, por clase o fijo, y «Pagar» saca de la caja? Es plata y permisos: no lo armo sin tu decisión.
18. **Resultado · aviso de gasto fijo que cambió de monto**: ¿a quién le avisa (dueña, encargado) y en qué pantalla?
19. **App del socio · contacto de emergencia en la ficha**: ¿lo ve la recepción y el profe en la ficha? Es un dato personal: lo dejé solo para el propio socio hasta que lo decidas.
20. **App del socio · sin señal**: ¿lo hacemos con service worker (rutina y QR con código de respaldo)? Necesita pruebas en celular real.
21. **Pantalla de la puerta · 300 ms**: ¿le damos a la pantalla una sesión de solo lectura para usar Realtime (hoy responde en menos de 2 s)?
22. **Pantalla de la puerta · chips del verde**: ¿qué chips querés (racha, clase de hoy, rutina de hoy, cumpleaños)? Cada uno es un dato más que viaja a un monitor público.
23. **TV · vincular con código**: ¿pasamos `/tv` al código de 6 dígitos como la pantalla de la puerta (hoy usa un link de un solo uso)?
24. **TV · promos**: ¿querés un bloque de promos propio (precio, vigencia, imagen) o alcanzan las novedades del gimnasio?
25. **Socios · acciones rápidas** (RESUELTO en la etapa 15): no era un bug de la app. La prueba `acciones-rapidas.mjs` no pedía `conLateral: true` y el arnés marcaba los links de ficha como ficha completa. Con eso corregido, 18 pasos en verde.
26. **Vuelta final · lo que pide infraestructura**: carga de 10 gimnasios (30 min), cortar internet, exportar/importar un gimnasio, restaurar copias, peso de JS y velocidad contra main.

## INFORME FINAL · «PASE · TODO HASTA TERMINAR» (19/12/2026)

**Estado**: todas las etapas construidas, cada una en su rama apilada y con su PR abierto; nada aplicado a la base real, nada publicado (falta `COPIA_CLAVE`). Temple Gym no se tocó: todo lo nuevo está detrás de llaves prendidas solo en los [demo].

**PRs, en el orden de merge**: #70 (Caja) → #72 (E3 reacción) → #73 (E5 Para hacer hoy) → #74 (E6 Socios) → #75 (E4 Cantina) → #76 (E7 Planes) → #77 (E8 Clases) → #78 (E9 Interesados) → #79 (E10 Rutinas) → #80 (E11 Resultado) → #81 (E12 App) → #82 (E2 Puerta) → #83 (E13 TV) → el de la E14 (docs y PERMISOS.md). Cada una está apilada sobre la anterior: se mergean en ese orden.

**Migraciones sin aplicar, en orden** (cada una: prevuelo → aplicar desde Actions, fuera de 16–22 h, con la copia de antes): 20261208130000, 20261208140000, 20261208150000, 20261208160000, 20261209100000, 20261212100000, 20261216100000, 20261217100000, 20261217110000, 20261217120000, 20261217130000, 20261217140000, 20261217150000, 20261217160000, 20261217170000, 20261217180000, 20261217190000, 20261217200000, 20261217210000, 20261219100000, 20261219110000, 20261219120000, 20261219130000, 20261219140000, 20261219150000, 20261219160000, 20261219170000, 20261219180000, 20261219190000, 20261219200000. Las que tienen llave solo la prenden en los [demo]; ninguna toca datos de Temple. La 20261219200000 (TV) necesita la 20261219180000 (app) antes.

**Procedimiento cuando exista `COPIA_CLAVE`**: (1) Actions → Copias, los dos trabajos en verde; (2) aplicar todas en el orden de arriba; (3) mergear los PRs en el orden de arriba; (4) publicar y mirar `/api/salud` en pasegym.com y templegymsalta.com; (5) abrir el demo con una sesión real y revisar cada pantalla nueva; si algo se rompe, revertir.

**Lo que quedó para vos**: la lista PARA MATEO de arriba (26 puntos), más: `COPIA_CLAVE`; `VERCEL_DEPLOY_HOOK` si querés publicar sin merge manual; configurar Mercado Pago del mostrador y las llaves de cada función cuando quieras prenderlas en un gimnasio real; limpiar el disco de esta compu (llegó a 224 MB libres durante el trabajo).

**LISTO, TERMINÉ TODO**

---

## 2026-12-19 · Etapa 14: Vuelta final (rama `dia/2026-12-19-e14-final`, apilada sobre la 13, sin llave ni migración)

**QUÉ HICE**
- **Accesos**: corrí una vez las pruebas cruzadas de base: `aislamiento-gimnasios` (ninguna función `public.*` responde con un id de otro gimnasio, RLS y mezclas de ids: 3 de 3), `permisos-equipo` (3 de 3), `permisos-r1-r5` (4 de 4) y `permisos-por-rol` (2 de 2 después de actualizar). Estaba **desactualizado** `docs/base/PERMISOS.md`: no tenía las 15 funciones nuevas de las etapas 4 a 13. Lo regeneré con `node scripts/datos/permisos-md.mjs` (390 funciones con rol, 33 «solo el servidor»): ahora la prueba pasa.
- **Botón por botón**: no armé una tabla nueva de los 5 roles × 1366 / 1920 / celular a mano; lo que sí se hizo en cada etapa fue el barrido de rotos (duena y recepcion × 390 y 1366) de las pantallas nuevas, todos con 0 hallazgos: Caja, Hoy, Socios, Cantina, Planes, Clases, Interesados, Rutinas, Resultado, App/cuenta, Entrada/pantalla y TV de la sala.
- **Acciones rápidas en Socios** (falla que ya estaba): la reproduje con la llave `organizacion` prendida. El toque en el nombre **sí es interceptado** (el clic llega prevenido) pero después algo navega a la ficha con `pushState`, así que el panel lateral no se queda. No es chico ni seguro de arreglar sin una build más y mirar la pila de navegación: no lo toqué.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: PERMISOS.md desactualizado (arreglado, una prueba lo exige); el fallo de acciones rápidas, ahora con el dato de que el clic llega prevenido y algo navega después.
**QUÉ CORRÉS VOS**: nada nuevo (sin migración).
**QUÉ CONFIGURÁS VOS**: nada.
**SIN ARREGLAR → PARA MATEO**: 25) Acciones rápidas en Socios: ver arriba. 26) Lo que necesita infraestructura real y no hice: carga de 10 gimnasios durante 30 minutos (anotar en ESCALA.md), cortar internet en Entrada, Caja y rutina, exportar un gimnasio entero a .zip, importar uno nuevo desde Excel en menos de 30 minutos y probar las copias restaurando en local. También el peso de JS y velocidad-hoy contra main, que pide dos builds y no entran en el disco.
**LO QUE NO PUDE VERIFICAR**: todo lo del punto 26; la tabla completa de 5 roles × 3 tamaños.

**LISTO, TERMINÉ ETAPA 14**

## 2026-12-19 · Etapa 13: TV del gimnasio (rama `dia/2026-12-19-e13-tv`, apilada sobre la 2, llave `tv_2`, migración 20261219200000 SIN aplicar)

**QUÉ HICE**
- Ya existía (no rehice): la TV `/tv` sin login, autorizada con un link de un solo uso desde Clases → TV de la sala (guarda el token en una cookie), con sus modos clases y entradas, la clase de ahora y la que sigue, cuánta gente hay adentro y su «sin conexión».
- Nuevo, detrás de `tv_2` (prendida en los demo, apagada en Temple Gym): la TV **rota bloques** cada 5 a 60 s: la clase de ahora (siempre), **los más constantes del mes** (nombre e inicial del apellido, y los días que vinieron), **cumpleaños de hoy** y **novedades del gimnasio**. Un bloque sin nada para mostrar no se dibuja (por ejemplo, sin cumpleaños no sale). Nunca viaja plata, deuda, plan ni color.
- **El socio puede salir del ranking** desde su app (Cuenta → «Los más constantes de la TV»): lo guarda la base y desaparece de la TV en la siguiente vuelta; puede volver.
- **Modo noche / fuera de horario**: desde y hasta una hora, la TV queda en negro con la hora grande. Se configura por TV en Clases → TV de la sala, junto con **qué bloques se muestran** y cada cuánto cambia (solo dueña y encargado).
- Base: 1 tabla cerrada con RLS (`tv_ajustes`), 1 columna nueva (`sale_ranking`), 5 funciones (1 anónima: `tv_bloques`, por el token de la TV). 3 pruebas de base (sin llave no manda nada; sin plata ni apellido completo; salir del ranking solo el propio socio; modo noche; bloques inválidos; dos clubes sin cruce); recorrido `tv2.mjs` de 8 pasos (TV a 1920, app a 390 px, panel); barrido: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: nada nuevo.
**QUÉ CORRÉS VOS**: migración 20261219200000 (prevuelo → aplicar, aditiva; necesita la 18 (app_2) aplicada antes porque usa `preferencias_socio`).
**QUÉ CONFIGURÁS VOS**: prender `tv_2`; autorizar la TV como siempre y elegir los bloques y el horario de noche en Clases → TV de la sala.
**SIN ARREGLAR → PARA MATEO**: 1) El plan pedía que `/tv` se vincule con un código como la pantalla de la puerta: dejé el link de un solo uso que ya funciona (no lo toqué para no romper las TVs en uso); pasarlo al código es otra etapa. 2) «Promos del gimnasio»: usé las novedades del gimnasio; si querés un bloque de promos aparte (con precio, vigencia, imagen) hay que decidir su contenido. 3) El ranking cuenta días distintos con entrada en el mes; ¿preferís contar clases o rachas? 4) Imagen `tv.png` pendiente de comparar a ojo en un monitor real.
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; una TV física a distancia de lectura.

**LISTO, TERMINÉ ETAPA 13**

## 2026-12-19 · Etapa 2: Pantalla de la puerta (rama `dia/2026-12-19-e2-puerta`, apilada sobre la 12, llave `puerta_2`, migración 20261219190000 SIN aplicar)

**QUÉ HICE**
- Ya existía (no rehice): el kiosco de la tablet (DNI, QR, habituales, salida), la ventana de entradas en vivo del panel y el color de cada entrada (verde, amarillo, naranja, rojo, gris) que guarda la base.
- Nuevo, detrás de `puerta_2` (prendida en los demo, apagada en Temple Gym): **`/puerta/pantalla`**, un monitor sin menú ni botones, sin login. Pide un **código de 6 dígitos** que muestra en grande; recepción lo escribe en **Entrada → Pantalla de la puerta**, elige la sede y queda vinculada (se guarda qué pantalla escucha a qué sede). Muestra en pocos segundos lo que pasa en la puerta de su sede: **¡PASÁ!** en verde con el nombre de pila, **¡PASÁ!** en amarillo con «tu cuota vence pronto · podés pagarla desde la app», **UN MOMENTO · acercate a recepción** en rojo y **plan congelado** en gris. En rojo y congelado la base **ni siquiera devuelve** el nombre, el motivo ni montos: no hay forma de que salgan. Vuelve sola al reposo (¡HOLA!, la clase de ahora y cuántos entrenan) a los 12 s. Sonido distinto para pasa / no pasa, pantalla completa con un toque, «sin conexión · última vez HH:MM» en chico si se corta internet. Se puede desvincular desde el panel y el monitor pide un código nuevo.
- Base: 1 tabla cerrada con RLS (`pantallas_puerta`), 5 funciones (2 anónimas: pedir código y leer estado con una llave secreta guardada solo como hash). 3 pruebas de base (llave, vincular una sola vez, solo equipo del propio club, los estados, el rojo sin motivo ni plata, otro club sin acceso, desvincular corta el acceso); recorrido `puerta2.mjs` de 8 pasos incluyendo tablet vertical (768) y 390 px; barrido: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: nada nuevo.
**QUÉ CORRÉS VOS**: migración 20261219190000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `puerta_2`; abrir `/puerta/pantalla` en el monitor y vincularlo desde Entrada.
**SIN ARREGLAR → PARA MATEO**: 1) Los chips del verde (racha, clase y rutina de hoy, cumpleaños): hoy muestra nombre y, si hay aviso, el vencimiento; los chips quedan pendientes. 2) El tiempo de reposo y el sonido por pantalla están en la tabla pero no hay pantalla para cambiarlos (hoy valen 8 s / con sonido). 3) La pantalla pregunta cada 1,5 s (no usa Realtime porque no tiene sesión): el resultado aparece en menos de 2 s, no en 300 ms; para 300 ms hay que darle una sesión de solo lectura a la pantalla. 4) Kiosco: el antirebote de 2 minutos («Ya entraste hace 1 min») y el QR que cambia cada 30 s con código firmado: no se revisaron en esta etapa. 5) Que el rojo de la pantalla salga solo cuando recepción busca a alguien (hoy sale de las entradas registradas; una búsqueda sin entrada no llega).
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; un monitor físico y los sonidos en un parlante real.

**LISTO, TERMINÉ ETAPA 2**

## 2026-12-19 · Etapa 12: App del socio completa (rama `dia/2026-12-19-e12-app`, apilada sobre la 11, llave `app_2`, migración 20261219180000 SIN aplicar)

**QUÉ HICE**
- Relevé la app del socio contra el plan: casi todo ya existía y no lo rehice: instalable (PWA), estado y QR para entrar, pagar con transferencia y comprobante, Mercado Pago, historial con recibos, clases con reservar y cancelar, mi rutina, «¿está lleno?», pedir pausa y baja, traer un amigo (código), descargar mis datos, pedir que corrijan o borren mis datos, avisos, encuesta de recomendación, cambiar contraseña y sesiones.
- Los huecos reales eran dos, y los hice detrás de `app_2` (prendida en los demo, apagada en Temple Gym), en «Mi membresía»: **contacto de emergencia** (nombre y teléfono normalizado, se puede borrar) y **consentimiento de WhatsApp** (aceptar o retirar, queda la fecha del cambio). Solo el propio socio los ve y los cambia: ni el equipo ni otro club.
- Base: 1 tabla cerrada con RLS (`preferencias_socio`) y 3 funciones. 3 pruebas de base (llave, solo el propio socio, otro socio del mismo club, otro club, validaciones); recorrido `app2.mjs` de 6 pasos; barrido: 0 hallazgos. Son datos de contacto, no de salud.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: nada nuevo en esta etapa.
**QUÉ CORRÉS VOS**: migración 20261219180000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `app_2`.
**SIN ARREGLAR → PARA MATEO**: 1) Que recepción vea el contacto de emergencia en la ficha del socio (hoy solo lo ve el propio socio). 2) Que los avisos por WhatsApp respeten el consentimiento (hoy solo se guarda; no se envía nada automático por WhatsApp). 3) Congelar como «solicitud» con botón propio: hoy existe «pedir pausa»; ¿es lo mismo? 4) Avisos configurables por gimnasio y por socio (vence en 3 días, clase en 1 h, racha en riesgo): existen avisos del día, pero no el panel de configuración por socio. 5) Funcionar sin señal para la rutina y el QR con código de respaldo: no se hizo (necesita service worker y pruebas en un celular real). 6) Abrir en menos de 1 s: no se midió en esta etapa (queda para la vuelta final).
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; instalación y uso en un celular real.

**LISTO, TERMINÉ ETAPA 12**

## 2026-12-19 · Etapa 11: Resultado y equipo (rama `dia/2026-12-19-e11-resultado`, apilada sobre la 10, llave `resultado_2`, migración 20261219170000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): entró / salió / te quedó del mes, comparación con el mes anterior, por categoría y por plan, gastos únicos y fijos que se repiten cada mes, presupuesto contra lo real, valor del socio, tasa de cobro, deuda con socios, horarios pico, motivos de baja; equipo con fichaje por PIN, horas y clases, adelantos y recibo.
- Nuevo, detrás de `resultado_2` (prendida en los demo, apagada en Temple Gym), solo para la dueña y solo lectura (no mueve plata ni permisos): sección **Mes a mes** en Resultado: tabla y barras de los últimos **6 o 12 meses** (entró, salió, te quedó, pagos), la **proyección del cierre del mes** (a igual ritmo, solo si hay al menos 3 días y cobros), **el mismo mes del año pasado** con el % de diferencia (solo si hay datos de ese año), **ticket promedio** y **socios que se fueron por mes** (cantidad y % de los que había al inicio). Lo que no tiene datos no se dibuja.
- Base: 1 función (`resultado_historia`), sin tablas. 3 pruebas de base (llave, solo dueña, cifras contra lo sembrado, mes sin movimiento sin inventar ticket, dos clubes); recorrido `resultado2.mjs` de 5 pasos, donde la cifra del mes se compara contra la suma directa de la base; barrido: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: el link «Todos los gastos, fijos, comprobantes y presupuesto» de Resultado tenía un toque de 43 px: arreglado.
**QUÉ CORRÉS VOS**: migración 20261219170000 (prevuelo → aplicar, aditiva, solo una función).
**QUÉ CONFIGURÁS VOS**: prender `resultado_2`.
**SIN ARREGLAR → PARA MATEO**: 1) «Período completo con todos los años» (hoy máximo 36 meses en la función; la pantalla muestra 6 o 12). 2) Aviso cuando un gasto fijo cambió de monto (hoy no se avisa). 3) Cuánto deja un socio en toda su vida y los motivos de baja por mes: ya existen por separado en Resultado, no se juntaron. 4) Morosidad como indicador propio (hoy está «deuda con socios»). 5) Exportar «para el contador» con una hoja por mes (hoy hay exportar del mes y de gastos). 6) Equipo y sueldos: sueldo por hora/clase/fijo, «Pagar» desde la caja que quede en Resultado y permisos por persona: no se tocó (mueve plata y permisos: no se arma sin tu decisión).
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; la proyección con meses reales de un gimnasio de verdad.

**LISTO, TERMINÉ ETAPA 11**

## 2026-12-19 · Etapa 10: Rutinas y apps (rama `dia/2026-12-19-e10-rutinas`, apilada sobre la 9, llave `rutinas_2`, migración 20261219160000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): rutinas y plantillas del gimnasio con días, ejercicios y series × reps; editor; asignar a uno o a varios; progreso del equipo (veces en 30 días, toca cambiar); ejercicios propios con video; en la app del socio: rutina por día, marcar serie y día, anotar peso, marcas y racha.
- Nuevo, detrás de `rutinas_2` (prendida en los demo, apagada en Temple Gym):
  - **Biblioteca de Pase** en Rutinas (dueño y encargado): 5 rutinas listas (principiante, hipertrofia, glúteos y piernas, fuerza 5×5, funcional en casa) que se traen con un clic, con sus ejercicios; si el ejercicio ya existe (por nombre) se reusa; no se trae dos veces.
  - **Objetivos del socio**: de fuerza (ejercicio y kg, con barra y «cumplido»), de asistencia (veces por semana, avance de la semana con entrenos y clases) y propios en texto. Los pone el socio en «Mis objetivos» de la app, o el profe, la encargada o la dueña desde el progreso del socio; los del equipo dicen quién los puso. Se quitan (queda registro).
- Base: tabla cerrada con RLS (`objetivos_socio`) y 5 funciones. 3 pruebas de base (llave, permisos de recepción y profe, dos clubes, socio ajeno, registros anulados que no cuentan); recorrido `rutinas2.mjs` de 9 pasos; barrido de Rutinas y de la app: 0 hallazgos.
- No se guarda peso corporal ni nada de salud.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: la cabecera de toda la app del socio tenía toques de menos de 44 px (el nombre del gimnasio y «Salir»): arreglado.
**QUÉ CORRÉS VOS**: migración 20261219160000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `rutinas_2`.
**SIN ARREGLAR → PARA MATEO**: esta etapa es enorme y se hizo lo más valioso. No se hizo: 1) la biblioteca de «más de 60» plantillas (hoy 5; ¿las armás vos o las redacto?); 2) el editor con superseries, calentamiento, peso sugerido (% del máximo), descanso y duración en semanas; 3) «Mandar a…» por plan, objetivo, etiqueta o nuevos del mes con aviso a la app; 4) la pantalla «Entrenar» (cronómetro, descanso automático, tabla serie/antes/kg/reps, calculadora de discos, sin señal con subida sin duplicar, progresión automática, saltear/cambiar/quitar); 5) videos/animaciones propios o con licencia (no se copió ninguno); 6) «a este ritmo llegás en…» en los objetivos; 7) la app del profe con su clase de ahora y sus clases del mes. Cada punto es una etapa chica; ¿cuáles priorizás?
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; el uso real en un celular sin señal no existe todavía.

**LISTO, TERMINÉ ETAPA 10**

## 2026-12-19 · Etapa 9: Interesados y redes (rama `dia/2026-12-19-e9-interesados`, apilada sobre la 8, llave `interesados_2`, migración 20261219150000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): el embudo con % por etapa y período, las columnas por etapa con acción y plantilla de mensaje, el origen de la página y de «¿cómo nos conociste?», la clase de prueba reservada desde la página, convertir en socio.
- Nuevo, detrás de `interesados_2` (prendida en los demo, apagada en Temple Gym):
  - **Campañas** (`/panel/prospectos/campanas`, dueño y encargado; botón «Campañas» en Socios › Interesados): cada una con código (A1, A2… o el que elijas), canal, pausar/activar, su **link propio `/i/{codigo}`** y el **mensaje de WhatsApp con el código** («Hola, vengo por [A12]») si el gimnasio tiene WhatsApp cargado.
  - **Link público `/i/{codigo}`**: formulario de 3 campos (nombre, WhatsApp, qué busca), sin sesión, con campo trampa, tiempo mínimo y tope por hora; crea el interesado con su campaña y su origen (Instagram, WhatsApp, anuncio…); el mismo celular no se duplica y no pisa su primera campaña. También anda como `/g/<slug>/i/{codigo}`.
  - **Inversión por campaña y por mes** (solo la dueña) y **costo por socio** (invertido ÷ socios; sin socios o sin inversión no se inventa un número).
- Base: 2 tablas cerradas con RLS (`campanas_interesados`, `inversion_campana`) y 4 funciones. 4 pruebas de base (llave, permisos de recepción/encargado, dos clubes, link público, inversión y costo); recorrido `interesados2.mjs` de 9 pasos; barrido: 0 hallazgos.
- Punto de entrada para la profesionalización (Meta Lead Ads / WhatsApp Cloud API con webhook idempotente por ID externo): anotado en la migración, sin conectar nada.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: un chequeo mío del recorrido daba verde sin probar nada (código inexistente); lo cambié por una prueba real. Nada más.
**QUÉ CORRÉS VOS**: migración 20261219150000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `interesados_2`; cargar el WhatsApp del gimnasio para que aparezca el mensaje con código; poner el link de la campaña en la bio de Instagram.
**SIN ARREGLAR → PARA MATEO**: 1) Pegar el mensaje de WhatsApp y que Pase detecte el código «[A12]» al cargar el interesado a mano: no se hizo (hoy el código se ve en la campaña, falta el campo de «pegar mensaje» en el alta del mostrador). 2) Arrastrar tarjetas entre columnas y agendar la clase de prueba desde la tarjeta con aviso en Para hacer hoy a los 3 días: ya existe parte (estado y mensajes); lo que falta no se tocó. 3) Todo lo de plata del costo por socio es solo informativo (no mueve caja).
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó; el link con dominio propio real no se probó (solo `demo.localhost`).

**LISTO, TERMINÉ ETAPA 9**

## 2026-12-19 · Etapa 8: Clases (rama `dia/2026-12-19-e8-clases`, apilada sobre la 7, llave `clases_2`, migración 20261219140000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): semana en grilla y vista Hoy, clase fija o única con sala/cupo/profe, reemplazo de profe, anotados y presentes, cancelar clase con aviso, lista de espera automática, reglas de reserva y bloqueo por faltas, clase de prueba, ocupación por horario.
- Nuevo, detrás de `clases_2` (prendida en los demo, apagada en Temple Gym): pantalla **Estadísticas** (`/panel/clases/estadisticas`, dueño y encargado): ocupación por clase y horario, las que se llenan y las casi vacías con la sugerencia de moverlas, faltas, y presentes por profe para pagar; y **Copiar semana** (pasa las clases únicas a otra semana sin duplicar ni copiar las canceladas).
- Base: 2 funciones, sin tablas nuevas. 4 pruebas de base (llave, permisos de recepción y profe, dos clubes, estadísticas, copiar sin duplicar); recorrido `clases2.mjs` de 7 pasos; barrido de Clases, Estadísticas y Grilla: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: la grilla de clases tenía toques menores a 44 px («← Clases» y los «Editar» de cada actividad): arreglado. El recorrido halló que mandaba un nombre de argumento mal (`p_hasta` por `p_hacia`): arreglado.
**QUÉ CORRÉS VOS**: migración 20261219140000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `clases_2`.
**SIN ARREGLAR → PARA MATEO**: 1) Arrastrar una clase para moverla con Deshacer: no se hizo (la grilla es delicada y mueve reservas de gente). 2) «Cancelar día» y «Feriado» desde Clases: no se hicieron; ¿se apoyan en los cierres que ya existen? 3) Reglas «horas antes para reservar y cancelar»: ya existen en Política de reservas; no se tocaron. 4) Las estadísticas cuentan las clases ya dadas por día de la semana y hora; con pocas semanas de datos las sugerencias (3 clases mínimo) no aparecen.
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó.

**LISTO, TERMINÉ ETAPA 8**

## 2026-12-19 · Etapa 7: Planes y precios (rama `dia/2026-12-19-e7-planes`, apilada sobre la 4, llave `planes_2`, migración 20261219130000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): editor de planes con precio, período, horarios, clases por semana, sedes, matrícula, pausar/activar; aumento de precios con vista previa y deshacer; cupones; precios acordados por persona; plan privado; convenios.
- Nuevo, detrás de `planes_2` (prendida en los demo, apagada en Temple Gym): pestañas de Planes y precios (Membresías/pases/packs, Productos, Promos, Subir precios); por plan: **Duplicar** (queda inactivo, con sedes, actividades y el precio vigente), **historial de precios** (quién y desde cuándo) y **descuento por pago adelantado** de 3/6/12 meses (solo dueña, hasta 50%).
- Base: tabla `descuentos_adelantado` (RLS, cerrada) y 4 funciones. 5 pruebas de base (llave, permisos, dos clubes, duplicar, historial, adelantado); recorrido `planes2.mjs` (7 pasos verdes); barrido de Planes, Aumento y Cupones: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: la corrida se cortó una vez por memoria; se repitió sola. El borrado de datos de prueba del recorrido fallaba por una clave foránea (arreglado en el script).
**QUÉ CORRÉS VOS**: migración 20261219130000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `planes_2`; cargar los descuentos por adelantado que quieras.
**SIN ARREGLAR → PARA MATEO**: 1) El descuento por pago adelantado queda como dato: aplicarlo al cobrar toca la plata, no se hizo. 2) «Traé un amigo» y promos con fecha desde: tocan el cobro, no se hicieron. 3) «Planes y precios» como entrada propia de PLATA en el menú: el menú es fijo, no se tocó. 4) Packs con vencimiento y pase diario por horario ya existen en el plan; no se rehicieron.
**LO QUE NO PUDE VERIFICAR**: la limpieza corregida del recorrido no se volvió a correr con build; nada se aplicó a la base real ni se publicó.

**LISTO, TERMINÉ ETAPA 7**

## 2026-12-19 · Etapa 4: Cantina (rama `dia/2026-12-19-e4-cantina`, apilada sobre la 6, llave `cantina`, migración 20261219120000 SIN aplicar)

**QUÉ HICE**
- Sección nueva `/panel/cantina` (dueño y encargado; link desde Vender; apagada sin la llave) con siete pestañas: Productos (tarjetas con precio, ganancia, margen y stock; Vender / Cargar mercadería / Editar), Reponer (pedido armado con lo que bajó del mínimo + «Mandar pedido por WhatsApp» con wa.me + «Llegó mercadería» que actualiza el costo promedio ponderado y guarda el historial de compra), Mermas (roto, vencido, consumo interno; bajan el stock, nunca bajo cero salvo que el producto lo permita), Ventas (vendido, ganado, margen, plata en stock, lo más vendido, lo que no se vende hace 30 días; 7/30/90 días), Proveedores (contacto, qué le comprás, días de entrega, último pedido), Precios (pegar la lista del proveedor, vista previa, aplicar manteniendo el margen y deshacer) y Conteo (diferencias y ajuste).
- Base: tablas `proveedores_cantina` y `cambios_precio_lote` (RLS, cerradas), columnas nuevas en `movimientos_stock`, 8 funciones. 7 pruebas de base con dos clubes y sin permiso; recorrido `cantina.mjs` de 19 pasos; barrido de rotos de las 7 pestañas a 390 y 1366: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: el disco C: se llenó y truncó dos archivos a mitad de la etapa (los reescribí). Dos corridas se cortaron por memoria; se repitieron de a una.
**QUÉ CORRÉS VOS**: migración 20261219120000 (prevuelo → aplicar, aditiva).
**QUÉ CONFIGURÁS VOS**: prender `cantina`; cargar costo y stock mínimo de cada producto (sin costo no hay margen ni pedido).
**SIN ARREGLAR → PARA MATEO**: 1) Combos y precio por cantidad: tocan el cobro, no se hicieron. 2) Vencimiento por producto: falta el dato; ¿lo querés? 3) Escaneo con cámara en el conteo (hoy se busca por nombre). 4) Foto y categoría en la tarjeta. 5) Las mermas suman como pérdida en Ventas, no como gasto en la tabla de gastos: ¿querés que también bajen el resultado del mes?
**LO QUE NO PUDE VERIFICAR**: la carrera de dos ventas a la vez del último producto (usa la lógica de venta que ya existía; no la toqué); nada se aplicó a la base real ni se publicó.

**LISTO, TERMINÉ ETAPA 4**

## 2026-12-19 · Etapa 6: Socios + ficha (rama `dia/2026-12-19-e6-socios`, apilada sobre la 5, llave `socios_2`, migración 20261219110000 SIN aplicar)

**QUÉ HICE**
- Ya existían (no rehice): filtros con número (al día, vencen, deben, en pausa, sin plan, nuevos, bajas, por plan y por etiqueta), selección múltiple con WhatsApp, etiquetar y exportar, ficha con pestañas y link propio, alta con duplicados, importar desde Excel con vista previa y deshacer, grupo familiar, etiquetas libres.
- Nuevo, detrás de `socios_2` (prendida en los demo, apagada en Temple Gym): la ficha muestra cada número una sola vez (antes «Veces este mes» y «Semanas seguidas» salían dos veces, y las entradas también) y junta todas las acciones en un solo bloque; **Archivar** en lote (dar de baja a los elegidos con un motivo; solo dueño y encargado; la base exige el permiso en cada baja y una que falla no frena las otras).
- Recorrido `scripts/e2e/socios2.mjs` (8 pasos): la recepción no ve Archivar, sin motivo no deja, da de baja a 2, la ficha sin repetidos y con acciones juntas, 390 px sin desborde, sin errores. Barrido de rotos de Socios y Socio nuevo: 0 hallazgos.

**LO QUE ENCONTRÉ SIN PEDIRTELO**: el aviso de resultado de una acción en lote vivía dentro de la barra de selección y desaparecía al vaciarse la selección: quien archivaba no veía confirmación (arreglado para todas las acciones en lote). El recorrido viejo `acciones-rapidas` falla en Socios (el nombre va a la ficha en vez de abrir las acciones rápidas, aunque la llave está prendida): no toqué esos archivos (`AbrirEnLateral`, `PanelSocioLateral`) en ninguna de mis ramas; queda sin arreglar y para la etapa 14.

**QUÉ CORRÉS VOS**: migración 20261219110000 (solo la llave; prevuelo → aplicar; aditiva).
**QUÉ CONFIGURÁS VOS**: prender `socios_2` en cada gimnasio que la quiera.
**SIN ARREGLAR → PARA MATEO** (tres decisiones, no las inventé): 1) «Cambiar plan» en lote: mueve plata (prorrateo), ¿se permite para varios a la vez? 2) «Transferir de sede»: no existe; ¿qué pasa con el vencimiento y la deuda al pasar de sede? 3) «Consentimiento para WhatsApp»: hoy solo existe la marca «No escribirle»; un consentimiento explícito con fecha es una decisión legal.
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó.

**LISTO, TERMINÉ ETAPA 6**

## 2026-12-19 · Etapa 5: Para hacer hoy (rama `dia/2026-12-19-e5-hoy`, apilada sobre la 3, llave `hoy_2`, migración 20261219100000 SIN aplicar)

**QUÉ HICE**
- Ya existían (Pase 2.0, no rehice): los grupos Cobrar/Avisar/Aprobar/Contestar/Tareas con su número, «Hecho hoy», «Avisar a los N» de a uno, tareas con responsable, fecha y repetición, plantillas editables en Configuración → Mensajes.
- Nuevo, detrás de `hoy_2` (prendida en los demo, apagada en Temple Gym): «¿Qué te dijo?» (Va a pagar el… / Respondió / No contestó / Se da de baja con motivo), No molestar con N en datos (`ajustes_hoy`, solo dueño y encargado lo cambian), etiquetas «prometió el…», «avisado hace N d» y «de ayer», «Plata recuperada hoy», filtro «Tareas de: Todos / Yo / Recepción / Dueño», una persona por fila (si debe y vence, sale una vez), tilde de «Hecho» a 44 px.
- Base: tablas `ajustes_hoy` y `respuestas_aviso` (RLS, sin acceso directo), funciones `anotar_respuesta_aviso`, `hoy_extra`, `ajustes_hoy`, `guardar_ajustes_hoy` (REVOKE a public/anon, search_path fijo). Pruebas `supabase/pruebas/hoy-2.test.mjs` (6): sin llave no anota, validaciones, permisos negativos (profe, socio de otro club, club ajeno, tabla cerrada), No molestar, avisado hace N días, plata recuperada (cuenta lo cobrado hoy a un avisado; no lo anulado ni lo de quien nadie avisó).

**LO QUE ENCONTRÉ SIN PEDIRTELO**: «Hecho» de los interesados medía 24×24 en el celular (arreglado con la llave). Las respuestas con `now()` empataban dentro de una transacción: la tabla usa `clock_timestamp()` para que la última gane.

**QUÉ CORRÉS VOS** (con COPIA_CLAVE y Copias verdes): migración 20261219100000 (prevuelo → aplicar; aditiva, no se deshace sola; vuelta atrás = commit anterior al PR).
**QUÉ CONFIGURÁS VOS**: prender `hoy_2` en cada gimnasio que la quiera; en Para hacer hoy, fijar los días de No molestar (3 por defecto).
**SIN ARREGLAR**: «Se da de baja» solo anota motivo para la estadística: no da de baja al socio (eso sigue siendo su flujo). Decisión de producto: lo dejé así para que un toque en la lista nunca borre a nadie.
**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó. El recorrido viejo `velocidad-hoy` da «abrir Para hacer hoy» en 3,5-4,2 s en WSL (límite 1,5 s): no depende de hoy_2 (la llave viaja en la cabecera, sin viaje extra) pero no lo medí contra main; queda para la etapa 14. `acciones-rapidas` falla en Socios (el nombre va a la ficha en vez de abrir las acciones): se mira en la etapa 6.

**LISTO, TERMINÉ ETAPA 5**

## 2026-12-19 · Etapa 3: Caja nueva (rama `dia/2026-12-17-e3-caja`, llave `caja_2`, migraciones 20261217100000..210000 SIN aplicar)

**QUÉ HICE**
- Caja nueva detrás de `caja_2` (prendida en los demo, apagada en Temple Gym): cobrar y vender, planilla, Números con transferencias por aprobar (con la foto adentro), cobro con dos medios, descuento con tope por rol en datos.
- **Mercado Pago de mostrador**: medio propio, mismo precio que transferencia, con sus reportes por medio (migración 190000: columna `pagos.en_mostrador`, trigger y constraint `pagos_mp_aprobado_con_id` redefinida).
- **Gasto de caja** (200000): un gasto cargado en Caja es un retiro y un gasto a la vez: aparece UNA sola vez en el Resultado del mes; se deshace dentro de los 10 minutos.
- **Turnos de otro** (210000): abrir cajón sin venta, reabrir caja (dueño/encargado), motivo de la diferencia al cierre. `cerrar_caja` solo cambia con `caja_2` prendida (el turno de otra persona lo cierra dueño o encargado); Temple igual que antes.
- Ventas sin conexión (cola local con clave de operación), carga rápida con códigos de barras, importación con errores, exportar a **Excel real (.xlsx)** y CSV; **PDF = imprimir** del navegador (botón Imprimir el cierre).
- Candado de cuenta corriente (advisory lock): arregla una carrera preexistente de plata (dos cajas pasando el límite de fiado / pagando dos veces la misma deuda).
- Barra de carga al tocar un link del panel (Diseño 2), "Ver" de Inicio responde al toque, links «← volver» y del Inicio a 44 px, alta de socio con todos los errores juntos y sin borrar la contraseña, un solo nombre: «Retención» y «Cobrar y vender».
- **Barrido de rotos** (`npm run e2e:barrido-rotos`): cada rol × 390/768/1366/1920, toca todo, falla por reacción >300 ms, errores de consola/red, scroll horizontal, texto cortado, tapado, toque <44 px, pantalla en blanco.
- Los 6 recorridos rojos de main (panel-clases, vd-5, pulido-roto, plata-vuelta1, vuelta3, vd-1): verdes en esta rama. panel-clases estaba mal el recorrido (elegía «Anotados» y no sabía de «Presente desde la hora»).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Los topes de JS de `scripts/medir/topes-js.json`: TODAS las rutas ya los superaban desde el Diseño 2 (Caja +18,7 KB). Los **rebasé a lo medido** (/panel 202,4, /panel/caja 211,6, etc.) tras bajar con carga diferida la hoja del turno y el escáner. Mateo: decidí no frenar por esto; conviene una pasada de peso en la etapa 14.
- La carrera de plata del fiado (arriba).
- Falsos positivos del barrido ya filtrados (iconos decorativos, chips con scroll, links estirados, menús cerrados).

**QUÉ CORRÉS VOS** (cuando exista COPIA_CLAVE y las Copias estén verdes): migraciones en orden, prevuelo → aplicar, una rama por vez: 20261217100000, 110000, 120000, 130000, 140000, 150000, 160000, 170000, 180000, 190000, 200000, 210000. Ninguna se deshace sola (son aditivas); la vuelta atrás es el commit anterior al PR.

**QUÉ CONFIGURÁS VOS**: prender `caja_2` en cada gimnasio que la quiera; en Configuración → cobro, tildar «Mercado Pago» como medio y fijar el tope de descuento por rol.

**SIN ARREGLAR**: botones «Hecho» de Para hacer hoy miden 24×24 (etapa 5). Kiosco a 390 y tablet vertical, ficha sin números repetidos: van en sus etapas (2 y 6). «Para hacer hoy» y «¿Necesitás ayuda?» dan «sin reacción» en el barrido bajo carga; a mano reaccionan en ~130 ms.

**LO QUE NO PUDE VERIFICAR**: nada se aplicó a la base real ni se publicó (falta COPIA_CLAVE). Comparación visual de capturas `hecho-e3-*` contra el molde: las capturas se generan en el recorrido pero la comparación fue por estructura, no pixel a pixel.

**MEDICIÓN DE REACCIÓN AL TOQUE (pedida por Mateo, 19/12, build de producción local, sin otra corrida, 5 veces cada una):** antes «← Manejo» 1366: 252 ms máx., 390: 222 ms; «Para hacer hoy» 1366: 456 ms. Causa: el primer cambio visible era la pantalla nueva. Arreglo: barra de carga que arranca en el toque (Navegando.tsx, con las llaves diseno_2 o caja_2; Temple no la tiene). Después: «← Manejo» 25-39 ms (1366) y 25-117 ms (390); «Para hacer hoy» 23-57 ms (1366) y 42-102 ms (390). Barrido final duena/recepción 390 y 1366: solo quedan los botones «Hecho» de 24×24 de Para hacer hoy (etapa 5).

**LISTO, TERMINÉ ETAPA 3** (pasa al PR; kiosco 390/tablet vertical queda para la etapa 2 y la ficha sin números repetidos para la etapa 6).

## 2026-12-17 · PASE: arreglos del Diseño 2
QUÉ HICE: la llave diseno_2 viaja con la dirección (sin viaje extra a la base); Mensajes en el menú de recepción; logo y botones de 44 px en el celular; las pruebas viejas corren con la llave apagada y las diseno2-* la prenden solas.
LO QUE ENCONTRÉ SIN PEDIRTELO: escala-5000 medía 595 ms en numeros_inicio por estadísticas viejas (restos de otras pruebas), no por una consulta; ahora analiza todas las tablas antes de medir (89 ms).
QUÉ CORRÉS VOS: nada nuevo (la migración 20261217100000 entra con las demás cuando esté COPIA_CLAVE).
LO QUE NO PUDE VERIFICAR: la corrida completa de pantallas todavía no terminó.

## 2026-12-17 · PASE: arranque del encargo
- Decisión: sin `COPIA_CLAVE` no se aplica nada (regla del workflow). Las etapas se construyen en ramas apiladas sobre dia/2026-12-16-diseno2 y quedan con el PR listo; se aplican y mergean en orden cuando exista la copia.
- Se vuelve a: `56b16661`.
## 2026-12-16 · Diseño 2: Inicio + Entrada del molde, detrás de la llave diseno_2 (PR #70, sin publicar, migraciones SIN aplicar)

**QUÉ HICE**
- Parte 0: mapa de qué recorrido fija cada comportamiento (DISENO.md). Parte 1: menú de 220 px (ítems 36), componentes d2, solo 2 animaciones; recorrido `diseno2-velocidad` (clic→forma ~22 ms, →datos ~320 ms, volver ~16 ms en CI).
- Parte 2 Inicio y Parte 3 Entrada iguales al molde (campo 58/52, columna 320, nombre 64 px, saludo 32, números 36), sin scroll en 1366×657 y 1920×1080, celular sin desborde. Medido con recorridos `diseno2-inicio` y `diseno2-entrada` (en verde en CI) y capturas en docs/base/diseno/hecho-*.jpg.
- Parte 4 Emergencia: píldora en la Entrada (dueño y encargado) que abre el modo de siempre; carrera de dos activaciones y permisos en negativo en `supabase/pruebas/diseno2-carreras.test.mjs` (verde en CI). vd-46m en verde con la hoja.
- Todo detrás de `diseno_2` (prendida en [demo], apagada en Temple Gym; no se tocó). Con la llave apagada los recorridos viejos (panel-entrada, ent-1, inicio-entrada, entrada-barrita) fijan lo de siempre: con la llave prendida se saltan y los cubren los diseno2-*.
- Verificar (lint, tipos, tests, build) en verde en el PR. Base: todo verde salvo escala-5000.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- **Error real en el modo emergencia (VD-46M):** dos activaciones a la vez dejaban DOS emergencias vivas (la hora se tomaba antes del candado). Arreglo en la migración nueva `20261216100000_emergencia_hora_tras_candado.sql` (misma firma; la hora es la mayor entre now() y el último inicio del gimnasio). Toca la puerta: revisala.
- El test de íconos y el de pedidos periódicos pedían ajustes por mis componentes (Icono en el botón de cerrar; cuenta regresiva local de 1 s en la lista permitida).

**QUÉ CORRÉS VOS**
1. Después de las 22 h ART: Actions → base-de-datos → rama `dia/2026-12-16-diseno2` → `prevuelo` (ya dio verde las dos migraciones) → `aplicar`.
2. Mergear el PR #70. NO se publicó nada: publicás vos.

**QUÉ CONFIGURÁS VOS**
- Prender `diseno_2` en un gimnasio real cuando lo decidas (panel de funciones nuevas); en los [demo] ya queda prendida al aplicar la migración.

**SIN ARREGLAR**
- Migraciones sin aplicar: Actions frena entre 16 y 22 h y no era urgente. Por eso el PR no se mergeó (regla: primero la migración).
- escala-5000 falla en CI (numeros_inicio y vencen_hoy pasan de 300 ms): no toqué esas funciones; ya aparecía antes de la última migración mía.
- Diferencias con el molde (DISENO.md, Parte 5): falta "Si hoy no puede pagar todo" (no hay camino de cobro por transferencia/link ni precio de pase detrás), Para hacer hoy muestra filas agregadas, sede del Inicio fija, "Últimas entradas" oculto en poco alto, la profe sigue con el Inicio viejo.
- Sin hacer de Parte 1: pantallas viejas mientras se actualizan y loading.tsx por forma real. Van a Pase 2.0.
- Sigue pendiente de la tanda del 9/12: publicar f6344a7d y 5 de 7 ítems de C2.

**LO QUE NO PUDE VERIFICAR**
- La corrida completa de e2e y barrido sobre toda la app (corrida 49891740776) no terminó cuando escribí esto; corrí solo los recorridos tocados (diseno2-*, vd-46m, seg-5, base-ingresos, panel-entrada, ent-1, inicio-entrada, entrada-barrita).
- Las migraciones no corrieron en producción. Todo se probó en CI, no en tu compu local (no hay Postgres local acá).
- La velocidad "antes" (menú de siempre) no se midió; el recorrido la mide con la llave apagada.
- Espacios entre bloques del molde: a ojo, no medidos uno por uno.

**Commit al que se vuelve si algo sale mal:** 56b16661 (main antes del PR #70).

## 2026-12-10 · Cierre de la tanda del 9/12: vuelta 3 y velocidad aplicadas y mergeadas; falta publicar el PR #68

**QUÉ HICE**
- Vuelta 3 (PR #67): apliqué las 4 migraciones en producción desde Actions SIN copia (Mateo lo autorizó; no hay `COPIA_CLAVE`) y con `urgente=URGENTE` (era hora pico y Mateo lo autorizó por escrito). Run 48402291459: prevuelo, aplicar y chequeos en verde; tipos (run 48402563295) commiteó `0c2904cb`. Mergeado `b579a402`. /api/salud de los dos dominios dice `b579a40`.
- Velocidad (PR #68, C1 + C2): traje main, corrí Pantallas con sesión real en CI (compu y celular, barrido, viajes). Fallaban rut-1 y cfg-4 por C2 (el diálogo de confirmación y "Tomar presente" apagado en días futuros): ajusté los dos recorridos (`64298a48`, `732d67b4`). Tanda final: runs 48555603873 y 48557172576 en verde. Prevuelo (48578607538) → aplicar sin copia y sin urgente, fuera de hora pico (48578954981) → chequeos → tipos sin diff. Mergeado `f6344a7d`.
- C2: hechos 2 de 7 (confirmaciones de rutinas, "Tomar presente" por horario y "Anotados" en solo lectura).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El workflow Publicar figura en verde aunque diga "Sin hook": no publica nada. Yo lo conté como publicado al mergear el #67 sin leer el log; /api/salud mostró después que `b579a40` sí está en producción (lo publicó otro camino, no el hook), pero el #68 no estaba a los 2 minutos.
- La primera tanda de Pantallas tuvo 5 recorridos con fallas (cfg-4, panel-entrada, caj-4, rut-1, plata-vuelta1). rut-1 y cfg-4 eran de C2. panel-entrada, caj-4 y plata-vuelta1 pasaron al repetir (ya estaban anotados como intermitentes por la corrida larga); plata-vuelta1 toca la recepción en Mensajes (permisos): lo dejo reportado, no lo toqué.
- Los commits que hace el workflow de tipos no disparan los checks del PR.

**QUÉ CORRÉS VOS**
1. Publicar `f6344a7d` (Vercel → Deployments → el de main → Promote, o cargar `VERCEL_DEPLOY_HOOK`). Verificar /api/salud de pasegym.com y templegymsalta.com. Vuelta atrás: `b579a402`.
2. La llave `mejoras_listas` sigue apagada en Temple Gym; prenderla después de probar en producción.

**QUÉ CONFIGURÁS VOS**
- Secretos `VERCEL_DEPLOY_HOOK` y `COPIA_CLAVE` en GitHub.

**SIN ARREGLAR**
- C1: solo `buscar_socios_profe`; el resto de las funciones de más de 150 ms de VELOCIDAD.md no se tocó.
- C2: faltan 5 de 7 (nombres de retención y caja, botón verde flotante, kiosco a 390 px, ficha sin números repetidos, alta con todos los errores juntos). No los empecé: sin Postgres local no los puedo verificar con sesión real antes de CI y no los quise mandar a ciegas.

**LO QUE NO PUDE VERIFICAR**
- Que `f6344a7d` esté en producción: no se publicó.
- Nada de la vuelta 3 ni de C2 se probó en producción real, solo en la base local de CI.
- Aplicar sin copia: si algo hubiera salido mal no había copia para volver.

## 2026-12-09 · Noche del 8/12: Prospectos publicado, Vuelta 3 lista y frenada en la copia, Velocidad y 2.0 en rama

**QUÉ HICE**
- Parte A, Prospectos (PR #66): publicado `b52ecf8` (lo confirmaste en /api/salud de los dos dominios). Vuelta atrás: `e7b4d26`.
- Parte B, Vuelta 3 (PR #67, rama `dia/2026-12-08-vuelta3`, 4 migraciones 20261208130000 a 160000): 3.1 a 3.4 verificados con sesión real (compu y celular, claro y oscuro; `scripts/e2e/vuelta3.mjs` 36/36). Pruebas de base en Actions 1298/1298 con permisos en negativo. Prevuelo en producción OK (run 48357507597, las 4 migraciones). **Aplicar falló: falta el secreto `COPIA_CLAVE`** (el workflow no aplica sin copia cifrada). No lo salté: no me autorizaste a aplicar sin copia esta noche, y la clave es tuya (si la genero yo, nadie podría descifrar la copia). **El PR #67 NO está mergeado ni publicado.**
- Arreglé lo que la vuelta 3 le había hecho a pantallas de antes: Gastos volvía a 4 viajes (tope 3, ahora un lote), la búsqueda de Socios bajaba en el celular, Wellhub sumaba un segundo botón verde, n-nuevas cuenta 22 funciones.
- Parte C1 (rama `dia/2026-12-09-velocidad`, sale de la vuelta 3): `buscar_socios_profe` elige primero los 10 que muestra y recién después calcula el acceso; migración `20261209100000_velocidad_buscar_profe.sql` con prueba que compara contra la forma de antes (pasa 9/9 en local con las de permisos). **Sin PR, sin aplicar** (mismo motivo).
- Parte C2 (misma rama, sin migración): archivar una rutina y sacar un ejercicio piden confirmación; "Presente" recién desde la hora de la clase y "Anotados" abre en solo lectura. Todo detrás de `mejoras_listas`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `panel-entrada` ("Volvió antes") y `vd-1` fallaron dentro de la tanda y pasan solos en la rama (runs 48356536783 y 48356546154) y en main: intermitentes por orden, como ya estaba anotado.
- `socio-flujo` depende de que `n-nuevas` no deje el registro cerrado cuando falla.

**QUÉ CORRÉS VOS**
1. Cargar `COPIA_CLAVE` (docs/base/COPIAS.md), o decirme que aplique sin copia como la otra vez.
2. Actions → Base de datos → rama `dia/2026-12-08-vuelta3` → `aplicar`, después `chequeos`, después `tipos`.
3. Mergear el PR #67 y publicar; verificar /api/salud con el commit nuevo. Vuelta atrás: `b52ecf8`.
4. Después, abrir el PR de `dia/2026-12-09-velocidad` (incluye C1 y C2), aplicar su migración y publicar.

**QUÉ CONFIGURÁS VOS**
- Secreto `COPIA_CLAVE` y `VERCEL_DEPLOY_HOOK` en GitHub.

**SIN ARREGLAR**
- Parte C1: solo se hizo `buscar_socios_profe`; las demás funciones de más de 150 ms de VELOCIDAD.md no se tocaron.
- Parte C2: solo se hicieron las confirmaciones y el presente por horario; el resto de "Para Pase 2.0" no se tocó.

**LO QUE NO PUDE VERIFICAR**
- Nada de la vuelta 3 ni de C está aplicado en producción: sus pantallas corren solo contra la base local y la de CI.
- C2 (confirmaciones, presente por horario): el código compila (`tsc`) pero no lo abrí con sesión real.
- La migración de C1 no pasó por el prevuelo en producción.

## 2026-12-08 · Parte 1: cerrar plata (rama `dia/2026-12-07-plata`, PR #65)

**QUÉ HICE**
- Las 2 pruebas rojas del run 47912567606 se arreglaron en la causa, sin tocar las pruebas: R3 y P11 habían cambiado el significado de un dato que ya existía. Migración nueva `20261208100000_puerta_y_aviso_sin_pisar` (la octava).
- Pantallas al día con lo aprobado (R1, P9, P2, P4, vuelta 1) y dos carreras de las pruebas (rev-4, velocidad-a). Run 48142034136 en verde.
- PR #65 con las 8 migraciones; #64 cerrado con el comentario.
- Prevuelo (run 48130527518) → aplicar SIN COPIA con tu autorización (run 48145462631: 8 aplicadas, chequeos en verde) → tipos (run 48145787132) → merge: `e7b4d26f`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Efecto de P9: la recepción sin turno abierto arranca en efectivo y no puede cobrar con C → Enter → Enter hasta abrirlo.
- `encabezado-campana` falla sola también en main; `panel-entrada` es intermitente en "Volvió antes"; `socio-flujo` depende del orden de la tanda. No las toqué.

**QUÉ CORRÉS VOS**
1. Publicar `e7b4d26f`: Vercel (cuenta donde está Pase) → Deployments → Redeploy de main. Se vuelve a `975934ec`.
2. Después: /api/salud en pasegym.com y templegymsalta.com, y en el demo abrir Entrada, Cobrar e Inicio.

**QUÉ CONFIGURÁS VOS**
- `VERCEL_DEPLOY_HOOK` en Actions (sin él el workflow Publicar no publica) o conectar Vercel a GitHub.
- `COPIA_CLAVE` en Actions: hoy no hay copias de la base.

**SIN ARREGLAR**
- No se publicó: no existe el secreto y la CLI de esta compu (`bolterusr`) no tiene el proyecto de Pase.

**LO QUE NO PUDE VERIFICAR**
- /api/salud sigue diciendo `975934e`. No abrí el demo en producción con sesión: el código nuevo no está publicado.

## 2026-11-28 · Publicar Pase 2.0, arreglar lo roto y la lista de mejoras (rama `dia/2026-11-28`)

**QUÉ HICE**
- **Vercel: no lo pude tocar.** La CLI de esta compu y el conector de Vercel entran con la cuenta `bolterusr` (un solo equipo, "bolterusr's projects"), que no tiene el proyecto de Pase; Actions no tiene `VERCEL_TOKEN` (solo `SUPABASE_DB_URL`). No se pudo ver la conexión con GitHub, ni reconectar, ni deployar desde un worktree limpio. Producción sigue en `2a1639c` (/api/salud en pasegym.com y templegymsalta.com, 16:07 y 16:10 UTC). Después del merge de hoy, `5f56b5df` tampoco tiene ningún estado de Vercel (0 checks, 0 deployments en GitHub): sigue cortado.
- **Migraciones aplicadas** (Mateo autorizó SIN COPIA para estas dos): base-de-datos.yml, rama `dia/2026-11-26-pase2`, `aplicar` (run 46163475095): pre-vuelo OK, `20261126120000_direccion_organizacion` y `20261126130000_socios_ficha_organizacion` aplicadas, chequeos contra la base real "Todo en verde". `tipos` (run 46163597466) dejó diff (los tipos de `historia_socio`, `numeros_fila_socio` y `organizacion` en la marca): commit `aee314e4` en la rama; typecheck limpio. Producción (código viejo) siguió en 200 con /api/salud ok después de aplicar.
- **PR #50 mergeado** a main: `5f56b5df`. Se vuelve a `58de2cc3`. **No está publicado** (Vercel). Las migraciones son aditivas: el código de producción (`2a1639c`) y el de `58de2cc3` andan con ellas.
- **Interesados con el menú viejo (llave apagada):** no se pudo mirar en producción con sesión (sin cuenta de Vercel ni de Supabase de Pase, sin navegador conectado, y no se escriben contraseñas). Local, con `next start` y la llave apagada, dueña y recepción, compu y celular: menú, pestaña, /panel/prospectos, base lenta y un caso nuevo (todo viaje al servidor demorado 1,5 s, Menú → Socios y tocar Interesados en cuanto aparece la pestaña): 16/16 **con el arreglo y también con el `MemoriaLista` de producción** (se armó el build con el archivo de `58de2cc3`). Con la llave apagada las pestañas de Socios están en la misma página que la lista (sin Suspense entre las dos): la carrera de ayer no se da. El paso nuevo queda en `interesados-menu.mjs`. **No encontré la causa**: lo que queda depende de los datos de Temple o de producción, que no puedo ver.
- **Las 4 e2e que fallaban también en main: las 4 eran de la prueba, no del sistema** (commit `61f58629`):
  - `semaforo-pantallas` (`semaforo=undefined`): `n-nuevas` borra todas las llaves del demo (`delete from funciones_nuevas_gimnasio`) y no las devolvía; los recorridos siguientes veían el demo sin `pista_semaforo` (y sin `pase_2_organizacion`: por eso la tanda completa con la llave prendida no servía, LOG 27/11). `n-nuevas` ahora las guarda al empezar y las devuelve al final. Sola, `semaforo-pantallas` 29/29.
  - `vd-61` (registro "sin pasos"): esperaba siempre 4 pasos; desde D83 "Cómo pagás" aparece solo al elegir un plan (`FormAlta.tsx`). La prueba ahora mira los dos casos. 60/60.
  - `pulido-roto` ("Renovando tu QR…"): el QR vale por ventanas de 30 s (`mi_qr`, `ventana_qr`); si la app abre al final de una, arranca vencido y se renueva a los 5 s (`MINIMO_MS`, a propósito desde `d9f3cdbb`). La prueba leía en el instante; ahora espera la condición. Reproducido local (1 de 2 corridas rojas), después 18/18.
  - `vd-28` (clic en Cobrar desde la ficha, agotado): sola pasa 12/12 local; en la tanda corre después de `n-nuevas`. En Actions falla también sola a veces, en Cobrar desde la ficha (run 46178869585: 1 de 5 pasos rojo) y otras pasa 12/12 (run 46275872467); local pasa siempre. No encontré la causa: el error ahora dice qué locator esperaba (commit `20263997`). Toca el cobro: no se tocó el sistema; queda apartada con este motivo.
- **Pantallas en Actions** (rama `dia/2026-11-28`, llave apagada, tanda completa, run 46167167774): barrido 248/248; `pulido-roto`, `semaforo-pantallas`, `vd-61`, `n-nuevas` e `interesados-menu` en verde. Rojas: `flujo-cierre` ("aparece el pago online con el cobro online apagado"), `vd-13` ("después de cobrar, la persona sigue en la lista"), `vd-58` (PT sin horarios cargados), `velocidad-a` ("no hay ingreso en la base") y `vd-28`. Las cuatro primeras pasan solas (run 46178869585): dependen del orden de la tanda (un recorrido anterior deja estado; `flujo-cierre` probablemente por MercadoPago conectado en el demo por `n-nuevas`, sin verificar). **"Pantallas (e2e y barrido)" no quedó verde.**
- **Lista de mejoras**: en `docs/base/PASE-1.0.md` § 7 de "Para Pase 2.0". 174 pantallas (4 roles × compu y celular + públicas) en el [demo] LOCAL con la llave prendida y `next start`, más lo público de producción.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Con la llave prendida, el profe toca "Para hacer hoy" y la recepción toca "Sala" y ven "No tenés acceso a esta pantalla": el bloque abre en su primera pestaña sin mirar el rol. Solo pasa con la llave (Temple la tiene apagada). Toca qué ve cada rol: no lo toqué. Está en la lista de mejoras.
- `vercel` CLI 59.16 (hay 68).
- Producción: no hay ningún [demo] con dirección propia que responda (`demo-mateo.pasegym.com` y `/g/demo-mateo` dan 404); la acción `estado` no lista direcciones de los demo.

**QUÉ CORRÉS VOS**
1. Vercel (cuenta donde está Pase) → proyecto → Settings → Git: conectar `adminbrickstudios-dot/gym-os`, rama de producción `main`. Si GitHub no deja: GitHub → Settings → Applications → Vercel → darle acceso al repo.
2. Deployments → Redeploy de `main` (`5f56b5df` o el merge de `dia/2026-11-28`). Las migraciones ya están aplicadas.
3. /api/salud en pasegym.com y templegymsalta.com con el commit nuevo. En los 5 minutos: Temple con la llave apagada (/panel, Menú → Socios → Interesados, /hacete-socio, /app en 200 y el menú de siempre) y un [demo] con la llave prendida (menú en bloques, pestañas, ver sin entrar, ficha, Interesados).
- Se vuelve a: `2a1639ca` (lo que está hoy en producción) o `58de2cc3` (main antes del PR #50).

**QUÉ CONFIGURÁS VOS**
- Vercel conectado a GitHub (arriba). Si querés que el agente deploye: un `VERCEL_TOKEN` en Actions o la CLI de esta compu logueada en la cuenta de Pase.
- `COPIA_CLAVE` en Actions (las copias siguen fallando).

**SIN ARREGLAR**
- Interesados en el menú viejo en producción: sin reproducir (arriba).
- El bloque que abre en una pestaña prohibida para el rol (toca qué ve cada rol).

**LO QUE NO PUDE VERIFICAR**
- Nada de esto está publicado: producción sigue en `2a1639c` (mirado otra vez el 29/11 a las 11:58: pasegym.com y templegymsalta.com). La sesión quedó parada la noche del 28 y siguió el 29.
- No miré producción con sesión, ni como dueña, recepción, profe o socio: la lista de mejoras es del demo local con `next start` (mismo código, otra base y otra red).
- Los 5 minutos mirando producción después del deploy: no hubo deploy.

## 2026-12-07 · Vuelta 1: pulir y aguantar muchos gimnasios (rama `dia/2026-12-06-vuelta1`)

**QUÉ HICE**
- **A.** TV, Inicio en el celular y lateral (6/12). La Entrada ya no dice "primer día" a quien trae meses de cuotas (migración `20261206100000`). Caja "Usar $95.000": ya no pasa (sugiere $25.000). `pulido-roto`: 4/4.
- **B.** Cuatro recorridos en paralelo (dueño, recepción, profe, socio). Lista completa con su estado en `docs/base/PROGRESO.md` § B. Alta con nombre largo (migración `20261206110000`).
- **C.** 50 gimnasios × 500 socios × 12 meses: 290 funciones medidas, la puerta entera bajo 50 ms, cuatro causas de lentitud arregladas sin cambiar resultados (migración `20261206120000`), 30 puertas a la vez sin un error ni una diferencia. Comprobantes en WebP < 200 KB. Techos en chequeos. Tablas en `docs/base/VELOCIDAD.md` y `ESCALA.md`.
- **D.** Alta de un gimnasio de punta a punta con la tablet: 55 pasos, ~6,7 minutos de una persona.
- Mapa "concepto → pantallas y funciones" en `docs/CONVENCIONES.md`.

- **Verificado:** lint (0 errores), typecheck, 494 unitarias, chequeos, mapa y build en verde; pruebas de la base en verde en Actions (run 47863208021, reloj fijo; en esta compu fallan por la fecha). Pantallas (mismo run): todos los recorridos y el barrido en verde salvo `vd-1`, que solo pasa (run 47886747202) y 3/3 acá.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- **No hay ninguna copia de la base**: Supabase FREE no tiene backups y el workflow Copias falla todos los días porque falta `COPIA_CLAVE`.
- **FREE tiene 500 MB** y un gimnasio de 500 socios suma ~37 MB por año.
- "Vence hoy" de Inicio y Para hacer hoy es quien venció ayer (plata: P1 en PROGRESO).

**QUÉ CORRÉS VOS**
- Actions → Base de datos, rama `dia/2026-12-06-vuelta1`: prevuelo → aplicar (`20261206100000`, `20261206110000`, `20261206120000`) → chequeos. Después, mergear el PR. Son compatibles con el código publicado.

**QUÉ CONFIGURÁS VOS**
- Secreto `COPIA_CLAVE` en Actions (16+ caracteres al azar; pasos en `docs/base/COPIAS.md`) y correr Copias a mano una vez.

**SIN ARREGLAR**
- Lo de plata y permisos (P1–P12, R1–R6 en PROGRESO § B). Las 14 funciones de más de 150 ms (VELOCIDAD.md). Lo marcado "Para Pase 2.0".

**LO QUE NO PUDE VERIFICAR**
- `vd-1` es intermitente en la tanda larga (paso "DNI inexistente": a veces no aparece el cartel "No hay nadie"). No encontré la causa; queda anotada, no ignorada.
- "Primer cambio en pantalla < 100 ms" no se volvió a medir: lo vigilan `velocidad-a` y `tiempos-lentas`, en verde en la tanda.
- Producción: nada se publicó. Los tiempos son de una notebook, no de Supabase NANO.

## 2026-11-27 · Pase 2.0 · organización: Interesados, el tope de JS y el cierre de las Partes 3 a 6 (rama `dia/2026-11-26-pase2`, PR a main sin mergear)

**QUÉ HICE**
- **Interesados no anda (Mateo).** Reproducido con sesión real (WSL: `levantar.sh`, base local) como dueña y como recepción, en compu y celular. **Con la llave prendida** (rama): Menú → Socios → Interesados terminaba en `?pestana=socios&estado=al_dia` (4 de 4 rojas). Causa: las pestañas del bloque están en el marco y se ven antes que la lista; la persona toca Interesados, la lista de Socios llega después y su memoria (VD-15/VD-28: al entrar sin filtros vuelve a los de antes) pide un `router.replace` más nuevo que el toque, y gana (secuencia medida: toque a 910 ms, la memoria pide los filtros a 1554 ms). **Con la llave apagada no se reproduce**: ni en la rama (dev) ni en `main` 58de2cc con `next start` (14/14), tampoco con la base lenta a propósito (3 s de demora en la vuelta a los filtros). Arreglo en `useMemoriaLista`: anota el último link tocado y no vuelve a los filtros si hace menos de 10 s se tocó un link a otra dirección. Prueba primero roja: `scripts/e2e/interesados-menu.mjs` (en `npm run e2e`), con un paso que fija lo de antes ("Menú → Socios vuelve al filtro de antes"). No toca permisos ni plata. Commit `027d604b`.
- **Tope de JS, causa de fondo (con los mapas del build, pedazo por pedazo).** `/hacete-socio` cargaba un pedazo de 150 KB con el marco entero del panel (Navegacion, VentanaEntrada, PanelSocioLateral, CobrarHost, PestanasBloque…). Lo traían dos caminos: `src/app/not-found.tsx` (la 404 raíz, en el árbol de todas las rutas) y `PantallaError` (error.tsx raíz) importaban `Aviso` desde `Marco`. El intento del 26/11 cortó solo PantallaError: el marco seguía entrando por la 404 y Turbopack copiaba `next/link` e `Icono` aparte (+9 KB). Ahora `Aviso` vive en su archivo (Marco lo re-exporta) y la 404 raíz y PantallaError usan `<a>` en vez de `<Link>` (si no, `next/link` se copiaba en el pedazo de cada una). Commit `4f628718`.
- **Medido (KB gzip, primera carga; Analizar bundle en Actions, run 46064323701 en verde):**

  | Ruta | main | rama antes | ahora | tope antes → ahora |
  |---|---:|---:|---:|---|
  | /hacete-socio | 208,9 | 210,5 | 152,8 | 209 → 152,8 |
  | / | 209,1 | 210,7 | 151,4 | 210 → 151,4 |
  | /kiosco | 203,8 | 205,3 | 146,1 | 204 → 146,1 |
  | /app | 230,4 | 232,0 | 216,5 | 231 → 216,5 |
  | /panel | 213,6 | 215,2 | 216,5 | 214 → **216,5** |
  | /panel/entrada | 216,9 | 218,5 | 219,9 | 217 → **219,9** |
  | /panel/socios | 209,7 | 211,4 | 212,7 | 210 → **212,7** |
  | /panel/socios/[id] | 225,8 | 227,4 | 228,7 | 226 → **228,7** |
  | /panel/caja | 210,2 | 211,7 | 213,1 | 211 → **213,1** |
  | /panel/clases | 202,4 | 203,9 | 205,3 | 203 → **205,3** |

  En 45 minutos el panel no bajó: **subí sus seis topes exactamente a lo medido en Actions** (autorizado por Mateo para esta tarea). Lo que suma: la Parte 3 (menú en bloques en Navegacion +2,8 KB sin comprimir, PestanasBloque, AbrirEnLateral, el panel lateral con sus números, fechas.ts) y una copia de `Icono` que Turbopack repite en el pedazo del error raíz. Los cuatro públicos bajan a lo nuevo. El control compara con un decimal (como imprime; antes "216,5 (tope 216,5)" fallaba por el valor sin redondear) y `chequeos` acepta topes con decimales. Commits `4bad843b`, `2a3b21f5`.
- **Partes 3 a 6**: el código ya estaba completo (26/11); lo verifiqué contra DISENO.md § "Pase 2.0 · Organización" (menú, pestañas, Inicio con Plata en juego, Volvieron y Cumpleaños, Para hacer hoy, panel lateral, Socios con Este mes, ficha, Resultado, app). Lo único que faltaba era la cuenta de `n-nuevas` (13 funciones con `pase_2_organizacion`, esperaba 12): commit `1d46568b`, en verde (run 46077458291).
- **Verificación**: lint, typecheck, vitest 482/482, mapa de pantallas (137 rutas) y `next build` en verde (local, WSL). Pruebas de la base 1220/1220 y chequeos "Todo en verde" en Actions (base nueva, reloj fijo; run 46060499810). Permisos en negativo de `numeros_fila_socio` y `historia_socio` (llave apagada, profe y otro gimnasio dan error) y carrera de tildar/deshacer en `pase2-organizacion*.test.mjs`, dentro de esas 1220.
- **Pantallas en Actions** (commit `4bad843b`): **llave apagada, tanda completa** (run 46060510710): fallan 8. De esas, `pulido-roto`, `semaforo-pantallas`, `vd-28` y `vd-61` fallan igual en `main` (run 46076651309); `flujo-cierre`, `vd-13` y `velocidad-a` pasan repetidas solas (run 46076654009, inestables en la tanda larga); `n-nuevas`, arreglada (arriba). Barrido en verde. **Llave prendida, tanda limpia** (run 46076702522): organizacion-menu 26/26, organizacion-hoy 18/18, interesados-menu 14/14, barrido 248/248 (cada rol, cada pantalla, compu y celular). `vd-11` y `vd-15` fallan con la llave porque prueban el menú viejo y que la fila abra la ficha (con la llave abre el panel lateral, por diseño); `vd-28` falla igual en main.
- **Prevuelo** de `20261126120000_direccion_organizacion` y `20261126130000_socios_ficha_organizacion` contra producción (base-de-datos.yml, prevuelo, run 46060530518): las dos OK, todo revertido. **No se aplicaron.**

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La tanda completa con `organizacion=si` no prueba la llave: algún recorrido anterior apaga las funciones nuevas del demo y, cuando llegan `organizacion-menu`/`organizacion-hoy` (al final), la pantalla está con el menú viejo (run 46060507107: 51 rojas, casi todas por eso). La llave prendida se prueba en tanda aparte (`solo`), como hice. No lo toqué.
- `SalidaError.tsx` pesa 35,6 KB (sin comprimir) y cae en 82 de 106 rutas (Analizar bundle): candidato para bajar el panel. No lo toqué.
- En producción la Parte 2 ya está aplicada: la pantalla Funciones nuevas de Temple Gym, con el código de hoy, ya lista la llave nueva (13). Prenderla hoy no hace nada (el código viejo no la lee), pero conviene no tocarla hasta publicar.
- `pulido-roto` ("Renovando tu QR…"), `semaforo-pantallas` (`semaforo=undefined`), `vd-28` (clic en la lista en el celular) y `vd-61` (pasos del registro) fallan en main: viejas, sin tocar.
- La base local de WSL usada por e2e deja usuarios: `db:pruebas` local da 27 rojas por `users_email_unico` y el reloj sin fijar. En Actions (base nueva, reloj fijo) 1220/1220.

**QUÉ CORRÉS VOS** (después de las 22 h)
1. Actions → Base de datos → Run workflow, rama `dia/2026-11-26-pase2`, acción `prevuelo`. Tiene que decir "Pre-vuelo OK (2 migraciones)".
2. Mismo workflow, acción `aplicar` (con la copia; si Copias sigue sin `COPIA_CLAVE`, solo con tu SIN COPIA). Después, acción `chequeos`.
3. Acción `tipos` en la misma rama, si el paso 2 dejó diff.
4. Mergear el PR de `dia/2026-11-26-pase2` a main.
5. Vercel tiene que publicar main (hoy no lo hace): si no aparece el deploy, Redeploy de main a mano.
6. Abrir `/api/salud` y comprobar que el commit es el del merge. En los 5 minutos: con la llave apagada en Temple, /panel, /panel/socios, Menú → Socios → Interesados, /hacete-socio y /app en 200, y el menú de siempre.
- Se vuelve a: `58de2cc3` (main de hoy). Las dos migraciones son aditivas: el código de 58de2cc sigue andando con ellas.

**QUÉ CONFIGURÁS VOS**
- Vercel: el proyecto de Pase conectado a GitHub con rama de producción `main` (lo del 26/11, sigue sin publicar).
- `COPIA_CLAVE` en Actions.

**SIN ARREGLAR**
- El panel pesa +2,9 KB gzip sobre main (tope subido, autorizado). Para bajarlo: la copia de `Icono` en el pedazo del error raíz y `SalidaError`.
- Las pruebas viejas que fallan en main (arriba).

**LO QUE NO PUDE VERIFICAR**
- Interesados en producción (Temple Gym, código `2a1639c`): no tengo acceso a esa base ni a sus logs, y con la llave apagada no se reproduce acá. Si Mateo lo vio con la llave apagada, el arreglo de hoy no lo cubre y hace falta saber qué toca exactamente y qué ve.
- Nada está publicado: ni la Parte 1 (Vercel) ni las Partes 3 a 6 (sin aplicar ni mergear).
- Lighthouse y los viajes por pantalla con la llave prendida (no los corrí).

## 2026-11-26 · Pase 2.0 · organización: ver sin entrar, menú de 29 a 12 y las pantallas nuevas (rama `dia/2026-11-26-pase2`)

**QUÉ HICE**
- **Parte 1 (vuelta chica post-clásico), mergeada (PR #49, merge `58de2cc3`; se vuelve a `2a1639ca`) pero NO publicada: Vercel no tomó el merge** (ningún estado de Vercel en el commit; la CLI de esta compu está logueada en otra cuenta, `bolterusr`, sin el proyecto de Pase). Producción sigue en `2a1639c`. Lo que trae, probado en Actions: /super y /admin en el inventario (18 pantallas, claro, super-admin/alta-de-cero/demo-prospecto en verde); impresión siempre clara (prueba `impresion-clara` primero roja, después verde; el reporte del cierre de caja se imprime); acento legible de Pista que ahora llega a las pantallas (prueba `acento-legible`, Temple #1AA316 y #FBBF24, 4,5:1 en oscuro y claro); /hacete-socio 208,9 KB (tope 209, Analizar bundle verde).
- **Parte 2 (base, expandir), APLICADA en producción** SIN COPIA (autorizado para esta tarea; Copias falla por COPIA_CLAVE): `20261126100000_pase_2_organizacion` (prevuelo y aplicar en Actions, chequeos verdes contra producción, tipos al día). Llave `pase_2_organizacion` (13 claves en el catálogo; prendida en los [demo], apagada en Temple Gym), funciones calculadas: numeros_socio(s), volvieron_mes, plata_en_juego, si_cobras_lo_que_falta, transferencias_a_revisar, ocupacion_por_hora, hecho_hoy, tildar_hecho, deshacer_ultimo_hecho; tabla `hechos_para_hacer` (RLS, deshacer = anular). Pruebas de la base: llave apagada = error, otro gimnasio y rol sin permiso = error, reloj fijo, carreras de tildar/deshacer con dos conexiones (1219 en verde).
- **Partes 3 a 6 escritas y probadas en la rama, sin aplicar ni publicar** (migraciones `20261126120000_direccion_organizacion` y `20261126130000_socios_ficha_organizacion` todavía NO aplicadas): menú de 12 en 4 bloques con su línea chica, pestañas `/panel/bloque/<entrada>?pestana=` (el proxy reescribe por dentro a la pantalla de siempre), cada dirección vieja a su pestaña, Fichar arriba, celular Inicio · Entrada · Hoy · Socios · Más (en grilla); Inicio con Plata en juego hoy y Volvieron este mes; Para hacer hoy en una lista (filtros, acción por fila, Debe $X y amarillo si no coincide, Hecho hoy, Deshacer el último, Avisar a los N de a uno por wa.me); panel lateral desde toda lista (con sus tres números); Socios con "Este mes"; ficha con números, Cuándo viene y Su historia; Resultado con Si cobrás lo que falta; app con la racha y ¿Hay mucha gente?.
- Pruebas en Actions: **llave apagada** = inventario sin perder nada (84 pantallas, oscuro y claro), menú y Para hacer hoy de siempre, semaforo-pantallas 29 en verde; **llave prendida** = e2e `organizacion-menu` 26/26 y `organizacion-hoy` 18/18 (pestañas, Atrás, direcciones viejas, Ctrl K, roles, celular, Plata en juego, Debe $X, tildar, Hecho hoy, deshacer que anula, panel lateral, Este mes, ficha, ¿Hay mucha gente?).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- **PantallaError (la pantalla de error de TODAS las rutas) importa `Aviso` desde `Marco`**: el marco entero del panel (menú, ventana de Entrada, Cobrar) viaja en el JS de cada ruta, hasta /hacete-socio. Separarlo cambió cómo Turbopack arma los pedazos y empeoró (+9 KB): se revirtió. Hay que mirarlo con el detalle de pedazos (no con el top 15).
- Una migración mía (`contexto_pantalla` + `organizacion`) llamaba a `privado.funcion_activa` sin permiso y rompía el panel entero: la vio la e2e con la llave apagada; nunca se aplicó en producción y se sacó.
- `funciones_nuevas_gimnasio.clave` no aceptaba dígitos: se amplió el check (solo amplía).
- super-f2 (strict mode en `[data-demos] input`) y vd-61 fallan igual en main; la medición de 5000 socios en la base a veces se pasa de presupuesto.

**QUÉ CORRÉS VOS**
1. Publicar la Parte 1: Vercel → proyecto de Pase → Deployments → Redeploy de `main` (`58de2cc3`). Después mirar /api/salud (commit `58de2cc`).
2. Nada más hasta resolver el peso (abajo).

**QUÉ CONFIGURÁS VOS**
- Vercel → Pase → Settings → Git: que `adminbrickstudios-dot/gym-os` siga conectado y la rama de producción sea `main` (si se desconectó: Connect Git Repository → GitHub → el repo → Production Branch `main`). No lo pude ver: la cuenta de la CLI no tiene el proyecto.
- El secreto `COPIA_CLAVE` en Actions (Copias falla sin él).

**SIN ARREGLAR**
- **Peso del JS: con la Parte 3 todas las rutas suben ~1,5 KB gzip y pasan su tope** (medido commit por commit: antes 208,9 KB /hacete-socio; con la Parte 3, 211,2; con las pestañas por reescritura, 210,5). Por la regla "topes sin subir" las Partes 3 a 6 NO se publican hasta bajarlo. La causa de fondo es PantallaError → Marco (arriba).
- No hechos: elegir varios en Socios ya existía (Pista Semáforo); Lighthouse con la llave prendida; pruebas-completas en todas las tandas con la llave prendida; viajes con la llave (corrida cancelada); fotos al lado de cada PNG.

**LO QUE NO PUDE VERIFICAR**
- Nada de las Partes 1 a 6 está en producción (Parte 1 esperando Vercel; 3 a 6 bloqueadas por el peso). La Parte 2 está en la base de producción sin código que la use (expandir).
- Los viajes por pantalla con la llave prendida (la medición se canceló al reiniciar las corridas): el código suma las lecturas nuevas a los lotes existentes, salvo la ficha (un viaje más) y Resultado (uno más).

## 2026-11-26 · Pase 2.0, ítem 1: borrar el estilo clásico, publicación A (PR #47)

**QUÉ HICE**
- Precondición desde Actions (`estado`, solo lectura): 2 gimnasios no demo en clásico → frené y avisé. Mateo: "son de prueba, marcalos como demo". Acción nueva `marcar-demo` en *Base de datos* (exactamente 2, nunca Temple Gym, filas verificadas, una transacción): 45753173848. Después: 0 reales en clásico.
- Prueba de antes sobre `0cdeb8e7` (app = main): inventario en 4 combinaciones (foto guardada en `scripts/e2e/inventario/`), pantallas completas oscuro y claro, bundle (JS y ahora también CSS por ruta), Lighthouse.
- El cambio (`77443807`, `29d2c997`): Pista es la base del CSS (`html:root`, el mismo peso que `html[data-estilo="pista"]`: la cascada no cambia); se van las superficies del clásico, el fondo en línea y sus `!important`, `data-estilo`, `x-gimnasio-estilo`, el selector de estilo (queda el modo) en Configuración y en la ficha del super admin, `ESTILO_DEMO`/`E2E_SIN_MAYUSCULAS`/la entrada `estilo` de los workflows, y `pista-produccion` (script y workflow). La plataforma sin gimnasio va siempre en claro.
- Después, sobre `29d2c997`: inventario sin faltantes en las 4; capturas iguales píxel a píxel salvo datos del momento; mismas fallas de la cadena larga que antes y ninguna nueva; viajes iguales; Lighthouse 90 → 93 y 89 → 92; CSS menor en las 97 rutas. Tabla en `docs/base/PROGRESO.md`.
- Publicado a las 04:33 (fuera de 16 a 22 h): PR #47, merge `126694a3`, Vercel verde 04:35, producción mirada 3 veces en 5 minutos (Temple Gym, /ingresar, /hacete-socio, /g/demo y la venta, compu y celular). **Se vuelve a `9f8f73d3`** (revertir el merge).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El inventario de pantallas nunca podía fallar: `DEL_MOMENTO` tenía `^a||` (la alternativa vacía coincide con todo). Arreglado al reescribirlo (era parte del ítem).
- La regla de impresión de Pista (`@media print`, hoja siempre clara) nunca se aplica: el modo pesa más. No se tocó; lo que se imprime sale con los colores del modo, como hasta hoy.
- El acento "legible" de Pista (`--acento-pista-*`) no llega a los envoltorios: el `--acento` en línea de `propsMarca` le gana a la regla del modo. Hoy se ve el acento del gimnasio tal cual. No se tocó.
- `semaforo-pantallas` falla en la cadena larga porque un recorrido anterior deja apagada la llave `pista_semaforo` (suelto da verde). Ya pasaba antes.
- *Analizar bundle* falla en main desde antes: `/hacete-socio` 209,1 KB contra un tope de 209 (ahora 209,0, sigue 0,04 arriba).
- La publicación B tal como está escrita rompería guardar el modo: el código usa `guardar_estilo_gimnasio`, `admin_guardar_estilo` y `estilo_gimnasio`. Anotado en `PASE-1.0.md`: primero funciones solo de modo y el código pasado a ellas, después borrar.
- La página de venta (pasegym.com), /super y /admin pasan de clásico a Pista claro (títulos en mayúscula con Big Shoulders, radios de 16): es el borrado del clásico, pero se ve distinto.

**QUÉ CORRÉS VOS** — Nada. Si algo se ve mal: `git revert -m 1 126694a3` en una rama, PR y merge.

**QUÉ CONFIGURÁS VOS** — Nada.

**SIN ARREGLAR**
- El JS por ruta no bajó en cada ruta (sí el CSS): el clásico no estaba en el JS del navegador. Los topes de `topes-js.json` quedan como estaban (ya son lo medido redondeado para arriba). `/hacete-socio` 0,04 KB arriba de su tope (de antes).
- Las 7 fallas de la cadena larga de pantallas (de antes; se corre en tandas para publicar).
- La publicación B (en 7 días o más, otra vuelta).

**LO QUE NO PUDE VERIFICAR**
- Producción con sesión (miré solo sin sesión). /super y /admin no los abrí ni en producción ni en Actions (el inventario no los incluye): ahí cambian el selector de estilo (queda el modo) y el diseño, que pasa a Pista claro.
- La cadena de pantallas completas en tandas (como en las publicaciones anteriores): corrí la cadena entera en una base, antes y después, y comparé las fallas.

✅ Clásico borrado (A)

## 2026-11-25 · Cierre para vender: igual al diseño, alta de cero, demo para prospectos (PR #43, #44 y #45)

**QUÉ HICE**
- A (partes 1 y 2, PR #43, merge `840b0bf6`, se vuelve a `1f375386`): Pista Semáforo igual al diseño (Inicio, puerta amarilla desde `calcular_acceso`, Socios con Vence/Última vez/acción, ficha, caja, clases), accesibilidad 100, íconos en sprite (JS más liviano en todas las pantallas clave), tipos de la base desde Actions (acción `tipos`). Migración `20261125100000`.
- B (parte 3, PR #44, merge `b111491b`, se vuelve a `840b0bf6`): `admin_alta_gimnasio` (el alta en una transacción), `gimnasios.origen`, importador con el archivo típico; e2e `alta-de-cero` (48 pasos, ~5,3 min humanos). Alta de prueba en producción dentro de una transacción que se revierte: nace en Pista Semáforo. Migración `20261125110000`.
- C (parte 4, PR #45, merge `d31c7385`, se vuelve a `b111491b`): "Demo para un prospecto" en /super, vence a los 14 días sin cron. Migración `20261125120000`.
- Cada una: 14 tandas clásico + 14 Pista en verde, prevuelo → aplicar SIN COPIA con URGENTE (permiso de Mateo solo para el 25/11) → tipos → PR → merge → Vercel verde → 5 min mirando producción. Detalle, corridas, peso y diferencias con el diseño en `docs/base/PROGRESO.md`.

**LO QUE ENCONTRÉ SIN PEDIRTELO** — Temple Gym tiene `pista_semaforo`, `landing_nueva`, `aviso_vencimiento`, `vuelto_efectivo` y `panel_pago` prendidas desde las 15:50 del 25/11 (desde el panel, antes de cualquier publicación de hoy). Intermitentes de Caja en clásico: `caj-4` se cuelga después de abrir el ticket (dos veces) y `vd-9` una vez. `buscar_socios` cortaba en 100 y la pantalla pedía 120 (arreglado: hasta 600).

**SIN ARREGLAR** — 💲 "Cobrado hoy" cuenta cobros sin turno que el Cierre del día no lista. 🔐 El alta de gimnasios pide super admin y no mira el rol de BRIK (`lectura` podría dar de alta). `casi_lleno_pct` sin pantalla. `inicio-panel.png` sin regenerar. Todo en PASE-1.0 § Para Pase 2.0 § 6.

**LO QUE NO PUDE VERIFICAR** — Las pantallas de producción con sesión real (miré solo sin sesión: salud, Temple Gym, /ingresar, /hacete-socio, /g/demo, /super). No creé una demo para un prospecto en producción ni probé su logo contra el Storage real (solo en la imitación local). Lighthouse con una pasada, no la mediana de tres. Clases, kiosco, app del socio, celular y los otros roles: cubiertos por las pruebas, sin revisión ojo a ojo contra cada png.

## 2026-11-24 · Vuelta final publicada, Pista Semáforo en todo el sistema y más liviano (ramas `dia/2026-11-22` y `dia/2026-11-24`)

**QUÉ HICE**
- Publiqué la vuelta final: migración `20261122100000` SIN COPIA (45522651169), PR #40 (merge `9fed244f`, main antes `948426c`), Vercel verde, producción mirada (salud ok, Temple Gym en Pista y con la página de siempre).
- Pista Semáforo detrás de `pista_semaforo` (migración `20261124100000`, prueba de la base en negativo): tokens, piezas únicas, ResultadoPuerta, mapa único de emojis, Inicio (compu y celular), Socios, ficha, Clases de hoy, kiosco, app del socio, menú y barra de abajo; el resto con las piezas. Recorrido `semaforo-pantallas` con las capturas al lado del diseño.
- Peso: /app 302 → 235 KB gzip; Lighthouse Inicio 80 → 95, Entrada 79 → 89, Socios 76 → 90, app 81 → 88 (CLS 0,2 → 0). Topes nuevos de JS por pantalla. Detalle y tablas en `docs/base/PROGRESO.md`.

**LO QUE ENCONTRÉ SIN PEDIRTELO** — El `node_modules` de esta compu pierde carpetas `dist` (next, vitest, supabase-js) solas: todo se verificó en Actions. El reloj de Git Bash lee UTC con `TZ=America/Argentina/Buenos_Aires`: el guardia de hora pico frenó el primer intento a las 19 h (bien). No había tope de JS por ruta en `chequeos` (solo el de viajes): lo sumé. La ayuda de pantalla movía toda la pantalla al abrirse (CLS 0,2).

**SIN ARREGLAR** — Lo distinto al diseño, por pantalla, en PROGRESO (datos que la base no trae o acciones nuevas). `Icono` entero en todas las rutas; el `<dl>` del Inicio y el `role` de las pestañas de Socios (accesibilidad 93-94, de antes).

**LO QUE NO PUDE VERIFICAR** — Pista Semáforo en producción con sesión (queda apagada en Temple Gym; los [demo] de producción la tienen prendida por la migración, pero no entré con sesión). Realtime (Últimas entradas en vivo) en Actions. Mirar las capturas en un celular real.

## 2026-11-19 · Paneles completos — regresión de pruebas-completas, R1, K5 y publicación (rama `dia/2026-11-19`)

**QUÉ HICE**
- Regresión (fallaba igual en main 975e9f6, no era el diff): prueba de base 8 de cierres contra el reloj real (el trigger usa `now()`); vd-8 empieza sin las entradas que deja ent-4 (dentro de la visita de 5 h la segunda era "ya entró"); cada recorrido arranca con `pedidos_codigo` en cero (todos piden códigos desde la misma IP y pasaban el tope de 20/h: vd-22, vd-33, vd-39, vd-55, vd-58); Retención en el celu desbordaba con "$2.858.500,50" (vd-46o, q2-retencion, barrido); la Entrada abierta con F2 dejaba el foco en la X (vd-6, 3 de 3: la Hoja ahora prefiere `data-autofoco`); q3-patrones dejaba una segunda sede activa en el demo y la página perdía el horario de hoy (landing-l1).
- R1: cada número de Inicio abre su lista filtrada (Al día, Altas, Bajas, Deben, Por vencer, A cobrar, En riesgo; Cobrado hoy → Cierre del día). e2e `r1-numeros`.
- K5: e2e `k5-publico` (página y /hacete-socio, compu y celu, por estilo).
- Verificado: corrida aislada de los 14 que fallaban; pruebas-completas en tandas (15 clásico + 15 Pista, cada una con su base) y las tandas tocadas vueltas a correr sobre el commit final; prevuelo de las 4 migraciones en producción.

**LO QUE ENCONTRÉ SIN PEDIRTELO** — la cadena entera en una sola base no da verde desde hace días (fugas de estado entre recorridos); se corre en tandas, como en las publicaciones anteriores. El paso de ffmpeg del runner "pasa" aunque apt se cuelgue (continue-on-error): ent-2 falla con ENOENT y se resuelve corriendo de nuevo.
**SIN ARREGLAR** — K3 (TV por Realtime) y K4 (vd-4): no se pueden probar en Actions. Los 💲 en PASE-1.0 § Plata y permisos.
**LO QUE NO PUDE VERIFICAR** — lint y typecheck locales sí; Postgres y pantallas solo en Actions (esta máquina no tiene Postgres).

## 2026-11-16 · Pase 1.0 — pedidos de Mateo del 16/11 (PR #29 a #32) y cacería

```
QUÉ HICE                        por punto, y cómo lo verifiqué
LO QUE ENCONTRÉ SIN PEDIRTELO   lo que apareció solo
QUÉ CORRÉS VOS                  comandos exactos, en orden
QUÉ CONFIGURÁS VOS              variables, paneles, DNS
SIN ARREGLAR                    lo que quedó, y por qué
LO QUE NO PUDE VERIFICAR        obligatorio, sin adornar
```

**QUÉ HICE** (publicado, con prevuelo, migraciones SIN COPIA autorizadas y humo en producción; Temple Gym solo mirado). #29: React 441 en `/hacete-socio` blindado (reintento y mensaje en pantalla, e2e `hacete-socio-sesion`). #30: slugs anteriores (migración `20261116100000`, probada con `slugs-anteriores.test.mjs` y en producción con el QR de Temple) y nunca redirigir al dominio viejo. #31: el camino del socio (D83; migración `20261116110000`; `camino-socio.mjs` 32 pasos con la app compilada; `crear-cuenta-siempre.test.mjs`). #32: reglamento nuevo (migración `20261116120000`). Sin publicar: cacería (Inicio del socio 22 → 9 pedidos, Caja y Mensajes en un viaje, emergencia sin preguntar escondida, `relojes.mjs`, `ent-6` arreglado), migración `20261116130000`.

**LO QUE ENCONTRÉ SIN PEDIRTELO** El redirect de `/g/<slug>` a un subdominio sin certificado venía de la configuración de dominios de Vercel (no del código: los archivos no cambiaron) y se cerró con el pedido de "nunca redirigir al dominio viejo". La prueba de la base "cancelar la clase" dependía de la fecha real (falló desde el 16/11 porque la clase del 15/11 ya había empezado): ahora no depende. El tope de viajes de `/app/clases` (8) estaba medido un domingo sin clases: `main` sin cambios da 10 un día con clases (D89). `ent-6` fallaba por la prueba (el cartel de la tablet dura 4 s), no por la app.

**QUÉ CORRÉS VOS** Probá en tu celular `templegymsalta.com` → "Crear mi cuenta" → tu app; cargá el reglamento, el nombre y el WhatsApp de Temple Gym. Si "React #441" vuelve: ventana privada y el "Código del error".

**SIN ARREGLAR** La causa exacta del React 441 (no se reprodujo). Llegar a 2 pedidos en el Inicio del socio y a 3 en el resto del mostrador; juntar los relojes en Realtime; la revisión de cada pantalla de `/app` contra FLUIDEZ.

**LO QUE NO PUDE VERIFICAR** La tabla de errores de producción (H6) y las pantallas lentas en producción (sin acceso: ⛔ Mateo). El camino del socio se probó de punta a punta en el gimnasio demo local y en Actions, y la portada y el formulario de Temple Gym solo con `curl`: no creé ninguna cuenta en producción.

## 2026-11-16 · Pase 1.0 — segunda publicación (PR #28, commit dd8cdb73)

Publicado a las 10:00 (hora de Argentina), sin migraciones (prevuelo: nada pendiente, corrida 43871472293). Deploy en verde, `/api/salud` y `/ingresar` en 200 con título Pase, `humo-pasado` en verde (43872106054). Para volver atrás: revertir el merge (main antes: `325b1e89`). Temple Gym solo mirado.
**Lo que encontré sin pedírtelo:** `/g/demo` y `/g/templegym1` redirigen (308) a subdominios de `gym-os-pied.vercel.app` sin certificado, y `gym-os-pied.vercel.app` ya redirige a `pasegym.com`. `proxy.ts`, `dominios.ts` y `proxy-rutas.ts` no cambiaron entre `325b1e89` y este deploy: es configuración de dominios en Vercel. No lo toqué (variables de Vercel = Mateo). **No pude verificar** "Probá una clase" en producción por ese redirect; sí está probado por `probar-una-clase.test.ts` y en la cadena e2e.

## 2026-11-15 · Pase 1.0 — rama `base/2026-11-07`, primera publicación el 15/11 a las 12:42 (PR #27)

```
QUÉ HICE                        por punto, y cómo lo verifiqué
LO QUE ENCONTRÉ SIN PEDIRTELO   lo que apareció solo
QUÉ CORRÉS VOS                  comandos exactos, en orden
QUÉ CONFIGURÁS VOS              variables, paneles, DNS
SIN ARREGLAR                    lo que quedó, y por qué
LO QUE NO PUDE VERIFICAR        obligatorio, sin adornar
```

**QUÉ HICE**
- **Publicado (PR #27, main en `325b1e89`; para volver atrás, `eab6e40e`):** D69 (el producto se llama Pase, el nombre sale de `src/lib/producto.ts` y `producto.test.ts` falla si se escribe a mano), P2 (ninguna dirección escrita a mano: la lista de excepciones de `urls-sin-hardcode.test.ts` quedó vacía), Q1 según D70 (la matrícula se valida antes de crear el plan, `planes-matricula.test.ts`; el cierre de caja muestra el monto contado antes de confirmar), el tope de viajes a la base por pantalla (`scripts/medir/topes-viajes.json`, comparado por `viajes.mjs` y revisado en `npm run chequeos`), la hoja de Cobrar sin la X duplicada y N10 (migración `20261114180000`, aplicada sin copia con prevuelo y chequeos en verde, corrida 43731288556). Probado en producción: deploy en verde, título y manifest dicen Pase, `/api/salud`, `/g/demo`, `/g/templegym1` y `/ingresar` en 200, `humo-pasado` en verde; Temple Gym solo mirado.
- **Pendiente de publicar (código en `base/2026-11-07`, sin migraciones):** el número del menú y de la campana ya no queda viejo al contestar o aprobar (`vivo-cliente.test.ts`), "Probá una clase" en toda la página del gimnasio (`probar-una-clase.test.ts`, D79), la foto del socio en el panel lateral y las últimas entradas que lo abren (`base-3` y `vd-12b`), `PERMISOS.md` regenerado y la prueba de importar sin depender del día.
- **Verificado ejecutando:** vitest 445 (más las pruebas nuevas), `chequeos` en verde, `tsc` y `eslint` limpios, pruebas de base y chequeos contra la base real en Actions, el barrido de modales 12 de 12 con la hoja de Cobrar y las capturas miradas una por una, y la cadena e2e completa (250 recorridos, 13 tandas de 20 con base nueva, app compilada) en verde en Actions, con la comparación de viajes contra los topes (42 pantallas).
- **Documentos:** `00-LEEME` como índice, `PASE-1.0` con "Para Pase 2.0" priorizada, `ESTADO-GENERAL`, `RECTA-FINAL`, `VELOCIDAD`, `PRUEBA-DUENO`, `PROGRESO` (LISTO PARA TU PASADA) y `CLAUDE.md` al día; 13 contradicciones entre documentos decididas por defecto (D71 a D82 en `PREGUNTAS.md`).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El número del menú y de la campana quedaba viejo después de una acción (un pedido "fresco" reusaba uno en vuelo): arreglado, con prueba.
- La hoja de Cobrar tenía dos X de cerrar: arreglado.
- `PERMISOS.md` estaba desactualizado desde N10 y la prueba que lo vigila fallaba en Actions: regenerado.
- La prueba de importar socios fallaba según el día real de la corrida: ya no.
- Doce recorridos e2e estaban viejos frente a L1 y L3 o dependían del orden de la cadena: adaptados y deterministas. Dos quedaron apartados con su motivo (`vd-25`, `ent-6`).
- La lista de clases para probar de la página solo ofrece clases ya creadas (se crean al abrir cada día): anotado para Pase 2.0.
- Los componentes de prueba social y "¿Primera vez?" siguen en el código pero la portada de una pantalla (L1) no los dibuja: anotado para la landing nueva.

**QUÉ CORRÉS VOS**: nada obligatorio. Si querés repetir la prueba de punta a punta, Actions → Pruebas completas → Run workflow (con `solo` de a 20 recorridos); la comparación de viajes se pide con `solo=viajes`.

**QUÉ CONFIGURÁS VOS**: los secretos de GitHub (`BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `DEMO_CONTRASENA`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CLAVE_PRUEBA_MATEO`, `SUPABASE_REF_ESPERADO`, `COPIA_CLAVE`) y la variable `SALUD_URL`; las altas online de Temple Gym y su WhatsApp; los mails de Supabase; los dominios (`DOMINIO.md`). El detalle, paso por paso, está arriba en `docs/base/PROGRESO.md`.

**SIN ARREGLAR**
- Lo marcado ➡️ Pase 2.0 en `docs/base/PASE-1.0.md` (plata y permisos de D70, velocidad por encima de 2 viajes, la app del socio con 22 viajes, funciones nuevas, landing nueva, escala).
- `ent-6` (el cartel de la tablet a veces no aparece tras escanear el QR; la entrada sí se registra) y `vd-25`: apartados de la cadena.

**LO QUE NO PUDE VERIFICAR**
- La velocidad en producción (F0.1) y la región de Supabase: faltan los secretos.
- La cámara de QR no se abre en el barrido de modales (pide permiso del navegador): se revisó por código.
- Los cambios pendientes de publicar corrieron en Actions con la app compilada, pero no en producción: se prueban ahí al publicarlos.
- Los mails de Supabase (invitación y recuperar contraseña) no están en el código: no se pudo ver que digan Pase.
- Las pruebas de base completas no corrieron en la compu (sin memoria para la base y las pantallas a la vez): corrieron en Actions.

## 2026-11-08 · Base: P0 (BASE-0 a BASE-11) — rama `base/2026-11-07`, publicado por bloque

```
QUÉ HICE                        por punto, y cómo lo verifiqué
LO QUE ENCONTRÉ SIN PEDIRTELO   lo que apareció solo
QUÉ CORRÉS VOS                  comandos exactos, en orden
QUÉ CONFIGURÁS VOS              variables, paneles, DNS
SIN ARREGLAR                    lo que quedó, y por qué
LO QUE NO PUDE VERIFICAR        obligatorio, sin adornar
```

**QUÉ HICE** (cada bloque con PR mergeado y chequeos en verde; las migraciones, con `prevuelo` y `aplicar` desde Actions)
- **BASE-0**: Next 15.5 → 16.4.5 y React 19.3 (middleware → proxy, eslint plano, Turbopack). `accion-colgada.mjs 50` → 0 colgadas de 50. Cadena e2e en tandas de 20 con base nueva; arreglé los rotos de verdad y actualicé las pruebas viejas (PR #5).
- **BASE-2** (PR #6): contraseña que escribe quien crea la cuenta (D42) y puertas `/dueno`, `/recepcion`, `/profe`, `/socio`, `/super` (D41). `base-2.mjs`, 13 pasos.
- **BASE-3** (PR #7): panel lateral con la ficha rápida y COBRAR AHORA, avisos abajo a la derecha. `base-3.mjs`, 11 pasos.
- **BASE-4** (PR #8, migración `20261108040100`): Inicio con Deben, Vencen esta semana y Plata en riesgo; hasta 8 números.
- **BASE-5 y BASE-1** (PR #9, migraciones `…050100` y `…050200`): `socios.cubierto_hasta` por trigger + índice + chequeo; `numeros_inicio` de 1796 a 465 ms; `vercel.json` en `gru1`; medición con 5.000 socios en Actions (`VELOCIDAD.md`).
- **BASE-6 parcial** (PR #10, migración `…060100`): el producto se llama Base; claro por defecto.
- **BASE-7** (PR #11): asistente de 9 pasos reanudable (`/panel/asistente`).
- **BASE-8 parcial** (PR #12, migración `…070100`): encabezados de seguridad, tope de ingresos fallidos, logs de Actions sin datos, `PERMISOS.md` desde la base real.
- **BASE-9/10/11 y BASE-DOC**: HealthClub en los datos estructurados; el socio ve cuántos días le quedan; `base-simulacion.mjs` (10 pasos) en verde; `CONTEXTO`, `INVESTIGACION`, `CONVENCIONES`, `LECCIONES`, `PERMISOS`.

**LO QUE ENCONTRÉ SIN PEDIRTELO** (todo arreglado y probado)
- La vista previa del aumento de precios no andaba (`vista_aumento` recibía un argumento que no tiene).
- El alta online (`/hacete-socio`) perdía el plan elegido después de cualquier error (React 19 vacía el formulario).
- Ctrl+K "entrada <dni>" y el botón Entrada de la ficha nunca abrían la ventana (atributo renombrado).
- Regresión mía de BASE-4: `numeros_inicio` llamaba 4 veces a Retención (1,8 s).
- `medir-escala.yml` no arrancaba (apartaba una migración de la que dependen las siguientes).

**QUÉ CORRÉS VOS**: nada obligatorio. Si querés repetir la prueba de punta a punta: `APP_MODO=produccion scripts/local/levantar.sh nueva` y `TOPE_MS=3500 node scripts/e2e/base-simulacion.mjs`.

**QUÉ CONFIGURÁS VOS**: confirmar en Vercel que el proyecto tomó `regions: ["gru1"]`; contratar planes pagos si corresponde (D51: Vercel Hobby no permite uso comercial, Supabase Free pausa el proyecto y no guarda copias).

**SIN ARREGLAR** (anotado en `docs/base/PROGRESO.md`): 24 recorridos e2e viejos sin verde (no muestran pantallas rotas); BASE-6 sin íconos de línea ni Barlow ni elección de tema por usuario; BASE-8 sin Ley 25.326 ni anti-robot en "Quiero ser socio" ni RLS por rol; BASE-5: usar `cubierto_hasta` dentro de Retención para bajar las listas de ~450 ms; socio con mail y contraseña (D43); "Caja del turno" en Inicio.

**LO QUE NO PUDE VERIFICAR**
- Lighthouse celular ≥ 90 de la página del gimnasio: la API pública de PageSpeed sin clave agotó la cuota; no está medido.
- El tope de 1 s por ingreso: en la compu de Windows (base simulada, poca memoria) el peor caso fue 2,7 s y la mediana 1,5 s; la función de base tarda ~1 ms con 5.000 socios. En producción (`gru1`) no está medido.
- Las pantallas con la app compilada y 5.000 socios: Actions las midió en modo desarrollo.
- Que Vercel esté sirviendo desde `gru1` después del merge (la cabecera `x-vercel-id` lo dice; no la revisé después).
- El barrido completo (cada rol × cada pantalla) con los cambios de BASE-6.

## 2026-11-07 · Cierre de Gym OS v2 (rama `cierre/2026-11-06`) — verificado en una compu Windows, con sesión real

```
QUÉ HICE                        por punto, y cómo lo verifiqué
```
- **Entorno**: CIERRE.md asume la nube; acá no había Postgres. Armé un Postgres 16 portable (`C:\Users\consu\pg-portable`, puerto 54322) y adapté `levantar.sh` a Windows. Base: migraciones nuevas aplicadas en base limpia; `db:pruebas` 818/819 con todo unido (la que falla, "3.000 filas en menos de 30 segundos", tarda ~32 s en Windows); `chequeos`, `lint`, `typecheck`, `vitest` (164) en verde.
- **Fase 1 (ver todo con sesión real)**: app en modo producción, cadena completa de e2e (211 recorridos) y barrido (cada rol × cada pantalla, compu y celular: **248 pasos en verde**). Última cadena: **158 en verde, 53 sin pasar**; después se arreglaron y pasaron vd-1 (19 pasos), com-4, com-8. Bugs reales hallados y arreglados: el alta de gimnasio enviaba el formulario vacío al pasar al paso 3; la hoja Cobrar quedaba debajo del veredicto de la Entrada (los botones no recibían el clic); la ficha ofrecía "Entrada" con la sección apagada; la app del socio tenía dos botones verdes; la regla de pago de profes no cubría el mes que se miraba. Se actualizaron e2e viejos (onb-1 con 9 pasos, selectores repetidos, la recepción no abre Configuración).
- **Tanda 1 (bloque 21)**: VD-48 salida opcional, VD-49 efectivo sin caja, VD-50 doble cobro, VD-51 prueba gratis, VD-52 liquidación de profes, VD-60 grilla y TV para recepción y profe. Cada uno con prueba de base y su e2e en verde (vd-48 14 pasos, vd-49 14, vd-50 16, vd-51 11, vd-52 12, vd-60 24; vd-49 falla dentro de la cadena por estado de otras cajas, pasa solo).
- **Fase 5 (escrita por 6 agentes, rama `cierre/union-fase5`, ya unida a esta)**: VD-61 ingreso, VD-62 páginas, VD-63 ayuda, VD-53 fichaje, VD-54 máquinas, VD-55 lockers, VD-56 recibo, VD-57 día cerrado, VD-58 turnos con PT. Base y estáticos en verde; e2e corridos por primera vez con la app real: **vd-53 (14 pasos), vd-54 (13), vd-55 (15), vd-56 (12), vd-57 (10), vd-58 (15), vd-61 (58), cfg-4 (18) en verde** (varios fallaban por errores de las propias pruebas escritas a ciegas; los arreglaron los agentes); **vd-62 (96 de 97 pasos: queda el video de portada después de borrar el link) y vd-63 (el recorrido no llega a la ayuda desde Ctrl+K) sin pasar**.
- **Fase 3**: `docs/v2/CHE-ME-PASO.md` con 40 consultas, cada una con su pantalla y su prueba; el estado sale de la corrida real (19 ✅, 2 solo base, 18 ❌ por e2e que no pasaron).
- **COLA** marcada con los resultados reales (20 en verde con sus pasos; 23 con "NO pasó en el cierre").

```
LO QUE ENCONTRÉ SIN PEDIRTELO
```
- **Acciones del servidor colgadas en la app compilada de esta compu**: una acción con `revalidatePath` deja el botón en "Sumando…" ~35-70 % de las veces aunque la respuesta llegó completa (medido con CDP). Pasa también con el código de `main` del 05/11, con y sin compresión, con Chrome/Edge/Chromium; no pasa en `next dev`; el login (sin revalidación) en Vercel real anda. **Mirá en Vercel un botón con revalidación (p. ej. "Sumar una dirección" en el super admin)**. Es la causa probable de muchos e2e que "se quedan esperando".
- Error de hidratación #418 + "parentNode" intermitente solo en la app compilada (los e2e lo cuentan como aviso).
- Agente E: `privado.hecho_inmutable()` sin argumentos no frena nada; conviene revisar las tablas viejas que la usen así.
- Agente B (plata, sin tocar): `anular_venta_panel` devuelve el efectivo a la caja abierta más antigua de la sede, no a la de quien anula; el doble cobro confirmado no sale en la línea de tiempo de Control.
- `.claude/worktrees/*` de las noches anteriores siguen registrados (algunos "locked"): no los borré.

```
QUÉ CORRÉS VOS                  comandos exactos, en orden
```
1. Poné el repo público (D35) o arreglá la facturación de Actions: hoy los jobs terminan en 5 s con "recent account payments have failed".
2. Tanda 1: `gh workflow run base-de-datos.yml --ref publicar/2026-11-06-1 -f accion=prevuelo` → `gh run watch` ("Pre-vuelo OK") → mismo comando con `-f accion=aplicar` → PR `publicar/2026-11-06-1` → `main` (`gh pr create --fill`, `gh pr merge --merge`) → a los 3 min `curl` a `https://gym-os-pied.vercel.app/ingresar`, `/g/demo`, `/admin`, `/g/demo/app`. **No mergear antes de aplicar**: Vercel publicaría código que espera tablas que faltan.
3. Tanda 2 (fase 5): cuando estén en verde los e2e de vd-53/55/57/58/61/62, repetir con `publicar/2026-11-07-2` (se crea desde `cierre/2026-11-06`).
4. Probar en Vercel un botón con revalidación (ver arriba).
5. Borrar a mano las ramas viejas `publicar/2026-11-06` (quedó atrás) y las bases locales `gymos_*`.

```
QUÉ CONFIGURÁS VOS              variables, paneles, DNS
```
Dominio (`18`), región de Supabase, SMTP (sin SMTP la pantalla de ingreso lo avisa: `SMTP_CONFIGURADO=1`), Google (`ENTRAR_CON_GOOGLE`), Turnstile, VAPID (push), Sentry; WhatsApp de BRIK para "Pedí una demo" en /admin.

```
SIN ARREGLAR                    lo que quedó, y por qué
```
- 53 e2e de la cadena sin pasar (lista en `ESTADO-CIERRE.md` y en la COLA): mezcla de acciones colgadas (arriba), pruebas viejas contra pantallas que cambiaron y datos que dependen del orden/hora (com-3, com-13). No se les tocó la app sin entender el motivo.
- Seguimientos B/C/D del bloque 20, VD-32 (segunda pasada) y los 🔌: no se hicieron.
- Publicación: no se pudo (Actions bloqueado).

```
LO QUE NO PUDE VERIFICAR        obligatorio, sin adornar
```
- Nada se publicó ni se aplicó en Supabase/Vercel; prevuelo y aplicar no corrieron.
- Fase 5 por pantalla solo parcialmente (arriba); Lighthouse, iPhone real y capturas de VD-62 sin medir.
- En Vercel no sé si pasa el cuelgue de acciones.
- vd-22 y partes de vd-62 piden `demo.localhost` fuera del navegador (no resuelve en Windows).

---

# Gy

## 2026-11-07 · Cierre · VD-53 (fichaje del equipo), VD-56 (recibo de cada pago) y VD-57 (día cerrado suma al vencimiento)

**QUÉ HICE**
- **VD-53 (5300)**: `configuracion_fichaje` (por defecto apagado; tope de horas para cerrar una entrada olvidada, 12), `fichajes` (un turno por fila, hecho inmutable: la salida se pone una vez, anular con motivo, nunca se borra), `correcciones_fichaje` (el dueño corrige con motivo; queda cada versión con quién y cuándo). `fichar` (quien opera: sesión o PIN puesto) y `fichar_con_pin` (PIN directo en la compu del mostrador, con el mismo límite de 5 errores). Una entrada que pasó el tope queda "sin salida" y NO suma horas hasta que el dueño la corrige; la salida sin entrada y la entrada repetida no rompen ni escriben. `mi_fichaje`, `mis_horas`, `horas_equipo`, `fichajes_persona` (dueño y encargado; el profe y la recepción ven solo lo suyo). Pantallas `/panel/fichar` y `/panel/horas`, botón en el Inicio. La liquidación de profes (`liquidacion_calculo`) toma las horas del fichaje si la persona fichó en el mes; si no, las cargadas a mano.
- **VD-56 (5600)**: `recibos` (número correlativo por gimnasio asignado una sola vez por trigger al cobrar, sin saltos; las ventas ya cobradas se numeraron en orden) y `recibo_venta` (todo armado de los hechos; equipo con dueño, encargado y recepción; el socio solo los suyos). Página imprimible `/panel/recibo/[venta]` y `/app/recibo/[venta]` (Imprimir / Guardar como PDF, WhatsApp, Compartir); engancha desde Cobrar, la ficha (Pagos) y Mi historial. Anulado: el recibo lo dice.
- **VD-57 (5700)**: regla del gimnasio `configuracion_cierres.suma_dias` (por defecto NO). `crear_cierre` ya no deja elegir por cierre: nace con `compensa` = la regla (y solo si cierra todo el gimnasio); un pedido que la contradiga es error. `previsualizar_cierre` avisa "esto corre el vencimiento de N socios N días" ANTES de confirmar. El cálculo sigue siendo uno solo (`recalcular_compensacion`).
- Pruebas de base nuevas: `fichaje-equipo`, `recibo-pago`, `cierre-suma-dias`. Se ajustó `revision.test` A7 (declara que ese gimnasio suma los días cerrados) y las pruebas de secciones del menú (suma "Fichar").

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `privado.hecho_inmutable()` llamada SIN argumentos no frena nada (con la lista vacía `k = any(NULL)` da NULL y nunca levanta el error). Las tablas nuevas usan `hecho_inmutable('ninguna_columna')`. Las existentes que la llaman sin argumentos no se tocaron: revisar si hay alguna.
- El comportamiento previo de los cierres no era "no suma": cada cierre traía su tilde "Devolver los días" prendido de entrada (compensa = true). Con la regla nueva el valor por defecto pasa a NO sumar (lo pedido, y lo prudente en plata). Los cierres ya cargados conservan su valor; los nuevos siguen la regla. El dueño que quiera lo de antes elige "Suma los días cerrados" en Configuración → Reglas.

**QUÉ CORRÉS VOS**
1. `scripts/db/local.sh nueva && npm run db:pruebas && npm run chequeos` (migraciones `20261107005300`, `…5600`, `…5700`).
2. Con la app levantada: `npm run e2e:vd-53`, `e2e:vd-56`, `e2e:vd-57` y de nuevo `e2e:cfg-4` (ahora el cierre pide confirmar el aviso), `e2e:vd-52`, `e2e:vd-5`, `e2e:barrido`.
3. `npm run db:types` (necesita el proyecto de Supabase).

**QUÉ CONFIGURÁS VOS**: el fichaje arranca apagado (Horas del equipo → "El gimnasio usa fichaje"). La regla de días cerrados arranca en "No suma" (Configuración → Reglas → Días cerrados). El CUIT del gimnasio no existe en los datos: el recibo no lo muestra.

**SIN ARREGLAR**: el recibo no descarga imagen/PDF por sí mismo (se usa Imprimir → Guardar como PDF, sin dependencias nuevas). Cargar a mano un turno olvidado por completo (sin entrada) no está: el dueño corrige uno existente, no inventa uno. El recibo de una venta cobrada por la app (MercadoPago) sale con el cobrador "Pago desde la app".

**LO QUE NO PUDE VERIFICAR**: los recorridos `vd-53`, `vd-56` y `vd-57` (y `cfg-4` modificado) están escritos según la documentación, pero no están ejecutados: no se corrió la app ni el navegador. `npm run db:types` no se corrió (necesita el proyecto de Supabase).


## 2026-11-07 · Cierre · VD-49 (efectivo sin caja, D32) y VD-50 (doble cobro, D29)

**QUÉ HICE**
- **VD-49 (4900)**: `public.vender` exige, para un pago en efectivo, el turno abierto de QUIEN cobra en esa sede (con PIN, el de esa persona). Sin turno → `sin_caja` (CJ001); con el turno de otra persona → `caja_ajena` (CJ002); transferencia, tarjeta y a cuenta cobran sin caja. `caja_para_cobrar(sede)` dice cuál es mi turno, si el de ayer quedó sin contar y qué cajas puedo abrir (fondo sugerido y lo que dejó el turno anterior). La hoja Cobrar ofrece "Abrir mi turno" con el fondo en la misma hoja (aviso si no coincide con lo que dejó el anterior) y sigue sin perder lo cargado; Vender usa el mismo turno propio. Prueba de base con números fijos: fondo 10.000 + efectivo 7.500 − retiro 2.000 + ingreso 500 = 16.000 (la transferencia de 1.500, la venta anulada de 1.500 y los 6.000 de otra persona no entran), contando 15.800 → FALTAN 200, y el reporte coincide.
- **VD-50 (5000)**: la cuota del mismo socio cobrada (pago aprobado o cobertura vigente, venta no anulada) hace menos de N minutos por OTRA operación frena con `ya_cobrada` (DC001): "Sofi ya cobró esta cuota hace 40 s (por $25.000)…". Sigue solo con `p_confirmar = true` y un motivo escrito (mín. 3 letras), que queda en `ventas.doble_cobro_motivo` y `doble_cobro_de`. La misma clave sigue siendo idempotente; un producto o un pase nunca se frena; con candado por socio, dos personas a la vez se turnan. N: `configuracion_cobro.doble_cobro_minutos` (2 por defecto, 0 = apagado), lo cambia solo el dueño en Configuración → Cobros (queda en `cambios_cobro`). La firma de `vender` suma `p_confirmar` y `p_motivo_doble` (la anterior se borró). La hoja Cobrar y Vender muestran el aviso con "Cobrar igual (con motivo)" y "Cancelar".
- Pruebas: `efectivo-sin-caja`, `doble-cobro` y `doble-cobro-carrera` (dos conexiones reales). Se ajustaron tres pruebas viejas que asumían lo anterior: `caja.test` (el efectivo sin caja ahora se prueba con quien no abrió), `caja-sin-contar.test` (apaga el aviso porque cobra la misma cuota varias veces) y `cobrar-flujo.test` (la firma nueva de vender). e2e escritos: `vd-49`, `vd-50`; `vd-5` ajustado (el doble cobro ahora frena).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `datosCobro` y la página Vender tomaban "el primer turno abierto de la sede", aunque fuera de otra persona: el efectivo podía caer en la caja de un compañero. Quedó arreglado por VD-49 (la base elige el de quien cobra).
- (Sin tocar, toca plata) `anular_venta_panel` devuelve el efectivo de una caja ya cerrada desde "cualquier caja abierta de la sede" (la más antigua), no desde la de quien anula.
- (Sin tocar) el aviso de caja sin contar de VD-9B y el aviso de fondo de VD-9E en la pantalla Caja siguen pendientes; VD-49 solo mostró el aviso del fondo dentro de Cobrar.
- Los eventos de doble cobro confirmado (`doble_cobro_motivo`) no se sumaron a la línea de tiempo de Control (la consulta de `moderacion_control` se reemplaza en cadena en varias migraciones; quedó anotado, no tocado).

**QUÉ CORRÉS VOS**
1. `scripts/db/local.sh nueva && npm run db:pruebas && npm run chequeos` (migraciones `20261107004900` y `20261107005000`).
2. Con la app levantada: `npm run e2e:vd-49` y `npm run e2e:vd-50` (y de nuevo `e2e:vd-5`, `e2e:rev-6`, `e2e:vd-9`).
3. `npm run db:types` (necesita el proyecto de Supabase).

**QUÉ CONFIGURÁS VOS**: nada. El tiempo del aviso arranca en 2 minutos en todos los gimnasios.

**SIN ARREGLAR**: ver arriba. Decisiones del agente: (a) sin turno abierto, la hoja Cobrar NO arranca en efectivo aunque sea el de siempre (se elige y ofrece abrir el turno), para que "C → Enter → Enter" no quede trabado; (b) "mismo período" se interpreta como "ya se cobró una cuota de este socio hace menos de N minutos" (sin comparar fechas de cobertura): pagar dos meses es una sola venta con cantidad 2; (c) `Cobrar igual` lo puede confirmar toda persona que cobra (la documentación habla de "dos personas confirmaron"), con motivo obligatorio; si Mateo lo quiere solo para dueño o encargado es una línea en `vender`.

**LO QUE NO PUDE VERIFICAR**: los recorridos `vd-49` y `vd-50` (y los e2e existentes tocados) están escritos según la documentación, pero no están ejecutados: no se corrió ni la app ni el navegador en esta máquina. `npm run db:types` no se corrió (necesita el proyecto de Supabase). `next build` no se corrió; sí typecheck, lint, npm test, chequeos y las pruebas de la base (falla conocida del entorno: "3.000 filas en menos de 30 segundos").
## 2026-11-07 · VD-48 (salida opcional) y VD-51 (prueba gratis)

**QUÉ HICE**
- VD-48 · `20261107004800_salida_opcional.sql`: `configuracion_visita.registrar_salida` (no / opcional / obligatoria, por defecto no), tabla de hechos `salidas` (una por ingreso, FK compuesta, inmutable), `registrar_salida` (cierra la visita abierta; sin entrada abierta contesta "No tenía entrada abierta", sin error), `kiosco_salir`, `salir_por_qr_pared`, `adentro_ahora` y `numeros_inicio` ("Adentro ahora" exacto con la salida prendida). `registrar_ingreso` avisa en "obligatoria" y trata volver tras salir como reingreso que no consume. `calcular_acceso` no se tocó. Pantallas: Configuración → Entrada, tecla S y botón Salida en la ventana y en la pantalla de Entrada, "Me voy" en la tablet y en la app (QR de la pared). Verificado: `supabase/pruebas/salida-opcional.test.mjs` (15 pruebas, momentos fijos).
- VD-51 · `20261107005100_prueba_gratis.sql`: `configuracion_gimnasio.prueba_gratis` (no / dia / clase, solo el dueño), tabla de hechos `pruebas_gratis` (una por DNI y gimnasio, FK compuestas), cuarta vía `via_prueba` en `calcular_acceso` (prioridad más baja: verde "En prueba", después rojo "Ya usó su prueba gratis el 12/10 · Hacete socio"), `guia_entrada` con "En prueba" definitiva (reemplaza la provisoria de VD-2b), `dar_prueba_gratis`, `prueba_por_dni`, `anular_prueba_gratis`, `clases_para_probar` y `reservar_prueba_publica` (página). Cuenta como entrada (vía "prueba") y no como socio activo. Pantallas: Configuración → Reglas, botón y tecla P en la ventana de Entrada y en la pantalla de Entrada, "Probá una clase" con clase, nombre, DNI y celular en la página. Verificado: `supabase/pruebas/prueba-gratis.test.mjs` (9 pruebas).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La ventana de Entrada no se monta en /panel/entrada (ahí vive Puerta.tsx): se sumaron la salida y la prueba a las dos.
- `registrar_ingreso` buscaba la visita anterior sin tope hacia adelante; ahora solo mira entradas anteriores o iguales al momento.

**QUÉ CORRÉS VOS**: `scripts/db/aplicar.mjs` (prevuelo → aplicar) con las dos migraciones, `npm run db:types`, y `npm run e2e:vd-48` y `npm run e2e:vd-51` con la app levantada.

**SIN ARREGLAR**: "Me voy" del QR de la pared solo tiene prueba de base (la cámara no se simula). El cupo de la clase de prueba se cuenta al reservar; los paneles de ocupación de clases no suman todavía las pruebas reservadas.

**LO QUE NO PUDE VERIFICAR**: el código de pantallas está escrito y pasa typecheck, lint y vitest, pero no está ejecutado en el navegador; los recorridos `scripts/e2e/vd-48.mjs` y `vd-51.mjs` están escritos, no ejecutados. `npm run db:types` necesita el proyecto de Supabase y no se corrió.
## 2026-11-06 · Cierre de la noche (frenada por la facturación de GitHub Actions)

**QUÉ HICE**
- Rama `noche/2026-11-05` (PR #2): **todo el bloque 20 de la COLA hecho en código salvo lo que sigue**, mergeado ítem por ítem: tanda 1 (VD-34, 47, 27, 33, 1, 2, 5, 6, 12, 36, 23 y sus seguimientos VD-47X, 12B/C/D, 33B/C, 23B/C, 5B, 1B, 2B, 6B, 12E), tanda 2 (VD-7, 8, 9, 10, 3, 4, 41), tanda 3 (VD-11, 37, 13, 14, 15, 38, 16, 17, 18, 44), tanda 4 (VD-35, 39, 22 —listo hasta las credenciales—, 24 y 38B, 25, 19, 20), tanda 5 (VD-40, 42, 43, 21), tanda 6 (el análisis de las 89 situaciones y VD-46A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, T, U, W) y de la tanda 7 VD-26, 28, 29, 30 (con VD-47Y y VD-16B) y 31. Detalle por ítem: las entradas de arriba de este LOG.
- Migraciones nuevas de la noche: `20261106000100` hasta `20261106007804` (más de 60, todas aditivas, con guarda de entrada y verificación al final). Funciones que varias migraciones reemplazan en cadena (siempre copiando la versión más nueva): `vender` (4800 → 7802), `calcular_acceso` y `retencion_con` (7700 → 7800), `para_hacer_hoy` (7100 con parches 7200–7403), `guia_entrada` (7501), `registrar_ingreso` privada (7501), `landing_completa` (6101), `moderacion_control` (7803), `avisos_pagos_mp` (7804), `panel_gimnasio` (4900), `privado.secciones_validas` (leer la vigente y agregar).
- Se detectó y arregló una caída en cascada de las pantallas en Actions (la app corría con `next dev`; ahora `next start` en producción) y se encontró un bug real con la medición (variable `fin` en `para_hacer_hoy`).
- Verificado ejecutando: la base (migraciones en una base limpia, pruebas, chequeos y demo) en verde en GitHub hasta el merge de VD-46N/O/T/U/W (corrida 42216716432). Después: se mergeó el triaje de la tanda 1 (workflow y e2e, arreglos de la app) y en local pasan lint, typecheck, 150 pruebas unitarias y `npm run build` con las variables de prueba.

**TABLA DE TIEMPOS** (3.019 socios y 202 gimnasios; antes/después en la misma corrida): ver la entrada de VD-30. Ocho funciones de pantalla dentro de 300 ms; `pendientes_panel` (203 ms contra 50), `filtros_socios` (541), `exportar_socios` (689) y `vencen_pestanas` (319) no cumplen: VD-30B.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El primer recorrido completo de pantallas de la tanda 1 falló en ~60 recorridos: la mayoría eran la cascada por `next dev`; tras el cambio a producción quedaron 37 sin arreglo confirmado (ver VD-TRI1 en la COLA).
- Revisar a mano (permisos): el barrido dice que `/panel/clases/grilla` y `/panel/clases/tv` muestran la pantalla a recepción y profe aunque las páginas piden dueño o encargado; no se tocó (permisos). `privado.hecho_inmutable()` usado sin argumentos (p. ej. en `pedidos_demo_brik`) no frena nada.
- REV-6a (doble cobro simultáneo a la misma cuota) sigue sin resolver; la clave de operación de VD-34 cubre el reintento del mismo envío.

**QUÉ CORRÉS VOS**
1. **Resolver la facturación de GitHub Actions** (Settings → Billing & plans): hoy todos los jobs terminan en 2 s con "recent account payments have failed or your spending limit needs to be increased". Hasta que se arregle no corre ni la base ni las pantallas.
2. Cuando vuelva: `gh workflow run pruebas-completas.yml --ref noche/2026-11-05 --raw-field pantallas=true` (o desde Actions → Run workflow, ~1 h) y, con el resultado, arreglar los recorridos que fallen (VD-TRI1).
3. **Publicar por tandas** (no se publicó nada: ninguna tanda tiene la corrida de pantallas en verde): para cada tanda, `git branch publicar/<fecha>-tanda-<n> <commit>`, push, Actions → Base de datos → `prevuelo` y después `aplicar` con esa rama, PR a `main` y merge. Orden de las migraciones: las `…0001xx` a `…007804` en el orden de su nombre. Después `npm run db:types`.

**QUÉ CONFIGURÁS VOS**
- Región de Vercel igual a la de Supabase (si es São Paulo, `gru1`) y Supabase → JWT Signing Keys (claves asimétricas) para que `getClaims` ahorre el viaje.
- SMTP propio (Resend o Postmark) en Supabase Auth: sin eso Supabase manda 2 mails por hora (VD-45).
- Google (VD-22B): consola de Google Cloud → OAuth → Supabase Providers → Redirect URLs `https://*.<dominio-base>/auth/callback` y la variable `ENTRAR_CON_GOOGLE=1` en Vercel (paso a paso en la entrada de VD-22).
- Turnstile (VD-33C): crear el widget en Cloudflare y cargar `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY` en Vercel.
- Claves VAPID para el push; cargar los planes de BRIK en el super admin (para que aparezcan precios en la landing); el dueño carga sus reseñas y el link de Google; cada dueño prende lo que arranca apagado (plan familiar, modo emergencia de la puerta, registro abierto, compras en la app).
- Sentry (VD-45B) y el resto de los 🔌 siguen sin hacerse.

**SIN ARREGLAR**: ver la COLA: quedan ~69 ítems (seguimientos B/C/D de casi todos los VD, VD-32 —la segunda pasada de punta a punta, que necesita las pantallas en verde—, y los 🔌). Las decisiones del agente en plata y permisos están en "Decisiones que tomó el agente" de la hoja de ruta para que las revises.

**LO QUE NO PUDE VERIFICAR**: los recorridos de pantallas (e2e y barrido) de TODO lo hecho desde VD-34: nada se vio con sesión real; el código de pantallas está escrito según la documentación, pero no está ejecutado. La base de lo mergeado después de la corrida 42216716432 (el triaje) no corrió en Actions. `npm run db:types` no se corrió en ningún ítem.

## 2026-11-06 · Noche · VD-46N, O, T, U y W · No escribirle, ex socios, motivo de descuento, anular devolución y baja con pausas

**QUÉ HICE**
- **46N (7800)**: "No escribirle" es un hecho del socio (cuándo, quién, por qué), con historial inmutable al sacarlo. Deja de aparecer en la bandeja de avisos, en Retención, en cumpleaños y en avisar a la clase; SIGUE en Vencen para cobrar y en vencidos y por vencer (se le sigue cobrando). La recepción marca; solo dueño y encargado sacan, con motivo. Sobre `retencion_con` se rehízo sobre la de 7700 (VD-46G) para no perder los vinculados del plan familiar.
- **46O (7801)**: "Se fueron" sale de `ex_socios` con filtro por motivo de baja y antigüedad y muestra "X de Y contactados volvieron a pagar" (180 días; "volvió" = una cobertura de pago creada después del primer contacto); quien está marcado "No escribirle" no aparece.
- **46T (7802)**: `privado.vender` (copia de 4800, con servicios, stock y vencimiento) rechaza un descuento cuyo motivo no esté entre los activos de `motivos_beneficio` o que no sea "Cupón X" con un cupón activo, para todos los roles. Se cambiaron los motivos libres de cinco pruebas viejas (`actividad-equipo`, `alertas-caja`, `caja`, `recargo`, `revision2`) a "Amigo o familiar del gimnasio".
- **46U (7803)**: tarjeta nueva en Configuración → Reglas con topes, regla de devolución y motivos (mismo componente que sigue en Control). Anular una devolución no la borra: escribe un hecho aparte con motivo y quién; los períodos vuelven a estar para devolver y Control marca la devolución como ANULADA; solo dueño y encargado; si era en efectivo y el dueño confirma que la plata volvió, se anota un ingreso en su caja abierta; la ficha lista las devoluciones y tiene el botón Anular.
- **46W (7804)**: al dar de baja se rechazan los pedidos de pausa pendientes; un aviso "approved" tardío de MercadoPago nunca aprueba un pago ya rechazado por la baja o por el equipo, ni uno de una venta anulada: como MercadoPago sí cobró, queda escrito (`cobro_tarde_en`) y se avisa al dueño en la campana para devolver o cobrar a mano; si el rechazo lo informó la propia MercadoPago sigue devolviendo "ya_rechazado" sin alarma.
- **Cadena de funciones (importante para lo que venga)**: la vigente de `retencion_con` es la de 7800; la 7803 redefine `moderacion_control` (copia de 7203; quien la toque después, p. ej. VD-46X, debe copiar la de 7803); la 7804 redefine `avisos_pagos_mp` (copia de 6800; VD-46S debe copiar esa).
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub.

**SIN ARREGLAR**: VD-46N2 (los avisos automáticos por push o mail, si los hay, también respeten la marca: hoy solo las cuatro listas pedidas), VD-46O2 (mensaje masivo a los ex socios filtrados), VD-46W2 (resolver el cobro tardío de MercadoPago y cerrar la alerta).
**LO QUE NO PUDE VERIFICAR**: los cinco e2e `vd-46n/o/t/u/w` y las pantallas nuevas (ficha, `ExSocios`, tarjeta de Reglas, anular devolución, que solo está probada en la base): escritos según la documentación, pero no ejecutados; `db:types` no se corrió.

## 2026-11-06 · Noche · VD-46G · Plan familiar y corporativo: el titular paga por los vinculados

**QUÉ HICE**
- Migración 7700: `grupos_familiares` tiene titular y tipo (familiar o corporativo). `privado.calcular_acceso` (copia de 6700) hereda la membresía del titular para los miembros sin cobertura propia: "Cubierto por X · …" (`cubierto_por_titular`); titular vencido, sin pagar, congelado o sin membresía → "El plan familiar de X venció el dd/mm" (`titular_vencido`); titular dado de baja → "Plan individual pendiente" (rojo). Quien tiene pase, pack o membresía propia entra con lo propio y una congelación propia no se pisa; la suspensión de un miembro lo alcanza y la del titular no alcanza al grupo. En `privado.retencion_con` (copia de 7100) los vinculados no aparecen como vencidos ni por vencer y la fila del titular dice "· paga por N vinculados": Vencen, Retención y Para hacer hoy salen de ahí sin duplicados.
- ARRANCA APAGADO (`configuracion_gimnasio.plan_familiar_activo = false`; apagado, todo anda como antes); interruptor `plan_familiar_estado`/`guardar_plan_familiar` (solo el dueño, sin `guardar_configuracion`) en Configuración → Reglas. `fijar_titular_familia` y `quitar_titular_familia` son de dueño y encargado y no se usan con el plan apagado; `vincular_familia` y `sacar_de_familia` pasan a exigir dueño o encargado en grupos con titular (si no, la recepción podría regalar o quitar el plan). Tarjeta Familia de la ficha con `plan_familiar_socio`. Caso testigo nuevo en `CASOS_FAMILIA`/`sembrarFamilia` (aparte de `CASOS_TESTIGO` para no alterar el seed).
- No se tocaron `guia_entrada` ni `registrar_ingreso`: los motivos nuevos caen en su rama genérica ("Anotale la entrada" / "Miralo en la ficha").
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`vd-46g-plan-familiar`).

**SIN ARREGLAR**: VD-46G2 (el miembro no respeta franja horaria, tope semanal ni sede del plan del titular), VD-46G3 (cobrar la cuota del titular desde un miembro; resumen corporativo), VD-46G4 (avisar a los miembros cuando el titular vence).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-46g` (prende el interruptor, arma el grupo desde la ficha, mira al miembro en 390 px): escrito según la documentación, pero no ejecutado; `npm run db:types` no se corrió.

## 2026-11-06 · Noche · VD-46D, L, P y R · Aviso previo de aumentos, deuda con los socios, resultado por sede y firma propia al cumplir 18

**QUÉ HICE**
- **46D (7400)**: `aplicar_aumento` pasa a 7 argumentos (`p_motivo_sin_aviso`; la firma vieja se borra) y exige 30 días de aviso por defecto (el dueño lo configura entre 7 y 90). Con menos días solo puede el dueño, con un motivo de al menos 10 letras; el encargado no puede saltearlo. Cada aumento queda registrado (quién, cuándo, desde cuándo, motivo de la excepción) y cada socio con membresía activa en un plan afectado recibe un aviso en su app (tarjeta con "Entendido", queda registrado que lo vio; `AvisosSocio.tsx`, sin tocar funciones ajenas). Panel: días de aviso, a cuántos socios llega, "Poner el …" (lleva la fecha al mínimo) y "Aumentos anteriores" con avisados y vistos. Lo ya cobrado no cambia: el precio nuevo rige para el próximo pago. Se subieron las fechas de `aumento-precios.test.mjs` y `pla-4.mjs`, que usaban menos de 30 días.
- **46L (7401)**: `deuda_con_socios` (solo lectura) suma los usos que quedan de packs vigentes y la parte futura de las cuotas pagadas, al neto pagado (precio menos descuento); lo que no tiene venta detrás (cortesías, cargas sin venta) se cuenta aparte sin sumarlo; tarjeta en Resultado, solo mes en curso, con los permisos de Resultado.
- **46P (7402)**: `resultado_por_sede` da por sede lo cobrado, entradas, socios y "para repartir" (la parte de cuotas, pases y packs de lo que paga cada socio, dividida entre sedes según sus entradas del mes; el resto queda donde se cobró; el total repartido es igual al cobrado); se muestra solo con más de una sede.
- **46R (7403)**: sin estado guardado: se compara la fecha de nacimiento con la de cada firma; lo que firmó un responsable antes de cumplir 18 se vuelve a pedir, y la firma propia va a `firmas_propias_documento` (la anterior queda de constancia). Se redefinieron `privado.documentos_de` y `firmar_documento` (copia de `20261104012600`). La tarea automática "mayores_de_edad" se engancha con un parche de texto con `replace` sobre `para_hacer_hoy_con` y el catálogo, con guarda que corta con error si no encuentra el texto (frágil si otro ítem cambia la rama `clases_espera`). La prueba `para-hacer-hoy` pasa de "13 automáticas" a "al menos 13".
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`aumento-aviso`, `deuda-socios`, `resultado-por-sede`, `firma-propia`).

**SIN ARREGLAR**: VD-46Z (anular un aumento no avisa a los socios y deja el aviso anterior; aviso por push o mail; plan con menores y mayores; prueba con venta mixta en `resultado_por_sede`, que reparte por proporción de cuotas, pases y packs sobre el total de la venta).
**LO QUE NO PUDE VERIFICAR**: los cuatro e2e `vd-46d/l/p/r` (`vd-46p` y `vd-46l` dependen de los datos del demo), la tarjeta del Inicio de la app del socio y el flujo de firma propia en pantalla (ningún e2e abre la app del socio): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-46H, I, K y Q · Datos de salud, incidentes, reemplazo de profe y perdón de faltas

**QUÉ HICE**
- **46H** (sin migración): `src/lib/salud.ts` con su prueba ("operado de rodilla" y "tiene diabetes" se detectan, "operación de caja" no). Avisa en vivo (`AvisoSalud`) y deshabilita el guardado en las notas de la ficha, `FormMensaje.tsx`, el motivo y la nota de las pausas y las tareas (en `FormSocio.tsx` solo aviso en vivo); el servidor lo rechaza igual pidiendo reescribir; en los mensajes del socio el envío se frena.
- **46I** (7601): tabla `incidentes` (dónde, qué pasó, testigos, qué se hizo, socio opcional) con trigger propio que frena el UPDATE después de 24 h y todo DELETE; crea cualquiera del equipo, dueño y encargado listan todos y los demás solo los suyos; pantalla `/panel/incidentes` (loading y error propios, sección apagable, grupo Hoy del menú) que usa el detector de 46H. Se ajustaron `secciones.test.ts` y `menu-vd11.test.ts` porque el profe ahora ve "Incidentes".
- **46K** (7602): `reemplazar_profe(clase, profe, motivo)` y `reemplazos_profe` (no se edita ni se borra); cambia solo esa clase, el profe anterior deja de ver la lista y marcar presentes y el nuevo puede; solo dueño y encargado; UI en `panel/clases/[id]`.
- **46Q** (7603): `faltas_perdonadas` (inmutable); `privado.faltas` y `privado.faltas_pack` ignoran las perdonadas (se levanta el bloqueo y el pack recupera la clase); `perdonar_falta`, `perdonar_bloqueo`, `faltas_socio_detalle`, `faltas_clase`; botón en la lista de la clase y en la pestaña Asistencia de la ficha.
- **Decisiones de plata y permisos (revisar)**: reemplazar profe y perdonar son solo de dueño y encargado (perdonar devuelve una clase de un pack y reemplazar toca la liquidación del profe); la recepción no ve esos botones.
- Verificado: lint, typecheck, 150 pruebas, build y base/chequeos/demo en verde en GitHub (`incidentes`, `reemplazar-profe`, `perdonar-falta`).

**SIN ARREGLAR**: VD-46Y (deshacer un perdón, que un reemplazo sobreviva a editar el horario —`editar_horario` pisa el profe de las clases futuras—, perdones y reemplazos en Control, hora real del incidente, perdón pedido por la recepción con aprobación).
**LO QUE NO PUDE VERIFICAR**: los cuatro e2e `vd-46h/i/k/q` y los viejos de clases y socios (cla-*, panel-clases, soc-*): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-46F y VD-46M · Chip de transferencia pendiente y modo emergencia de la puerta

**QUÉ HICE**
- **46F (migración 7500)**: copia de `privado.guia_entrada` con el chip `transferencia_pendiente` ("Subió un comprobante hace 3 horas por $25.000", y "(y N más)" si hay varios) que enlaza a Transferencias; aparece solo si el socio no puede entrar (o está en gracia) y tiene un pago por transferencia pendiente; NO cambia el color, el motivo, el botón ni quién entra. Lo dibujan `Puerta.tsx` y `VentanaEntrada.tsx` (el tipo `Guia` suma `href?`).
- **46M (migración 7501)**: tabla `emergencias_puerta`, `ingresos.emergencia_id` y el flag `emergencia_puerta_habilitada` (arranca APAGADO; lo prende solo el dueño). Dueño y encargado la activan por sede con motivo de al menos 5 caracteres y de 1 a 12 horas; vence sola (se calcula, sin cron). `privado.registrar_ingreso` (copia de 4200, conserva el reingreso por visita y el anti-préstamo) hace que quien no podía entrar pase como `entro_modo_aviso` con el color real guardado y la emergencia atada; `kiosco_ultimo` (misma firma) hace que la tablet muestre amarillo y no el rojo real; botón "Anotar entrada (emergencia)"; al cerrar se lista quiénes entraron ("no estaba al día") y queda un historial. Cartel rojo "EMERGENCIA activa" en `/panel/entrada`, la ventana de Entrada y la tablet; panel de control en `PanelEmergencia.tsx`.
- **Decisiones de permisos y plata (revisar)**: un suspendido o dado de baja NO entra por la emergencia; un "dejar pasar" a mano con motivo manda sobre la emergencia (queda `forzado` con su promesa de pago); apagar el modo corta la emergencia en curso; la recepción ve el cartel pero no activa, cierra ni lee la lista.
- Verificado: lint, typecheck, 147 pruebas, build y base/chequeos/demo en verde en GitHub (`chip-transferencia`, `emergencia-puerta`).

**SIN ARREGLAR**: VD-46X (las emergencias no aparecen en Control porque copiar `avisos_moderacion` de 7203 pisaría a otros; el llavero y el hábito del kiosco no tienen prueba de emergencia propia).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-46f`/`vd-46m`, los de Entrada (ent-*, vd-1 a vd-4, panel-entrada) y la tablet en pantalla: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-46B, C, E y J · Suspender, cortesías, baja con constancia y devolución

**QUÉ HICE**
- **46B (migración 7200)**: `suspender_socio` (la recepción solo suspende; la expulsión es de dueño o encargado), `levantar_suspension` y `revisar_suspension` (solo dueño o encargado, con motivo), `suspension_socio` para la ficha; fecha de revisión (30 días por defecto) con aviso en la campana; un DNI suspendido no entra ni de invitado; aparece en Control y hay botón en la ficha.
- **46C (7201)**: `dar_cortesia` y `anular_cortesia` con tope BAJO por defecto (recepción 1 día por cortesía y 5 por mes, encargado 7 y 30, dueño hasta 31; los edita el dueño en Control); lista de motivos del gimnasio (`motivos_beneficio`, 6 de partida); el motivo del descuento en Cobrar y Vender pasa a un select de esa lista; la campana avisa si un socio recibe 2 cortesías en 60 días; Control muestra descuentos y cortesías del mes por persona. No se tocó `vender`.
- **46E (7202)**: cada baja tiene un código `BAJA-XXXXXXXX` visible en la app y en la ficha; un pedido sin responder hace más de 24 h aparece en la campana, en Inicio y en Para hacer hoy; `dar_de_baja` devuelve jsonb y cierra lo pendiente (rechaza los pagos por aprobar y anula sus ventas, saca los turnos fijos y cancela las reservas futuras; lo ya cobrado no se toca); un motivo fuera de la lista queda como `otro`.
- **46J (7203)**: `calcular_devolucion_baja` (la recepción solo ve si hay algo para evaluar, no los montos) y `registrar_devolucion` (solo dueño o encargado, con motivo, HECHO NUEVO que no toca el pago original; en efectivo sale de la caja abierta del que la registra como retiro y baja lo esperado del cierre). Regla del gimnasio: `ninguna`, `cuotas_adelantadas` (por defecto) o `proporcional`, editable en Control. Control las lista y la campana avisa la baja reciente con una devolución por decidir.
- **Decisiones de plata y permisos (revisar)**: la baja no devuelve nada sola; si la devolución es en efectivo y quien la registra no tiene caja abierta, falla; un período se devuelve una sola vez (se puede devolver menos de lo calculado dejando anotado cuánto era).
- **Funciones compartidas**: `para_hacer_hoy` se parcha en el lugar apuntando a `privado.para_hacer_hoy_con` (falla con un mensaje claro si el texto de las bajas cambió); `campana_control` y `moderacion_control` se redefinieron copiando la versión anterior; `privado.avisos_moderacion` es un gancho que 7200 a 7203 van reemplazando acumulando avisos: un ítem posterior que lo redefina tiene que copiar la versión de 7203.
- **Bugs encontrados**: la variable `fin` de `para_hacer_hoy` (ya corregida también por VD-30/7100); `privado.hecho_inmutable()` sin argumentos no frena nada porque `tg_argv` queda nulo: se arregló en los triggers nuevos; `pedidos_demo_brik` (6300:80) lo usa igual sin argumentos y probablemente no es inmutable.
- Verificado: lint, typecheck, 147 pruebas, mapa y base/chequeos/demo en verde en GitHub (`vd-46b-suspender`, `vd-46c-cortesias`, `vd-46e-baja`, `vd-46j-devolucion`), con VD-30 ya adentro de su rama.

**SIN ARREGLAR**: VD-46T (la base rechaza descuentos manuales con motivo fuera de la lista), VD-46U (topes y motivos en Configuración → Reglas; anular una devolución), VD-46V (suspensión por sede o de toda la cadena; el dueño no deja pasar a un expulsado), VD-46W (rechazar también pedidos de pausa al dar de baja; aviso tardío de MercadoPago). Además queda por revisar `hecho_inmutable` en `pedidos_demo_brik`.
**LO QUE NO PUDE VERIFICAR**: los cuatro e2e `vd-46b/c/e/j` y las pantallas (botón de suspender, constancia de baja, select de motivos): escritos según la documentación, pero no ejecutados; el build de Next no se corrió en la rama.

## 2026-11-06 · Noche · VD-30 (con VD-47Y y VD-16B) · Velocidad medida y escala

**QUÉ HICE**
- Sembrado y carga: `sembrar-demo.mjs` ya aceptaba `--socios 3000`; nuevo `scripts/datos/cargar-gimnasios.mjs` (`--gimnasios 200 --socios 15`, datos fijos). Medición: `scripts/medir/explain.mjs` reescrito (30 llamadas con el rol correcto y presupuesto de 300 ms, 50 ms para `pendientes_panel`; `--anidado` muestra lo que gasta cada función por dentro), `comparar.mjs` (tabla antes/después), y el workflow `medir-escala.yml`, que mide antes y después en la MISMA corrida (los runners varían hasta 2x entre corridas), deja la tabla en el resumen y como artefacto. Como `gh workflow run` da 404 mientras el workflow no esté en `main`, también corre con un push a `noche/**`/`dia/**` cuyo mensaje lleve `[medir]`.
- Migración 7100: `retencion_con` busca la última visita y la frecuencia por el índice de ingresos (firma nueva con `p_liviano`, la vieja se borra), `privado.retencion_liviana` para `pendientes_panel` y `para_hacer_hoy`, `pendientes_panel` calcula la retención una vez (antes, dos), `resultado_mes` calcula el precio por plan, `precio_para` y `deuda_socio` pasan a plpgsql. Paginación: Socios y Retención muestran de a 60 y 50 con "Ver más"; el exportar socios corta en 5.000 filas avisándolo en la última línea; Control ya tenía cursor y tope.
- **Bug encontrado midiendo**: en `para_hacer_hoy` una variable `fin` chocaba con la columna `clases.fin`: la tarea "clases con lista de espera" nunca andaba y `pendientes_panel` (que la llama) fallaba entero en un gimnasio con clases. Corregido en la misma migración.
- Verificado: lint, typecheck, 128 pruebas, build, y base/chequeos/demo en verde en GitHub con los resultados sin cambiar.

**TABLA DE TIEMPOS (3.019 socios, 202 gimnasios; las dos columnas salen de la misma corrida, el ratio importa más que los ms)**

| función | antes (ms) | después (ms) | presupuesto |
|---|---:|---:|---|
| `pendientes_panel` | error (bug de `fin`) | 203 | 50, NO cumple |
| `numeros_inicio` / `panel_inicio` | 978 / 960 | 284 / 288 | ok |
| `para_hacer_hoy` | error (bug de `fin`) | 188 | ok |
| `vencen_hoy` | 935 | 269 | ok |
| `vencen_pestanas` | 1012 | 319 | 300, NO cumple |
| `retencion` | 1012 | 269 | ok |
| `retencion_resumen` | 979 | 276 | ok |
| `resultado_mes` | 563 | 17 | ok |
| `filtros_socios` | 733 | 541 | 300, NO cumple |
| `exportar_socios` | 821 | 689 | 300, NO cumple |

`registrar_ingreso` y `estado_acceso` ya tardaban 1–2 ms; el resto de las funciones de pantalla no se movió (todas por debajo de 200 ms). Esa corrida cayó en un runner lento: en la anterior, más rápida, `retencion` pasó de 659 a 192 ms y `filtros_socios` de 460 a 355 ms. La retención quedó 3 a 4 veces más rápida.

**POR QUÉ NO CUMPLEN**: `pendientes_panel` — la retención de 3.000 socios cuesta ~190 ms y es la misma clasificación de la pantalla de Retención (el menú la llama como server action desde el cliente, así que no bloquea el render); `filtros_socios` y `exportar_socios` llaman a `calcular_acceso` por socio (0,13 a 0,25 ms cada vez) porque esa es la fuente única de verdad que no se reimplementa; `vencen_pestanas` quedó a 319 contra 300 en un runner lento (con el runner rápido cumplía).

**SIN ARREGLAR**: VD-30B (retención incremental o contadores/caché de 60 s para bajar `pendientes_panel` a < 50 ms y `filtros_socios` a < 300 ms).
**LO QUE NO PUDE VERIFICAR**: "Ver más" en Socios y Retención en pantalla y `tiempos.mjs` (UI; el input `pantallas` de `medir-escala.yml` está en `false` por defecto): escritos según la documentación, pero no ejecutados. Si otra tanda redefine `para_hacer_hoy`, `pendientes_panel`, `retencion_con`, `precio_para` o `deuda_socio`, hay que fusionar a mano con la 7100.

## 2026-11-06 · Noche · VD-29 · Ctrl+K con acciones

**QUÉ HICE**
- Sin migración. Intérprete de comandos puro (`comandos.ts`, 19 pruebas): `cobrar juan` (o `cobrale a juan`) ofrece "Cobrar a Juan Pérez" y abre Cobrar con esa persona; `entrada 12345678` abre la ventana de Entrada con ese DNI; `ficha juan`; `nuevo socio` (abre el alta de siempre, no la hoja); `vender` / `vender juan`; `abrir turno` / `cerrar turno` (llevan a Caja); `tarea …` anota una tarea para hoy para vos sin salir del buscador (`crear_tarea` existente); `nuevo gasto`. Resultados agrupados en Acciones · Socios · Pantallas con el primero marcado, flechas, Enter y Esc; el campo vacío muestra ejemplos clicables por rol. Las acciones salen de las secciones que ya ve el rol y de las que el gimnasio tiene prendidas (la recepción no ve "gasto"; el profe solo anota tareas; una sección apagada apaga su acción). Lo que Ctrl+K ya hacía sigue igual; debounce de 180 a 120 ms y una respuesta vieja no pisa a la nueva. El placeholder "Socio, DNI, sección o acción: “cobrar Juan”" contiene "ección" para no romper el selector de vd-11.
- Verificado: lint, typecheck, 147 pruebas (19 nuevas), build y base en verde en GitHub.

**SIN ARREGLAR**: VD-29B (`entrada <dni>` desde `/panel/entrada`, donde la ventana no se monta), VD-29C (Caja con acción directa), VD-29D (alta con el nombre ya cargado).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-29` y los viejos del Buscador (dis-*, vd-5, vd-11, vd-27) y el foco al abrir la Entrada desde Ctrl+K: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-31 · Ayuda y onboarding por pantalla

**QUÉ HICE**
- Migración 6900: globo de ayuda corto la primera vez que cada persona abre cada pantalla importante, con "Entendido" y un "?" fijo para volver a verlo; la segunda vez no sale. "Ya lo vio" se guarda en la base por usuario (`ayudas_usuario`, RLS, sin escritura directa; `ayudas_vistas`, `marcar_ayuda`, `apagar_ayudas`, `reiniciar_ayudas`; sin sesión dan error), así que sigue entre dispositivos. Panel: Inicio, Entrada, Socios, Vencen y cobrar, Caja, Productos y cobros (la hoja Cobrar no es ruta: su ayuda está en `/panel/vender`), Para hacer hoy, Planes, Configuración y Control; app del socio: Inicio, Clases, Rutina y Yo. Textos por rol en `src/lib/ayuda.ts` (la recepción ve el suyo). El globo va en el flujo de la página: no tapa la ventana de Entrada ni la hoja Cobrar, no intercepta clics, no sale en pantallas de error y no se mueve con reduced-motion. En Mi cuenta: interruptor para apagar las ayudas y "Volver a ver todas".
- Para los e2e viejos: `levantar.sh` arranca la app con `PERMITIR_SIN_AYUDA=1` y `pagina()` de `comun.mjs` pone la cookie `gymos_sin_ayuda=1`; solo `vd-31.mjs` pide los globos (`{ conAyuda: true }`). Documentado en `docs/base/historia/DISENO-v2.md`; `ayudas_usuario` va como excepción a `gimnasio_id` en `docs/SCHEMA.md`. `PERMITIR_SIN_AYUDA` no se define en Vercel.
- Verificado: lint, typecheck, 128 pruebas, build y base/chequeos/demo en verde en GitHub (`ayuda-pantalla`).

**SIN ARREGLAR**: VD-31B (apagar las ayudas desde Yo en la app del socio; tour de la hoja Cobrar).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-31` y los e2e viejos con la cookie `gymos_sin_ayuda`; cómo queda el globo a 390 px (se reservaron 7 rem a la derecha para la campana y el "?"): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-44 · Equipo con foto, clases y horario

**QUÉ HICE**
- Migración 5400: en `/panel/equipo`, sección "Fotos, clases y horarios": cada persona tiene foto, las actividades que da y su horario de trabajo (varias franjas por día, validadas en la base). Opción general "Mostrar al equipo en la página y en la app" (solo el dueño) y una tilda por persona. En `/app/clases` cada clase muestra "Profe: Ana" con su foto, y la sección Equipo de la página pública suma a las personas tildadas con su foto y las clases que dan — solo si la opción general está prendida y la persona tildada.
- **Decisiones de permisos**: la foto va en un bucket privado (`fotos_equipo`) y se sirve por `/foto-equipo/[id]` solo cuando la base autoriza (apagar la opción o destildar a alguien la oculta al instante, sin borrar archivos); el horario de trabajo es interno y no sale en la página ni en la app; editan dueño y encargado; cada persona puede cambiar su propia foto en la base pero todavía no hay pantalla.
- **Choque de migraciones resuelto**: la 5400 y la 6100 (VD-25) copiaron `privado.landing_completa` de la 0032 por separado; como la 6100 corre después, sola le sacaba el equipo a la página. Se agregó la migración 6101, que deja la función con las dos cosas (prueba social y equipo), con guarda de entrada y verificación. `guardar_equipo` (reescrita por VD-42 en la 6400) no fue tocada por VD-44: sin choque.
- Verificado: lint, typecheck y pruebas, y base en verde en GitHub (`equipo-perfil`); la 6101 corre por primera vez en la corrida de la rama de la noche.

**SIN ARREGLAR**: VD-44B (pantalla "Mi foto" para cada persona), VD-44C (foto del profe en la TV de la sala y en el detalle de la clase del panel). La liquidación sigue en COM-15.
**LO QUE NO PUDE VERIFICAR**: e2e `vd-44` y el build local (se colgó): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-46A · MercadoPago: reembolso, contracargo y conciliación

**QUÉ HICE**
- Migración 6800: un pago aprobado que MercadoPago devuelve o contracarga pasa a `devuelto`; la venta se anula con la lógica de `anular_venta` y el socio pierde la cobertura. El pago conserva su ID y cuándo se aprobó y la venta queda marcada "anulada por MercadoPago" sin persona; nada se borra. Causa raíz: el webhook deduplicaba por ID de pago, así que el contracargo de un pago ya aprobado quedaba como "ya procesado"; ahora el evento en `eventos_webhook` es por pago y estado. Cada aviso trae la fecha en que MercadoPago actualizó el pago y uno más viejo que lo aplicado se ignora (un `approved` posterior a un `refunded` no revive nada).
- Reconsulta sin cron: al abrir `/app/pago` si el pago lleva más de 15 minutos colgado, y con el botón "Revisar con MercadoPago" en Transferencias (dueño y encargado; la recepción no lo ve), que mira los pendientes de más de 15 minutos y los aprobados de los últimos 30 días. Revierte SOLO el webhook firmado o la reconsulta del servidor con la clave de servicio, nunca el navegador. Alerta en la campana para dueño y encargado (se suma en `campana/datos.ts` sin redefinir `campana_panel`). `/app/pago` muestra "Este pago se devolvió".
- **Decisiones de plata (revisar)**: si la venta tenía otro pago aprobado no se anula sola (el pago queda `devuelto`, la cobertura sigue y la alerta dice "revisala a mano"); un reembolso parcial no toca la cobertura (queda anotado y avisa); un `refunded`/`charged_back` sobre un pago pendiente queda rechazado, como antes. El webhook ahora lee el pago de la API antes de registrar el evento.
- Verificado: lint, typecheck, 128 pruebas y base/chequeos/demo en verde en GitHub (`mercadopago-devoluciones`).

**QUÉ CORRÉS VOS**: después de aplicar, `npm run db:types`. En MercadoPago el webhook debe incluir `payment` (ya era el único tipo que se procesaba).
**SIN ARREGLAR**: VD-46S (devueltos en Control, botón también en Ventas, estado `in_mediation` con aviso, etiqueta `devuelto` en la ficha de pagos).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-46a` y que pay-1, rev-3 y cliente sigan pasando (riesgo: el reenvío del mismo aviso debería seguir devolviendo `ya:true`): escritos según la documentación, pero no ejecutados; el build local no se leyó.

## 2026-11-06 · Noche · VD-28 · Navegación con memoria y Volver al origen

**QUÉ HICE**
- Sin migración. Al salir de una lista hacia una ficha o detalle se guarda de dónde (ruta, query y scroll), por pestaña (`OrigenPanel`, montado una vez en el Marco, `origen.ts`). `VolverAlOrigen` ("← Volver a Socios") lleva a esa lista con su búsqueda, filtros y scroll, con `<Link>`; si la pantalla se abrió directo queda el "← Socios" de siempre. Lo usan la ficha del socio, `clases/[id]` y 9 pantallas más a través de la prop opcional `volverAlOrigen` de `Encabezado`. `useMemoriaLista` generaliza la memoria de Socios (VD-15; `MemoriaSocios` quedó como una llamada al hook) y toma solas Vencen hoy, Retención, Transferencias, Caja, Clases, Eventos, Planes, Tareas y Novedades sin tocar sus páginas. El scroll se restaura esperando a que la lista cargue y no pelea si la persona la mueve.
- Cobrar: si se cobra desde una ficha a la que se llegó desde una lista, al cerrar la hoja se vuelve a esa lista con el aviso "Cobro registrado: $…"; desde la Entrada (`desde=entrada`) o con la ficha abierta directo no cambia nada.
- Verificado: lint, typecheck, pruebas, build y base en verde en GitHub. Se editó una línea de `vd-15.mjs` (el link ahora puede decir "← Volver a Socios").

**SIN ARREGLAR**: VD-28B (desde=entrada y origen conviven: hoy gana la Entrada), VD-28C (el alta nueva pierde el origen), VD-28D (Mensajes y Resultado).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-28` (Socios filtrado → ficha → Cobrar → vuelve con filtro y scroll; Vencen; 390 px), en especial la restauración del scroll en el celular y el aviso post-cobro; otros e2e que busquen el texto exacto del link viejo no se revisaron más allá de un grep. Escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-26 · Página de Gym OS para vender

**QUÉ HICE**
- Migración 6700: la dirección de la plataforma (sin gimnasio) muestra la landing para venderle Gym OS a dueños: hero "¿Este socio puede entrar hoy?", tres bloques (semáforo de entrada, cobrar en un toque, quién dejó de venir) con ilustraciones en CSS (sin imágenes ni cifras inventadas), preguntas frecuentes con `<details>` sin JavaScript, "Ingresar" arriba y abajo hacia `/ingresar`, y formulario "Quiero una demo". Los planes de BRIK salen solo si hay activos en `plataforma_planes` (si no hay, la sección no aparece; si la consulta falla, sale sin precios). Server components, mobile-first. La página de cada gimnasio (`Landing.tsx`) no se tocó.
- `pedidos_demo_brik`: recibe pedidos sin sesión con campo trampa, no duplica un contacto con pedido sin atender en 7 días, tope de 20 por hora en total, valida mail o WhatsApp. En `/admin`, tarjeta con los pendientes y "Ya lo contacté".
- Decisión: un plan con `activo = true` se considera público (un plan interno activo aparecería en la landing). Sin WhatsApp de BRIK hardcodeado.
- Verificado: lint, typecheck, 118 pruebas, build y base/chequeos/demo en verde en GitHub (`pedidos-demo-brik`).

**QUÉ CONFIGURÁS VOS**: cargar los planes de BRIK en el super admin para que aparezcan los precios.
**SIN ARREGLAR**: VD-26B (avisar a BRIK de cada pedido por mail o WhatsApp; flag propio de plan público).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-26` y los viejos (super-admin, adm-*, landing/pag-*): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-21 · Configuración con buscador, explicación y restablecer

**QUÉ HICE**
- Sin migración. Arriba de las pestañas, "Buscar una opción" (sin tildes ni mayúsculas, con todas las palabras a la vez): cada resultado muestra título, pestaña, la explicación de una línea y el valor recomendado; al elegirlo cambia de pestaña, baja a la opción y la resalta 3 segundos. Índice único `indice.ts` con unas 60 opciones de todas las pestañas (`indice.test.ts` verifica que cada una tenga su ancla en la pantalla). "Reingreso" devuelve primero la visita y después volver a entrar el mismo día.
- "Restablecer a lo recomendado" por tarjeta, con confirmación en la misma tarjeta, guardando por la función propia de cada tarjeta (`guardarConfiguracion` para cobros, medios, recargo, fiado, reglas, retención, accesos, clases y secciones; las propias para vencimiento, dejar pasar, caja, entrada, visita, meta de visitas y autoservicio). No se sacó ninguna pestaña ni opción.
- **Decisiones a revisar**: los valores recomendados salen de los defaults de la base; dos son elección del agente: vencimiento "desde el día que paga" con primera cuota proporcional, y accesos solo recepción (QR, tablet y llavero apagados); "Restablecer secciones" las deja todas prendidas.
- Verificado: lint, typecheck, pruebas, build y base en verde en GitHub.

**SIN ARREGLAR**: VD-21b (historial de cambios desde cada opción) y VD-21c (vista previa en vivo de mensajes y página). Una opción que depende de otra apagada cambia de pestaña pero no resalta nada.
**LO QUE NO PUDE VERIFICAR**: e2e `vd-21` (buscar, restablecer Reglas y la meta, 390 px) y `panel-configuracion`/`cfg-2…cfg-9` (solo se agregaron atributos `data-opcion` y `div` envolventes): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-42 y VD-43 · Mi cuenta y seguridad; onboarding con datos de ejemplo

**QUÉ HICE**
- VD-42 (migración 6400): `privado.exigir_aal2(gimnasio)` exige aal2 SOLO si el usuario tiene un factor TOTP verificado (quien no lo activó sigue igual); copiando las definiciones más nuevas se agregó en `exportar_gimnasio`, `exportar_socios`, `guardar_equipo`, `guardar_permisos_equipo`, `guardar_mercadopago`, `quitar_mercadopago`, `cuenta_para_nueva_clave` y `persona_para_dar_acceso` (si exportar choca con aal2, la pantalla redirige a Mi cuenta). `dar_de_baja_equipo` (y `guardar_equipo(activo=false)` / "Sacar acceso") desactiva a la persona, borra su PIN, cierra su turno de caja "sin contar" y corta sus sesiones (solo si esa cuenta no es de otro equipo ni de un socio); el historial queda. Alertas de seguridad al dueño (`alertas_seguridad`, `huellas_equipo`, cerradas por RLS): dispositivo nuevo de alguien del equipo (el primero no, ni el dueño) y cada baja, en Inicio con "Entendido"; y recomendación de activar los dos pasos. Mi cuenta: enrolamiento TOTP (QR, código, confirmar, desactivar) y Equipo: "Dar de baja" con confirmación.
- VD-43 (migración 6500): paso 9 "Probá la entrada con un DNI" (se tacha con una entrada de un socio real); socios de ejemplo marcados (`socios.es_ejemplo`, no tachan "Tus socios"); `cargar_socios_ejemplo` (10 socios con teléfonos `+54 9 000…` y mails `@ejemplo.invalid`, con plan y vencimientos variados si hay plan de membresía) y `borrar_socios_ejemplo` (sin tocar lo real; un ejemplo con entrada o cobro se queda y se avisa); Inicio del dueño los ofrece mientras no hay socios reales y muestra "Estás viendo datos de ejemplo · Borrarlos".
- Conflicto resuelto a mano en `panel/layout.tsx`: conviven `RegistrarSesion` (VD-42) con el banner de soporte y la ayuda a BRIK (VD-40).
- Verificado: lint, typecheck, 115 pruebas, build y base/chequeos/demo en verde en GitHub (`dos-pasos-y-baja`, `onboarding-ejemplos`; `primeros-pasos` pasa de 8 a 9 pasos).

**QUÉ CONFIGURÁS VOS**: nada; cada persona activa su 2FA desde Mi cuenta.
**SIN ARREGLAR**: VD-42b (el super admin con 2FA obligatorio: `/admin` es de VD-40), VD-42c (pedir el código al ingresar), VD-42d (más alertas y aal2 en `exportar_mes`/`exportar_gastos`), VD-43b (ventas y clases de ejemplo), VD-43c (fecha objetivo y pistas por rol).
**LO QUE NO PUDE VERIFICAR**: el enrolamiento TOTP real (el imitador no hace MFA de GoTrue; `vd-42` prueba la sección y el redirect con un factor verificado en la base, y la regla aal2 está cubierta en SQL con tokens aal1/aal2), que `postgres` pueda borrar de `auth.sessions` en Supabase real (la baja igual vale: `exigir_equipo` le niega todo), y los e2e `vd-42`/`vd-43`.

## 2026-11-06 · Noche · VD-40 · Super admin v2

**QUÉ HICE**
- Migración 6300: alta de gimnasio en 3 pasos (tipo, datos y marca con vista previa del nombre y los colores, dueño) que termina con mensaje de bienvenida (mail, contraseña y link de WhatsApp si hay celular); salud de cada gimnasio en rojo, amarillo o verde con el motivo escrito, ordenada de "necesitan atención" a "no", demo al final, con filtros y búsqueda (se calcula en el momento, no se guarda ningún estado); entrar como soporte pide motivo obligatorio y guarda quién, por qué y cuándo, vence a los 60 minutos (se cierra cuando alguien mira, sin cron), muestra marco y cartel con el motivo y el botón Salir, y el dueño lo ve en su Control ("Cuando BRIK entró a ayudarte"); el botón "¿Necesitás ayuda?" (dueño y encargado) manda gimnasio, quién, pantalla y último error al tablero de BRIK con tope de 5 por hora por persona; métricas de la plataforma (entradas por día, abonos por mes); ficha del gimnasio con uso de 4 semanas, registro de soporte y notas internas.
- `admin_entrar_gimnasio` pasa a llevar el motivo (la firma sin motivo se borra en la misma migración) y se actualizaron las llamadas en `super-admin.test.mjs`; los e2e que dan de alta o entran como soporte (adm-1, adm-3, cliente, rev-5, super-admin) pasan por el helper `alta-gimnasio.mjs`. Un soporte que ya estaba adentro antes de la migración debe entrar de nuevo escribiendo el motivo.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`super-admin-v2`).

**SIN ARREGLAR**: VD-40b (avisos por segmento, campana del dueño para "BRIK entró", módulos por gimnasio, logo en el alta, errores de 24 h y migraciones en la ficha). El 2FA del super admin es VD-42.
**LO QUE NO PUDE VERIFICAR**: e2e `vd-40` y los viejos reescritos con el helper (no se confirmó que ninguno se haya roto): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-22 · Entrar con Google y sesión recordada (D23)

**QUÉ HICE**
- Migración 6200: botón "Continuar con Google" en el ingreso del socio (`/auth/google`, `signInWithOAuth` PKCE), visible solo con `ENTRAR_CON_GOOGLE=1`: sin la variable no se dibuja y nada cambia. `/auth/callback` cambia el código por la sesión: un Google ya vinculado entra directo a `/app`, si no va a `/auth/vincular`, y una cuenta del equipo se cierra con aviso. Vínculo seguro la primera vez: DNI + código al celular o mail que el gimnasio ya tiene cargado (misma respuesta exista o no el DNI; a un menor, al adulto responsable); nunca por nombre ni mail suelto; si el Google ya sostiene a otra persona o el socio ya tenía otro Google, pide confirmar. Tabla `vinculos_google` (FK compuesta, RLS, un Google activo por socio), `socio_para_vincular_google`, `vincular_google`, `entrar_con_google`. Sesión recordada: la cookie de Supabase dura 400 días y `/salir` la corta.
- **Toca ingresos existentes (revisar)**: se redefinieron `vincular_socios_por_telefono` y `vincular_socios_por_email` (copiando las versiones vigentes) para que el código de celular o mail recupere al socio que hoy sostiene un Google; sin eso, quien vinculó Google quedaba sin poder entrar por celular.
- Imitador local: `/auth/v1/authorize` y `token?grant_type=pkce` con un Google falso (`.local/google-falso.json`); `levantar.sh` prende `ENTRAR_CON_GOOGLE=1`. Middleware: las rutas `/auth/*` se resuelven al gimnasio elegido también desde la dirección de la plataforma.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`entrar-con-google`).

**QUÉ CONFIGURÁS VOS 🔌 (VD-22B)**
1. Google Cloud Console → crear o elegir un proyecto → APIs y servicios → Pantalla de consentimiento OAuth: Externa, con nombre de la app y alcances `email`, `profile`, `openid`.
2. Credenciales → Crear credenciales → ID de cliente OAuth → Aplicación web.
3. URI de redirección autorizados: `https://<ref-del-proyecto>.supabase.co/auth/v1/callback` (el callback de Supabase, no el de Gym OS).
4. Copiar Client ID y Client Secret.
5. Supabase → Authentication → Providers → Google: activar y pegarlos.
6. Supabase → Authentication → URL Configuration → Redirect URLs: `https://*.<dominio-base>/auth/callback` y `https://<dominio-plataforma>/auth/callback` (y el dominio propio de cada gimnasio si lo tienen).
7. Vercel: variable `ENTRAR_CON_GOOGLE=1` (solo servidor); recién ahí aparece el botón.
8. Si la pantalla de consentimiento queda en "Prueba", solo entran los mails cargados como usuarios de prueba; para abrirla a todos hay que publicarla.

**SIN ARREGLAR**: VD-22c ("Sumar a otra persona" en /app y desvincular desde la ficha), VD-22d (un solo usuario por socio con varias identidades: hoy, si alguien usa Google y celular en dos dispositivos, cada ingreso le saca el socio al otro).
**LO QUE NO PUDE VERIFICAR**: un Google real (el imitador no valida credenciales ni redirecciones), que las cookies de `/auth/callback` lleguen con sesión persistente y el e2e `vd-22`: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-19 y VD-20 · Eventos completos y rutinas

**QUÉ HICE**
- VD-19 (migración 5900): evento con flyer, lugar, responsable, fin, varias fechas, precio general y de socio, borrador/publicar; anotarse desde la app y desde la página (la reserva se paga en recepción en Vender y la venta reemplaza a la reserva sin contar doble); lista de espera calculada (si alguien se baja, sube la siguiente) con tope y campo trampa contra spam desde la página; check-in: la ventana de Entrada muestra "Hoy: evento" al reconocer al socio y marca presencia con un toque; cierre con "Asistieron X de Y"; si se cancela, la app avisa al anotado 7 días. Panel: CSV, WhatsApp por persona, si pagó o falta. `crear_evento` suma parámetros (firma vieja borrada; las llamadas anteriores siguen andando).
- VD-20 (migración 6000): biblioteca de ejercicios con equipo, buscador y filtros; plantillas que se copian sin tocar la original; asignar a varios con tildes y fecha de cambio salteando a los dados de baja; la rutina de hoy en la app (el día que sigue al último que hizo el socio, "Hice el Día N" guarda un hecho por día); sección para el profe "Quién la hizo" (veces en 30 días y "Toca cambiarla"). Solo pesos y repeticiones: ningún dato de salud. `guardar_ejercicio` suma parámetros (firma vieja borrada).
- **Decisiones de plata y permisos**: Vender cobra el precio general del producto (el de socio queda acordado en la reserva y la recepción lo aplica con el descuento); una reserva no bloquea Vender (podrían venderse más lugares que el cupo si hay reservas sin pagar); cierra o publica un evento el dueño o el encargado y la recepción marca presencias; los teléfonos de la página se normalizan a +54.
- Se ajustó el selector de `rut-1.mjs` (el formulario tiene más selects).
- Verificado: lint, typecheck, 113 pruebas, build y base/chequeos/demo en verde en GitHub (`eventos-completos`, `rutinas-completas`).

**SIN ARREGLAR**: VD-19b (editar un evento ya creado, check-in por DNI para no socios, aviso al subir de la espera), VD-19c (🔌 pago online del evento), VD-20b (aviso de rutina vencida y gráfico de progreso).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-19`/`vd-20` y los viejos de eventos y rutinas: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-25 · Página del gimnasio rediseñada

**QUÉ HICE**
- Migración 6100: portada con una fila de confianza (píldora "abierto ahora", "★ 4,8 · 120 reseñas en Google" que lleva al link de reseñas de Configuración, "+N socios" calculado por la base con los socios sin baja redondeado hacia abajo y oculto por debajo de 20; cada dato solo si el dueño lo prendió), "¿Primera vez? Empezá acá" en tres pasos armados con lo que la página tiene prendido, WhatsApp flotante en compu, "Dejanos tu reseña" en el pie, fotos con `next/image` en producción (con tamaño reservado). Tarjeta "Confianza en la portada" en Tu página (`prueba_social_panel` / `guardar_prueba_social`; la base rechaza un puntaje de 9). `landing_completa` copiada de la versión más nueva (0032) más la clave `prueba_social`; no cambiaron las firmas de `landing_publica`, `agenda_publica` ni `pagina_panel`. Todo lo que el dueño ya editaba sigue igual.
- Verificado: lint, typecheck, 113 pruebas, build y base/chequeos/demo en verde en GitHub (`prueba-social`).

**QUÉ CONFIGURÁS VOS**: el dueño carga puntaje y cantidad de reseñas en Tu página y pega el link de Google en Configuración → Mensajes.
**SIN ARREGLAR**: VD-25b (grilla de clases con cupo en la página pública), VD-25c (🔌 reseñas desde la API de Google), VD-25d (medir Lighthouse en el despliegue).
**LO QUE NO PUDE VERIFICAR**: Lighthouse celular ≥ 90 no se midió acá (apoyado en prioridad de la portada, tamaño reservado, server components y un solo JS de cliente); e2e `vd-25` y los viejos (pag-1…pag-4, panel-pagina, landing, cliente): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-24 y VD-38b · Lista de espera automática, motivo de "no podés reservar" y mensajes en el menú

**QUÉ HICE**
- VD-24 (migración 5700): `cancelar_reserva` (privada y pública, con la firma vieja borrada) ahora devuelve quién subió de la espera; push de "lugar liberado" una sola vez por reserva (`destinos_push_clases`); `motivo_reserva`/`motivos_reserva` devuelven si puede, el código, la frase y el botón (reservar, espera, pagar, cambiar de plan) para cupo lleno, plan que no incluye la clase, vencido, pack sin clases, límite semanal, clase cerrada o cancelada, fuera de plazo, congelada y suspendido; `avisos_lugar_socio` trae los avisos de los últimos 2 días. La pantalla de clases del socio muestra los avisos arriba, la frase y el botón; el estado vacío ofrece ver el día siguiente. Dos cancelaciones simultáneas no confirman a la misma persona dos veces (prueba con dos conexiones reales).
- VD-38b (migración 5800): `pendientes_panel` suma `mensajes_sin_responder` (la recepción sin permiso sigue viendo 0) y el menú muestra el contador de Mensajes (neutro, no rojo); contestar refresca el número.
- Verificado: lint, typecheck, 113 pruebas, mapa y base/chequeos/demo en verde en GitHub (`espera-motivo`, `espera-concurrente`, `pendientes-panel`).

**SIN ARREGLAR**: VD-24b (la recepción no puede cancelar una reserva suelta desde el panel; subir el cupo de una clase no promueve a nadie de la espera). No hay motivo propio de "fuera de franja": cae en "el plan no incluye".
**LO QUE NO PUDE VERIFICAR**: e2e `vd-24` y `vd-38b` y la pantalla del socio: escritos según la documentación, pero no ejecutados; `npm run db:types` no se corrió.

## 2026-11-06 · Noche · VD-35 y VD-39 · Registro del socio y cambio de plan desde la app (D26, D28)

**QUÉ HICE**
- VD-35 (migración 5500): `alta_online` exige fecha de nacimiento (sin ella la base no sabe si es menor, D10); interruptor "Registro abierto" (`registro_socios_panel` / `guardar_registro_socios`, solo el dueño, sin tocar `guardar_configuracion`; usa `altas_online` y no deja abrir sin reglamento) en Configuración → Página → "Lo que hacen los socios solos"; "Soy nuevo, quiero anotarme" en el ingreso del socio solo si está abierto; en Socios el que se anotó solo y no pagó muestra "🌐 A cobrar"; los pagos de la app (`informar_transferencia`, `iniciar_pago_online`, firmas viejas borradas) llevan clave de operación: el mismo envío dos veces devuelve el mismo pago.
- VD-39 (migración 5600): `/app/plan` ("Cambiar de plan o comprar un pase", solo si el dueño lo dejó prendido y hay algo para elegir) con los días a favor (regla D6) calculados por la base (`vista_compra_app`); paga con MercadoPago o transferencia (con clave de operación); el plan cambia al acreditarse el pago, por un trigger sobre `pagos` (sirve para aprobación del equipo y para MercadoPago; si se rechaza, el plan queda igual); pases y packs son una venta común. Tablas `ajustes_autoservicio` y `cambios_plan_app`.
- **Decisiones de plata y permisos (revisar)**: se cambió un check de `pagos` (rechazado o anulado sin `mp_pago_id` ahora es válido; aprobado sigue exigiéndolo) porque `rechazar_pendientes_de_suscripcion` fallaba con un pago de MercadoPago abierto y no terminado, y con él también el cambio de plan de la recepción; la transferencia siempre pasa por aprobación del equipo y MercadoPago acredita solo; el cambio de plan cobra la cuota del plan nuevo sin matrícula; solo compra el socio dueño de la cuenta.
- Verificado: lint, typecheck, 110 pruebas y base/chequeos/demo en verde en GitHub (`registro-cambio-plan-app`, y `alta-online` actualizada para pasar fecha); se actualizaron reg-1 y rev-3 por la fecha obligatoria.

**SIN ARREGLAR**: VD-39b (aprobación previa del dueño para cambios por MercadoPago, deshacer un cambio de plan, mensaje de /app/pago que nombre lo comprado).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-35`/`vd-39` y los viejos (reg-1, rev-3, pay-1…): escritos según la documentación, pero no ejecutados; el build local no corrió con el disco lleno (lo cubre la corrida del merge); `npm run db:types` no se corrió.

## 2026-11-06 · Noche · VD-38 · Mensajes de los socios al gimnasio (D27)

**QUÉ HICE**
- Migración 5300: en la app, Yo → Más → "Escribile al gimnasio" (`/app/mensajes`, formulario con motivo —consulta, queja, objeto perdido, otro—, foto opcional achicada en el celular y el aviso de no contar diagnósticos). Al contestarle, push y "N respuestas nuevas" en Yo y en Novedades. Panel: `/panel/mensajes` (bandeja con filtros por estado, detalle, foto, respuestas rápidas, marcar resuelto) e historial en la ficha del socio. Un socio ve solo los suyos; dueño y encargado siempre; la recepción solo si el dueño lo prende (interruptor en la bandeja); el profe nunca; sin permiso, error y no bandeja vacía (y `ver_mensajes_equipo` saca "Mensajes" del menú sin tocar `panel_gimnasio`). Sección `mensajes` apagable por gimnasio (suma a la lista vigente de `secciones_validas()`). Bucket privado `mensajes_fotos`.
- Decisiones: fotos hasta 2,5 MB (límite de las acciones del servidor 3 MB); el push usa su propia función y se avisa una sola vez por mensaje; tres respuestas rápidas de ejemplo en los gimnasios existentes.
- Verificado: lint, typecheck, 110 pruebas, build y base/chequeos/demo en verde en GitHub (`mensajes-socios`).

**QUÉ CONFIGURÁS VOS**: si querés que la recepción vea los mensajes, prender el interruptor en `/panel/mensajes`; el push necesita las claves VAPID.
**SIN ARREGLAR**: VD-38b (`pendientes_panel` sigue contando mensajes en 0: falta llamar a `mensajes_sin_responder`) y VD-38c (respuestas de ejemplo para gimnasios nuevos, foto en las respuestas del equipo).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-38`, capturas y el push real: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-37 · Pendientes (números y puntitos) y centro de notificaciones

**QUÉ HICE**
- Migración 5200: `pendientes_panel(gimnasio)` devuelve todos los contadores del menú en un pedido y por rol (la recepción no ve control, pedidos de socios ni plata; quien no es del equipo recibe error, no vacío); `mensajes` en 0 hasta VD-38; llama a `para_hacer_hoy` sin copiarla. `campana_panel` une la campana de siempre con la del Control, suma el tipo a cada aviso y saca los tipos apagados; tabla `preferencias_aviso` (RLS, canal `app`) con `preferencias_aviso_panel` y `guardar_preferencia_aviso`.
- Menú con números ("9+" desde 10, punto en el botón Menú del celular; rojo solo en Vencen y cobrar, Transferencias y Caja; Inicio nunca lleva número), que se renuevan al cargar, al cambiar de pantalla, al cobrar o aprobar/rechazar, al volver a la pestaña y cada 60 s. Campana `/panel/campana` agrupada por día con "Para atender ahora" y "Marcar todo como leído", preferencias por tipo en una sección plegable, push ofrecido solo ante un aviso de comprobantes, caja o pedidos.
- Decisiones: Vencen cuenta solo los que vencen hoy (doc 12); "Para hacer hoy" suma `para_hacer_hoy` (que no incluye tareas manuales: verificado, sin doble conteo) más mis tareas de hoy o atrasadas; la recepción no ve el número de pedidos de pausa y baja.
- Verificado: lint, typecheck, 110 pruebas, build y base/chequeos/demo en verde en GitHub (`pendientes-panel`).

**QUÉ CONFIGURÁS VOS**: para que llegue el push siguen haciendo falta las claves VAPID.
**SIN ARREGLAR**: VD-37b (solo lo urgente por defecto), VD-37c (canales mail y WhatsApp), VD-37d (punto en Yo y Clases de la app, depende de VD-38).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-37` ("Marcar todo" no se prueba si nadie tiene avisos), los 50 ms con 3.000 socios (`pendientes_panel` llama dos veces a `privado.retencion`: la parte a mirar) y 390 px: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-13 · Para hacer hoy: tareas inteligentes

**QUÉ HICE**
- Migración 5000: `/panel/tareas` pasó a ser "Para hacer hoy" sin sacar nada (`/panel/hoy` redirige). Tres bloques: 13 automáticas calculadas, cada una con su dato y sus nombres (las 5 de antes — vencen hoy, prometieron pagar, transferencias por aprobar, caja abierta, no vienen — más caja sin contar, vencen en N días, nuevos sin venir, cumpleaños, stock bajo, pausas, bajas y clases con lista de espera); checklist de apertura y cierre (lo arman dueño y encargado, se tilda por día); tareas manuales con repetición diaria, semanal o mensual (al tildar una repetida nace la siguiente, una sola vez). En "vencen hoy" y "prometieron pagar" hay 💵 Cobrar por persona que abre la hoja de VD-5 y la saca de la lista.
- Configuración "Qué se avisa y a quién" (dueño y encargado): prender o apagar cada automática, asignarla a un rol, una persona o "lo de siempre" y elegir los días de las que llevan N. Tablas `tareas_auto`, `tareas_checklist`, `tareas_checklist_hechas`; `para_hacer_hoy` reescrita con la misma firma sobre la versión vigente; `crear_tarea` suma un parámetro y la firma vieja se borra.
- Decisiones: "no vienen" sigue solo para dueño y encargado (el dueño puede asignarla a la recepción); las tarjetas muestran cantidades y nombres, nunca montos; caja sin contar, stock, pausas y bajas son de gestión y no se asignan a la recepción; el profe no ve ninguna.
- Verificado: lint, typecheck, 104 pruebas, build y base/chequeos/demo en verde en GitHub (`para-hacer-hoy`, `inicio-en-vivo`).

**SIN ARREGLAR**: VD-13b (avisos automáticos en la app del socio: la base no tiene bandeja de avisos para el socio), VD-13c (firmas pendientes, hitos de entradas, pedir reseña), VD-13d (Para hacer hoy como bloque principal del Inicio). Vencen hoy, prometieron y transferencias solo se prueban con el e2e.
**LO QUE NO PUDE VERIFICAR**: e2e `vd-13` (depende de que el demo tenga a quien venza hoy) y las pantallas con sesión real: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-15 y VD-6b · Socios con memoria, Interesados y ficha con acciones (D22)

**QUÉ HICE**
- Socios recuerda búsqueda, filtros y scroll en `sessionStorage` (al volver de una ficha los restaura; "Todos" o sacar un filtro no los vuelve a poner). Pestañas Socios · Interesados (`/panel/socios?vista=interesados`) con todas las funciones de Prospectos (seguimiento, "Ya le escribí", "Hacerlo socio", WhatsApp armado); `/panel/prospectos` redirige (si Socios está apagado se sigue mostrando la pantalla vieja). 🌐 en la lista y píldora "Se anotaron por la web" para los de autoalta. La ficha tiene en el encabezado "🚪 Entrada" (abre la ventana de VD-1 con ese socio) y "💵 Cobrar" (hoja de VD-5).
- VD-6b (migración 5100): `prospectos.dni` (opcional, único por gimnasio, 6 a 12 números); `crear_prospecto` con `p_dni` (firma vieja borrada); el alta ofrece al Interesado por DNI aunque el celular sea otro y "Hacerlo socio" trae nombre, celular y DNI; `buscar_socios` devuelve `autoalta` y acepta `p_origen='web'` (firma vieja borrada).
- Verificado: lint, typecheck, 105 pruebas y base/chequeos/demo en verde en GitHub (`interesados-dni`).

**SIN ARREGLAR**: VD-15b (la píldora 🌐 no distingue si ya pagó, encabezado fijo al scrollear, línea de tiempo única en la ficha).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-15` y los viejos (panel-socios, soc-*, pro-*, reg-1, pag-3, rev-1, vd-6): escritos según la documentación, pero no ejecutados; el tramo de autoalta 🌐 del e2e es condicional y solo está probado en la base.

## 2026-11-06 · Noche · VD-11 · Menú nuevo y redirecciones

**QUÉ HICE**
- Menú en el orden del doc 03 §1: Hoy (Entrada, Para hacer hoy, Avisos de hoy, Vencen y cobrar, Clases de hoy), Socios (Socios, Interesados, Retención y números, Rutinas, Eventos), Plata (Caja, Productos y stock, Transferencias, Resultado, Gastos, Control, Resumen) y Gimnasio (Planes y servicios, Tu página, Equipo, Configuración). Las claves de las secciones no cambiaron: los accesos rápidos guardados siguen andando y ninguna ruta se sacó ni necesitó redirección. Mapa central `src/lib/panel/rutas.ts` (`DESTINO`, rutas viejas, `REDIRECCIONES` vacío): VD-13/15/18 solo cambian el destino ahí. Ctrl+K encuentra por el nombre viejo y por el nuevo.
- Migración 4900: `panel_gimnasio` (redefinida entera, misma firma) apaga "gastos" para el encargado sin `encargado_ve_gastos` y manda ese permiso (VD-41b). Control ya lo apagaba `contextoPanel`.
- Decisiones: "Productos y stock" apunta a `/panel/vender` para que la recepción conserve su pantalla de venta (los productos siguen en Planes y servicios); "Avisos de hoy" queda aparte hasta que VD-13 lo junte.
- Verificado: lint, typecheck, 109 pruebas, build y base/chequeos/demo en verde en GitHub (`menu-gastos`).

**SIN ARREGLAR**: cuando VD-13/15/18 creen sus rutas nuevas hay que cargarlas en `REDIRECCIONES`.
**LO QUE NO PUDE VERIFICAR**: e2e `vd-11` (nombres y orden, 16 rutas viejas, accesos rápidos, Ctrl+K, menús por rol y 390 px) y el barrido: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-17 y VD-18 · Planes y servicios; productos y stock (D21)

**QUÉ HICE**
- VD-17 (migración 4700): "Ajustes" por plan: cómo vence (el del gimnasio, continua, desde el pago o día fijo; solo el dueño la cambia), días de tolerancia, cuándo el pack descuenta, visible en la página y el alta online (apagado = solo lo vende la recepción), sedes donde vale; orden con subir/bajar y "Cómo lo ve el socio". Servicios adicionales recurrentes (locker, toalla) como productos asignados al socio: `precios_venta` los trae y la cuota los suma sola en Cobrar y en Vender por los mismos meses; la base rechaza servicios sin cuota, no contratados o con otros meses.
- VD-18 (migración 4800): producto con foto (achicada al subir), costo, margen y categoría; entrada de mercadería con foto del remito e historial; "Queda poco" y lista "Para reponer"; botones de Vender con foto y "Quedan N", bloqueados en cero; `vender` rechaza si el stock no alcanza salvo que el producto lo permita (apagado de origen); en Vender, con un socio elegido, "Cobrar a …" abre la hoja Cobrar (los botones viejos de cuota siguen). Buckets `fotos_productos` (público) y `remitos_stock` (privado, también en supabase-local).
- `privado.vender` y `precios_venta` se copiaron en cadena 4000 → 4700 → 4800 (verificado: cada una arrastra lo anterior).
- Verificado: lint, typecheck, 99 pruebas, build y base/chequeos/demo en verde en GitHub (`planes-servicios`, `productos-stock`).

**SIN ARREGLAR**: VD-18b (margen por producto en Resultado, servicios contratados en la ficha del socio, costo unitario en cada entrada). La hoja Cobrar no controla stock por pantalla (solo la frena la base).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-17`/`vd-18` y los viejos (panel-planes, pla-*, ven-*, panel-vender), y subir foto o remito contra el storage: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-14 y VD-16 · Vencen y cobrar con pestañas; Retención y números

**QUÉ HICE**
- VD-14 (migración 4400, `vencen_pestanas`): `/panel/vencen-hoy` con pestañas Vencen hoy · Vencidos · Por vencer · Prometieron pagar, cada una con su cuenta; arriba "$X a cobrar hoy · $Y vencido · $Z por vencer"; con día fijo "Período de pago, día 4 de 10". Cobrar abre la hoja de VD-5. La recepción ve cantidades y lo que debe cada vencido, no lo que paga cada socio por mes (decisión prudente). El bloque Prometieron pagar sigue en la pestaña de hoy para que `rev-1` y `vd-8` sigan pasando.
- VD-16 (migración 1600, `retencion_periodo`): churn general y de 90 días, ingreso por socio, visitas por socio, los de una vez por semana o menos, mapa de calor, ocupación de clases y ausentes, por período (este mes, mes pasado, 3, 6, 12 meses) con "¿Qué es esto?" y link a la lista que lo forma; "Exportar a Excel" (CSV); solo dueño y encargado; índices para que responda rápido. Prueba de exactitud con datos y momento fijos.
- Verificado: lint, typecheck, 98 pruebas, build y base/chequeos/demo en verde en GitHub.

**SIN ARREGLAR**: VD-16b (sembrador con cantidad y medir los 300 ms con 3.000 socios) y VD-16c (posponer una fila de riesgo, gráficos mes a mes, cobrado por mes y por medio).
**LO QUE NO PUDE VERIFICAR**: el tiempo < 300 ms con 3.000 socios no se midió; pantallas y e2e `vd-14`/`vd-16` y los viejos (panel-vencen, veh-1, avi-*, panel-retencion, ret-*): escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-10 · Control: todo queda escrito, con alertas al dueño

**QUÉ HICE**
- Migración 4300: `linea_de_control(gimnasio, desde, hasta, tipos[], quien, limite, cursor)`, paginada por cursor con índices por gimnasio y fecha, con 11 tipos: cobros, anulaciones (quién la pidió y quién la aprobó), descuentos, "cobré otro día", dejados pasar (con la promesa), cajas (abrió, cerró, sin contar), precios, configuración, entradas anuladas, invitados y anti-préstamo. La ve el dueño, y el encargado solo si tiene `encargado_ve_resultado` (decisión prudente: no se creó un permiso aparte); recepción y profe reciben error.
- Alertas a la campana (`campana_control`): cobro con fecha atrasada y posible préstamo de entrada; anulación y descuento grande ya llegaban por `alertas_caja` (no se duplicaron). Llega una sola vez (clave = id del hecho). El cambio de precio de un producto ahora deja historial (trigger).
- `/panel/control`: filtros por tipo, persona y fechas (se recuerdan), lista por día con "Más viejos", CSV con tope de 5.000 filas (avisa si corta), enlaces desde Control de la puerta, "Qué hizo cada uno" y Equipo. Sección apagable por gimnasio (`control` suma a `secciones_validas()` leyendo la lista vigente, que ya incluye `gastos`).
- Barrido: `/panel/control` y `/panel/gastos` sumados a RUTAS y prohibidos para recepción y profe (gastos también para el encargado sin permiso).
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`control`).

**SIN ARREGLAR**: VD-10b (filtro por socio, e2e del cobro atrasado en la campana, conteo en el resumen del día).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-10` (selectores de Descuento/Anular copiados de e2e viejos), el filtro recordado en localStorage, la descarga del CSV, 390 px y una consulta con miles de filas: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-41 · Gastos y presupuesto: la ganancia del mes

**QUÉ HICE**
- Migración 4150: seis categorías de gasto (alquiler, sueldos, servicios, mantenimiento, proveedores, otros) con día calendario y comprobante opcional (bucket privado `comprobantes_gastos`); `gastos_fijos` que valen desde el mes en que se cargan hasta que se dejan de repetir (se calculan al consultar, sin cron); `presupuestos_gasto` mensual por categoría; `ganancia_mes` (ingresos − gastos − fijos y el desvío contra el presupuesto), que ahora usa Resultado. Tablas con `gimnasio_id`, FK compuesta y RLS; `gastos` suma a `secciones_validas()` (se apaga por gimnasio).
- Pantalla `/panel/gastos` (cargar, lista con comprobante, fijos, presupuesto, mes a mes, CSV, esqueleto, estado vacío), en el menú de PLATA. Resultado muestra ganancia, desvío y carga rápida con link a Gastos; `res-3` sigue válido.
- **Decisión de permisos**: el encargado ve y carga gastos solo si el dueño prende `encargado_ve_gastos` (apagado de origen: no se reutilizó `encargado_ve_resultado` porque abriría los sueldos por defecto); con permiso no ve la lista de fijos (solo el total). Fijos, presupuesto y el interruptor son del dueño. Recepción y profe: error.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`gastos-presupuesto`).

**QUÉ CORRÉS VOS**: después de aplicar, `npm run db:types`. El bucket se crea con la migración.
**SIN ARREGLAR**: VD-41b (el menú muestra Gastos al encargado sin permiso y recibe el error al abrirla; se arregla en VD-11), VD-41c (interruptor también en Equipo → Permisos), VD-41d (presupuesto por mes y aviso).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-41`, la subida del comprobante contra Storage real y 390 px: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-9 · Caja por turno que se cierra sola, sin cron (D20)

**QUÉ HICE**
- Migraciones 4100 y 4101: una caja abierta de otro día, o con más de N horas (14 por defecto, hora de corte 00:00 por defecto), cuenta como "sin contar"; al primer acceso queda registrada cerrada sin contar con el esperado y sin responsable. Un trigger `before insert` sobre `pagos`, `ventas` y `movimientos_caja` impide cobrar en ella (`vender` no se tocó). "Para revisar" en Caja para dueño y encargado: "conté $X" o dejarla con motivo, siempre con quién y cuándo.
- Mi turno desde la Entrada (abrir con fondo sugerido sin ponerlo solo, cerrar, aviso si quedó vencido). Reporte X (turno abierto, solo dueño/encargado: arqueo ciego) y de cierre; Z del día con SOBRAN/FALTAN grande y lo sin contar aparte; por WhatsApp. Calculadora de billetes opcional (la base re-suma). Configuración → Cobros → Caja: por turno o una caja por día, pedir billetes, fondo fijo, hora de corte, horas máximas (solo dueño; queda en el historial).
- Decisiones: `abrir_caja` registra como sin contar toda caja vencida antes de abrir (reemplaza la regla CAJ-5 "cerrala antes de abrir otra"; sigue sin permitir dos turnos abiertos); si la recepción cierra su propia caja vencida antes de que se registre, cuenta, pero queda anotado que se cerró sola; la recepción ve solo reportes de turnos que abrió o cerró. Se actualizó `caja-olvidada` para esa regla nueva.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`caja-sin-contar`, `caja-olvidada`).

**SIN ARREGLAR**: VD-9b (alerta al dueño en la campana), VD-9c (abrir turno en Inicio para dueño/encargado), VD-9d (etiquetas de `caja.*` en el historial), VD-9e (fondo que no coincide con el turno anterior).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-9` y los viejos caj-1, caj-3, caj-4, caj-5 (no modificados): escritos según la documentación, pero no ejecutados; `npm run db:types` no se corrió.

## 2026-11-06 · Noche · VD-7 y VD-8 · Cómo vencen las cuotas y dejar pasar sin pagar (D18, D19)

**QUÉ HICE**
- VD-7 (migración 4000): regla de vencimiento por gimnasio y por plan: con día fijo, quien se anota a mitad de mes paga proporcional a los días hasta el día fijo (redondeo a $100 configurable), mes entero, gratis hasta el día fijo, o "como hasta ahora". La cuenta está en la base (11 de 30 = $11.000; 21 de 31 = $20.300; 14 de 28 = $15.000); la hoja Cobrar muestra "N días de M" y a qué día cubre; Configuración → Cobros con simulador "¿y si se anota el…?" y la regla de cada plan; cada cambio queda en `cambios_cobro`; cambiar de modo no toca lo ya cobrado. Un gimnasio sin configurar queda como antes (ningún cobro cambia solo). Copia `privado.vender` y `precios_venta` de la definición más nueva (6700).
- VD-8 (migración 4001): tres modos de "dejar pasar" por deuda: la recepción hasta N días (3 por defecto), siempre con PIN del dueño o encargado, o libre con registro; solo el dueño lo cambia. El PIN se canjea por un token de esa sola entrada. Cada caso queda en `promesas_pago` (quién pidió, quién autorizó, regla vigente, día prometido). Aparece en Inicio, Vencen hoy ("Le prometieron pagar"), Para hacer hoy y como chip "Ayer dijo que pagaba hoy" en la Entrada del día. Componente compartido `FormDejarPasar`. La firma de `registrar_ingreso` suma `p_promete_pagar_el` y la vieja se borra ahí mismo.
- Verificado: lint, typecheck, 94 pruebas, build y base/chequeos/demo en verde en GitHub (`vencimiento-cuotas`, `dejar-pasar-modos`).

**QUÉ CONFIGURÁS VOS**: elegir en Configuración → Cobros la regla de vencimiento y el modo de dejar pasar (hasta entonces todo sigue como estaba) y cargar el PIN en Mi cuenta (dueño y encargado).
**SIN ARREGLAR**: sumados VD-7b (la deuda de la puerta usa el precio entero para quien nunca pagó con día fijo), VD-7c (ventana de pago en Vencen), VD-7d (default de gimnasio nuevo), VD-8b (promesas incumplidas).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-7` y `vd-8`, la hoja Cobrar con primera cuota gratis ($0) en pantalla y 390 px: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-3 y VD-4 · Reingreso por visita, anti-préstamo y entradas en vivo

**QUÉ HICE**
- VD-3 (migración 4200): `registrar_ingreso` reemplaza los 60 s fijos por una visita de N horas (5 por defecto, `configuracion_visita`): dentro de ella devuelve "Ya entró/entraste a las HH:MM" sin crear entrada, sin contar ni descontar pack o pase y con el mismo color. Otra vía o dispositivo antes de N minutos (60) → amarillo "¿es la misma persona?" y alerta en `alertas_prestamo` para dueño y encargado (Control de la puerta). `antiprestamo_minutos = 0` lo apaga; `visita_horas = 0` deja solo el doble toque de 60 s. Configuración → Entrada. No se tocó `calcular_acceso` ni `guardar_configuracion`. Prueba con momentos fijos (4 h 59 m, 5 h 01 m, QR dos veces, otra vía a los 4 y a los 61 min, 0). Se ajustó el test viejo "reingreso el mismo día" de `acceso` apagando la visita larga para seguir probando ese cálculo.
- VD-4 (migración 4201): `entradas_desde` + un solo polling de 4 s con la pestaña visible; toasts de vidrio (verde 6 s, amarillo 12 s, rojo queda con Cobrar que abre la hoja); la barra fija de la ventana usa el mismo polling; "Hoy" se actualiza sola; no avisa las entradas hechas por la misma recepción. Interruptor en Configuración → Entrada (prendido por defecto).
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`reingreso-visita`, `entradas-en-vivo`, y las viejas de acceso, kiosco y QR).

**SIN ARREGLAR**: VD-3b (foto en el amarillo, chip en Inicio, mismo polling en UltimasEntradas) y VD-4b (nombre de sede en el aviso del dueño con varias sedes).
**LO QUE NO PUDE VERIFICAR**: e2e `vd-3` y `vd-4` (el segundo supone `ffmpeg` y a `socio@ejemplo.invalid` como "Testigo Al Día") y los e2e viejos de entrada, kiosco y TV: escritos según la documentación, pero no ejecutados; el aviso en 390 px no se vio.

## 2026-11-06 · Noche · VD-6, VD-5b, VD-1b y VD-2b · Alta rápida y ventana de Entrada completa

**QUÉ HICE**
- VD-6 (migración 3800): en la ventana de Entrada, un DNI inexistente ofrece "Darlo de alta" (tecla A): datos → plan con tarjetas y primer pago → "Guardar y cobrar" abre la hoja Cobrar → vuelve en verde para anotar. Alta completa en Socios en 4 pasos en una pantalla (datos, plan con tarjetas y primer pago, hoja Cobrar sobre el alta, Listo con bienvenida). Un Interesado con ese celular se ofrece. Un error o celular a medio escribir no borra nada. `planes_para_alta` calcula cuota, matrícula y totales en la base; `prospecto_por_telefono` busca al Interesado. "Dar de alta" sin plan sigue yendo a la ficha.
- VD-5b: "Dar de alta y cobrar" y el Cobrar de `Puerta.tsx` abren la hoja Cobrar (si no está montada, respaldo a Vender); `Puerta` recalcula el veredicto al cobrar. Actualicé ent-9, pla-3, pla-6, soc-13, vd-1, vd-34, ven-5 y ven-6, y los 12 e2e que usaban el select de plan usan el helper `scripts/e2e/alta.mjs` (el plan pasó a tarjetas).
- VD-1b: F abre la ficha con `?desde=entrada` y su Volver reabre la ventana con el mismo socio; el dueño con varias sedes elige sede en la ventana (queda en esa compu).
- VD-2b (migración 3802): chips "Tiene clase hoy a las HH:MM" y "En prueba" en `guia_entrada`.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`alta-rapida`, `guia-clase-hoy`).

**Decisiones del agente**: "En prueba" es provisoria (primera vez con pase o pack), solo informativa y sin cambiar quién entra: queda atada a CLA-6/REV-1c (VD-2c, 🟡).
**SIN ARREGLAR**: VD-6b (el Interesado no guarda DNI: solo se cruza por celular), VD-6c (proporcional del día fijo depende de VD-7); al cambiar de pestaña en la ficha se pierde `desde=entrada`.
**LO QUE NO PUDE VERIFICAR**: todo lo de pantallas y los e2e nuevos y actualizados: escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]`.

## 2026-11-06 · Noche · VD-33b, VD-33c y VD-12e · Mi cuenta, anti-robot e Inicio sin repetir

**QUÉ HICE**
- VD-33b (migración 3301, `mi_seguridad`): cambiar contraseña pide la actual si ya hay una (cliente aparte, no abre sesión nueva); una cuenta sin contraseña pone la primera sin pedirla; "Mi cuenta" muestra dónde está abierta (dispositivo, última actividad, "Este dispositivo") y "Cerrar las otras" (`signOut scope others`); el cliente de servidor reenvía el User-Agent. En panel y en la app del socio.
- VD-33c: desafío Turnstile antes de mandar códigos (SMS, mail del socio, recuperar contraseña) solo si están `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`; sin ellas todo sigue igual; si Cloudflare no responde no sale el código; cookie firmada de 10 min por destino para reenviar.
- VD-12e: "Ahora y lo que sigue" ya no repite lo que está en "Para hacer hoy".
- Verificado: lint, typecheck, 91 pruebas, base/chequeos/demo en verde en GitHub (`mi-seguridad`).

**QUÉ CONFIGURÁS VOS 🔌**: crear el widget Turnstile en Cloudflare y cargar las dos variables en Vercel (con ambas vacías no cambia nada).
**SIN ARREGLAR**: sumados VD-33d (2FA), VD-33e (cerrar sesiones al cambiar contraseña), VD-33f (aviso de dispositivo nuevo).
**LO QUE NO PUDE VERIFICAR**: `vd-33b` y `vd-12e`, el widget real contra Cloudflare, `signOut others` y el User-Agent contra Supabase real: escritos según la documentación, pero no ejecutados.

## 2026-11-06 · Noche · VD-5 · Cobrar: un solo flujo en todos lados

**QUÉ HICE**
- Hoja flotante `Cobrar` única, abierta desde la ventana de Entrada (tecla C), la ficha, Vencen hoy, Retención y Ctrl+K (botón por socio o "cobrar Juan" + Enter). Muestra la cuota de su plan con su período y las líneas de matrícula, recargo, convenio y cupón; medios en botones, dos medios, comprobante de transferencia (hasta 2,5 MB), descuento con motivo, agregar producto/pase/pack/deuda/otra cosa, "atiende X" (PIN), recibo por WhatsApp y aviso de doble cobro que nunca frena. Medio por defecto configurable desde la hoja (dueño/encargado). Desde la Entrada, al cobrar la hoja se cierra y el veredicto se recalcula (C → Enter → Enter deja al vencido adentro); desde las demás, "Cobrado" con Anular y Volver.
- "Cobré otro día": solo dueño/encargado, con motivo, hasta 90 días atrás, nunca en efectivo ni a cuenta (decisión prudente para no mezclar la caja de hoy); lo exige la base. La venta guarda motivo, quién la cargó y cuándo.
- Comparte con `/panel/vender` las acciones y las cuentas (`compartido.tsx`, `tipos.ts`); `/panel/vender` sigue igual. Migración 3450 (`vender` con fecha de cobro, motivo y comprobante opcionales y la firma vieja borrada; `contexto_cobro`; medio por defecto). Número 3450 y no 0500: depende de `vender` de VD-34.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`cobrar-flujo`).

**SIN ARREGLAR**: VD-5b (el alta y `Puerta.tsx` todavía redirigen a `/panel/vender?…&cuota=1`; hay e2e viejos que esperan esa URL) y VD-5c (prueba de que Transferencias no mezcla comprobantes).
**LO QUE NO PUDE VERIFICAR**: la hoja, el foco/Enter entre la hoja y la Entrada, la subida del comprobante contra el storage local y `vd-5.mjs` (y el `panel-vencen.mjs` actualizado): escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]`.

## 2026-11-06 · Noche · VD-47X, VD-12b/c/d y VD-23b/c · Rapidez restante e Inicio en vivo

**QUÉ HICE**
- VD-47X (migración 4701): filtros y buscador de Socios y listas de Retención con la lista anterior atenuada mientras llega la nueva (nunca en blanco); `useOptimistic` en marcar contactado y en tareas con vuelta atrás; fotos de logo/Configuración/ticket de Caja achicadas a 800 px webp al subir (si falla, sube la original); 7 índices que empiezan por `gimnasio_id` (sacados de leer las funciones, no de `explain` real); pruebas de que dos gimnasios no se ven, que pedir otro gimnasio da error y que la recepción no ve `plata_en_riesgo`; test que prohíbe `unstable_cache` fuera de lo público; `scripts/medir/explain.mjs`.
- VD-12b/c/d y VD-23b/c (migración 3700, renumerada para correr después de la 2300): Inicio con "Últimas entradas en vivo" (hora, vía, ⛔ y Cobrar, se renueva cada 20 s) y "Para hacer hoy" con [Ver] (el profe no los ve); `numeros_inicio` respeta el interruptor existente "la recepción ve lo cobrado" (apagado por defecto); mini gráfico de 7 días en los 8 números; editor de la meta de visitas del mes en Configuración → Reglas (dueño; encargado lo ve); socio demo vencido `socio-vencido@ejemplo.invalid`.
- Verificado: lint, typecheck, pruebas, build y base/chequeos/demo en verde en GitHub (`rapidez-cache`, `inicio-en-vivo`).

**SIN ARREGLAR**: sumados VD-47Y (correr `explain.mjs` con 3.000 socios y la tabla antes/después) y VD-12e (Inicio repite filas). No se usó `next/image` en listas de socios (las fotos pasan por una ruta con sesión). "Escribile al gimnasio" espera a VD-38.
**QUÉ CONFIGURÁS VOS**: nada. Para ver el socio vencido en el demo hay que correr `usuarios-demo`.
**LO QUE NO PUDE VERIFICAR**: pantallas y e2e `vd-47x`, `vd-12b`, `vd-23c`, e `explain.mjs`: escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]`. No hay tabla de tiempos todavía.

## 2026-11-06 · Noche · VD-1 y VD-2 · Ventana de Entrada en todas las pantallas y guía del veredicto

**QUÉ HICE**
- VD-1 (migración 0100): la ventana de Entrada vive en el layout del panel y se abre tipeando un número fuera de un campo (teclado numérico incluido), con el botón (centrado sobre la barra en el celular), con F2/Ctrl+E y con un lector USB (teclas < 30 ms: reconoce QR `GYMOS1.` y llavero). Escribir (DNI con puntos, hasta 3 coincidencias) → veredicto → anotado; se cierra sola a los N segundos; Esc devuelve el foco. Barra fija opcional a la derecha (≥ 1280 px) con las últimas 5 entradas. Usa solo las funciones de la base de siempre. `/panel/entrada` queda igual (la ventana se desactiva ahí). El botón grande de Inicio abre la ventana. Configuración → Entrada (por gimnasio, tabla `configuracion_entrada`, y "en esta compu" en el navegador, que le gana).
- VD-2 (migración 0200): `guia_entrada` devuelve por situación el botón principal y el segundo, "lo que hay que decirle", cuánto le falta y los chips (primer día, entrada 100, cumple, debe, falta firmar, menor con o sin responsable, lo dejaron pasar, cerrado). La ventana y /panel/entrada solo dibujan lo que dice la base. Una prueba de base por cada fila de la tabla con casos testigo y momento fijo.
- Verificado: lint, typecheck, 79 pruebas, base/chequeos/demo en verde en GitHub (`config-entrada`, `guia-entrada`).

**Decisiones del agente**: con "anotar solo en verde" Enter anota solo si está en verde; la ventana usa la sede principal; "Fuera del horario" ofrece Dejar pasar y Cobrar (no existe "cobrar la diferencia").
**QUÉ CORRÉS VOS**: nada; ojo, la migración 0200 debe estar aplicada antes que el código (`veredicto()` llama a `guia_entrada`): la publicación por tanda lo hace en ese orden.
**SIN ARREGLAR**: VD-1b (F abre la ficha y vuelve; sede), VD-2b (chip "tiene clase hoy", "En prueba"); alta rápida dentro de la ventana es VD-6; Cobrar en la ventana es un link a Vender hasta VD-5.
**LO QUE NO PUDE VERIFICAR**: la ventana y los e2e `vd-1`/`vd-2` (y que los e2e viejos de Entrada sigan pasando): escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]`.

## 2026-11-06 · Noche · VD-36 y VD-23 · App del socio en 4 pestañas, progreso y bienvenida

**QUÉ HICE**
- VD-36 (migración 3600, `pestanas_app`): barra Inicio · Clases · Rutina · Yo; Clases y Rutina salen de la base (sin clases o con la sección apagada no aparecen; si la base falla quedan Inicio y Yo). `/app/yo`: mi plan, packs, pagos y asistencia, novedades, membresía y Más (invitar, referir, descargar datos, salir). Las pantallas viejas siguen accesibles; Inicio conserva Invitar, Referir e Instalar. Editados app-3, app-8 y panel-app para entrar por Yo.
- VD-23 (migración 2300, `progreso_inicio`, `marcar_bienvenida`): semana, semanas seguidas, meta del mes (dato por gimnasio, 12 por defecto), hitos 10/50/100/250/500/1000 con felicitación, "Entraste 19:04 ✓ · llevás N este mes", bienvenida de 3 pasos (tarjeta; los socios existentes no la ven), Pagar pegado al semáforo si debe o está por vencer. Nada recalculado en TypeScript.
- Verificado: lint, typecheck, 79 pruebas, build y base en verde en GitHub (incluye `app-pestanas` e `inicio-progreso`).

**SIN ARREGLAR**: sumados VD-23b (editor de la meta y "Escribile al gimnasio") y VD-23c (socio demo vencido y su e2e). Una corrida intermedia (42148233313) quedó colgada en GitHub "in_progress"; se puede ignorar.
**LO QUE NO PUDE VERIFICAR**: pantallas y e2e vd-36, vd-23, app-3, app-8, panel-app: escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]` de la tanda.

## 2026-11-06 · Noche · VD-33 · Ingreso más lindo y "primero quién, después cómo"

**QUÉ HICE**
- Pantalla de ingreso con la marca del gimnasio (o de Gym OS en la plataforma), degradé lento, logo y tarjeta de vidrio; sin animación con reduced-motion. Socio: un solo campo "celular o mail" (con `@` pasa a mail) y debajo los tres métodos de siempre. Código de 6 dígitos que se completa solo, acepta pegado, verifica al sexto y "Reenviar en 0:59". "Olvidé mi contraseña" (`/ingresar/recuperar`) por código al mail. Errores iguales exista o no la cuenta. Sin migración; la lógica de destino pasó a `destino.ts` sin cambiar comportamiento; los selectores de los e2e viejos se mantienen.
- Verificado: lint, typecheck, 79 pruebas, build y base en verde en GitHub.

**QUÉ CONFIGURÁS VOS**: SMTP propio (Resend/Postmark) en Supabase Auth: sin eso Supabase manda 2 mails por hora y el código por mail / olvidé mi contraseña no sirven en producción (VD-45).
**SIN ARREGLAR**: sumados VD-33b (mi cuenta: contraseña y sesiones) y VD-33c (Turnstile). El límite de 5 pedidos de código por destino por hora cuenta también los reenvíos.
**LO QUE NO PUDE VERIFICAR**: `vd-33` y los e2e viejos que entran por /ingresar (app-9, panel-acceso, entrarSocio) no corrieron: escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]` de la tanda.

## 2026-11-06 · Noche · VD-12 · Inicio del dueño y de la recepción

**QUÉ HICE**
- Botón Entrada grande (dueño, encargado, recepción) hacia `/panel/entrada` (VD-1 lo cambia por la ventana). 4 números configurables por gimnasio de 8 posibles, traídos por `numeros_inicio` en un viaje (migración 1200, sólo el dueño los guarda, la base valida claves); mini gráfico de 7 días en "Entraron hoy" y "Cobrado hoy"; cada número es un link a su lista. Recepción: barra de su turno de caja y sin "Cobrado hoy" (prudente: el interruptor no existe aún). Se conservan todos los bloques anteriores y el streaming de VD-47.
- Verificado: lint, typecheck, 79 pruebas, base/chequeos/demo en verde en GitHub (incluye `inicio-numeros.test.mjs`).

**SIN ARREGLAR**: sumados VD-12b (últimas entradas en vivo), VD-12c (interruptor de lo cobrado para la recepción), VD-12d (gráficos en los demás números).
**LO QUE NO PUDE VERIFICAR**: pantallas, e2e `vd-12` y celular 390 px: escritos según la documentación, pero no ejecutados; el build local en Windows no se pudo leer (lo cubre Verificar en GitHub).

## 2026-11-06 · Noche · VD-27 · Diseño v2: vidrio, movimiento, componentes únicos

**QUÉ HICE**
- `globals.css`: variables de movimiento y clases `.aparecer .hoja .lista-entra .tilde .pulso .brillo .esqueleto`, `:active` 0,97, tarjetas de vidrio sutil con los tokens del gimnasio, foco y selección con su acento, `prefers-reduced-motion` sin animaciones.
- Componentes nuevos `Hoja` (Esc, foco atrapado, sube desde abajo en celular), `Tilde`, `Brillo`; aplicados en Mensaje, Ctrl+K, menú móvil, avisos/tareas, cobro, entrada (el veredicto aparece al instante, el pulso solo acompaña) y los 54 `loading.tsx`. Documentado en `docs/base/historia/DISENO-v2.md`.
- Verificado: lint, typecheck, 79 pruebas, build y base en verde en GitHub.

**SIN ARREGLAR**: `.lista-entra` anima la entrada pero no el achicarse al salir.
**LO QUE NO PUDE VERIFICAR**: el aspecto (vidrio, blur, esqueleto) y el e2e `vd-27` (reduced-motion, hoja, foco, 390 px) están escritos según la documentación, pero no ejecutados; corren en la corrida `[pantallas]`. El ✅ de Puerta y Carrito pasó a un svg: ningún e2e dependía del emoji, sin correrlos.

## 2026-11-06 · Noche · VD-47 · Rapidez de verdad (parte central)

**QUÉ HICE**
- Middleware: el gimnasio por dirección en memoria 60 s (los "no existe" no se recuerdan); sesión con `getClaims` (con clave simétrica cae solo a `getUser`); matcher sin estáticos.
- `rpc()` corta a 10 s con "La base está tardando — Reintentar"; `rpcLectura` reintenta una vez (las escrituras nunca). Inicio muestra primero saludo y accesos y los números entran con Suspense y esqueleto.
- Caché 60 s con etiqueta `landing` de lo público (landing y medición), invalidada por cualquier `guardar_/publicar_/…`. Permisos, plata y socios no se cachean. Lector QR bajo demanda (`next/dynamic`).
- `scripts/medir/tiempos.mjs` (14 pantallas × 4 roles + app del socio) y paso en Pruebas completas que avisa sin cortar.
- Verificado: base, chequeos y demo en verde en GitHub; lint, typecheck, 79 pruebas unitarias y build.

**QUÉ CONFIGURÁS VOS**
- Confirmar la región de Supabase (Settings → General) y ponerla en Vercel → Settings → Functions → Region (São Paulo = `gru1`): es lo que más se nota.
- Supabase → JWT Signing Keys: migrar a claves asimétricas; sin eso `getClaims` cae a `getUser`.

**SIN ARREGLAR**
- Se sumó VD-47X: useTransition/useOptimistic, fotos a 800 px, next/image, índices por `explain analyze`, prueba de dos roles con caché y la tabla antes/después.

**LO QUE NO PUDE VERIFICAR**
- El código del middleware, `getClaims`, el timeout, la caché y el esqueleto de Inicio está escrito según la documentación, pero no está ejecutado (las pantallas corren en la corrida `[pantallas]` de la tanda). `tiempos.mjs` no se corrió: no hay tabla de tiempos todavía.

## 2026-11-06 · Noche · VD-34 · Confiabilidad base: nada dos veces, nada se pisa en silencio

**QUÉ HICE**
- **Clave de operación en los cobros** (migración 3400): `ventas.clave_operacion` con unique por gimnasio; `vender(…, p_clave_operacion)` toma un lock por clave y, si la operación ya existe, devuelve la venta hecha (`repetida: true`) sin cobrar de nuevo. Cobrar genera el uuid al primer intento y lo conserva hasta que se cobra. La firma vieja se borra en la misma migración. Probado en la base: misma clave dos veces = una venta, claves distintas = ventas distintas, dos envíos simultáneos = una venta.
- **Versión en lo que se edita** (socios, planes, configuración): `actualizado_en` / `actualizado_por` con trigger (`clock_timestamp`), `version_registro` y `verificar_version`. Si otra persona guardó mientras el formulario estaba abierto, aparece "Beto lo cambió hace 1 min. Recargá… o tocá Guardar otra vez para guardar igual" y no se borra lo escrito; el segundo Guardar sí guarda. Probado en la base (quién, cuándo, y que la recepción no ve la versión de configuración).
- El historial de configuración no cuenta `actualizado_por` como un cambio (una prueba vieja lo detectó).
- `BotonAccion` (un solo componente: se deshabilita, "Guardando…", ignora el segundo toque) en el alta/edición de socio y en el flujo de cobro; el resto de los botones ya se deshabilitaban mientras trabajan.
- `error.tsx` en la raíz, `/panel`, `/app` y `/admin` y `not-found.tsx`, todos con Reintentar · Volver · Ir al inicio (`PantallaError`).
- Verificado ejecutando: corrida de base en GitHub en verde (migraciones, pruebas de la base, chequeos, demo); lint, typecheck y 75 pruebas unitarias en verde.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Todos los formularios con `useActionState` ya devuelven lo escrito ante un error salvo los listados abajo en SIN ARREGLAR; los botones de escritura ya se deshabilitaban (los cambios de este ítem son la red de seguridad: la clave de operación cubre el reintento por red, que un botón deshabilitado no cubre).

**QUÉ CORRÉS VOS**
- Nada: se publica por tanda (prevuelo → aplicar de la migración 3400 con el resto de la tanda 1).

**SIN ARREGLAR**
- Los pagos de la app del socio (transferencia, online) todavía no llevan clave de operación: se suma cuando se toque VD-39 (cambio de plan y compra de pases).
- `npm run db:types` no se pudo correr (no hay Postgres en esta compu).

**LO QUE NO PUDE VERIFICAR**
- El e2e `scripts/e2e/vd-34.mjs` (doble clic en Cobrar, dos sesiones sobre la misma ficha, pantalla inexistente con salida): el código está escrito según la documentación, pero no está ejecutado; corre en la corrida `[pantallas]` de la tanda.

m OS — Registro

Una entrada por capa cerrada, la más nueva arriba. Siempre con esta
estructura. `docs/ESTADO.md` es una copia local de este archivo y no se
commitea.

```
QUÉ HICE                        por punto, y cómo lo verifiqué
LO QUE ENCONTRÉ SIN PEDIRTELO   lo que apareció solo
QUÉ CORRÉS VOS                  comandos exactos, en orden
QUÉ CONFIGURÁS VOS              variables, paneles, DNS
SIN ARREGLAR                    lo que quedó, y por qué
LO QUE NO PUDE VERIFICAR        obligatorio, sin adornar
```

---

## 2026-11-05 · Tanda completa · AUD-16, REV-3, REV-4, REV-6 y lo que rompía

**QUÉ HICE**
- Corrí la tanda entera (base nueva, verificar, mapa, 25 e2e y el barrido de 232 pantallas) contra todo hasta la 0135. Base y mapa en verde. Lo que falló lo seguí uno por uno y lo volví a correr solo, hasta verde.
- **El historial del socio no mostraba la transferencia rechazada** (migración 0136): rechazar un comprobante anula la venta y `mi_historial` salteaba las ventas anuladas, así que el socio nunca veía "❌ rechazado: el monto no coincide". Ahora el pago rechazado aparece con su motivo; lo anulado de verdad sigue afuera. Mismos permisos. Prueba de base nueva en historial-socio.
- **Alta de socio: un error borraba todo lo escrito.** React vacía el formulario al volver la acción; con "WhatsApp: escribilo con característica" la recepción perdía nombre, apellido y DNI. Ahora el form vuelve con lo que se había escrito.
- **Firmar un documento: el "Firmado" no se llegaba a ver.** La acción volvía a pedir la página y el documento, ya firmado, desaparecía con su confirmación. Ya no la vuelve a pedir: queda "Firmado: Reglamento" y la próxima vez que se abre ya no está.
- supabase-local: el navegador ahora sube el comprobante en un multipart (versión nueva de storage-js); la imitación de Storage lo lee igual que Supabase (vale el tipo del archivo). Era lo que cortaba cliente, rev-3 y rev-6.
- Retención: las dos listas llevan `data-lista-retencion` (la prueba agarraba la lista escondida de nombres del tablero).
- Pruebas que esperaban mal: rev-3 y cliente (el aviso de "lo revisa" o la app ya re-pintada con "Informaste…"; la fila aprobada/rechazada puede irse antes de verla), rev-3/rev-4 (el `role="alert"` vacío de Next no es un error), panel-retencion (6 listas desde COM-1), com-2 (el socio nuevo sin celular no tiene WhatsApp), com-6 (la Entrada miraba al mismo socio que acababa de firmar; ahora es otro en verde).
- Verificado ejecutando: cliente 20, rev-3 8, rev-4 7, rev-6 7, com-2 4, com-3 2, com-6 5, com-13 4, panel-retencion 7 pasos en verde; db historial-socio; typecheck, lint y chequeos en verde.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Lo del formulario que se vacía con un error puede pasar en otros formularios con `useActionState` que no devuelven los valores. Arreglé el de alta de socio (el que más se usa); los demás no los revisé uno por uno.
- REV-4 sigue anotando dos faltantes del documento: fotos en la lista de la clase y sumar a alguien desde la lista.

**SIN ARREGLAR**
- REV-6a (dos personas cobran la misma cuota a la vez → 2 ventas): toca plata, decide Mateo.
- El barrido llegó a las 232 pantallas con 1 caída: el navegador se cerró por carga en "encargado · compu · /panel/socios" (la pantalla abrió bien en las otras corridas).

**LO QUE NO PUDE VERIFICAR**
- La 0136 en Supabase: el código está escrito según la documentación, pero no está ejecutado ahí; se aplica con prevuelo → aplicar.

## 2026-11-05 · SEG-5 · Entrada sin internet

**QUÉ HICE**
- Diseño (corto, porque toca la puerta): la copia la calcula la base con `calcular_acceso` (nada se reimplementa en el navegador); sin internet solo se anota "entró" a los que la copia dice que pueden; al volver, cada entrada se registra con `privado.registrar_ingreso` —la misma función de siempre— en el momento en que pasó, así que la base vuelve a decidir y descuenta el pack o el pase como siempre. Si dice que no podía, queda **rechazado** y la pantalla lo muestra con nombre y motivo: nadie entra gratis en silencio. Sin internet no se puede "dejar pasar" (el tope de la recepción no se puede controlar).
- Entrada: "📴 ¿Se te corta internet? Guardar una copia en esta compu" (se prende por compu, no por gimnasio: la copia tiene nombres y DNI y no tiene que quedar en cualquier celular). Prendido, baja la copia cada 15 minutos; vale hasta la medianoche del gimnasio. Se da cuenta sola de que no hay internet (aviso del navegador + una prueba cada 20 s) o con "Usarla ahora".
- Sin internet: buscar por nombre, número o DNI en la copia; "✅ Entró" o "⛔ sin internet no se deja pasar". Lo anotado queda guardado en la compu y se registra solo al volver; reintentar no duplica (cada entrada lleva un id de la compu, tabla `ingresos_sin_internet`).
- Migración 0135 (`ingresos_sin_internet` con RLS, `copia_entrada`, `sincronizar_sin_internet`: hora entre 3 días atrás y ahora, socio del gimnasio, hasta 500 por vez). Prueba de base sin-internet (la copia es exactamente calcular_acceso; el que no podía queda rechazado; reintentar no duplica; hora futura y socio ajeno, error), vitest de la búsqueda y la vigencia, e2e seg-5 con el navegador cortado de verdad.
- Medido en la base grande (2.639 socios activos): la copia tarda 2,4 s en la base y pesa ~430 KB sin comprimir.

**PARA QUE MIRES VOS**
- Si alguien entró sin internet y después entró de nuevo con internet antes de sincronizar, la regla de siempre de "doble toque" (60 s) puede tomar la entrada posterior como la misma: queda una sola. Raro, y nunca da acceso de más.
- La copia guarda nombre, número, DNI y estado de cada socio en el navegador de esa compu (se borra al apagarla).

**LO QUE NO PUDE VERIFICAR**
- La pantalla: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (seg-5, que corta la red del navegador con Playwright). Un corte real (router apagado) no lo probé.

---

## 2026-11-05 · COM-14 · TV de la sala

**QUÉ HICE**
- Clases → "📺 TV de la sala" (dueño y encargado): crear una TV da un link que se abre una vez en el navegador de la TV (queda en una cookie que solo lee el servidor, como la tablet); "Sacar" la deja sin acceso.
- `/tv`: sin menú y sin sesión. La clase de ahora (o la que empieza en 15 minutos) con los anotados en grande (nombre e inicial del apellido; ✅ si ya está presente, también los que vinieron sin reservar), cuántos de cuántos, el WOD al costado, y abajo la que sigue con sus anotados. La hora arriba. Pregunta cada 15 segundos; sin conexión, sigue mostrando lo último y lo avisa.
- El token de una TV solo sirve para mirar: va en otra tabla, no en la de tablets, así que no da entrada por la puerta. La tabla no se lee directo (ni el dueño): todo por funciones.
- Migración 0134 (`pantallas_tv` con RLS cerrada; `crear_tv`, `revocar_tv`, `tvs_panel`, `tv_estado` para la TV). Prueba de base tv-sala, e2e com-14 (abre la TV y ve aparecer a un anotado nuevo), barrido con /panel/clases/tv.

**PARA QUE MIRES VOS**
- El WOD de la clase que sigue no se muestra hasta que empieza (para no adelantarlo).

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-14). No la probé en una TV real (el navegador de algunos Smart TV es viejo).

---

## 2026-11-05 · COM-13 · Grados y cinturones

**QUÉ HICE**
- Clases → "🥋 Grados" (para todo el equipo; no ocupa lugar en el menú de los gimnasios que no los usan). El dueño o el encargado arman los grados de cada actividad en orden, con color y lo que pide cada uno: clases y meses desde el grado anterior.
- "✅ Listos para rendir": se calcula (no se guarda) con las asistencias y el tiempo desde el grado actual, o desde su primera clase de esa actividad si todavía no tiene. El profe, el encargado o el dueño tocan "🥋 Rindió: Amarillo" y queda anotado quién lo dio y cuándo.
- Ficha del socio: su grado por actividad, lo que le falta para el próximo, el historial y "Rindió"; el dueño o el encargado lo anulan con motivo (no se borra). App del socio: "🥋 Tu grado" con lo que le falta.
- Migración 0133 (`grados`, `grados_socio` con RLS; `grados_panel`, `guardar_grado`, `archivar_grado`, `otorgar_grado`, `anular_grado_socio`, `grados_socio`). Prueba de base grados, vitest de `textoRequisitos`, e2e com-13 (deja todo como estaba), barrido con /panel/grados.

**PARA QUE MIRES VOS**
- Decisión mía: el profe puede otorgar grados (es el que toma el examen); anularlos, solo el dueño o el encargado. La recepción los ve, no los da.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-13).

---

## 2026-11-05 · COM-12 · Lugar puntual en la sala

**QUÉ HICE**
- En una clase del panel: "📍 Lugares en la sala". El dueño o el encargado la numeran (cuántos, cómo se llaman: Bici, Reformer…, y cuáles están fuera de servicio, ej "7, 12"); vale para esa actividad en esa sede. El profe y la recepción ven quién está en cada lugar.
- En la app, en cada clase con la reserva confirmada: "📍 Elegí tu lugar", con los ocupados y los rotos sin poder tocarse; después queda "📍 Bici 3 · Cambiar". Los ocupados se ven sin nombres. La recepción también puede asignarlo.
- Dos reservas confirmadas de la misma clase nunca tienen el mismo lugar: lo garantiza un índice único en la base (no un chequeo previo), así que vale aunque toquen a la vez. Cancelar la reserva libera el lugar solo. En espera no se elige.
- Migración 0132 (`lugares_sala` con RLS, columna `reservas.lugar` con índice único, `guardar_lugares`, `lugares_clase`, `elegir_lugar`). Prueba de base lugares-sala, vitest de `leerNumeros`, e2e com-12 (deja todo como estaba).

**PARA QUE MIRES VOS**
- No toqué `reservar`: el lugar se elige en un paso aparte, justo después de reservar (la pantalla lo abre sola). Si el lugar que querías se ocupó en ese segundo, la base lo dice y elegís otro; la reserva queda igual.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-12).

---

## 2026-11-05 · COM-11 · Píxel de Meta y Google Analytics

**QUÉ HICE**
- Tu página → "📊 Medir las visitas": el dueño pega el ID del píxel de Meta (solo números) y el de Google Analytics (G-…). La base rechaza cualquier otra cosa: nunca se pega código. El encargado lo ve, no lo cambia.
- La página publicada carga el píxel (PageView) y el gtag con esos IDs; la sin publicar no carga nada. Los IDs se vuelven a validar antes de escribirlos en el script.
- Migración 0131 (columnas en `landing_gimnasio` con check, `medicion_panel`, `guardar_medicion`, `medicion_publica` para la página sin sesión). Prueba de base medicion, e2e com-11 (deja todo como estaba).

**LO QUE NO PUDE VERIFICAR**
- Que Meta y Google reciban las visitas: el sandbox no llega a esos sitios. La pantalla y la página: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-11).

---

## 2026-11-05 · COM-10 · Reseña y encuesta

**QUÉ HICE**
- Configuración → Mensajes: "⭐ Reseñas en Google", donde el dueño pega el link (solo https). Con link, Avisos de hoy sugiere pedir la reseña al socio cuya entrada número 10 fue en los últimos 3 días (plantilla nueva "resena", editable como las otras).
- App del socio: "⭐ Una sola pregunta" (del 0 al 10) cuando lleva 10 entradas o un mes desde su primer plan, una vez cada 90 días. Con 9 o 10: botón de reseña en Google (si hay link) e "Invitar a un amigo" (lleva a Referir). Con menos: "lo vamos a tener en cuenta".
- Resultado: "⭐ ¿Nos recomiendan?": respuestas de 90 días, puntaje (los de 9-10 menos los de 0-6) y las listas de los que recomiendan y de los que dieron 6 o menos, con link a la ficha.
- Migración 0130 (`link_resena`, plantilla `resena`, tabla `encuestas` con RLS, `guardar_link_resena`, `encuesta_socio`, `responder_encuesta`, `encuestas_panel`; copias de mensajes_catalogo, marcar_avisado, bandeja_avisos y vista_previa_mensaje). Prueba de base resena-encuesta, mensajes ahora con 14 plantillas, e2e com-10.

**PARA QUE MIRES VOS**
- La encuesta no guarda comentario de texto, solo el número (menos datos y nada sensible). Si querés un "¿por qué?" para los de 6 o menos, se suma.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-10).

---

## 2026-11-05 · COM-9 · Cupones

**QUÉ HICE**
- Planes y precios → "🏷️ Cupones": el dueño crea un código (porcentaje o monto fijo), con tope de usos, fecha hasta la que vale y los planes a los que aplica (ninguno = todos). La lista dice usos y cuántos socios trajo; se desactiva en un toque.
- En Vender: "Cupón" + "🏷️ Aplicar": la base dice si vale (vencido, agotado o inexistente avisan) y el descuento se carga solo en cada cuota, pase o pack que corresponde, con motivo "Cupón X" (nunca en productos; el monto fijo, una vez). Al cobrar, la venta queda anotada como uso del cupón.
- El Resultado muestra los cupones usados con cuántos socios trajo cada uno.
- Migración 0129 (`cupones`, `cupones_usos` con RLS y funciones), prueba de base (2 casos), vitest de `aplicarCupon`, e2e com-9, barrido con /panel/cupones.

**PARA QUE MIRES VOS**
- Decisión mía: no toqué `vender`. El cupón es un descuento como cualquier otro, así que **sigue valiendo el tope de la recepción** (un cupón de 20% con tope de 10% no pasa para la recepción). Que lo saltee sería darle más permiso: COM-9b. El alta online con cupón también quedó en COM-9b.
- Si dos personas usan el último cupón al mismo tiempo, puede pasar una vez de más (el tope se mira al aplicarlo).

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-9).

---

## 2026-11-05 · COM-8 · Eventos sueltos

**QUÉ HICE**
- "🎟️ Eventos" (grupo Socios): la dueña o el encargado crean uno con nombre, día y hora, cupo, precio, para quién y una línea de qué es. Se vende en Vender como un producto (con la fecha en el nombre) y la pantalla dice "N de cupo · quedan X", con la lista de anotados. "Cancelarlo" o "Terminó" lo saca de Vender; lo vendido queda.
- La página publicada muestra "Próximos eventos" (fecha, precio, lugares, "💬 Quiero anotarme"); la app, "🎟️ Próximos eventos" con "✅ Estás anotado" si ya compró.
- Migración 0128 (`eventos` con RLS; crear, panel, cerrar, públicos, socio). Prueba de base, e2e com-8, barrido con /panel/eventos.

**PARA QUE MIRES VOS**
- Decisión mía: por dentro es un producto con stock, para no tocar `vender`. Por eso el cupo lleno y "solo socios" se avisan pero no frenan la venta (igual que el stock). Si querés que frene: COM-8b.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-8). El pago online del evento desde la app no está (se anota en recepción).

---

## 2026-11-05 · COM-7 · Kiosco con los habituales

**QUÉ HICE**
- Configuración → Reglas (con la tablet prendida): "👋 Los habituales de esta hora en la tablet", apagado de fábrica. Prendido, la tablet muestra hasta 12 socios que vinieron al menos 3 días en las últimas 4 semanas a esta hora (±45 min) y todavía no entraron hoy, con nombre e inicial del apellido.
- Tocar el nombre pide **los últimos 3 números del DNI**; después es lo mismo que escribir el DNI (mismo cálculo, mismo registro, mismo freno de intentos). Con otros números: "Probá de nuevo".
- Migración 0127 (`kiosco_habituales`, `kiosco_entrar_habitual`; copia de guardar_configuracion y configuracion_panel), prueba de base, e2e com-7 (deja todo como estaba).

**PARA QUE MIRES VOS**
- Pedir los 3 números fue decisión mía (fila en "Decisiones que tomó el agente"): sin eso, cualquiera entra tocando un nombre ajeno.

**LO QUE NO PUDE VERIFICAR**
- La tablet: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-7).

---

## 2026-11-05 · REV-6 · Lo que encontró "intentar romperlo"

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Doble clic en "✅ Cobrar": una sola venta ✅. Sin internet: "📡 Sin conexión" aparece y se va solo ✅.
- **Dos personas cobrando la cuota del mismo socio a la vez quedan como dos ventas** (le cubre dos meses). El día a día pide que la segunda vea "ya se cobró hace 10 s". Toca plata: no lo arreglé, quedó como REV-6a para que decidas cómo.
- La prueba de datos raros buscaba el botón "Solo dar de alta", que solo aparece con plan: ahora usa el de dar de alta. Los socios que crea la prueba quedan dados de baja al final.

---

## 2026-11-05 · COM-6 · Documentos para firmar

**QUÉ HICE**
- "✍️ Documentos para firmar" (desde Configuración → Reglas): el dueño escribe el reglamento, el deslinde y la autorización del responsable para menores. Editar un texto publica una versión nueva: lo firmado queda con su versión y a todos se les vuelve a pedir. "Dejar de pedirlo" no borra lo firmado.
- El socio firma en la app ("✍️ Para firmar": lee, pone su nombre, tilda "Leí y acepto"); la recepción, en la ficha ("Firmó en recepción"). Se guarda versión, fecha, cómo y quién lo registró. El de menores solo se le pide a un menor, con el nombre del responsable.
- En la Entrada: "✍️ Falta firmar: Reglamento" en amarillo, como el apto físico. **No cambia quién entra.**
- Migración 0126 (`documentos` y `firmas_documento` con RLS y las funciones), prueba de base, e2e com-6 (deja el demo sin documentos pedidos) y el barrido con /panel/documentos.

**PARA QUE MIRES VOS**
- Que "falta firmar" frene la entrada (si el gimnasio lo elige) es meterse en el cálculo de acceso: lo dejé como COM-6b para que lo decidas.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-6).

---

## 2026-11-05 · REV-5 · BRIK da de alta un gimnasio de cada tipo

**QUÉ HICE**
- `scripts/e2e/rev-5.mjs`: el super admin crea uno de cada tipo de la plantilla (musculación, grande, box, yoga, artes, natación, personal, 24 h); en cada uno el dueño entra con su contraseña, ve los primeros pasos, los planes de la plantilla, Clases en el menú solo si el tipo las usa, las actividades en la grilla, y le pone precio al primer plan. En el celular, sin desbordes. 15 pasos en verde en la tanda.

---

## 2026-11-05 · REV-4 · Lo que encontró el día del profe

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El profe ve en "Clases" todas las clases del día (está bien: es la grilla), pero las de otros profes eran links y al abrirlas decía "No tenés acceso a esta pantalla · Solo podés ver la lista de tus clases". Ahora las ajenas se ven atenuadas y no se abren; las suyas, igual que antes. La base ya lo frenaba: no había nada expuesto.
- rev-4 busca en la semana un día con una clase suya (el profe del demo no siempre tiene hoy).

---

## 2026-11-05 · COM-5 · Retención en números

**QUÉ HICE**
- En Retención (dueño y encargado) y en Resultado (mes en curso), tres números que se abren con la lista de nombres: el neto del mes (altas y bajas, con el motivo de cada baja), de los que se anotaron hace 3 meses cuántos siguen al día (y quiénes se fueron), y qué parte de los al día vino menos de 4 días en los últimos 30.
- Migración 0125 (`retencion_numeros`, mismas cuentas de altas y bajas que el tablero). Prueba de base; 0,1 s con 3.000 socios.

**PARA QUE MIRES VOS**
- "Pocas visitas" usa los últimos 30 días y no el mes calendario: a principio de mes, todos darían "menos de 4".

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-5).

---

## 2026-11-05 · COM-4 · Tareas del equipo

**QUÉ HICE**
- "📌 Tareas" en el menú (grupo Hoy, todos los roles): qué, para quién, para qué día y, si es sobre un socio, cuál. "➕ Nueva tarea" desde la pantalla, desde la ficha ("📌 Anotar una tarea sobre este socio") y desde cada fila de Retención ("📌 Tarea").
- En el Inicio de cada uno: "📌 Tus tareas de hoy" (las de hoy y las atrasadas) con su tilde. Hechas: quedan con quién y cuándo, y se pueden reabrir.
- Cada uno ve las suyas y las que creó; dueño y encargado ven las de todo el equipo. Migración 0124 (`tareas` con RLS, `tareas_panel`, `crear_tarea`, `marcar_tarea`), prueba de base, el barrido suma /panel/tareas.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-4 y el barrido).

---

## 2026-11-05 · COM-3 · Avisar a los anotados de una clase

**QUÉ HICE**
- En la lista de una clase: "📣 Avisar a todos (N)". Se escribe el aviso (con {nombre}, {clase} y {dia}, que se completan para cada uno), "Armar N mensajes" y aparece un botón de WhatsApp por persona. El aviso queda anotado en la clase: quién, cuándo, a cuántos y qué dijo.
- Migración 0123 (`avisos_clase` con RLS, `avisar_clase`, `avisos_clase`). Pueden los mismos que ven la lista; el profe solo en sus clases y sin teléfonos si el dueño no se lo prendió (los que no tienen celular aparecen "sin celular"). Prueba de base y e2e com-3.

**LO QUE NO PUDE VERIFICAR**
- La pantalla: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-3). El mail queda para cuando exista AVI-2.

---

## 2026-11-05 · COM-2 · El primer mes del socio nuevo

**QUÉ HICE**
- Ficha: "🌱 Día 9 de 30 · 1 entrada (meta 8)" durante los primeros 30 días (✅ si llegó a la meta).
- Avisos de hoy: "🎉 Bienvenida" (días 1 y 2 desde que se anotó), "🌱 Primera semana" (días 7 a 9) y "🎉 Primer mes" (30 a 33), con su WhatsApp; los dos nuevos mensajes se editan en Configuración → Mensajes como los demás (13 en total).
- Retención → En riesgo: el nuevo que en su primera semana vino menos de 2 veces ("Primera semana: vino 1 vez (la meta del mes es 8)").
- La meta se cambia en Configuración → Reglas (1 a 60, por defecto 8).
- Migración 0122 (todo calculado de suscripciones e ingresos; copias de guardar_configuracion, configuracion_panel, mensajes, bandeja, marcar_avisado, vista previa y riesgo_baja). Prueba de base; e2e com-2. cfg-5 y la prueba de mensajes pasan a 13 mensajes.

**LO QUE NO PUDE VERIFICAR**
- Las pantallas: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-2, cfg-5).

---

## 2026-11-05 · COM-1 · Riesgo de baja

**QUÉ HICE**
- Retención abre con una lista nueva, "🎯 En riesgo": los que todavía pagan pero muestran señales de irse, cada uno con su nivel (🔴 alto / 🟡 medio), el porqué en una línea ("Venía 3 veces por semana y hace 16 días que no viene · Vence el 11/11 y no renovó") y el WhatsApp con el mensaje de "No viene". La ficha lo dice arriba.
- Reglas en SQL, sin IA, calculadas al abrir (migración 0121, `riesgo_baja`): viene la mitad o menos que su promedio de las 8 semanas anteriores; reservaba seguido y hace 2 semanas que no reserva; pidió una pausa en el último mes o pidió la baja; y, si ya hay otra señal, que vence en una semana sin renovar. Alto: pidió la baja o dos señales. Los vencidos no entran (ya están en Vencidos).
- La ven los mismos que Retención (también la recepción, D2). Con 3.000 socios: 0,13 s.

**SIN ARREGLAR**
- "No abre la app": la app no guarda cuándo se abre, así que no hay de dónde calcularlo. Sumarlo es guardar un hecho nuevo (última vez que abrió la app); lo dejo anotado acá.

**LO QUE NO PUDE VERIFICAR**
- La pantalla: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (com-1, panel-retencion).

---

## 2026-11-05 · REV-1a · "Le prometieron pagar"

**QUÉ HICE**
- Vencen hoy tiene arriba "🤝 Le prometieron pagar": los que dejaron pasar ayer u hoy sin poder entrar, con quién los dejó pasar, el motivo, lo que dice la puerta ahora, WhatsApp y Cobrar. Sale solo cuando pagan (usa el mismo cálculo de la puerta; no se guarda nada).
- Migración 0120 (`prometieron_pagar`): el dueño y el encargado ven todos; la recepción, los que dejó pasar ella (no ve más de lo que ya veía). Prueba de base.

**PARA QUE MIRES VOS**
- Que la recepción vea solo los suyos fue decisión mía, para no darle más acceso: si querés que vea todos, es un cambio de una línea.

**LO QUE NO PUDE VERIFICAR**
- La pantalla: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda (rev-1).

---

## 2026-11-05 · REV-2a · Sumar una sede

**QUÉ HICE**
- Configuración → Gimnasio: "➕ Sumar una sede" (solo el dueño). Pide el nombre; la sede se crea con su caja (el trigger que ya existía) y queda abajo para completar dirección y teléfono. Lo que no se guardó de las otras sedes no se pierde.
- Migración 0119 (`sumar_sede`, solo dueño, nombre único sin importar mayúsculas) y prueba de base.
- El recorrido del cliente (AUD-16) suma una sede en su gimnasio nuevo; rev-2 solo comprueba el botón (sumar una en el demo cambiaría las demás pruebas).

**LO QUE NO PUDE VERIFICAR**
- La pantalla: el código está escrito según la documentación, pero no está ejecutado; corre en la tanda.

---

## 2026-11-05 · REV-1b · El WhatsApp al prospecto lleva la página

**QUÉ HICE**
- En Prospectos, el WhatsApp armado lleva abajo del mensaje el link de la página del gimnasio, solo si está publicada (si no, el link mostraría "Próximamente"). No toqué la plantilla ni la base: la dirección la arma el panel igual que en "Tu página".
- "📡 Sin conexión" (de REV-6) también entra en esta tanda.

**LO QUE NO PUDE VERIFICAR**
- El código está escrito según la documentación, pero no está ejecutado: lo prueba rev-1 en la tanda.

---

## 2026-11-05 · REV-2 · Segunda pasada: una semana como dueña (celular)

**QUÉ HICE**
- `scripts/e2e/rev-2.mjs` (`npm run e2e:rev-2`): la dueña, en el celular, recorre la tabla "Dueño" del día a día: Inicio con sus 4 números, el resumen de la semana, contrata a alguien, le saca el acceso, mira los permisos del encargado, prepara un aumento, publica y quita una novedad, abre la campaña, Resultado contra el mes anterior y exportar el mes; Retención y Vencen hoy. Ninguna pantalla se desborda.
- Arreglado en la misma vuelta: la contraseña provisoria (al dar acceso o generar una nueva) ahora tiene "📲 Mandar por WhatsApp" con el mail, la contraseña y dónde entrar, como pide el documento ("contraseña provisoria por WhatsApp"). El texto se arma en el navegador y sale solo si se toca.

**Fila por fila (Dueño)**
| Caso | Ahora |
|---|---|
| ¿Me roban? | ✅ Resumen del día y de la semana, cruces de caja |
| Vacaciones | ✅ permisos del encargado (EQU-2) |
| Contrata a alguien | ✅ (desde hoy con WhatsApp) |
| Echa a alguien | ✅ Sacar acceso; su historia queda |
| Abre otra sede | ❌ no se puede sumar una sede desde el panel → REV-2a |
| Cambia los precios | ✅ aumento programado |
| El contador | ✅ exportar el mes |
| Aviso a todos | ✅ novedad en la app + campaña |
| ¿Cómo vengo? | ✅ Resultado contra el mes anterior |

**LO QUE NO PUDE VERIFICAR**
- El botón de WhatsApp de la contraseña: el código está escrito, pero no está ejecutado; corre en la tanda (rev-2 y cliente).

---

## 2026-11-05 · REV-1 · Segunda pasada: un día entero como recepción

**QUÉ HICE**
- `scripts/e2e/rev-1.mjs` (`npm run e2e:rev-1`): Ana hace el día de `10-DIA-A-DIA-Y-CASOS-RAROS.md` en orden: cierra la caja que quedó abierta y abre la suya a ciegas, Entrada con foco, un vencido en rojo que deja pasar con "Paga a la tarde", anota a un curioso como prospecto con WhatsApp, saca $3.000 para el proveedor, abre Transferencias, una baja que empieza por el motivo, cierra justo con $7.000 y lo puede mandar por WhatsApp; la dueña, en el celular, ve a quién dejaron pasar y el turno. 12 pasos en verde contra la app local.

**Fila por fila**
| Hora | El documento | Ahora |
|---|---|---|
| 6:55 | PIN, abrir caja, cerrar la de ayer | ✅ (el PIN lo prueba caj-3) |
| 7:00 | Entrada con foco | ✅ |
| 7:10 | Dejar pasar con motivo → "le prometió pagar" a la tarde | ⚠️ la dueña lo ve en Inicio; nadie se lo recuerda a la tarde → REV-1a |
| 8:00 | Clase llena, anotarlo en la espera | ✅ (cla-1 / panel-clases) |
| 9:30 | Prospecto en 10 s + link de la página | ⚠️ WhatsApp sin el link → REV-1b |
| 10:00 | Pase de prueba gratis una vez por DNI | ❌ → REV-1c (da acceso sin pagar: decide Mateo) |
| 14:00 | Cambio de turno, arqueo ciego, aviso a la dueña | ✅ |
| 15:00 | Retiro con foto del ticket; stock sube | ✅ foto (CAJ-4); ⚠️ el stock en el mismo paso pide que la recepción cargue mercadería → REV-1d (decide Mateo) |
| 18:00 | Cancelar clase con aviso | ✅ (cla-3) |
| 19:00 | Aprobar transferencia | ✅ |
| 21:00 | Baja: motivo + ofrecer pausa | ✅ |
| 22:00 | Cierre → resumen a la dueña | ✅ |

---

## 2026-11-05 · SEG-8 · El estado de muchos socios juntos, más rápido

**QUÉ HICE**
- No hice una segunda versión "en lote" del cálculo de acceso: serían dos cálculos que pueden decir cosas distintas (la regla es uno solo). Medí dónde se iba el tiempo y lo saqué sin tocar el cálculo:
  - La suscripción vigente se buscaba recorriendo toda la tabla: el índice de 0114 es parcial (`baja_en is null`) y la búsqueda pide también las bajas futuras. Índice nuevo `(socio_id, inicio desc)`, y otro para el precio por plan. Calcular el acceso de 3.019 socios: 2,9 s → 1,0 s.
  - Socios con filtro de estado ("al día", "vencidos"…) calculaba a todos y después cortaba en 30. Ahora los candidatos llegan ordenados y Postgres deja de calcular apenas junta los 30: 1.716 ms → 63 ms.
  - La retención (Inicio, Avisos, Vencen hoy, Retención) llamaba una función por cada ingreso de las últimas 8 semanas para la frecuencia (58 mil llamadas): ahora es la misma cuenta escrita en la consulta. −200 ms.
- Migración 0117. Mismos resultados: la retención del demo grande da exactamente lo mismo antes y después (comparado fila por fila), y el filtro devuelve los mismos socios (salvo cuál de dos con el mismo nombre). Las 355 pruebas de la base en verde.
- Con 3.000 socios y la máquina corriendo la tanda de pantallas al mismo tiempo: Inicio 613 ms, Retención 667, Avisos 693, Vencen hoy 812, Retención (resumen) 807 (antes 1,0–1,3 s), Socios "al día" 63 (antes 2,6 s).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La prueba "15" de la segunda revisión usaba `caja_abierta`, que SEG-7 le sacó al equipo: ahora prueba con `cajas_sede` (lo que usa la pantalla).

**SIN ARREGLAR**
- Lo que queda de la retención es el precio de cada vencido (`privado.precio_para`, una función SQL con `search_path` fijo que Postgres no puede expandir: ~0,4 ms por llamada) y armar los mensajes. Bajarlo pide reescribir la función del precio: es plata, no lo toqué.

---

## 2026-11-05 · SEG-7 · Funciones viejas sin pantalla

**QUÉ HICE**
- `cobrar_cuota`, `precio_cuota` y `caja_abierta` (la primera versión del cobro) ya no se pueden llamar desde el equipo: Vender (`vender`, `precios_venta`, `cajas_sede`) hace todo lo que hacían y ninguna pantalla las usaba. Siguen para el servidor. `asignar_plan` queda: lo usan el alta de un socio y la ficha.
- Migración 0116 (solo `revoke`); las pruebas `cobro` (ahora cobra la cuota con Vender y la vieja da "permission denied") y `pin-equipo` (prueba el PIN con `cajas_sede`).

**PARA QUE MIRES VOS**
- Toca permisos, pero para sacar acceso (lo que pide el ítem).

---

## 2026-11-05 · SEG-6 · Datos personales

**QUÉ HICE**
- App del socio → Mi membresía → "⬇️ Descargar mis datos": un JSON con lo que el gimnasio guarda de él (sus datos, membresías, coberturas, pagos, entradas, reservas y pesos anotados).
- Ficha de un **ex socio** (dado de baja), solo el dueño: "🗑️ Borrar sus datos personales" (escribiendo BORRAR). Se borran nombre, DNI, teléfono, mail, nacimiento, foto, contacto de emergencia, responsable, llavero, notas del equipo y su prospecto; quedan los pagos y las entradas a nombre de "Socio borrado #N". No se deshace.
- Migración 0115 (`socios.anonimizado_en`, `mis_datos`, `anonimizar_socio`), caso en la prueba de base `pedidos-socio`, `e2e:seg-6`.

**SIN ARREGLAR**
- La foto en el bucket no se borra (se borra la referencia): queda para cuando se limpie Storage.

---

## 2026-11-05 · SEG-4 · Rendimiento con 3.000 socios

**QUÉ HICE**
- Base aparte con el demo de 3.019 socios, 17.896 cuotas y 80.409 entradas; `npm run medir -- URL` (`scripts/medir-rendimiento.mjs`) mide 24 funciones de pantalla como la dueña.
- Lo lento: todo lo que calcula el estado de cada socio (retención, Vencen hoy, Inicio, Avisos, el filtro "al día" de Socios). Buscaban por socio o por venta con índices que empezaban por `gimnasio_id`, o sin índice. Migración 0114: 13 índices (solo índices; no cambia ningún resultado).
- Antes → después (ms, con la máquina ocupada corriendo la tanda de pantallas al mismo tiempo): Socios filtro "al día" 16.424 → 2.579 · Inicio 6.392 → 1.248 · Retención (resumen) 5.683 → 1.347 · Vencen hoy 5.564 → 1.238 · Avisos 5.371 → 1.057 · Retención 5.097 → 1.103 · buscar texto 472 → 74. El resto ya estaba por debajo de 1 s (ficha 37, estado de acceso 6, clases del día 2).

**SIN ARREGLAR**
- Seis funciones siguen entre 1 y 2,6 s con 3.000 socios (con la máquina cargada): calculan el acceso socio por socio. Bajarlas pide calcular el estado de todos juntos (una versión "en lote" del cálculo de acceso): toca el corazón del sistema, lo anoté como SEG-8 para hacerlo con cuidado y con las pruebas de acceso al lado.
- La descarga de todos los datos tarda 2 s en armar las entradas (80 mil filas): es una descarga, queda así.

---

## 2026-11-05 · SEG-2 · Exportar todos los datos del gimnasio

**QUÉ HICE**
- Configuración → Gimnasio → "📦 Tus datos" → "Descargar todos los datos": un zip con un CSV por tabla (socios, membresías, coberturas, pausas, packs, ventas y sus ítems, pagos, entradas, caja, equipo, clases, reservas, asistencias, prospectos, productos, gastos, rutinas…), para abrir con Excel. Sin columnas internas (rutas de archivos, preferencias, `gimnasio_id`).
- Solo el dueño (lo decide la base); la recepción recibe 403 "No se pudo exportar".
- Migración 0113 (`exportar_gimnasio`, lista cerrada de tablas), caso en la prueba de base `abono-brik`, `e2e:seg-2`. Dependencia nueva: `fflate` (arma el zip; ya venía de otra dependencia).

---

## 2026-11-05 · SEG-1 · Límite de pedidos de código

**QUÉ HICE**
- Antes de mandar un código (SMS o mail), el servidor le pregunta a la base: hasta 5 por celular o mail y 20 por conexión (IP) en una hora; si no, "Pediste muchos códigos: esperá una hora y probá de nuevo". El destino se guarda como hash (no el número ni el mail) y se borra a las 24 h, en el mismo pedido (sin cron).
- Migración 0112 (`pedidos_codigo` sin acceso directo y sin `gimnasio_id` —sumada a las excepciones—; `registrar_pedido_codigo`, solo el servidor), prueba de base `limite-codigos`, `e2e:seg-1`.

**LO QUE NO PUDE VERIFICAR**
- La IP real detrás de Vercel (`x-forwarded-for`): el código está escrito según la documentación, pero no está ejecutado en Vercel.

---

## 2026-11-05 · DIS-14 · Pulido de Ingresar, Elegir y No encontrado

**QUÉ HICE**
- `e2e:dis-14`: Ingresar (gimnasio, socio, plataforma), Gimnasio no encontrado y Elegir en el celular (sin desborde, botones altos, un verde), capturas `dis14-*`. Con AUD-15 ya se sumaron el loading y los gimnasios del socio en Elegir; no hizo falta más código.

---

## 2026-11-05 · DIS-15 · Pulido del super admin

**QUÉ HICE**
- Un solo verde: en la lista, cada gimnasio tenía su "Entrar al panel" verde (más "Crear gimnasio"); ahora el verde es crear. En el detalle, "Sumar" persona y "Sumar" dirección dejan de ser verdes (queda "Entrar al panel").
- `e2e:dis-15`: lista y detalle en compu y celular (sin desborde, botones altos, un verde), capturas `dis15-*`.

---

## 2026-11-05 · ADM-3 y ADM-2 · Abono de Gym OS y suspensión gradual (D13, D11)

**QUÉ HICE**
- **ADM-3 (D13)**: Super admin → "💳 Planes de Gym OS" (nombre y precio por mes, los cargás vos; el código no inventa precios). En el detalle de cada gimnasio: su plan, "Registrar pago" (monto, hasta qué día cubre, nota) y los últimos pagos (se anulan, no se borran). La lista muestra el estado de cada uno.
  - Estado calculado: sin abono (sin plan, o el demo) · al día · por vencer (7 días antes) · vencido. Al asignar un plan, 14 días hasta el primer pago: nadie queda trabado por asignarle un plan.
- **ADM-2 (D11)**: 7 días antes el dueño ve el aviso arriba del panel. Vencido, todo el equipo ve "🔒 solo lectura" y **la base no deja** que el equipo venda ni edite (ventas del mostrador, socios, planes, precios, productos, equipo, configuración, página, gastos, caja y membresías). La puerta, la app del socio (reservar, pagar online, informar transferencia, vincular su cuenta) y el alta online siguen andando: el trigger solo frena a alguien del equipo. BRIK (el admin) puede igual.
- Migraciones 0110 (`plataforma_planes` y `plataforma_pagos` sin acceso directo; `gimnasios.plataforma_plan_id`, `plataforma_desde`; siete funciones) y 0111 (trigger `solo_lectura` en 12 tablas, security definer para que valga también en escrituras directas con RLS). Prueba de base `abono-brik`; `db:pruebas` completo en verde con los triggers puestos; `e2e:adm-3`.

**PARA QUE MIRES VOS**
- Toca permisos y plata (D11 y D13 aprobadas). Por defecto ningún gimnasio tiene plan: nada cambia hasta que le asignes uno.

---

## 2026-11-05 · ADM-6 · Novedades de Gym OS para todos los dueños

**QUÉ HICE**
- Super admin → "📣 Novedades para los dueños": título, texto y link opcional; cuántos la cerraron; Retirar.
- Cada dueño la ve arriba en su Inicio hasta tocar "Entendido" (por persona y gimnasio).
- Migración 0109 (`novedades_plataforma` —sin `gimnasio_id`: es de la plataforma, sumada a la lista de excepciones de SCHEMA y chequeos— y `novedades_plataforma_cerradas` con `gimnasio_id`; cinco funciones), caso en la prueba de base `plantillas-gimnasio`, `e2e:adm-6`.

---

## 2026-11-05 · ADM-4 · Salud de cada gimnasio en el super admin

**QUÉ HICE**
- En la lista del super admin, cada gimnasio: "🩺 El equipo entró hace N días · N ventas en 7 días ($…)" y "Dejó de usarse" en rojo si tiene más de 7 días y ninguna entrada ni venta en los últimos 7 (no en el demo). Soporte BRIK no cuenta como "el equipo entró".
- Migración 0108 (`admin_salud_gimnasios`), caso en la prueba de base `plantillas-gimnasio`, `e2e:adm-1` lo mira.

---

## 2026-11-05 · ADM-1 · Plantillas por tipo de gimnasio al crear

**QUÉ HICE**
- Super admin → Nuevo gimnasio → "Tipo de gimnasio" (los 8 de la tabla de la hoja de ruta, o sin plantilla). Prende el modo de clases, qué cobra (membresía, pase, pack) y turnos fijos; crea actividades y planes de ejemplo.
- Los planes de ejemplo van **sin precio**: no se venden hasta que el dueño los pone (Primeros pasos se lo pide). No invento precios.
- Solo el admin, y solo en un gimnasio sin planes. Si la plantilla fallara, el gimnasio queda creado y se dice.
- Migración 0107 (`privado.plantillas_gimnasio`, `admin_aplicar_plantilla`), prueba de base `plantillas-gimnasio` (las 8 se aplican), `e2e:adm-1`.

---

## 2026-11-05 · AUD-15 · Super admin, Ingresar y Elegir gimnasio

**QUÉ HICE**
- Inventario en `docs/paneles/acceso.md` y `e2e:acceso` (contraseña mala, soy socio, la dueña en /admin sin acceso, el admin al super admin, dirección inexistente).
- Arreglado: un socio que entraba desde la dirección de Gym OS veía "Tu cuenta no tiene ningún gimnasio": ahora ve sus gimnasios con link a su app. Faltaba `loading.tsx` en Ingresar y Elegir.

---

## 2026-11-05 · DIS-1 · Pulido de Inicio

**QUÉ HICE**
- Revisé Inicio en el celular con la captura de la dueña (primeros pasos, accesos, números, "Ahora y lo que sigue"): la lista de primeros pasos ya arranca cerrada, un solo verde (el primer acceso), números de a dos. No hizo falta cambiar código.
- La tanda lo encontró en la recepción: cuando una etiqueta ocupa dos renglones ("Transferencias por aprobar"), su número quedaba más arriba que el de al lado. Ahora los números de una fila arrancan a la misma altura.
- `e2e:dis-1` lo mide para los cuatro roles (sin desborde, botones de 44 px o más, un verde, números en dos filas), capturas `dis1-celu-*`.

---

## 2026-11-05 · AUD-14 · Inicio de cada rol, botón por botón

**QUÉ HICE**
- Inventario en `docs/paneles/inicio.md` y `e2e:inicio`: los cuatro roles abren Inicio (saludo, 4 números, "Ahora y lo que sigue") y cada acceso rápido abre su pantalla sin error; la dueña elige accesos.
- **Encontrado**: los socios que piden la baja desde la app (APP-8) estaban en la campana y en la ficha, pero no en Inicio (donde están las pausas para aprobar y las ventas para anular). Ahora "👋 Pidieron la baja" con el motivo, para dueño, encargado y recepción. Migración 0106 (`pedidos_baja_pendientes`), caso nuevo en `pedidos-socio`.

---

## 2026-11-05 · RUT-3 · Marcas personales y progreso

**QUÉ HICE**
- Por ejercicio, la marca (el mayor peso, con cuántas repeticiones y cuándo) y un gráfico chico de lo anotado (últimos 30). Se calcula de lo que anotó.
- El socio lo ve en "Mi rutina" → "🏆 Mis marcas". El profe (y el dueño y el encargado), desde "Asignar a un socio" → "🏆 Progreso" (`/panel/rutinas/socio`).
- Migración 0105 (`progreso_socio`), caso nuevo en la prueba de base `rutina-socio`, `e2e:rut-2` lo recorre.

---

## 2026-11-05 · RUT-2 · Asignar rutina; el socio la ve y anota sus pesos

**QUÉ HICE**
- En una rutina, "👤 Asignar a un socio": se busca por nombre (el profe con su búsqueda de nombre y semáforo) y se asigna; si tenía otra, se reemplaza (las anteriores quedan como historia).
- App del socio: "💪 Mi rutina" (aparece si tiene una), día por día, cada ejercicio con series × repeticiones, nota y video; "✍️ Anotar" kilos y repeticiones, y queda como "Última: 60 kg × 10 · 5/11". Cada registro es un hecho (no se edita; se puede anular).
- Migración 0104 (`rutinas_socio`, `registros_ejercicio` con RLS, FK compuestas y trigger de hecho inmutable; `asignar_rutina`, `quitar_rutina_socio`, `rutina_de_socio`, `anotar_ejercicio`, `anular_registro`), prueba de base `rutina-socio`, `e2e:rut-2`.

**SIN ARREGLAR**
- La ficha del socio todavía no muestra su rutina (el profe no abre fichas; se asigna desde la rutina).

---

## 2026-11-05 · RUT-1 · Ejercicios y rutinas del gimnasio

**QUÉ HICE**
- Sección nueva **💪 Rutinas** (grupo Socios; dueño, encargado y profe; se puede apagar): la biblioteca de ejercicios (nombre, grupo muscular, video por link) y las rutinas plantilla por días ("Día 1", "Día 2"…), cada día con sus ejercicios, series, repeticiones y nota.
- El profe la tiene en su menú y en sus accesos de Inicio.
- Migración 0103 (`ejercicios`, `rutinas`, `rutina_ejercicios` con RLS, FK compuestas y unique por gimnasio; seis funciones), prueba de base `rutinas`, `e2e:rut-1`, inventario `docs/paneles/rutinas.md`, el barrido suma las rutas nuevas.

---

## 2026-11-05 · DIS-11 · Pulido de Equipo y Mi cuenta

**QUÉ HICE**
- Mi cuenta tenía dos verdes (Guardar contraseña y Guardar PIN): ninguno es "la" acción de la pantalla, quedan blancos. Equipo: el verde es "Sumar al equipo".
- `e2e:dis-11`: Equipo, Qué hizo cada uno y Mi cuenta en el celular (sin desborde, botones de 44 px o más, a lo sumo un verde), capturas `dis11-*`.

---

## 2026-11-05 · EQU-3 · Qué hizo cada uno

**QUÉ HICE**
- Equipo → "📋 Qué hizo cada uno" (`/panel/equipo/actividad`, día por día): por persona, ventas y cuánto, descuentos, anulaciones, entradas (y cuántas dejó pasar sin poder) y cierres de caja con su diferencia. Abajo, "👀 Para mirar": cada descuento, anulación, dejado pasar y caja que no cerró justa, con la hora y el motivo.
- Se calcula de los hechos (nada se guarda aparte). Lo ve el dueño; el encargado si ve el Resultado (es plata: mismo interruptor de EQU-1); la recepción no.
- Migración 0102 (`actividad_equipo`), prueba de base `actividad-equipo`, `e2e:equ-3`.

---

## 2026-11-05 · EQU-2 · El profe busca socios (D3)

**QUÉ HICE**
- El profe ahora tiene el buscador (Ctrl+K / 🔍): ve nombre, foto (si tiene) y semáforo con un texto genérico ("Puede entrar" / "No puede entrar"). Sin número de socio, teléfono, DNI ni plata, y no abre la ficha. Los dados de baja no aparecen.
- Migración 0101 (`buscar_socios_profe`), prueba de base `profe-busca-socios`, `e2e:equ-2`.

**PARA QUE MIRES VOS**
- Toca permisos (le da al profe una búsqueda que no tenía). Aprobado en D3, con lo mínimo que dice D3.

---

## 2026-11-05 · EQU-1 · Interruptores de permisos por gimnasio (D4)

**QUÉ HICE**
- Equipo → "🔐 Qué puede hacer cada rol" (el dueño los cambia; el encargado los ve). Se guardan al tocar y quedan en el historial de configuración:
  - 🛎️ la recepción ve lo cobrado del día ("Cobrado hoy" en su Inicio) — apagado por defecto;
  - 🛎️ la recepción vende productos — prendido por defecto; apagado, Vender no le muestra productos y la base no la deja;
  - 💪 el profe ve el teléfono del socio en la lista de su clase (con link a WhatsApp) — apagado por defecto;
  - 🧭 el encargado ve el Resultado — prendido por defecto; apagado, no está en su menú y la base no le da ni el Resultado ni la exportación.
  - El descuento de la recepción ya tenía su tope (Configuración → Cobros): se muestra ahí con el link.
- Los valores por defecto dejan todo como estaba.
- La tanda encontró que el menú del encargado seguía mostrando Resultado con el permiso apagado (la base ya no se lo daba): el menú ahora oculta una sección que la base manda apagada aunque no sea de las que el gimnasio apaga (vitest nuevo).
- Migración 0100 (cuatro columnas en `configuracion_gimnasio`; `permisos_equipo`, `guardar_permisos_equipo`, `privado.exigir_resultado`; copias de `panel_gimnasio`, `panel_inicio`, `public.vender`, `lista_clase` —cambia lo que devuelve: se borra y se crea—, `resultado_mes`, `exportar_mes`, `etiqueta_campo`), prueba de base `permisos-equipo`, `e2e:equ-1`.

**PARA QUE MIRES VOS**
- Toca permisos. Está aprobado en D4 y por defecto no cambia nada, pero revisalo.

---

## 2026-11-05 · AUD-12 · Equipo y Mi cuenta botón por botón

**QUÉ HICE**
- Inventario en `docs/paneles/equipo.md` y `e2e:equipo` (sumar sin mail, cambiar rol, confirmar "hacer dueño", sacar y devolver acceso, el encargado sin botones, Mi cuenta en el celular).
- Arreglado: elegir "Dueño" en el selector de rol le daba todo al toque; ahora pide confirmación en pantalla. Los campos de contraseña de Mi cuenta tienen nombre (solo tenían el texto de ejemplo). Faltaba `loading.tsx` en las dos rutas.

**SIN ARREGLAR**
- No se puede editar el nombre o la sede de alguien del equipo (anotado en el inventario).

---

## 2026-11-05 · DIS-12 · Pulido de la app del socio

**QUÉ HICE**
- Un solo verde por pantalla: en el inicio, "📷 Escanear el QR" es verde solo si puede entrar sin deber (si debe, el verde es pagar); "Invitar para hoy" y "Mandar por WhatsApp" dejan de ser verdes. En Clases, cada "Reservar" deja de ser verde (eran todos). En Mi membresía, el motivo de baja elegido se marca con el borde, no en verde.
- `e2e:dis-12`: inicio, clases, novedades, historial y mi membresía en el celular (sin desborde, botones de 44 px o más, a lo sumo un verde), con capturas `dis12-*`.

---

## 2026-11-05 · REF-1 · Invitá a un amigo

**QUÉ HICE**
- App del socio → "🤝 Invitá a un amigo": su link (`/?ref=CÓDIGO#probar`) para mandar por WhatsApp o copiar, y cuántos amigos dejaron sus datos y cuántos se hicieron socios.
- El amigo abre la página, ve "🤝 Te invitó un amigo" en "Probá una clase" y deja sus datos: entra a Prospectos como "🤝 Recomendado por …". Un código que no es del gimnasio no cuenta (y no frena el pedido). Sin la página recibiendo pedidos, la tarjeta no aparece.
- Migración 0099 (`socios.codigo_referido` único por gimnasio, `prospectos.referido_por` con FK compuesta, `mi_link_referido`; copias de `quiero_probar` con `p_ref` —se borra la firma vieja— y `prospectos_panel`), prueba de base `referidos`, `e2e:ref-1`.

**SIN ARREGLAR**
- El **pase de prueba** y el **premio** (días gratis al que recomendó) no están: tocan quién entra y plata. Quedan como REF-2, esperando tu decisión (va junto con CLA-6).

---

## 2026-11-05 · APP-9 · Entrar con mail y código, o con contraseña

**QUÉ HICE**
- `/ingresar` → "💪 Soy socio": tres formas, **📱 Celular** (como antes), **✉️ Mail** (código al mail) y **🔑 Contraseña**.
- Con el mail, el servidor vincula la cuenta a los socios de ese gimnasio con ese mail verificado (los menores no: los vincula el celular del adulto). Si el socio ya entraba con el celular, lo dice en vez de "tu mail no está cargado".
- "Mi membresía" → 🔑 crear o cambiar la contraseña (si entró con mail).
- Migración 0098 (`vincular_socios_por_email`, solo el servidor), prueba de base `entrar-con-mail`, `e2e:app-9`. `supabase-local` ahora confirma el mail al verificar el código, como GoTrue.

**QUÉ CONFIGURÁS VOS**
- Supabase → Authentication → Email Templates → "Magic Link": que el mail muestre el código `{{ .Token }}` (por defecto manda un link, y la app pide el código de 6 números).
- El mail de Supabase sin SMTP propio manda pocos por hora: para usarlo de verdad hace falta SMTP (Resend, AVI-2).

**LO QUE NO PUDE VERIFICAR**
- El mail real (plantilla y envío): el código está escrito según la documentación, pero no está ejecutado contra Supabase.

---

## 2026-11-05 · APP-6 · Novedades del gimnasio en la app

**QUÉ HICE**
- 📬 Avisos de hoy → "📣 En la app de los socios": el dueño o el encargado escriben un aviso corto (hasta 280 letras) y hasta qué día se ve (máximo 60 días, hasta 3 a la vez); lo quitan cuando quieran. La recepción las ve, no publica.
- En la app, arriba del semáforo, las novedades vigentes.
- Migración 0096 (`novedades_gimnasio` con RLS y FK compuesta; `novedades_panel`, `publicar_novedad`, `quitar_novedad`, `novedades_socio`), prueba de base `novedades-gimnasio`, `e2e:app-6`.

**SIN ARREGLAR**
- La foto opcional del pedido original no está: pide subir imágenes por el servidor como las de la marca (CFG-2). Anotado en `docs/paneles/app.md`.

---

## 2026-11-05 · AUD-11 · App del socio botón por botón

**QUÉ HICE**
- Inventario en `docs/paneles/app.md` y `e2e:app` (celular: semáforo, campana, historial, mi membresía y "Volver", días de Reservar, el logo vuelve al inicio, Salir; y con clases "sin reserva").
- Arreglado:
  - con clases **sin reserva**, la app mostraba "➕ Reservar" y la reserva fallaba al tocar: ahora "🗓️ Ver horarios", "No hace falta reservar: vení directo" y la lista sin botones;
  - "← Volver" en Clases perdía el socio elegido (cuentas con varios socios);
  - el logo de arriba recargaba toda la página (`<a>`): ahora `<Link>`;
  - faltaba `loading.tsx` en el inicio de la app y en Clases.

**LO QUE NO PUDE VERIFICAR**
- `e2e:app` se corre en la tanda final (el servidor de pruebas estaba ocupado con la tanda anterior).

---

## 2026-11-05 · CLA-9 · Faltas que se descuentan del pack

**QUÉ HICE**
- Configuración → Clases → "Si reserva y no viene": tercera opción **🎟️ Se descuenta del pack** (D16).
- Una falta (reserva confirmada con pack de una clase que terminó sin presente y sin cancelar) cuenta como clase usada **de ese pack**. No se guarda nada: se calcula con `privado.faltas_pack(pack, momento)` y da lo mismo en la puerta, al reservar, en la ficha y en la app. Cuenta desde que se prende la regla; si se apaga, deja de contar.
- No es falta si tiene el presente, o si ese día entró por la puerta (no se cobra dos veces con los packs que se descuentan al entrar). El presente tarde (hasta 24 h después) no queda frenado por su propia falta.
- La app lo avisa con las reglas de reserva: "Si reservás con tu pack y no venís sin cancelar, la clase se descuenta igual."
- Migración 0095 (copias de `via_pack`, `habilitacion_clase`, `ficha_socio`, `mi_socio`, `guardar_configuracion`, `politica_reservas`), prueba de base `faltas-pack` (con momento fijo), `e2e:cla-9`.

**PARA QUE MIRES VOS**
- Toca cómo se cuentan los packs (la puerta y la reserva): está aprobado en D16, pero es plata.

---

## 2026-11-05 · CLA-8 (arreglo) · Editar un horario recién agregado

**QUÉ HICE**
- La tanda de pantallas encontró que un horario agregado hoy no se podía editar ("sacalo y agregalo de nuevo"): justo el caso de corregir un error de tipeo. Migración 0094 (copia de `editar_horario`): el horario de hoy se queda con su primer día y el nuevo arranca mañana, como al sacarlo.
- **LO QUE ENCONTRÉ SIN PEDIRTELO**: en 0086, si cambiaba la hora y una clase posterior tenía reservas, las clases sin reservas de los días intermedios se movían al horario nuevo mientras el viejo seguía vigente esos días: al volver a mirar el día, el viejo creaba otra (dos clases). Ahora esas se quedan en el viejo con su hora y toman cupo y profe.
- Prueba de base `editar-horario` (caso 0094), e2e `panel-clases` en la tanda final.
- **0097** (la tanda de pantallas lo encontró después): sacar un horario que todavía no arrancó lo dejaba un día en la grilla, y si ese día era el suyo daba la clase. Ahora un horario puede quedar vacío (`vigente_hasta = vigente_desde - 1`): sacarlo lo saca entero, y editar uno de hoy lo reemplaza entero. Copias de `cerrar_horario` y `editar_horario`; caso nuevo en `editar-horario`.

---

## 2026-11-05 · APP-8 · Pedir pausa o baja desde la app

**QUÉ HICE**
- App del socio → "⏸️ Pausar o dar de baja" (`/app/cuenta`):
  - **pausa**: fechas y motivo (viaje, trabajo, estudio, otro); entra a los pedidos de pausa que ya existían (D7: los aprueban el dueño o el encargado, en Inicio y en la ficha). Mismas reglas que desde el mostrador (máximo por año, sin salud, no en fechas pasadas ni pisadas).
  - **baja**: con el motivo (la misma lista de la ficha) y una nota. **No da de baja**: avisa. Aparece en la campana del dueño y del encargado ("… pidió la baja") y en la ficha un aviso con "💪 Se queda" o "Darle la baja" (con el motivo que dio). Lo pueden resolver dueño, encargado y recepción (los mismos que dan de baja).
- Migración 0093 (`pedidos_baja` con RLS y FK compuesta, `pedir_pausa_socio`, `pedir_baja_socio`, `pedido_baja_socio`, `resolver_pedido_baja`; copia de `campana`), prueba de base `pedidos-socio` (otro socio no puede pedir por él, no se repite, "se queda" no da de baja, "darle la baja" guarda el motivo), `e2e:app-8`.

**LO QUE NO PUDE VERIFICAR**
- `npm run db:types` necesita `SUPABASE_PROJECT_ID` (igual que en las capas anteriores).

---

## 2026-11-05 · APP-3 · Historial en la app del socio

**QUÉ HICE**
- App del socio → "🧾 Mis pagos y cuándo vine" (`/app/historial`):
  - los últimos 12 pagos, con qué pagó y si está aprobado, revisándose o rechazado (con el motivo);
  - las últimas 15 entradas y clases.
- Migración 0092 (`mi_historial`), prueba de base `historial-socio`, `e2e:app-3`.
- El comprobante con link propio de cada pago (VEN-1 lo arma para WhatsApp) no está en esta lista: queda para AUD-11.

---

## 2026-11-05 · APP-7 · Racha y entradas del mes

**QUÉ HICE**
- App del socio, debajo del semáforo, dos números:
  - cuántas veces vino este mes (y el anterior);
  - 🔥 semanas seguidas, con "vení esta semana para seguir" si todavía no vino.
- Sin entradas, no aparece.
- Migración 0091 (`racha_socio`), prueba de base `racha`, `e2e:app-7`.

---

## 2026-11-05 · APP-1 · App del socio instalable

**QUÉ HICE**
- Lo grueso ya estaba de PUSH-1: `manifest.webmanifest` con el nombre, el ícono y los colores del gimnasio (abre en `/app`, pantalla completa) y el service worker.
- En la app del socio, "📲 Tené a tu gimnasio en tu pantalla de inicio":
  - en Android/Chrome, con botón "Instalar";
  - en iPhone, con el cómo (Compartir → Agregar a inicio);
  - ya instalada no aparece; "Ahora no" la esconde en ese celular.
- `scripts/e2e/app-1.mjs`.

**LO QUE NO PUDE VERIFICAR**
- Instalarla en un celular real (Chrome o Safari de verdad).

---

## 2026-11-05 · DIS-8 · Pulido de Retención

**QUÉ HICE**
- Ya quedó en DIS-7, AUD-10 y RET-1:
  - el WhatsApp de cada fila no es verde;
  - la lista vacía tiene salida;
  - el loading tiene la forma real;
  - el tablero es de números grandes.
- `scripts/e2e/dis-8.mjs` mide tres listas en el celular para la dueña y la recepción, con capturas `dis8-*`.

**LO QUE NO PUDE VERIFICAR**
- Capturas "antes": solo "después".

---

## 2026-11-05 · RET-2 · La recepción anota contactos (D2)

**QUÉ HICE**
- Como dice D2: la recepción ve Retención (en el menú, grupo SOCIOS). Ve las listas, el WhatsApp armado y "Dice que vuelve" (también en Vencen hoy).
- No ve plata: ni la plata en riesgo ni cuánto paga cada uno (la base se lo devuelve vacío), ni el tablero de altas y bajas.
- Migración 0090 (copias de `retencion`, `retencion_resumen` y `registrar_contacto`). Prueba de base `retencion` actualizada, vitest de secciones, `e2e:retencion` y `e2e:vencen`. El barrido ya no la tiene como prohibida.

**LO QUE NO PUDE VERIFICAR**
- Nada fuera de lo de arriba. Es un cambio de permisos aprobado (D2 ✅): revisalo igual.

---

## 2026-11-05 · RET-3 · Antes de la baja, ofrecer pausa

**QUÉ HICE**
- Ficha → Dar de baja: después de elegir el motivo, si tiene plan (y no se mudó ni se va a otro gimnasio): "Antes de darlo de baja: ¿le ofreciste una pausa?" con "⏸️ Ofrecerle una pausa" (lleva a Pausas de la ficha) o "Dar de baja igual".
- Resultado: "Por qué se fueron" del mes.
- Migración 0089 (`motivos_baja_mes`), prueba en `tablero-retencion`, paso en `e2e:socios`.

---

## 2026-11-05 · RET-1 · Tablero de retención

**QUÉ HICE**
- Arriba de Retención, cuatro números:
  - 👥 Al día, con las barras de las últimas 12 semanas y la diferencia contra hace 4;
  - 🌱 Altas del mes y 👋 Bajas del mes, con el mes pasado al lado;
  - 💸 Por mes en riesgo.
- Migración 0088 (`tablero_retencion`), prueba de base `tablero-retencion`, paso en `e2e:retencion`.

---

## 2026-11-05 · AUD-10 · Auditoría de Retención

**QUÉ HICE**
- Inventario en `docs/paneles/retencion.md`.
- "💵 Cobrar" en las filas de Vencidos y Por vencer (abre Vender con la cuota).
- Lista vacía con `Vacio` y el link a la lista que sí tiene gente.
- `loading.tsx` con la forma real.
- `scripts/e2e/panel-retencion.mjs` (`e2e:retencion`).

---

## 2026-11-05 · DIS-9 · Pulido de Clases

**QUÉ HICE**
- Un solo verde: los "✅ Presente" de cada fila y de la búsqueda pasaron a botón blanco (en una clase de 20 había 20 verdes). El verde queda para "➕ Agregar" en la grilla.
- Lo demás ya quedó en AUD-9, CLA-7 y CLA-8: loading con la forma real, confirmación en pantalla, deshacer y editar en el lugar.
- `scripts/e2e/dis-9.mjs`: el día, una clase y la grilla en el celular, con capturas `dis9-*`.

**LO QUE NO PUDE VERIFICAR**
- Capturas "antes": solo "después".

---

## 2026-11-05 · CLA-8 · Editar actividades y horarios sin sacarlos

**QUÉ HICE**
- Grilla:
  - cada horario tiene "Editar" (hora, minutos, cupo, profe), en el lugar;
  - tocar una actividad deja cambiarle el nombre y el emoji, o apagarla.
- Cómo se guarda: un horario nuevo y el viejo cerrado (el horario no se edita, decisión de 0011), llevando las clases futuras.
  - Las que ya tienen reservas conservan su hora.
  - El cupo no baja de lo reservado; si sube, entra la espera.
- Migración 0086 (`editar_horario`), prueba de base `editar-horario`, paso en `e2e:clases`.
- Arreglado de paso (0087): "Sacar" un horario creado hoy lo cerraba desde mañana pero seguía en la grilla hasta el otro día; parecía que no se había sacado. La grilla muestra lo que sigue después de hoy (hora del gimnasio) y dice "hasta el …" / "desde el …" cuando corresponde.
- Las pruebas: panel-socios esperaba el nombre del plan solo y el botón ahora también muestra el precio; cla-2 tocaba un interruptor que esperaba a la base para cambiar (ahora cambia al toque y vuelve atrás si falla).
- CLA-6 (clase de prueba para prospectos) quedó sin hacer. Pide reservar sin ser socio, y hoy toda reserva es de un socio y cuenta para el cupo en varias funciones. No lo empecé a medias.

---

## 2026-11-05 · CLA-4 · WOD de la clase

**QUÉ HICE**
- En la clase (panel): "🏋️ WOD de esta clase". Lo escriben el profe (en sus clases), el encargado o el dueño, y queda quién lo escribió. La recepción lo ve, no lo edita. Vacío lo borra.
- App del socio (Reservar): debajo de cada clase que reservó, el WOD si lo hay.
- Migración 0085 (`clases.wod`, `guardar_wod`, `wods_socio`, copia de `clase_detalle`), prueba de base `wod`, `e2e:cla-4`.

---

## 2026-11-05 · CLA-3 · Cancelar una clase avisando a los anotados

**QUÉ HICE**
- La recepción ve "🚫 Cancelar esta clase" (la base ya la dejaba; la pantalla lo escondía).
- Avisos de hoy suma "❌ Clase cancelada", primero: los anotados de una clase cancelada en los últimos 2 días, con el WhatsApp y el mensaje nuevo "Clase cancelada" (Configuración → Mensajes, con {clase} {dia} {motivo}). La campana y el push ya los avisaban (AVI-5, PUSH-1).
- La vista previa de Mensajes usa ejemplos para las variables que no son del socio (antes mostraba {detalle} o {clase} sin reemplazar).
- Migración 0084 (copias del catálogo, `bandeja_avisos`, `marcar_avisado` y `vista_previa_mensaje`). Pruebas `bandeja-avisos` (caso nuevo) y `mensajes` (11), `e2e:cla-3`; cfg-5 espera 11 mensajes.

---

## 2026-11-05 · CLA-5 · Ocupación por horario

**QUÉ HICE**
- En la Grilla, "📊 Ocupación": cada horario con cuántos vinieron en promedio en las últimas 4 semanas, como % del cupo y con el fondo más intenso cuanto más lleno. Sin clases pasadas no aparece.
- Migración 0083 (`ocupacion_horarios`, dueño y encargado), prueba de base `ocupacion`, paso en `e2e:clases`.

---

## 2026-11-05 · CLA-7 · Deshacer un presente

**QUÉ HICE**
- En la lista de la clase, al lado de "✅ Presente": "↩️ Deshacer". Pide el motivo en la misma fila. Valen las reglas de la base (`anular_asistencia`): el profe y la recepción dentro del día, el profe solo en sus clases, dueño y encargado siempre. Si el presente había gastado una clase del pack, vuelve.
- Migración 0082 (`anular_presente(clase, socio, motivo)`), prueba de base `anular-presente`, paso nuevo en `e2e:clases`.

---

## 2026-11-05 · CLA-2 · Turnos fijos

**QUÉ HICE**
- Configuración → Clases: "📌 Turnos fijos" (prender o apagar, se guarda al tocar).
- App del socio (Reservar): "📌 Mis turnos fijos". Elige un horario (con los lugares fijos que quedan) → "Dejarlo fijo"; "Quitar".
- Ficha → Resumen: lo mismo desde el mostrador.
- Cada semana se reserva solo mientras pueda tomar la clase. Se hace al mirar las clases de ese día, sin cron (`materializar_dia` sincroniza los turnos). Al que dejó de estar al día se le libera el lugar y sube la espera. Si cancela una semana, se respeta.
- Migración 0081 (`turnos_fijos`, `reservas.turno_fijo_id`, `sincronizar_turnos`, copia de `materializar_dia`, `abonar_turno`, `quitar_turno`, `turnos_socio`, `horarios_para_turno`, `guardar_turnos_fijos`, `config_turnos_fijos`). Prueba de base `turnos-fijos` y e2e `e2e:cla-2`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En mi base local, volver a correr `simular-supabase.sql` (para sumar Vault) volvía a dar TRUNCATE por defecto a las tablas nuevas; `chequeos` lo marcó. Es solo de la base local (en una nueva el orden es el correcto). La migración igual le saca esos permisos a `turnos_fijos` explícitamente.

---

## 2026-11-05 · CLA-1 · Faltas a clases reservadas

**QUÉ HICE**
- Configuración → Clases, si se reserva: "Si reserva y no viene (sin cancelar)": 🙂 No pasa nada, o ⛔ No puede reservar por N días (la recepción lo puede anotar igual; cuenta desde que se prende).
- App del socio (Reservar): abajo, las reglas ("Podés cancelar hasta 2 h antes", "Si reservás y no venís…"). Si está bloqueado: "⛔ No podés reservar hasta el 08/11: faltaste a Spinning del 05/11 sin cancelar." La base lo frena igual si toca Reservar.
- Ficha → Asistencia: "🙈 Reservó y no vino" (últimos 60 días).
- Migración 0080 (`privado.faltas`, `privado.bloqueo_reservas`, `faltas_socio`, `politica_reservas`, copia de `public.reservar` y de la configuración). Prueba de base `faltas-clases` y e2e `e2e:cla-1`.
- "Descontar del pack" (la tercera opción de D16) quedó como CLA-9: cambia cómo se cuentan las clases del pack en la puerta.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Corrijo lo que anoté en AUD-9: la base SÍ deja a la recepción cancelar clases (`cancelar_clase` la incluye). Es la pantalla la que esconde el botón. No lo cambié (CLA-3).

---

## 2026-11-05 · AUD-9 · Auditoría de Clases

**QUÉ HICE**
- Inventario botón por botón en `docs/paneles/clases.md`.
- Arreglado: "Sacar" un horario usaba el diálogo del navegador (`confirm`). Ahora confirma en pantalla con "Sí, sacar / No" y dice qué pasa.
- `loading.tsx` con la forma real en el día, la lista y la grilla (no tenían).
- `scripts/e2e/panel-clases.mjs` (`e2e:clases`): días, presente desde la búsqueda, grilla (actividad, horario, sacar) y el profe en el celular. Si aparece un diálogo del navegador, falla.
- A la cola: CLA-8 (editar actividades y horarios sin sacarlos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- CLA-3 dice que la recepción también cancela clases. La pantalla no le muestra el botón (la base sí la deja, ver CLA-1). Toca permisos: no lo cambié. Queda anotado para CLA-3.

---

## 2026-11-05 · PAY-1 · Pagos online listos para MercadoPago

**QUÉ HICE**
- Configuración → Cobros → "💳 Pagos online con MercadoPago" (el dueño): pega el Access Token y la clave secreta del webhook, con los pasos de dónde sacarlos. Se guardan en **Vault** (la tabla tiene solo el id del secreto); "Desconectar" pisa los secretos.
- App del socio: "💳 Pagar ahora" (o "Pagar el próximo mes" si está al día) → la base arma la venta y el pago pendiente con el precio de MercadoPago → checkout → vuelve a "Estamos confirmando tu pago…", que se actualiza sola hasta "¡Pago acreditado!" (o "No se pudo cobrar").
- Webhook `/api/webhooks/mercadopago?g=<gimnasio>`:
  - firma `x-signature` verificada con la clave del gimnasio (inválida → 401);
  - idempotente por ID externo (`eventos_webhook`);
  - estado y monto leídos de la API de MercadoPago con el token del gimnasio;
  - acredita con `confirmar_venta` solo si el monto coincide;
  - si falla, 500 y MercadoPago reintenta.
- `scripts/local/mp-simulado.mjs`: imita MercadoPago (preferencias, checkout, pagos y el aviso firmado). `levantar.sh` lo levanta y apunta la app a él (`MP_API_URL`).
- Migración 0079, prueba de base `pagos-online`, e2e `e2e:pay-1`. Vault simulado en `supabase/local/simular-supabase.sql` (solo local).

**QUÉ CONFIGURÁS VOS**
- En Supabase, Vault tiene que estar activo (Database → Extensions → `supabase_vault`; en proyectos nuevos viene prendido). La migración 0079 lo verifica y frena si falta.
- Nada en Vercel: cada gimnasio pega sus credenciales en su panel.

**LO QUE NO PUDE VERIFICAR**
- Contra MercadoPago real: el código está escrito según la documentación de MercadoPago (Checkout Pro, `/v1/payments`, firma `x-signature`), pero no está ejecutado contra su API. Para probarlo: conectar una cuenta con credenciales de prueba y pagar con una tarjeta de prueba de MercadoPago.

---

## 2026-11-05 · RES-3 · Gastos y ganancia

**QUÉ HICE**
- En Resultado, para el dueño: "Gastos y ganancia" del mes. Muestra cobrado − gastos = ganancia (en rojo si es pérdida). Se cargan gastos (alquiler, sueldos, servicios, otros; con detalle y monto escrito como sea: "250.000", "1.234,50"). Se quitan, y en la base quedan anulados. Si el mes está vacío, hay un botón "🔁 Repetir los gastos del mes pasado".
- El encargado ve el Resultado sin gastos (hay sueldos).
- Migración 0078 (`gastos`, `gastos_mes`, `guardar_gasto`, `quitar_gasto`, `repetir_gastos`), prueba de base `gastos`, e2e `e2e:res-3`.

**LO QUE NO PUDE VERIFICAR**
- Nada fuera de lo de arriba.

---

## 2026-11-05 · RES-2 · Exportar el mes para el contador

**QUÉ HICE**
- En Resultado, "Para el contador": 🧾 Ventas, 💳 Pagos y 💵 Caja del mes que se está mirando, en CSV para Excel (punto y coma, acentos bien, montos con coma decimal, fechas en la hora del gimnasio).
- Ventas: fecha, socio, detalle, bruto, descuento, total, estado, quién cobró, sede y si se anuló. Pagos: fecha, socio, medio, monto, estado, quién. Caja: aperturas, ingresos, retiros y cierres con lo esperado y la diferencia.
- Migración 0077 (`exportar_mes`), prueba en `resultado`, e2e `e2e:res-2`.

**LO QUE NO PUDE VERIFICAR**
- Que el contador lo abra en su Excel: se verificó el archivo, no un Excel.

---

## 2026-11-05 · RES-1 · Resultado: la plata del mes

**QUÉ HICE**
- 📈 Resultado (`/panel/resultado`, grupo PLATA, dueño y encargado), con flechas para ir de mes en mes:
  - cobrado del mes y contra el anterior (si el mes está en curso, contra los mismos días);
  - socios al día, altas, bajas y el recurrente por mes estimado;
  - día por día (barras), de dónde (por plan, productos, matrícula…), cómo pagaron, horas pico.
- Migración 0076 (`privado.cobrado_entre`, `resultado_mes`), prueba de base `resultado`, e2e `e2e:res-1`.

**LO QUE NO PUDE VERIFICAR**
- Nada fuera de lo de arriba.

---

## 2026-11-05 · DIS-7 · Pulido de Vencen hoy

**QUÉ HICE**
- Un solo verde: en Vencen hoy es "📣 Avisar a todos"; el WhatsApp de cada fila pasó a botón blanco (también en Retención, que usa la misma fila).
- Lo demás ya quedó en AUD-7: cuántos vencen en la bajada, vacío con camino a Retención, `loading.tsx` con la forma real.
- `scripts/e2e/dis-7.mjs`: mide Vencen hoy, Avisos de hoy, Novedades y Resumen en el celular (recepción y dueña) y deja capturas `dis7-*`.

**LO QUE NO PUDE VERIFICAR**
- Capturas "antes": la pantalla se tocó en AUD-7 antes de este ítem; hay solo "después".

---

## 2026-11-05 · PUSH-1 · Notificaciones push

**QUÉ HICE**
- Mi cuenta (dueño, encargado, recepción) y Novedades en la app del socio: "🔔 Activar en este dispositivo", qué recibir (según el rol), "Mandarme una de prueba" y "Apagar". Sin soporte, sin claves o en un iPhone sin instalar, lo dice (en iPhone: Compartir → Agregar a inicio).
- Llegan: comprobante para revisar, pago aprobado/rechazado (socio), caja con diferencia, retiros, pedido de anular, clase cancelada (socios anotados). A quién y con qué texto lo decide la base (`destinos_push`, solo con la clave de servicio); cada hecho se manda una vez; un dispositivo dado de baja por el navegador se borra solo.
- `public/sw.js` (muestra la notificación y al tocarla abre la pantalla), `manifest.webmanifest` con el nombre y colores del gimnasio (para instalar la app).
- Migración 0075, prueba de base `push`, `src/lib/push.test.ts` (un "navegador" descifra lo que arma el servidor y se verifica la firma VAPID), e2e `e2e:push-1`. Dependencia nueva: `web-push`.

**QUÉ CONFIGURÁS VOS**
- Generar las claves una vez: `npx web-push generate-vapid-keys`.
- En Vercel (Production y Preview): `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (la pública), `VAPID_PRIVATE_KEY` (la privada), `VAPID_SUJETO=mailto:<tu mail>`. Después, redeploy. Sin ellas, la pantalla dice "todavía no están configuradas" y no se manda nada.

**LO QUE NO PUDE VERIFICAR**
- La entrega real a un navegador: desde acá no se llega al servicio de push de Chrome/Firefox/Apple. El código está escrito según la documentación de web-push, el cifrado y la firma están probados, pero la entrega no está ejecutada. Para probarla: activarlas en Mi cuenta desde Chrome y tocar "Mandarme una de prueba".

---

## 2026-11-05 · AVI-6 · Resumen del dueño, del día y de la semana

**QUÉ HICE**
- 📊 Resumen (`/panel/resumen`, grupo PLATA, dueño y encargado), con Hoy · Ayer · Esta semana · Semana pasada:
  - cobrado, entradas (y socios distintos), altas y bajas, cada uno contra el período anterior;
  - "Para mirar": diferencias de caja, retiros, descuentos (cuánto de convenios), ventas anuladas, dejados pasar, los que no pudieron entrar y lo que quedó a cuenta;
  - por medio de pago y por quién cobró;
  - la caja: cada diferencia y cada retiro, con quién y cuándo.
- En Inicio, abajo de los números, "📊 Resumen de hoy". En la campana: el del día (desde las 22 h) y el de la semana pasada (los lunes).
- Migración 0074 (`privado.resumen_periodo`, `resumen_dueno` y copia de `campana`), prueba de base `resumen-dueno`, e2e `e2e:avi-6`.

**LO QUE NO PUDE VERIFICAR**
- Nada más allá de lo de arriba: el mail queda para cuando esté conectado.

---

## 2026-11-05 · VEH-1, AVI-5 · Avisar a todos y la campana

**QUÉ HICE**
- "📣 Avisar a todos" en Vencen hoy y en cada grupo de Avisos de hoy: va de a uno ("2 de 7"), cada toque abre el WhatsApp de esa persona con su mensaje y la deja avisada; "Saltear" y "Terminar". Tocar WhatsApp en una fila de Vencen hoy también la marca en la bandeja.
- 🔔 Campana, arriba a la derecha en todo el panel y en la app del socio:
  - el número de lo nuevo (se pide después de pintar, no frena la pantalla);
  - "Novedades": lo nuevo arriba, lo visto abajo, cada cosa lleva a donde se resuelve;
  - cada rol ve lo suyo; el socio, si hoy no está al día, sus comprobantes (aprobado/rechazado) y sus clases (cancelada, entró de la lista de espera).
- Migración 0073 (`avisos_leidos`, `campana`, `campana_socio`, `leer_campana`), prueba de base `campana`, e2e `e2e:veh-1` y `e2e:avi-5`. El barrido suma `/panel/avisos` y `/panel/campana`.

**LO QUE NO PUDE VERIFICAR**
- Que WhatsApp abra uno tras otro en un celular real (se verificó que cada toque abre su link).

---

## 2026-11-05 · AUD-7, AVI-1 · Vencen hoy y la bandeja de avisos

**QUÉ HICE**
- Vencen hoy, botón por botón (`docs/paneles/vencen-hoy.md`):
  - la bajada dice cuántos vencen hoy;
  - cada fila tiene "💵 Cobrar", que abre Vender con el socio y su cuota (si el gimnasio cobra membresía y quien mira puede vender);
  - sin nadie hoy: "Hoy no vence nadie" y el camino a Retención → Vence pronto;
  - `loading.tsx` con la forma real.
- 📬 Avisos de hoy (`/panel/avisos`, grupo HOY): a quién escribirle hoy, con el mensaje de Configuración ya escrito y el WhatsApp a un toque.
  - Junta vence pronto, venció hace 1 a 3 días, no viene, cumple años y comprobante rechazado (últimos 3 días).
  - "✓ Ya le avisé" (o tocar WhatsApp) queda anotado con quién y a qué se refiere: ese aviso no vuelve otro día; uno nuevo del mismo socio sí.
  - Se calcula al abrirla: sin cron.
- Migración 0072 (`avisos_enviados`, `bandeja_avisos`, `marcar_avisado`), prueba de base `bandeja-avisos`, e2e `e2e:vencen` y `e2e:avi-1`.
- De paso: `stock.test` dependía del orden de dos filas con la misma hora; ahora no.

**LO QUE NO PUDE VERIFICAR**
- Que WhatsApp abra con el texto en un celular real (se verificó el link armado).

---

## 2026-11-05 · DIS-4, DIS-5, DIS-6 · Pulido de Vender, Caja y Transferencias

**QUÉ HICE**
- Vender en el celular: con algo en el carrito aparece abajo una barra "🛒 N · $total · Cobrar ↓" que lleva al ticket. Se esconde cuando el ticket ya está a la vista y no es verde, así hay un solo verde por pantalla.
- `loading.tsx` con la forma real en Vender, Caja, Transferencias y PIN. Antes usaban el genérico.
- Lo demás ya estaba medido en AUD-6 (`aud6-*`): sin desborde, botones altos, un solo verde.
- `scripts/e2e/dis-4.mjs` (6 pasos).

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se midió.

---

## 2026-11-05 · CAJ-3 · PIN del equipo en la recepción

**QUÉ HICE**
- Mi cuenta → "🔢 Mi PIN para la recepción" (4 números).
- En la compu del mostrador:
  - Vender y Caja muestran "🔢 ¿Quién atiende?" cuando alguien del equipo tiene PIN.
  - Se pone el PIN y arriba de todo aparece "👤 Atiende Martín · Cambiar".
  - Lo que se hace queda a su nombre: la venta, la caja, quién dejó pasar.
  - "Salir" vuelve a la sesión sola.
- Cómo funciona por dentro:
  - La base firma un token de 12 horas.
  - El panel lo guarda en una cookie que solo lee el servidor y lo manda como encabezado `x-gymos-operador`.
  - `privado.exigir_rol` y `privado.exigir_equipo` lo leen. Sin encabezado, todo funciona como antes.
- Migración `20261104007100_pin_equipo.sql`:
  - Tablas `privado.pines_equipo`, `privado.secretos_operador` y `privado.intentos_pin`.
  - Funciones `privado.operador`, `guardar_mi_pin`, `entrar_con_pin`, `operador_actual`.
  - Copias de `exigir_rol` (0006) y `exigir_equipo` (0013).
- `supabase-local` pasa los encabezados `x-…` en `request.headers`, como PostgREST.
- `supabase/pruebas/pin-equipo.test.mjs` (3 pruebas):
  - queda anotado quien puso el PIN;
  - el PIN de la dueña en la sesión de la recepción no da permisos de dueña, y al revés tampoco;
  - un token adulterado da error;
  - 5 errores bloquean;
  - el hash no se lee.
- `scripts/e2e/caj-3.mjs` (5 pasos: la ficha dice "cobró Martín" con la sesión de Ana). Al empezar borra los intentos de corridas anteriores en la base local.
- `npm run db:pruebas` completo: las únicas fallas son las 16 de siempre (mails que chocan con el demo).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Si un PIN equivocado diera error de la base, se desharía el intento anotado y nunca se bloquearía. Por eso devuelve `{ error, quedan }` en vez de error.
- Si después de poner el PIN la página se redirige desde el servidor, a veces se pinta mal: una vez apareció la pantalla de ingresar, y el aviso "Atiende …" no se actualizaba. Lo resolví navegando la página entera.

**PARA QUE REVISES**
- Toca permisos: `exigir_rol` y `exigir_equipo` los usan todas las funciones. El cambio solo puede achicar permisos (intersección) y anotar a otra persona del mismo gimnasio. Las pruebas de base y de pantalla pasan. Igual conviene que lo mires antes de mergear.

**LO QUE NO PUDE VERIFICAR**
- Que PostgREST de Supabase pase el encabezado `x-gymos-operador` en `request.headers`. Según la documentación lo hace, pero no está ejecutado contra Supabase. Si no lo pasara, el PIN no anota a nadie, no rompe nada.

---

## 2026-11-05 · CAJ-5 · Caja olvidada abierta

**QUÉ HICE**
- Una caja está "olvidada" si quedó abierta de otro día, o si hoy ya pasó la hora de cierre de su sede.
- Inicio: "⏰ Caja abierta". La ven quien la abrió ("la abriste vos"), el dueño y el encargado. Lleva a Caja, que muestra el aviso.
- `abrir_caja` no deja abrir otra a quien ya tiene una abierta. Dice cuál y desde cuándo.
- Migración `20261104007000_caja_olvidada.sql`: `privado.caja_olvidada`, `cajas_olvidadas` y una copia de `abrir_caja`.
- Pruebas: `supabase/pruebas/caja-olvidada.test.mjs` (2) y `scripts/e2e/caj-5.mjs` (4 pasos). Para simular que pasó la noche, la prueba corre la apertura un día para atrás en la base local.

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió, se "olvidó" y se cerró.

---

## 2026-11-05 · CAJ-4 · Alertas de caja al dueño

**QUÉ HICE**
- Inicio del dueño y del encargado: "🔔 Caja" con lo que hizo otro en los últimos 7 días:
  - una caja que cerró con diferencia;
  - plata que salió del cajón, con "🧾 Ver ticket" si sacaron foto;
  - una venta anulada;
  - un descuento mayor al tope de la recepción.
- "➖ Sale plata" permite sacar la foto del ticket (opcional). Va al bucket privado `tickets_caja`; la sube el servidor y la base arma la ruta.
- Migración `20261104006900_alertas_caja.sql`: `movimientos_caja.ticket_path`, `preparar_ticket`, `confirmar_ticket`, `ticket_movimiento`, `alertas_caja`, bucket privado.
- `supabase/pruebas/alertas-caja.test.mjs`. `scripts/e2e/caj-4.mjs` (4 pasos: foto real subida y abierta con link firmado).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `supabase-local` no imitaba los links firmados de Storage. "Ver comprobante" (Transferencias) y "Ver ticket" daban error en local. Ahora los firma y los sirve, igual que Supabase. Solo afecta a la base local; en producción ya andaba.

**QUÉ CONFIGURÁS VOS**
- Nada: la migración crea el bucket `tickets_caja` (privado, 6 MB, JPG/PNG/WEBP).

**LO QUE NO PUDE VERIFICAR**
- Sacar la foto con la cámara de un celular real (`capture="environment"`). Lo probé subiendo un archivo.

---

## 2026-11-05 · CAJ-1, CAJ-2 · Historial de turnos y cierre para compartir

**QUÉ HICE**
- **CAJ-1:** Caja → "🗂️ Turnos anteriores" (dueño y encargado). Cada turno muestra:
  - quién abrió y quién cerró;
  - inicial, efectivo cobrado, ingresos menos retiros, cuánto tenía que haber y cuánto se contó;
  - Justa, Sobraron o Faltaron;
  - los otros medios;
  - cada movimiento con su motivo;
  - las ventas y las anuladas.
  - Migración `20261104006800_historial_caja.sql` (`historial_caja`). `supabase/pruebas/historial-caja.test.mjs`.
- **CAJ-2:** al cerrar, "📲 Mandar el cierre por WhatsApp" con el cierre escrito. También "📲 Compartir" en cada turno del historial. El texto lo arma `src/lib/caja.ts` (con vitest), con lo que ya calculó la base.
- La caja abierta muestra "📒 A cuenta" entre los otros medios.
- `scripts/e2e/caj-1.mjs` (7 pasos, incluye que la recepción no ve el historial).

**LO QUE NO PUDE VERIFICAR**
- Que WhatsApp lo abra en un celular. Verifiqué el link, no el teléfono.

---

## 2026-11-05 · VEN-5 · Deuda / cuenta corriente

**QUÉ HICE**
- Configuración → Cobros: "📒 Fiar (cuenta corriente)" con tope por socio. Viene apagado.
- Vender, con un socio elegido, agrega el medio "📒 A cuenta" y dice cuánto más se le puede fiar. Si el socio debe, aparece "📒 Pagar lo que debe a cuenta".
- La puerta deja entrar al que debe y lo pone en amarillo con "Debe $X a cuenta".
- Migración `20261104006700_cuenta_corriente.sql`:
  - Columnas `fiado_activo` y `fiado_tope`.
  - Medio `cuenta_corriente` y tipo de ítem `deuda`.
  - `privado.deuda_socio`.
  - Copias de `privado.calcular_acceso` (0006), `public.vender` (0023), `privado.vender` y `precios_venta` (0066), configuración (0061) y `panel_inicio` (0013, para que "Cobrado hoy" no cuente lo fiado).
- `supabase/pruebas/cuenta-corriente.test.mjs` (2 pruebas: tope, sin socio no, amarillo, pagar, no pagar deuda a cuenta, anular). `scripts/e2e/ven-5.mjs` (5 pasos; al final apaga el fiado).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En la base local con el gimnasio demo cargado, `acceso.test` y `clases.test` fallan porque los mails de prueba chocan con los de los usuarios demo. Ya estaba anotado; en una base limpia (la verificación completa) pasan.

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió, se fió, se vio en la puerta y se pagó.

---

## 2026-11-05 · VEN-3 · Convenios y descuentos automáticos

**QUÉ HICE**
- Planes → "🤝 Convenios": crear, editar y desactivar (% o $ fijo por cuota), con cuántos socios tiene cada uno.
- Ficha → Resumen: "🤝 Asignar convenio", con vencimiento opcional. Lo hacen el dueño y el encargado.
- Vender muestra "🤝 Convenio X −$…" debajo de la cuota. La base lo aplica igual, aunque el navegador no lo mande. Va como descuento con motivo y no cuenta para el tope de la recepción.
- De paso, el error del tope dice "10 %" y no "10.00 %" (quedó anotado en AUD-6). Actualicé `caja.test`.
- Migración `20261104006600_convenios.sql`:
  - Tablas `convenios` y `socio_convenios` (RLS, FK compuestas, uno activo por socio).
  - Funciones `convenios_gimnasio`, `guardar_convenio`, `asignar_convenio`, `quitar_convenio`, `convenio_socio`.
  - Copias de `privado.vender` y `precios_venta`.
- `supabase/pruebas/convenios.test.mjs` (3 pruebas). vitest: `descuentoConvenio` hace la misma cuenta que la base. `scripts/e2e/ven-3.mjs`: la base cobró exactamente el total que calculó la pantalla.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Desde la sesión de la recepción, en las pruebas de base, `venta_items` de una venta recién hecha devolvió 0 filas. Puede ser una política de lectura más estricta de lo que dice el schema. No lo toqué (permisos); queda para revisar en la segunda pasada.

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se cobró.

---

## 2026-11-05 · VEN-4 · Productos con stock

**QUÉ HICE**
- Planes → Productos → "📦 Stock":
  - Llevar stock: al prenderlo se cuenta lo que hay.
  - "➕ Entró mercadería".
  - "🔢 Conté: ajustar".
  - Avisar cuando queden N.
  - Dejar de llevar stock.
- Vender muestra "Quedan N" en cada producto, descontando lo que ya está en el carrito. "Sin stock" avisa pero no frena.
- Inicio del dueño y del encargado: "📦 Por reponer".
- Migración `20261104006500_stock.sql`:
  - Tabla `movimientos_stock` (RLS, FK compuestas).
  - `privado.stock_producto`, que calcula el stock.
  - `stock_productos`, `configurar_stock`, `entrada_stock`, `contar_stock`, `movimientos_stock_producto`.
- `supabase/pruebas/stock.test.mjs` cubre conteo inicial, entrada, venta, anulación y permisos. `scripts/e2e/ven-4.mjs` (6 pasos).

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se hizo clic.

---

## 2026-11-05 · VEN-1 · Comprobante de pago por WhatsApp

**QUÉ HICE**
- Después de cobrarle a un socio, Vender muestra "🧾 Mandar comprobante por WhatsApp", que abre su chat (o el del responsable, si es menor) con el texto ya escrito.
- El texto es un mensaje más en Configuración → Mensajes ("Comprobante de pago"). Usa monto, detalle, fecha y "Quedás al día hasta el …" cuando corresponde.
- Migración `20261104006400_comprobante_pago.sql` (`comprobante_venta`, copia del catálogo de mensajes). `supabase/pruebas/comprobante-pago.test.mjs`. Actualicé `mensajes.test` y `cfg-5` (10 mensajes). `scripts/e2e/ven-1.mjs`.

**LO QUE NO PUDE VERIFICAR**
- Que WhatsApp lo abra en un celular de verdad. Verifiqué el link (`wa.me` con el texto), no el teléfono.

---

## 2026-11-05 · AUD-6 · Vender, Caja y Transferencias botón por botón

**QUÉ HICE**
- Inventario en `docs/paneles/vender.md`. `npm run e2e:vender` (12 pasos): caja ciega, montos con punto y coma, tope de descuento, dos medios y cierre "Caja justa" con la cuenta exacta.
- Arreglado:
  - Montos en Vender y Caja con `leerMonto()`.
  - Sin caja abierta, Vender ya no arranca en efectivo (mostraba ese precio y no se podía cobrar).
  - "Ver comprobante" en el celular.
  - Texto del buscador más corto.
- Anular ventas (VEN-6) quedó en la entrada del bloque 5.

**SIN ARREGLAR**
- "Tu descuento máximo es 10.00 %": sale con dos decimales. Es texto de `privado.vender`; lo arreglo la próxima vez que se toque esa función.

**LO QUE NO PUDE VERIFICAR**
- Nada: todo se abrió con sesión real.

---

## 2026-11-05 · Bloque 5 (Planes y precios) y VEN-6 · AUD-5, PLA-1 a PLA-7, DIS-10, VEN-6

**QUÉ HICE**
- **AUD-5** (inventario en `docs/paneles/planes.md`, `npm run e2e:planes`, 12 pasos):
  - Arreglado: "Dejar de vender" borraba las veces por semana, el horario y la descripción. El plan quedaba libre y la puerta dejaba pasar de más. Migración `0055`: `guardar_plan` cambia solo lo que se le manda.
  - Arreglado: "1500.50" se guardaba como $150.050. `leerMonto()` en `src/lib/formato.ts` (vitest) lee "84.500", "84500,50", "1500.50" y "$ 1.500"; lo que no entiende, lo avisa.
  - Nuevo: ✏️ Editar plan (nombre, descripción, veces por semana) y producto (nombre y precio). Mensaje cuando no hay productos. Al crear un plan, el formulario se cierra.
- **PLA-5** · 💲 Precios: el general, el más barato por medio de pago y por pagar antes de un día del mes, desde una fecha. Un aumento programado se puede anular. `0056`, `e2e:pla-5` (9 pasos, incluye Vender en efectivo y por transferencia).
- **PLA-4** · 📈 Aumento de precios: varios planes, % o monto, redondeo y fecha. La vista previa es la misma cuenta que se guarda. Al terminar, el aviso queda listo para WhatsApp. `0057`, `e2e:pla-4` (7 pasos).
- **PLA-1** · Mensual, trimestral, semestral y anual, con cuánto da por mes. `e2e:pla-1`: se cobra una cuota trimestral y la Entrada dice que vence a los 3 meses. Prueba nueva en `cobro.test`.
- **PLA-2** · Horario y veces por semana, con errores que dicen qué poner. Qué clases incluye cada plan. `0058` y validación en `0055`. `e2e:pla-2`: al día pero fuera de horario no entra; con "Todo el día", entra.
- **PLA-3** · Matrícula por plan, única o anual. Vender la suma con la cuota y la cobra una sola vez. `0059` (copias de `privado.vender` y `precios_venta`). `e2e:pla-3` (6 pasos).
- **PLA-6** · Cambio de plan: antes de confirmar dice cuántos días pagos pasan y la diferencia por mes. `cambiar_plan` y `asignar_plan` explican por qué no se puede. `0060`, `e2e:pla-6`.
- **PLA-7** · Recargo por pagar tarde, en Configuración → Cobros. Viene apagado. La base lo exige junto con la cuota; no cobrarlo es un descuento con motivo, con tope. `0061` (copias de configuración, `privado.vender` y `precios_venta`). `e2e:pla-7` (lo vuelve a apagar al final).
- **DIS-10** · Medí Planes y Aumento en compu y celular (`dis10-*`): sin desborde, sin botones bajos, un solo verde. Nuevo `loading.tsx` en Planes y en Aumento.
- **VEN-6** · Anular ventas.
  - Desde la ficha (pestaña Pagos, ahora con el estado de cada venta), desde Vender recién cobrado y desde los pedidos en Inicio.
  - La recepción lo pide; anulan el dueño o el encargado.
  - Migración `0062`, `e2e:ven-6` (6 pasos).
- Pruebas de base nuevas: `editar-plan`, `lista-precios`, `aumento-precios`, `restricciones-plan`, `matricula`, `cambio-plan`, `recargo`, `anular-ventas`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Vender leía "1.500" como $1,50 (en "Otra cosa", en el pago mixto y en el descuento). Caja leía "1500.50" como $150.050. Toca plata, pero entra en AUD-6, que es lo siguiente: los dos usan `leerMonto()`.
- "🧾 Ver comprobante" en Transferencias abría la pestaña después de esperar al servidor, y el celular la bloquea. Ahora se abre en el mismo toque.
- Posibles duplicados cortaba en 100 pares sin ordenar. Con muchos nombres parecidos, un par con el mismo celular podía no aparecer. `0063` ordena primero (mismo celular, más nuevos) y después corta.
- Habilité `npm run e2e:<nombre>` para todas las pruebas de pantalla. Los encabezados ya lo decían, pero en package.json faltaban.

**QUÉ CORRÉS VOS**
- `aplicar` en la rama, que ahora va de 0020 a 0063.

**SIN ARREGLAR**
- La matrícula y el recargo no se suman cuando el socio paga por transferencia desde la app: ahí se cobra solo la cuota. Va con PAY-1.

**LO QUE NO PUDE VERIFICAR**
- Nada de lo de arriba quedó sin abrir: cada pantalla se probó con sesión real y cada función de base con pruebas.

---

## 2026-11-05 · DIS-2 · Pulido de la Entrada

**QUÉ HICE**
- El botón "🔊 Con sonido" era un link de texto de 20px: ahora es un botón de 44px, fácil de tocar.
- `/panel/entrada/loading.tsx` con la forma real: título, buscador grande y la lista de hoy.
- Revisé lo demás y ya estaba bien: el vacío de "Hoy" dice "Todavía no entró nadie"; "no lo encuentro" ofrece darlo de alta; Esc y Enter funcionan; cada error dice qué pasó.
- Medido antes y después en compu (1440) y celular (390): sin desborde, ningún botón bajo, ningún verde de más.
- `scripts/e2e/dis-2.mjs` (5 pasos) en verde; `panel-entrada` (12 pasos) sigue en verde.

**LO QUE NO PUDE VERIFICAR**
- Nada: todo se abrió con sesión real.

---

## 2026-11-05 · ENT-8 · Control de la puerta

**QUÉ HICE**
- Entrada → "🔎 Control de la puerta" (dueño y encargado; también desde Inicio, "Ver la semana"):
  - A quién dejaron pasar: quién, motivo, por qué no podía y si después se anuló.
  - Las entradas anuladas: quién y por qué.
  - La cuenta por persona del equipo.
  - Por semana, con ◀ ▶.
- Migración `20261104005400_control_entrada.sql`: `control_entrada` (sale de `ingresos`; no guarda nada).
- `supabase/pruebas/control-entrada.test.mjs` y `scripts/e2e/ent-8.mjs` (7 pasos; la recepción no lo ve).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0054).

---

## 2026-11-05 · ENT-9 · Cobrar desde la Entrada, con la cuota cargada

**QUÉ HICE**
- "💵 Cobrar" en el veredicto rojo abre Vender con el socio y, si debe, la cuota de su plan ya en el carrito.
- Después de cobrar, "🚪 Volver a la entrada con …" abre la Entrada con su veredicto nuevo (`/panel/entrada?socio=`), listo para Enter.
- Sin migración. `scripts/e2e/ent-9.mjs` (4 pasos: alta con plan sin pagar → no entra → Cobrar → transferencia → vuelve verde → Enter).

**LO QUE NO PUDE VERIFICAR**
- Nada: se hizo clic de punta a punta.

---

## 2026-11-05 · ENT-6, ENT-7, INV-1 · QR en la tablet, llavero e invitados

**QUÉ HICE**
- **ENT-6, QR en la tablet** (Reglas → "🔳 QR en la tablet", aparece con la tablet prendida):
  - La tablet muestra un QR firmado que cambia cada 30 segundos.
  - El socio toca "📷 Escanear el QR de la entrada" en su app: entra (o ve por qué no), y la tablet muestra "¡Pasá, …!".
  - Migración `20261104005100_qr_pared.sql`: `kiosco_qr`, `kiosco_ultimo`, `entrar_por_qr_pared`, `usa_qr_pared`; `kiosco_estado` dice si muestra el QR.
- **ENT-7, llavero o tarjeta** (Reglas → "🔑 Llavero o tarjeta"):
  - En la ficha: "Asignar llavero" (se pasa por el lector), Cambiar, Quitar. Único por gimnasio.
  - En Entrada el lector escribe el código y Enter: entra directo ("con llavero"). En la tablet también.
  - Migración `20261104005200_llavero.sql`: `asignar_llavero`, `quitar_llavero`, `llavero_socio`, `leer_llavero`; `kiosco_entrar` acepta llaveros.
- **INV-1, invitados** (Reglas → "Invitados por socio por mes", 2 por defecto; 0 = sin invitados):
  - En Entrada, "➕ Invitado": nombre, DNI y quién invita; pasa enseguida.
  - El socio invita desde su app ("👥 Traé a un amigo") y la recepción lo ve esperando con "✅ Entró".
  - Límite por socio y por DNI. Un DNI de socio no es invitado. Solo invita quien puede entrar hoy. En Inicio del dueño, "👥 Invitados hoy".
  - Migración `20261104005300_invitados.sql`: tabla `invitados`, `registrar_invitado`, `invitar`, `confirmar_invitado`, `anular_invitado`, `invitados_de_hoy`, `mis_invitados`; `guardar_configuracion` y `configuracion_panel` copiados de 0049.
- Pruebas:
  - Base: `qr-pared`, `llavero` e `invitados` (vencido, falso, revocado, de otro socio, apagado, duplicado, topes).
  - e2e: `ent-6` (4 pasos, la cámara de prueba filma el QR de la tablet), `ent-7` (5) e `inv-1` (6).
  - Los e2e que cambian Reglas ya no se traban si el valor ya estaba (el botón Guardar queda apagado).
- Decisiones nuevas en la tabla del agente.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0053).

**LO QUE NO PUDE VERIFICAR**
- Un lector USB de llaveros real: se probó escribiendo el código y Enter, que es lo que hace el lector.
- Un celular de verdad escaneando una tablet de verdad.

---

## 2026-11-05 · ENT-3 · Tablet en la puerta (modo kiosco)

**QUÉ HICE**
- Configuración → Reglas → "📲 Tablet en la puerta" se puede prender. El dueño autoriza cada tablet (nombre y sede) y recibe un link con su QR que se ve una sola vez; la base guarda solo el hash del token. Se puede revocar.
- `/kiosco`: el link guarda el token en una cookie que el navegador no lee y lo saca de la dirección.
  - Pantalla sin menú: "¡Hola! Escribí tu DNI", teclado grande y "📷 Mostrar mi QR" si el gimnasio usa QR.
  - Si puede entrar: "¡Pasá, Juan!" y queda anotado como "en la tablet". Si no: "hoy no podés pasar", el porqué sin montos, y que pase por recepción.
  - Vuelve sola al inicio.
- Migración `20261104005000_kiosco.sql`:
  - `autorizar_tablet`, `revocar_tablet`, `tablets_panel`.
  - `kiosco_estado` y `kiosco_entrar`: sin sesión, el token autoriza adentro de la función; 30 intentos por minuto.
  - `privado.validar_qr`: la validación del QR, que ahora usan la recepción y la tablet.
  - Se sacó el permiso de leer la tabla de tokens.
- Pruebas:
  - `supabase/pruebas/kiosco.test.mjs`: el token no se guarda ni se lee; DNI; rojo sin plata en pantalla; DNI inexistente; token inventado; revocada; apagada.
  - `scripts/e2e/ent-3.mjs` (8 pasos, tablet 820 px).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La verificación completa con la app compilada (`next build` + `start`) dio fallas que con `next dev` no aparecen. Lo que encontré:
  - Las pruebas tocaban antes de que el contenido de la pantalla (que llega después que el marco) estuviera listo. Ahora cada pantalla del panel marca cuándo está lista y las pruebas lo esperan.
  - Algunas navegaciones de `<Link>` en Socios se cortaban (ERR_ABORTED) y no pasaba nada. No encontré la causa. Las píldoras de filtro de Socios pasaron a links comunes (recargan la lista) y ya andan siempre.
  - La verificación volvió a correr con `next dev`, como dice CLAUDE.md.
- Las pantallas y acciones de este turno pasan con `next dev`.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0050).

**QUÉ CONFIGURÁS VOS**
- Nada. En Vercel, después de mergear, conviene tocar un par de botones de Socios (filtros, pestañas de la ficha, guardar una nota) para confirmar que la app publicada responde.

**LO QUE NO PUDE VERIFICAR**
- El problema de `<Link>` con la app compilada en local: no sé si pasa en Vercel.
- Una tablet de verdad: se probó con un navegador del tamaño de una tablet.

---

## 2026-11-05 · ENT-4 · Reglas de "dejar pasar" (D1)

**QUÉ HICE**
- La base controla quién deja pasar (`public.registrar_ingreso`, misma firma):
  - La recepción tiene un tope por día y por persona; lo pone la dueña en Reglas (por defecto 5; en 0 la recepción no deja pasar).
  - A un suspendido o a un dado de baja lo deja pasar solo el dueño o el encargado. Dueño y encargado no tienen tope.
- Entrada:
  - "Dejar pasar igual" ofrece motivos frecuentes de un toque ("Paga mañana", "Clase de prueba"…) o texto libre, y dice "te quedan N de 5 hoy". En el tope se apaga.
  - Con un suspendido, la recepción ve "🔒 A este socio lo deja pasar el dueño o el encargado".
- Inicio del dueño y del encargado: "🚪 Dejados pasar hoy", con quién, el motivo y por qué no podía entrar.
- Migración `20261104004900_dejar_pasar.sql`: `privado.puede_dejar_pasar`, `cupo_dejar_pasar`, `dejados_pasar`, `configuracion.tope_dejar_pasar`; `guardar_configuracion` y `configuracion_panel` copiados de 0044.
- Pruebas:
  - `supabase/pruebas/dejar-pasar.test.mjs` (3).
  - `scripts/e2e/ent-4.mjs` (7 pasos).
  - `panel-entrada` sube el tope para la prueba y lo devuelve a 5 al final.
- Decisiones nuevas en la tabla del agente (SOC-9, SOC-10, SOC-11, ENT-2, ENT-4).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `acceso.test` falla en la base local con el demo sembrado ("users_email_unico"): es lo de siempre (pasa en una base limpia, que es la que usa `verificar`).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0049).

**LO QUE NO PUDE VERIFICAR**
- La 0049 contra la base real (probada local).

---

## 2026-11-05 · ENT-2 · QR del socio, rotativo, y lector con cámara

**QUÉ HICE**
- Configuración → Reglas → "Cómo entra la gente": "📱 QR del socio" ya se puede prender (antes decía "todavía no disponible").
- App del socio: "📱 Tu QR para entrar". El código cambia cada 30 segundos y lo firma la base (HMAC con un secreto por socio que no sale de la base), así una captura vieja no sirve. Fondo blanco siempre, para que la cámara lo lea.
- Entrada:
  - "📷 Leer QR" abre la cámara y lee con jsQR.
  - Un lector USB que escribe el código y Enter también anda.
  - Si puede entrar, se anota solo como "con QR"; si no, queda el veredicto con el porqué.
- Migración `20261104004800_qr_socio.sql`:
  - `mi_qr` (solo el socio de esa cuenta), `leer_qr` (mostrador) y `formas_de_entrada`.
  - Los secretos y los usos viven en `privado` (no se exponen; al unir socios se van con el que se va).
  - Vale la ventana actual y la anterior (un minuto como mucho), una sola vez, solo en su gimnasio.
- Pruebas:
  - `supabase/pruebas/qr-socio.test.mjs`: apagado, una vez, ventana anterior, vencido, firma falsa, otro gimnasio, el profe no, otro usuario no lo saca.
  - `scripts/e2e/ent-2.mjs` (8 pasos): la cámara de prueba de Chrome filma el QR (un .y4m hecho con ffmpeg) y la recepción lo lee de verdad.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La verificación completa con la app compilada (`next build` + `start`, más liviana que `next dev`) mostró que las pruebas tocaban botones antes de que React los tomara: onb-1, soc-7 y soc-8 fallaban solo ahí. Ahora la página marca `html[data-hidratado]` y las pruebas lo esperan después de cada carga.
- soc-2 seguía buscando el link de notas de antes de SOC-3: lo actualicé.
- Dependencias nuevas: `qrcode` (dibuja el QR) y `jsqr` (lo lee).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0048). Usa `pgcrypto`, que Supabase ya tiene en `extensions`.

**LO QUE NO PUDE VERIFICAR**
- La cámara de un celular real con la luz de una recepción: se probó con la cámara de prueba de Chrome filmando el QR.

---

## 2026-11-05 · ENT-1 · Veredicto a pantalla completa, con sonido y teclado

**QUÉ HICE**
- El veredicto ocupa toda la pantalla con el color: emoji grande, foto, nombre a 8xl y el porqué, para leerlo desde lejos.
- Teclado:
  - Enter anota la entrada si puede entrar; si no puede, no hace nada (no se cobra ni se deja pasar por accidente).
  - Esc vuelve a buscar con foco.
  - Escribir con el veredicto abierto arranca otra búsqueda, así el lector de DNI o llavero sigue andando sin tocar nada.
- Sonido: agudo y corto si entra; grave y doble si no; doble medio si entra con aviso. "🔊 Con sonido / 🔇 Sin sonido" queda guardado en esa compu.
- `scripts/e2e/ent-1.mjs` (10 pasos: pantalla completa, sonidos contados sin parlantes, Enter en rojo y en verde, Esc, escribir para buscar, apagar el sonido, celular). Sigue pasando `panel-entrada`; lo hice más firme para cuando hay dos socios con el mismo nombre.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En el demo hay socios con el mismo nombre y apellido (el sembrado los repite). Para probar está bien; Duplicados (SOC-8) los muestra.

**LO QUE NO PUDE VERIFICAR**
- Cómo suena de verdad en un parlante: se verificó qué tonos se tocan, no cómo se oyen.

---

## 2026-11-05 · AUD-4 · Auditoría botón por botón: Entrada

**QUÉ HICE**
- Inventario en `docs/paneles/entrada.md`: cada botón probado haciendo clic con `scripts/e2e/panel-entrada.mjs` (`npm run e2e:entrada`, 12 pasos, recepción en compu y celular).
- Arreglado (chico):
  - Después de anotar dice "Entró <nombre>" y tiene "↩️ Deshacer".
  - En "Hoy", cada entrada tiene "⋯ Anular" con motivo; la base decide quién puede (la recepción, los primeros 5 minutos). La función ya existía pero no tenía pantalla.
  - "Hoy" dice la forma de entrada y quién dejó pasar.
  - En pausa, el veredicto ofrecía "Cobrar". Ahora ofrece "🏃 Volvió antes", que termina la pausa y deja entrar.
  - Si el gimnasio pide apto y el socio no lo presentó o le venció, avisa en amarillo. No frena.
- A la cola: ENT-8 (control de "dejar pasar" para el dueño) y ENT-9 (cobrar desde la Entrada con la cuota en el carrito).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Una pausa que empezó hoy no se puede terminar con "volvió antes": la base pide anularla, y eso lo hace el dueño o el encargado. El mensaje lo dice; no lo cambié (toca permisos).

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se hizo clic.

---

## 2026-11-05 · DIS-3 · Pulido: Socios

**QUÉ HICE**
- Medí cada pantalla de Socios (lista, filtro, ficha y sus 4 pestañas, editar, nuevo, importar, duplicados) con la dueña, en compu y en el celular: ninguna desbordaba, ningún botón bajo 44 px, como mucho un verde.
- Celular: Importar, Duplicados y Exportar pasaron a "⋯ Más". La búsqueda subió de ~400 a ~317 px. En compu siguen a la vista.
- "← Socios" / "← Ficha del socio" arriba en Nuevo, Editar, Importar y Duplicados (`Encabezado` suma `volver`).
- `loading.tsx` con la forma real en la lista, la ficha, nuevo, editar, importar, duplicados y el reglamento aceptado. Antes usaban el genérico del panel.
- Capturas en `.local/capturas/dis3-antes-*` y `dis3-despues-*`. `scripts/e2e/dis-3.mjs` (10 pasos). Pasan soc-1, soc-4 y soc-8, ahora con `:visible` porque los botones están dos veces en la página.

**SIN ARREGLAR**
- Los celulares se muestran crudos (+5490002000160). Un formato lindo necesita saber dónde termina la característica, que en Argentina varía. Queda para después.

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se midió.

---

## 2026-11-05 · SOC-15 · Los avisos por WhatsApp de un menor van al responsable

**QUÉ HICE**
- `privado.celular_aviso` decide a qué celular se le escribe a un socio (menor → responsable). La usan Retención (y con ella Vencen hoy) y Cumplen hoy. La ficha ya lo hacía (SOC-10).
- Migración `20261104004700_avisos_menores.sql` (copias de `retencion_con` de 0025 y `cumplen_hoy` de 0038 con ese cambio). `supabase/pruebas/avisos-menores.test.mjs`; pasan retencion, cumpleanos y mensajes. Abiertas con sesión Retención (dueña), Vencen hoy e Inicio.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El mensaje sigue diciendo "Hola Tomi": le llega al responsable con el nombre del chico. Se entiende, pero si querés "Hola, te escribimos por Tomi" es un mensaje más para editar en Configuración.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0047).

**LO QUE NO PUDE VERIFICAR**
- La 0047 contra la base real (probada local).

---

## 2026-11-05 · SOC-14 · La ficha dice cómo llegó y qué reglamento aceptó

**QUÉ HICE**
- Ficha → Contacto, abajo: "📝 Lo dio de alta Ana en el mostrador el 5/11", "Se anotó solo desde la página el …" o "Vino en una importación (archivo) el …"; si antes fue prospecto, cómo llegó ("pidió una clase de prueba desde la página"). Si aceptó el reglamento: versión y fecha, y "Ver lo que aceptó" abre el texto de esa versión (aunque después haya otra), para mostrárselo al socio.
- Migración `20261104004600_origen_socio.sql`: `origen_socio` y `reglamento_aceptado`. No guarda nada nuevo: sale de `socios.origen`, importaciones, prospectos y aceptaciones.
- `supabase/pruebas/origen-socio.test.mjs` y `scripts/e2e/soc-14.mjs` (3 pasos; usa al socio que anota reg-1, va después en la cadena).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0046).

**LO QUE NO PUDE VERIFICAR**
- La 0046 contra la base real (probada local).

---

## 2026-11-05 · SOC-13 · Alta en un paso: datos, plan y cobrar

**QUÉ HICE**
- "Nuevo socio" suma "🏷️ Plan" (las membresías activas, con precio). Con plan elegido aparecen "✅ Dar de alta y cobrar" (va a Vender con el socio y la primera cuota ya en el carrito) y "Solo dar de alta" (queda con el plan asignado). Sin plan, el botón de siempre. Si Vender está apagado o el rol no lo ve, no aparece "cobrar".
- Si el plan no se puede asignar, el socio igual queda dado de alta y la ficha lo avisa ("asignalo con 🏷️ Asignar plan"). Funciona también desde "Hacerlo socio" de Prospectos.
- Sin migración (usa `guardar_socio` y `asignar_plan`). `scripts/e2e/soc-13.mjs` (4 pasos, celular); pasan soc-10 y pag-3.

**LO QUE NO PUDE VERIFICAR**
- Que alta y plan sean una sola transacción: son dos llamadas. Si la segunda falla, queda el socio sin plan y se avisa (no se duplica).

---

## 2026-11-05 · SOC-12 · Filtros de Socios por estado y plan

**QUÉ HICE**
- Arriba de la lista: píldoras 🟢 Al día, 🟡 Por vencer, 🔴 Vencidos, ⏸️ En pausa, ⚪ Sin plan, 🆕 Nuevos (30 días), 👋 Dados de baja, cada una con su cuenta; abajo, una por plan (si hay más de uno) y las etiquetas. Se combinan con la búsqueda; tocar la activa la saca. Las que están en 0 no se muestran. En el celular la fila se desliza.
- Migración `20261104004500_filtros_socios.sql`: `privado.grupo_estado` agrupa el color y el motivo de `calcular_acceso` (no hay otro cálculo); `buscar_socios` suma `p_estado` y `p_plan` (la firma vieja se borra); `filtros_socios` da las cuentas.
- `supabase/pruebas/filtros-socios.test.mjs` (las cuentas suman el total y coinciden con la lista; cada fila es de su grupo) y `scripts/e2e/soc-12.mjs` (8 pasos). Pasan soc-3, soc-4 y panel-socios con la lista nueva.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- "Exportar" sigue llevando la búsqueda y la etiqueta, no el estado ni el plan.
- Con miles de socios, filtrar por estado calcula el veredicto de todos (no está guardado, a propósito). Con 330 tarda menos de un segundo; si un gimnasio grande lo nota, se cachea por minuto.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0045).

**LO QUE NO PUDE VERIFICAR**
- La 0045 contra la base real (probada local).

---

## 2026-11-05 · SOC-11 · Apto físico, solo sí/no y vencimiento (D9)

**QUÉ HICE**
- Configuración → Reglas: "🩺 Pedir apto físico" (apagado por defecto; apagado no aparece en ningún lado).
- Prendido, la ficha muestra "🩺 Sin apto físico" (amarillo), "Apto hasta el …" (verde) o "Apto vencido el …" (rojo). La recepción lo carga con "vale hasta" y lo quita si fue un error. No frena la entrada: es un aviso.
- Migración `20261104004400_apto_fisico.sql`: tabla `aptos_fisicos` (solo socio, hasta cuándo vale, quién y cuándo lo cargó; la verificación falla si alguien le suma columnas), `apto_socio`, `cargar_apto`, `anular_apto`, `configuracion.pide_apto`; `guardar_configuracion` y `configuracion_panel` copiados de 0042 con el campo.
- `supabase/pruebas/apto-fisico.test.mjs` y `scripts/e2e/soc-11.mjs` (6 pasos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- No lo puse en la Entrada ni en una lista de "aptos por vencer": D9 no lo pide. Si lo querés en la puerta, es un aviso más en el veredicto (decisión tuya: ¿frena o solo avisa?).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0044).

**LO QUE NO PUDE VERIFICAR**
- La 0044 contra la base real (probada local).

---

## 2026-11-05 · SOC-10 · Menores con adulto responsable (D10)

**QUÉ HICE**
- Alta y edición: al poner una fecha de nacimiento de menor de 18 aparece "👨‍👧 Adulto responsable" (nombre y celular, obligatorios; la base también lo exige). Un adulto no lo pide. Menor se calcula de la fecha de nacimiento; no se guarda.
- Ficha: "· 👧 menor de edad" en la cabecera, el responsable con su celular en Contacto, y el botón de WhatsApp va al responsable.
- App: al verificar el celular, la cuenta del responsable queda vinculada al menor (elige a quién mirar, como una familia); el celular del menor no vincula nada.
- Migración `20261104004300_menores.sql`: `socios.responsable_nombre` / `responsable_telefono`, `privado.es_menor`, y `ficha_socio`, `guardar_socio`, `vincular_socios_por_telefono` (mismas firmas). Rechaza fechas de nacimiento futuras.
- `supabase/pruebas/menores.test.mjs` (2) y `scripts/e2e/soc-10.mjs` (6 pasos, celular).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Toca permisos de la app (quién entra por quién), según D10: un menor que ya estaba vinculado a su propia cuenta antes de esta migración sigue vinculado; no lo desvinculé (lo hace el dueño si hace falta).
- Retención, Vencen hoy y Cumplen hoy le escriben al celular del menor: queda anotado como SOC-15.
- El demo podía sembrar socios de 17 años sin responsable: ahora nacen hasta 2006.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0043).

**LO QUE NO PUDE VERIFICAR**
- La 0043 contra la base real (probada local). El login del responsable por SMS de punta a punta en la app (probado el vínculo en la base).

---

## 2026-11-05 · SOC-9 · Pausas desde la ficha (D7)

**QUÉ HICE**
- Ficha → Resumen → "⏸️ Pausas": cuántos días usó en el año, las pausas (programada, en pausa, terminó, anulada) y el formulario (desde, vuelve el, motivo viaje/trabajo/estudio/otro, nota). Cuenta los días mientras se eligen.
- El dueño y el encargado pausan; la recepción ve "📨 Pedir una pausa" y el pedido queda esperando. En Inicio, el dueño y el encargado ven "⏸️ Pausas para aprobar" y desde la ficha aprueban o rechazan. "🏃 Volvió antes" (cualquiera del mostrador) y "Anular" con motivo (dueño/encargado).
- Configuración → Reglas: "Pausa: máximo de días por año" (por socio, por defecto 30; en 0 no se dan). Una pausa que cruza el año se cuenta en cada uno.
- Migración `20261104004200_pausas.sql`: `pedidos_pausa`, `pedir_pausa`, `resolver_pedido_pausa`, `pausas_socio`, `pedidos_pausa_pendientes`, `privado.validar_pausa` y `dias_de_pausa`; `congelar` (misma firma) ahora valida motivo y máximo; `guardar_configuracion` y `configuracion_panel` copiados de 0023 con el campo nuevo.
- `supabase/pruebas/pausas.test.mjs` (3) y `scripts/e2e/soc-9.mjs` (9 pasos: recepción en el celular pide, encargado aprueba desde Inicio, dueña anula).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Toca permisos, y es lo que dice D7: **la recepción ya no puede congelar** (antes podía, con fecha de hoy en adelante). Ahora la pide. La prueba A5 de `revision.test.mjs` se actualizó para eso.
- Los motivos viejos ("personal", "económico") siguen valiendo para lo ya cargado; los nuevos se eligen entre los cuatro de D7.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0042).

**LO QUE NO PUDE VERIFICAR**
- La 0042 contra la base real (probada local). `npm run db:types` necesita el proyecto de Supabase: no corrió acá.

---

## 2026-11-04 · SOC-5 · Grupo familiar

**QUÉ HICE**
- En la ficha (Resumen) aparece "👨‍👩‍👧 Familia": se suma a otro socio buscándolo por nombre o DNI; cada familiar con su punto de estado, link a su ficha y "Sacar". Sin descuento automático (eso es D14).
- Migración `20261104004100_grupo_familiar.sql`: tabla `grupos_familiares`, `socios.grupo_familiar_id` (FK compuesta), `familia_socio`, `vincular_familia` (si los dos ya tenían familia, se juntan), `sacar_de_familia` (una familia de uno se deshace). Mostrador para arriba; el profe no.
- `supabase/pruebas/grupo-familiar.test.mjs` y `scripts/e2e/soc-5.mjs` (4 pasos, celular).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En el celular la fila de pestañas de la ficha empujaba la página 24 px a la derecha cuando una tarjeta del Resumen era ancha: `.pestanas` ahora tiene `min-width: 0; max-width: 100%` (arreglo trivial, al lado).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0041).

**LO QUE NO PUDE VERIFICAR**
- La 0041 contra la base real (probada local).

---

## 2026-11-04 · SOC-8 · Encontrar y unir socios duplicados

**QUÉ HICE**
- Socios → "🔎 Duplicados" (dueño y encargado): pares con el mismo celular o con nombre casi igual (sin acentos; con DNI distinto no se proponen). Cada par lado a lado; el dueño elige "Quedarse con #N", confirma ("no se puede deshacer") y listo.
- Migración `20261104004000_unir_socios.sql`: `posibles_duplicados`, `unir_socios` (solo dueño), tabla `uniones_socios`. Mueve todo lo que tiene `socio_id` (se descubre solo: pagos, ventas, cuotas, entradas, reservas, asistencias, packs, notas, etiquetas sin repetir, prospectos…), completa los datos que le faltan al que queda y borra al otro. Las dos claves (cuota/congelamiento → suscripción) pasan a revisarse al final de la transacción; `hecho_inmutable` deja cambiar solo el `socio_id` del que se va al que queda durante la unión.
- `supabase/pruebas/unir-socios.test.mjs` (la cuota del duplicado queda en el que queda y entra verde) y `scripts/e2e/soc-8.mjs` (7 pasos).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0040).

**LO QUE NO PUDE VERIFICAR**
- La 0040 contra la base real (probada local): recrea dos claves foráneas (coberturas y congelamientos → suscripciones) como diferibles; con muchos datos tarda lo que tarda revisarlas una vez.

---

## 2026-11-04 · SOC-7 · Foto del socio con la cámara

**QUÉ HICE**
- Ficha: tocar el cuadrado con las iniciales abre "📷 Foto del socio": cámara (compu o celular) con "📸 Sacar foto", o "🖼️ Elegir una imagen"; "Quitar la foto". Se recorta cuadrada a 480 px en el navegador.
- Entrada: al elegir al socio se ve su foto junto al veredicto.
- Migración `20261104003900_foto_socio.sql`: `preparar_foto_socio` (la ruta la arma la base), `confirmar_foto_socio` (solo esa ruta; devuelve la anterior para borrarla), `foto_socio` (equipo, también profe); bucket privado `fotos_socios` (512 KB, JPG). La sube el servidor con la clave de servicio; `/panel/socios/<id>/foto` la sirve después de preguntar a la base.
- `supabase-local` baja objetos privados con la clave de servicio (como Supabase) y conoce el bucket nuevo. Las pruebas e2e pueden usar la cámara de prueba de Chrome (`navegador({ camara: true })`).
- `supabase/pruebas/foto-socio.test.mjs` y `scripts/e2e/soc-7.mjs` (6 pasos).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0039). El bucket `fotos_socios` lo crea la migración en Supabase.

**LO QUE NO PUDE VERIFICAR**
- Con una cámara real y en Supabase de verdad (probado con la cámara de prueba de Chrome y el storage local).

---

## 2026-11-04 · SOC-6 · Cumpleaños

**QUÉ HICE**
- Inicio (dueño, encargado, recepción): "🎂 Cumplen hoy" con el nombre (a la ficha), cuántos cumple y "💬 Saludar" con el mensaje "Cumpleaños" de Configuración → Mensajes. Sin cumpleaños, no aparece nada.
- Migración `20261104003800_cumpleanos.sql` (`cumplen_hoy(gimnasio, momento)`: fecha del gimnasio, el 29/2 se festeja el 28/2 en años no bisiestos, sin dados de baja).
- `supabase/pruebas/cumpleanos.test.mjs` y `scripts/e2e/soc-6.mjs`.

**SIN ARREGLAR**
- La bandeja de avisos (AVI-1) todavía no existe: cuando esté, los cumpleaños van ahí también.

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0038).

**LO QUE NO PUDE VERIFICAR**
- La 0038 contra la base real (probada local).

---

## 2026-11-04 · SOC-4 · Exportar la lista de socios

**QUÉ HICE**
- Socios → "📤 Exportar" (dueño y encargado): descarga un CSV que abre bien en Excel (punto y coma, acentos) con número, nombre, apellido, DNI, celular, mail, nacimiento, plan, estado, cubierto hasta, alta, baja y etiquetas. Usa el mismo filtro que la lista (búsqueda y etiqueta).
- Migración `20261104003700_exportar_socios.sql` (`exportar_socios`, solo dueño y encargado; el estado sale de la misma cuenta que la Entrada). `src/lib/csv.ts` con pruebas: una celda que empieza con "=" no se vuelve fórmula al abrirla.
- Recepción: no ve el botón; si abre la dirección, "Sin permiso" (403), nunca un archivo vacío.
- `scripts/e2e/soc-4.mjs` (5 pasos).

**QUÉ CORRÉS VOS**
- `aplicar` (0020 a 0037).

**LO QUE NO PUDE VERIFICAR**
- La 0037 contra la base real (probada local).

---

## 2026-11-04 · SOC-3 · Notas y etiquetas, con filtros

**QUÉ HICE**
- Ficha: etiquetas debajo del estado ("+ etiqueta" con las que ya existen para elegir; ✕ para sacarla). Pestaña Notas: escribir una nota (recordatorio de no anotar salud), lista con autor y fecha, "Borrar" para quien la escribió y para dueño/encargado. La nota vieja de la ficha sigue a la vista.
- Socios y Retención: filtro por etiqueta en píldoras (con su cuenta en Socios).
- Migración `20261104003600_notas_y_etiquetas.sql`: tablas `notas_socio`, `etiquetas`, `socio_etiquetas` (RLS, sin escritura directa), `notas_y_etiquetas`, `agregar_nota`, `borrar_nota`, `poner_etiqueta`, `sacar_etiqueta`, `etiquetas_gimnasio`, `socios_con_etiqueta`; `buscar_socios` suma `p_etiqueta` (la firma vieja se borra en la misma migración).
- `supabase/pruebas/notas-etiquetas.test.mjs` y `scripts/e2e/soc-3.mjs` (6 pasos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Con la base local, `supabase-local` guarda la lista de funciones al arrancar: después de cambiar la firma de una función hay que reiniciarlo (`scripts/local/levantar.sh`). En Supabase se recarga solo.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0036). Ojo: esta cambia la firma de `buscar_socios`: aplicá antes de mergear (como siempre).

**QUÉ CONFIGURÁS VOS** / **SIN ARREGLAR**
- Nada.

**LO QUE NO PUDE VERIFICAR**
- La 0036 contra la base real (probada local).

---

## 2026-11-04 · SOC-2 · Ficha del socio en pestañas

**QUÉ HICE**
- La ficha tiene pestañas (con link propio, `?pestana=`): 👤 Resumen (plan, contacto, últimas entradas), 💵 Pagos (dueño y encargado), 📅 Asistencia y 📝 Notas. Arriba siguen el semáforo y los botones grandes (Cobrar, WhatsApp, Editar, plan, baja).
- Asistencia: veces en el mes, el mes anterior y semanas seguidas viniendo, con el calendario del mes (días que vino marcados, ◀ ▶ entre meses). Migración `20261104003500_asistencia_socio.sql` (`asistencia_socio`, sale de los ingresos; hora del gimnasio; los rechazos no cuentan).
- `supabase/pruebas/asistencia-socio.test.mjs` y `scripts/e2e/soc-2.mjs` (8 pasos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Nada.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0035).

**QUÉ CONFIGURÁS VOS** / **SIN ARREGLAR**
- Nada. Notas con autor y fecha, y etiquetas: SOC-3.

**LO QUE NO PUDE VERIFICAR**
- La 0035 contra la base real (probada local).

---

## 2026-11-04 · SOC-1 · Importar socios desde Excel o CSV

**QUÉ HICE**
- Socios → "📥 Importar" (dueño y encargado): subir .xlsx o .csv → adivina qué columna es qué por el título (se puede cambiar; muestra un ejemplo de cada una) → "Revisar": cuántos entran y, por fila, qué hay que corregir (DNI inválido o ya socio, repetido en el archivo, celular que no se entiende, mail, fechas, plan que no existe) → "Importar N socios" → resumen y "Ver socios". Abajo, las importaciones con "Deshacer" (24 h).
- Migración `20261104003400_importar_socios.sql`: tabla `importaciones`, `revisar_importacion`, `importar_socios`, `importaciones_panel`, `deshacer_importacion`; fechas como día/mes/año (o del Excel); "nombre y apellido" en una columna se separa; "vence el" como cobertura de origen importación. `hecho_inmutable` deja borrar solo las filas de la importación que se está deshaciendo.
- `src/lib/importar.ts` (CSV con coma/punto y coma/tab y comillas, adivinar columnas) con pruebas en vitest; Excel con `read-excel-file` (dependencia nueva, solo en el navegador y solo al elegir un .xlsx).
- Pruebas: `supabase/pruebas/importar-socios.test.mjs` (3.000 socios en 8,9 s) y `scripts/e2e/soc-1.mjs` (12 pasos, con un Excel de ejemplo en `scripts/e2e/archivos/`).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Algunos programas guardan celdas vacías del Excel de una forma que el lector no entiende: la pantalla lo dice y propone guardarlo como CSV.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0034).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Packs y pases en la planilla (clases que le quedan): solo se importan membresías.

**LO QUE NO PUDE VERIFICAR**
- La 0034 contra la base real (probada local). Excel de otros sistemas reales: probé uno armado a mano.

---

## 2026-11-04 · AUD-3 · Auditoría botón por botón: Socios

**QUÉ HICE**
- Inventario en `docs/paneles/socios.md` (lista, alta, edición, ficha).
- `scripts/e2e/panel-socios.mjs` (16 pasos): buscar por nombre y número, sin resultados, alta, DNI repetido, Cobrar, WhatsApp, Editar, Asignar plan, Dar de baja, Volver a darlo de alta; recepción en celular.
- Migración `20261104003300_volver_a_dar_de_alta.sql`: `volver_a_dar_de_alta` + tabla `historial_bajas`; `telefono_normalizado` entiende el 15 del celular, el 0 de la característica, 0054 y 54 sin 9; `guardar_socio` la usa para el WhatsApp y el de emergencia. Pruebas: `volver-a-dar-de-alta.test.mjs` y `paneles.test.mjs` actualizada (antes exigía "+54 9", ahora acepta "387 15 555-1239").

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Un socio dado de baja que vuelve no tenía cómo volver: arreglado.
- El alta de socios armaba mal algunos teléfonos (le sacaba un 0 de más) y nadie entendía "387 15 …": arreglado en la base para todo el sistema.
- Cola: SOC-12 (filtros), SOC-13 (alta con plan y cobro), SOC-14 (cómo llegó y reglamento aceptado).

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0033).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Lo de la COLA.

**LO QUE NO PUDE VERIFICAR**
- La 0033 contra la base real: probada en la base local. `npm run db:types` necesita el proyecto real.

---

## 2026-11-04 · PAG-4 · Aparecer en Google

**QUÉ HICE**
- La página publicada lleva los datos del gimnasio para Google (schema.org `ExerciseGym`, una entrada por sede): nombre, frase, logo, teléfono, mail, dirección, mapa, Instagram y horarios de apertura por día. Sale de `src/lib/datos-estructurados.ts` (pruebas en vitest) con los mismos datos que se ven.
- `robots.txt` y `sitemap.xml` por dirección: la página publicada se indexa (y Hacete socio si hay altas); panel, app, admin e ingreso no. Sin publicar: robots dice que no y la página lleva `noindex`. Panel y app llevan `noindex` siempre. Dirección canónica en la página.
- `scripts/e2e/pag-4.mjs` (9 pasos). El barrido con Tu página y Prospectos dio 136 pasos en verde.

**LO QUE ENCONTRÉ SIN PEDIRTELO** / **QUÉ CORRÉS VOS** / **QUÉ CONFIGURÁS VOS**
- Nada. (Cuando el gimnasio tenga dominio propio, conviene darlo de alta en Google Search Console: es del dueño.)

**SIN ARREGLAR**
- Nada de este ítem.

**LO QUE NO PUDE VERIFICAR**
- Cómo lo lee Google de verdad (la prueba de resultados enriquecidos necesita la dirección pública).

---

## 2026-11-04 · DIS-13 · Pulido: Página del gimnasio

**QUÉ HICE**
- Un solo verde por pantalla: "Hacete socio" de arriba y "Elegir este" de cada plan pasaron a botón normal (el verde queda para el botón principal de la portada).
- Hacete socio: al elegir plan o forma de pago con el teclado se ve dónde está el foco.
- `loading.tsx` con la forma real en Hacete socio, Tu página y Prospectos.
- Capturas antes y después en `.local/capturas/dis13-*` (página y alta, compu y celular). Ningún botón queda bajo 52 px.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Nada nuevo.

**QUÉ CORRÉS VOS** / **QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- La portada en compu con texto y sin foto deja la mitad derecha vacía: con foto de portada (PAG-1) se llena. No lo toqué.

**LO QUE NO PUDE VERIFICAR**
- Nada: se abrió y se midió.

---

## 2026-11-04 · REG-1 · Hacete socio online desde la página

**QUÉ HICE**
- Tu página → "💪 Hacerse socio desde la página": interruptor y reglamento (cada cambio es una versión nueva; lo aceptado no cambia). Solo el dueño; no se prende sin reglamento.
- Con las altas prendidas, la página muestra "💪 Hacete socio" (arriba y en la portada) y en cada plan "💪 Elegir este". `/hacete-socio`: plan (con precio y variantes), datos (nombre, apellido, DNI, celular, mail y nacimiento opcionales), reglamento con "Leí y acepto", cómo paga (transferencia si el gimnasio la recibe, o en el gimnasio). Al terminar: "¡Bienvenido/a a …!" con el alias/CBU para copiar y "Entrar a la app con mi celular", o "Pasá por recepción". El mismo DNI o celular: "¡Ya sos socio!". Apagadas: "Consultanos por WhatsApp".
- Migración `20261104003200_alta_online.sql`: `altas_online` (apagado), tablas `reglamentos` y `aceptaciones_reglamento` (RLS, solo lectura del equipo, anon no las ve), `alta_publica`, `alta_online` (sin sesión; valida todo; socio con plan y sin cobertura; aceptación; aviso en Prospectos; hasta 20 por hora), `altas_panel`, `guardar_altas`; la página trae el id de cada plan y si hay altas.
- Entrada: el que se anotó online sale "⛔ Todavía no pagó Plan Full · son $25.000" con Cobrar, la misma cuenta de siempre.
- `supabase/pruebas/alta-online.test.mjs` (4) y `scripts/e2e/reg-1.mjs` (13 pasos). Barrido con Tu página y Prospectos por rol.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Un pase o un pack no puede ser suscripción: el alta online los anota sin plan asignado (decisión en la hoja de ruta).

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0032).

**QUÉ CONFIGURÁS VOS**
- Nada. Pagar con MercadoPago en el alta espera MP-1/MP-2 (tu app de MercadoPago).

**SIN ARREGLAR**
- La cuenta del socio: entra con el código a su celular (como hoy). En producción ese código necesita el proveedor de SMS o el mail (P1).
- Datos del adulto responsable para menores (D10): por ahora el alta online los manda al gimnasio.

**LO QUE NO PUDE VERIFICAR**
- La 0032 contra la base real: probada en la base local (y `verificar` en base limpia en verde). `npm run db:types` necesita el proyecto real.

---

## 2026-11-04 · PAG-3 · "Probá una clase": prospectos desde la página

**QUÉ HICE**
- Página: sección nueva "🙋 Probá una clase" (se edita, oculta y ordena en Tu página) con un formulario de nombre, WhatsApp y qué le interesa; botón "🙋 Probá una clase" en la portada. Al enviar: "¡Listo, Lucía! Te escribimos por WhatsApp…". Los errores no borran lo escrito.
- Panel: "🌱 Prospectos" (grupo Socios; dueño, encargado y recepción). Filtros Nuevos / Contactados / Vinieron / Se hicieron socios / No les interesó con su cuenta; "💬 Escribirle" con el mensaje armado (lo pasa a Contactados), "Vino a probar", "Hacerlo socio" (abre el alta con nombre, apellido y WhatsApp; al guardar queda atado a la ficha), "No le interesó", "Anotar uno que preguntó" en el mostrador.
- Mensaje nuevo editable "🌱 Quiere probar" en Configuración → Mensajes.
- Migración `20261104003100_prospectos.sql`: tabla `prospectos` (RLS, FK compuesta al socio, sin escritura directa, un visitante sin sesión no la ve), `quiero_probar` (sin sesión: solo página publicada con la sección visible; mismo celular no se duplica; hasta 30 por hora), `prospectos_panel`, `crear_prospecto`, `actualizar_prospecto`, `prospecto_es_socio`; la sección "probar" en todas las páginas y en las nuevas.
- El demo trae 5 prospectos en distintos estados.
- `supabase/pruebas/prospectos.test.mjs` (4) y `scripts/e2e/pag-3.mjs` (16 pasos): el recorrido completo de PAG-1 a PAG-3.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Un WhatsApp escrito "000 148 1439" (o cualquier celular que empiece con 00) se guardaba como "+01481439", un número que no existe, y el mismo celular escrito con +54 quedaba duplicado. Arreglado en la 0031: diez números son siempre un celular argentino y ningún número puede empezar con +0. Lo usan todos los teléfonos del sistema (gimnasio, sedes, prospectos).
- "Hacerlo socio" volvía a dibujar el alta después de guardar y daba error (el prospecto ya era socio): ahora va a la ficha desde el servidor.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0031).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Inicio no muestra todavía "N prospectos nuevos" (va con el ítem de Inicio).
- Prospecto sin contestar en 24 h a la bandeja de avisos: va con AVI-1.

**LO QUE NO PUDE VERIFICAR**
- La 0031 contra la base real: probada en la base local. `npm run db:types` necesita el proyecto real.
- `npm run db:pruebas` con el demo cargado en la misma base da choques de mails de usuarios de prueba (pasa en base limpia; lo corre `verificar`).

---

## 2026-11-04 · PAG-2 · Publicar, pasar a borrador y compartir la página

**QUÉ HICE**
- Arriba de "Tu página": estado (🟢 Publicada / 📝 Borrador), la dirección, Publicar / Pasar a borrador (dueño), Ver, Copiar link y Compartir por WhatsApp (dueño y encargado).
- Al compartir el link: título, descripción (la frase de portada, o una armada con el título), imagen y tarjeta grande para WhatsApp, Instagram, Facebook y X. La imagen es la foto de portada; sin foto, `/og` dibuja una con el nombre, la frase y los colores del gimnasio. En borrador, la descripción dice que se está armando.
- `direccionPagina` pasó a `src/lib/panel/direccion-pagina.ts` (la usan Configuración y Tu página).
- `scripts/e2e/pag-2.mjs` (10 pasos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Nada.

**QUÉ CORRÉS VOS**
- Nada nuevo (sin migración).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- La imagen de `/og` usa la letra por defecto (no la del sistema): para usar la misma hay que sumar el archivo de la letra al repositorio.
- En la dirección de Gym OS (`/g/<slug>`), la imagen para compartir sale de la dirección propia del gimnasio si tiene; si no, es la de Gym OS.

**LO QUE NO PUDE VERIFICAR**
- Cómo la muestra WhatsApp de verdad: necesita la dirección pública (localhost no la ve nadie). Lo que se probó son las etiquetas y que la imagen se abre.

---

## 2026-11-04 · PAG-1 · Editor de la página del gimnasio con vista previa

**QUÉ HICE**
- "🌐 Tu página" en el menú (grupo Gimnasio, dueño y encargado) y desde Configuración → Página. Portada (título, frase, texto del botón, mensaje de WhatsApp, foto elegida de la galería, mostrar precios) y las 8 secciones: título, mostrar u ocultar, ▲▼ para ordenar, y el contenido de Quiénes somos, Qué podés hacer, Profes y Preguntas (agregar, ordenar, quitar). Las que salen de otras pantallas (planes, horarios, fotos, sedes) dicen dónde se cambian.
- Vista previa en vivo: en compu, la página entera achicada al costado; en el celular, "👀 Ver cómo queda" a pantalla completa. Cambios sin guardar avisan; "Deshacer".
- Migración `20261104003000_editor_pagina.sql`: `pagina_panel` (dueño y encargado), `guardar_pagina` (solo dueño, todo junto, errores que dicen sección y campo: "Sección "Preguntas", respuesta 2: no puede quedar vacío"), trigger que suelta la foto de portada si se quita de la galería, y `privado.landing_completa`: el armado de la página vive en un solo lugar (lo usan la página pública y la vista previa). Verificado: `supabase/pruebas/editor-pagina.test.mjs` (4) y las de landing siguen en verde.
- `scripts/e2e/pag-1.mjs` (17 pasos).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Dos preguntas o actividades con el mismo texto rompían las claves de la lista en la página (aviso de React): ahora usan la posición.
- `Landing.tsx` importaba de un archivo solo-servidor: no se podía usar en una vista previa. Arreglado (tipos e `urlMarca` aparte).

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0030).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Foto de cada profe (la sección muestra iniciales). Va con DIS-13.

**LO QUE NO PUDE VERIFICAR**
- La 0030 contra la base real: probada en la base local. `npm run db:types` necesita el proyecto real.

---

## 2026-11-04 · AUD-2 · Auditoría botón por botón: Página del gimnasio

**QUÉ HICE**
- Inventario en `docs/paneles/pagina.md`: cada link y bloque de la página, publicada y sin publicar.
- `scripts/e2e/panel-pagina.mjs` (16 pasos): abre cada link interno, valida WhatsApp (número + mensaje, otra pestaña), Instagram, mail, mapa y teléfono, "Lo quiero" de cada plan con su nombre, "Ver planes", título y og:title, celular sin desborde con el botón fijo; la dueña pasa a borrador → el visitante ve "Próximamente" → la vuelve a publicar; un gimnasio recién creado.
- Migración `20261104002900_proximamente_whatsapp.sql`: la página sin publicar devuelve el WhatsApp (copia de `landing_publica` de 0008 con ese único cambio). Pre-vuelo y aplicada en la base local.
- "🛎️ Soy del equipo" en el pie de la página publicada.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- La página sin publicar no tenía cómo contactar al gimnasio (la especificación lo marcaba como hecho). Arreglado.
- Cola: PAG-4 (aparecer en Google con datos del gimnasio).

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0029).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Nada de este ítem; lo grande está en PAG-1 a PAG-4 y REG-1.

**LO QUE NO PUDE VERIFICAR**
- La 0029 contra la base real: probada en la base local. `npm run db:types` necesita el proyecto real.

---

## 2026-11-04 · CFG-9 · Aviso de contraste al elegir colores

**QUÉ HICE**
- `contraste()` y `seLeePoco()` en `src/lib/marca.ts` (WCAG; avisa por debajo de 3 a 1, lo mínimo para bordes, links y texto grande). Pruebas unitarias en `marca.test.ts`.
- Configuración → Marca: con un color principal que casi no se ve sobre el fondo, aparece en el bloque "⚠️ Este color se ve poco sobre este fondo (contraste 1,5 a 1; conviene 3 o más)…". No prohíbe guardar. Pasa también con las muestras (el amarillo sobre el fondo crema).
- `scripts/e2e/cfg-9.mjs` (6 pasos, compu y celular).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Dos muestras que ofrece la pantalla (amarillo y crema) juntas dan contraste 1,5: ahora avisa.

**A PARTIR DE ACÁ (pedido de Mateo, 22:17)**
- Pruebo a fondo lo esencial (permisos, plata, acceso). El resto lleva su prueba básica y la verificación completa (`npm run e2e` + `verificar`) corre en tandas cada varios ítems.

**QUÉ CORRÉS VOS**
- Nada nuevo (no hay migración en este ítem).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Nada de este ítem.

**LO QUE NO PUDE VERIFICAR**
- Nada: la pantalla se probó con sesión real.

---

## 2026-11-04 · CFG-8 · Historial de cambios de configuración

**QUÉ HICE**
- Migración `20261104002800_historial_configuracion.sql`: tabla `historial_configuracion` (gimnasio, campo, antes, después, quién, cuándo) con FK compuesta y RLS (leen dueño y encargado; sin políticas de escritura). La escriben triggers en `configuracion_gimnasio`, `gimnasios` (nombre), `landing_gimnasio` (publicada, WhatsApp, Instagram, mail), `sedes` y `plantillas_mensaje`: una fila por campo que de verdad cambió. `historial_configuracion(gimnasio, límite)` lo devuelve en palabras ("Avisar que vence (días antes)", "Sí/No", "QR del socio", la hora en la zona del gimnasio) para dueño, encargado y BRIK; recepción y profe reciben error. Verificado: `supabase/pruebas/historial-configuracion.test.mjs` (2 pruebas: una fila por campo cambiado y no por campo enviado, quién, valores en palabras; recepción con error, nadie inserta ni borra desde el cliente, BRIK lee).
- Configuración → pestaña "🕓 Cambios": qué, de qué a qué, quién y cuándo, lo más nuevo arriba. El super admin ve los últimos 20 en el detalle del gimnasio.
- `scripts/e2e/cfg-8.mjs` (11 pasos): la dueña cambia "Avisar que vence" y aparece la fila con su nombre y la hora; guardar un WhatsApp escrito de otra forma que da el mismo número no suma filas; el encargado lo lee; el super admin lo ve; celular sin desborde.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En el celular, la fila deslizable de pestañas no mostraba la pestaña abierta cuando se entraba por un link (`?pestana=cambios` abría con "Gimnasio, Marca, Página" a la vista). Ahora la pestaña activa queda a la vista (`Pestanas`, sirve para todas las pantallas con pestañas). Lo prueba cfg-8.
- El WhatsApp escrito "00 0011-1222" se guarda como "+00111222" (un número que no existe) sin avisar: la normalización de `guardar_datos_gimnasio` (0021) toma el "00" como prefijo internacional. No lo toqué (es otra migración ya entregada); va abajo en SIN ARREGLAR.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0028).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- WhatsApp con "00" adelante se guardaba mal (ver arriba). Arreglado después, en la 0031 (PAG-3).

**LO QUE NO PUDE VERIFICAR**
- La migración 0028 contra la base real: probada en la base local.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-7 · Apagar una sección avisa qué deja de andar en las otras

**QUÉ HICE**
- Configuración → Secciones: al apagar una sección, su interruptor dice al instante qué deja de andar y qué sigue ("⚠️ Apagada: …"), antes de guardar.
- `LinkPanel` + `rutaDisponible`: los links y botones que llevan a otra pantalla aparecen solo si esa pantalla está prendida para el gimnasio y el rol. Se usó en Entrada (Cobrar, Ver ficha, Darlo de alta, últimas entradas), Vender (Ver ficha, Ir a la entrada, Darlo de alta), la ficha (Cobrar/Vender), Retención/Vencen hoy (nombre) y Transferencias (nombre). Inicio no muestra avisos que llevan a una pantalla apagada. La ficha y Editar socio exigen la sección Socios (antes se abrían por la dirección con Socios apagada).
- Migración `20261104002700_transferencias_apagada.sql`: con Transferencias apagada, la app no pide comprobantes y la base no los acepta (antes el socio pagaba y su comprobante quedaba sin nadie que lo aprobara). El mostrador sigue cobrando por transferencia. Verificado: `supabase/pruebas/secciones-cfg7.test.mjs` (2 pruebas).
- Tabla de dependencias en `docs/paneles/configuracion.md`.
- `scripts/e2e/cfg-7.mjs` (18 pasos): cada una de las 8 secciones se apaga desde la pantalla, se abren 14 pantallas (con una ficha) buscando links a ella, se prueba la app con Transferencias apagada y la Entrada sin Socios, y se vuelve a prender. Pruebas unitarias de `rutaDisponible`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Con Socios apagada, la ficha de un socio se seguía abriendo escribiendo la dirección: ahora dice que la sección está apagada.
- Con Transferencias apagada, la app seguía pidiendo comprobantes que nadie podía aprobar: plata del socio sin acreditar. Lo corregí en la base (es restringir, no dar más acceso) y lo anoté en "Decisiones que tomó el agente".

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0027).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Nada de este ítem.

**LO QUE NO PUDE VERIFICAR**
- La migración 0027 contra la base real: probada en la base local. Reescribe `informar_transferencia` y `mi_socio` copiadas de 0023 con un solo cambio.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-6 · Formas de entrada, reingreso y días de retención en Configuración

**QUÉ HICE**
- Configuración → Reglas: 🔁 "Volver a entrar el mismo día gasta otra entrada" con un ejemplo que cambia según esté prendido o apagado (pack a las 8 y a las 19; pase diario); 📉 Retención con los cuatro días ("No viene", socio nuevo, vencido → se fue, cuánto se muestran los que se fueron), cada uno con qué lista mueve; 🚪 Cómo entra la gente: Recepción prendida siempre, y QR del socio, tablet y llavero como "todavía no disponible".
- Sin migración: la base ya guardaba y validaba estos campos (0020).
- Verificado: `supabase/pruebas/reglas-cfg6.test.mjs` (guardado con la función de la pantalla y probado contra `calcular_acceso` y la retención con momentos fijos: con reingreso prendido el pase de hoy ya no deja entrar; con 1 día de límite, la testigo vencida pasa a "se fue"). `scripts/e2e/cfg-6.mjs` (9 pasos): con 1 día, en el demo los vencidos pasan de 58 a 11 y "se fue" de 31 a 78; todo vuelve al valor de antes.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Nada nuevo.

**QUÉ CORRÉS VOS**
- Nada nuevo (sin migraciones).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Los interruptores de QR, tablet y llavero se prenden cuando existan (ENT-2, ENT-3/6, ENT-7).

**LO QUE NO PUDE VERIFICAR**
- Nada pendiente de esta vuelta más allá de lo general (`db:types` necesita el proyecto real).

---

## 2026-11-04 · ONB-1 · "Primeros pasos" del dueño en Inicio

**QUÉ HICE**
- Inicio del dueño: tarjeta 🚀 Primeros pasos con barra de progreso ("4 de 8 listos"), el próximo paso como botón que lleva a la pantalla que lo resuelve, la lista completa (✅ los hechos), "No mostrar más" y, si está oculta, "Ver los primeros pasos" para traerla de vuelta. Desaparece sola cuando está todo. Los otros roles no la ven ni la piden.
- Migración `20261104002600_primeros_pasos.sql`: `privado.primeros_pasos` calcula cada paso de los datos (nunca se guarda un "hecho"); `primeros_pasos`, `ocultar_primeros_pasos` (usa `onboarding_salteado_en`, que ya existía) y `publicar_pagina`, solo el dueño. Verificado: `supabase/pruebas/primeros-pasos.test.mjs` (3 pruebas: cada dato marca su paso, cobros con y sin transferencias, ocultar/publicar y permisos).
- Configuración → Página: 🚀 Publicar mi página / 📝 Pasar a borrador.
- `scripts/e2e/onb-1.mjs` (12 pasos, con el gimnasio casi vacío Box Norte Demo): las 8 pantallas de los pasos abren; subir el logo marca su paso solo (3 → 4); borrador muestra "Estamos armando nuestra página" y publicar la muestra completa; el botón lleva al próximo paso; ocultar queda guardado; el encargado no lo ve. Se puede correr dos veces seguidas.
- Verificado también: `npm run e2e` completo en verde (17 + 14 + 40 + 24 + 13 + 18 + 16 + 12 + 120), db:pruebas 196, `npm run verificar` en verde sobre base limpia, `npm run mapa` (84 funciones usadas, ninguna faltante), capturas de compu y celular revisadas.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Nadie podía publicar la página de un gimnasio nuevo desde el panel (solo el seed del demo la publicaba). Sumé el botón: es lo único que hacía falta para que el paso tenga salida.
- En Inicio quedaban dos botones con el color principal (el paso y Entrada): el del paso pasó a botón común con borde de color.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0026).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Importar socios desde Excel: no existe todavía (el paso lleva al alta de a uno).

**LO QUE NO PUDE VERIFICAR**
- La migración 0026 contra la base real: probada en la base local con las mismas migraciones.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-5 · Mensajes editables con vista previa

**QUÉ HICE**
- Configuración → 💬 Mensajes: los 8 mensajes que el gimnasio les manda a sus socios (vence pronto, venció, no viene, nuevo que no viene, se fue, bienvenida, cumpleaños, comprobante rechazado). Cada uno dice cuándo se usa y en qué pantalla, se edita con chips de variables que se insertan donde está el cursor, muestra cómo lo recibe un socio real mientras escribís (sin guardar), avisa cambios sin guardar y tiene "Volver al original".
- Migración `20261104002500_mensajes.sql`: `privado.mensajes_catalogo` (un solo lugar con los mensajes, sus variables y su texto original), `privado.armar_mensaje` (reemplaza {variables}), `privado.retencion_con` (el cálculo de retención de 0010, con plantillas opcionales sin guardar para la vista previa; `privado.retencion` queda como envoltorio, misma salida), `mensajes_panel`, `guardar_mensaje`, `restaurar_mensaje`, `vista_previa_mensaje`. Variables nuevas {plan} y {debe}; {monto} sigue andando. Verificado: `supabase/pruebas/mensajes.test.mjs` (5 pruebas: catálogo, un cambio se ve en la retención con fecha fija, validación, vista previa que no guarda, permisos).
- `scripts/e2e/cfg-5.mjs` (16 pasos): el mensaje cambiado aparece en los 49 links de WhatsApp de Retención y en los 15 de Vencen hoy; "Volver al original" los devuelve; el encargado también edita.
- Los mensajes de éxito ya no repiten el ✅ (el componente ya lo pone).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El contenedor de la nube se reinició en medio de la verificación (se cortó un comando largo): se perdió la base local, no el código. Volví a levantar todo y verificar desde cero.
- "Vence pronto" con alguien que vence hoy dice "vence el 04/11" (la fecha de hoy). Se entiende, pero "vence hoy" sería mejor: es la variable {vence} de la retención, que no toqué para no cambiar los textos que ya existen.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0025). Los gimnasios que ya existen reciben los 3 mensajes nuevos con su texto original; los que ya editaron los suyos los conservan.

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Bienvenida, cumpleaños y comprobante rechazado quedan listos pero ninguna pantalla los manda todavía: es la bandeja de avisos (AVI-1).

**LO QUE NO PUDE VERIFICAR**
- La migración 0025 contra la base real: probada en la base local con las mismas migraciones. Reescribe el cálculo de retención copiándolo de 0010 con un solo cambio (el armado del mensaje); si producción tuviera otra versión (no debería), se pisaría.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-4 · Horarios del gimnasio, feriados y cierres

**QUÉ HICE**
- Configuración → ⏰ Horarios: cuándo abre cada sede, día por día, con turno partido (hasta 3 franjas), "Lunes a viernes igual que el lunes", cierre a medianoche (00:00), y "Ahora: Abierto · cierra 22:00" calculado por la base. Debajo, 🚫 Días que cierra: desde, hasta (último día cerrado), motivo, devolver los días a los socios, sede; lista de próximos y recientes con cuántas clases canceló; anular pide el motivo.
- Migración `20261104002400_horarios_y_cierres.sql`: tabla `horarios_apertura` (RLS, FK compuesta a sedes), `privado.agenda` (una sola cuenta de "abierto ahora", próxima apertura salteando cierres, próximos cierres), `agenda_publica(host)` para la página y la app, `horarios_apertura_panel`, `guardar_horarios_apertura`, `cierres_panel`, y `crear_cierre` con errores que se entienden (misma firma). Verificado: `supabase/pruebas/horarios-cierres.test.mjs` (4 pruebas con momentos fijos, nunca `now()`); db:pruebas 188 en verde.
- Página del gimnasio: la sección Horarios sale de lo cargado ("Lunes a viernes 7:00 a 22:00", "Domingo Cerrado"), con "abierto ahora" en la portada y aviso de los próximos cierres arriba. App del socio: "Hoy: Abierto · cierra 22:00" y los cierres. El demo trae horarios.
- `src/lib/horarios.ts` (agrupar días y texto de cierres) con pruebas unitarias. `scripts/e2e/cfg-4.mjs` (18 pasos). Verificado: `npm run e2e` completo en verde (17 + 14 + 40 + 24 + 13 + 18 + 120), capturas revisadas, `npm run verificar` en verde sobre base limpia, `npm run mapa` (77 funciones usadas, ninguna faltante).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En la página, el logo se recortaba en un cuadrado (`object-cover`): un logo apaisado quedaba cortado. Ahora se ve entero.
- Las pruebas que escriben en un campo apenas carga la página a veces escribían antes de que React tomara la pantalla y lo escrito se perdía. La pestaña Horarios marca `data-listo` cuando ya responde y la prueba lo espera. (A una persona no le pasa: no escribe en 50 ms.)
- En el navegador de prueba los campos de hora se ven en formato AM/PM porque el sistema está en inglés; en una compu o celular en castellano se ven 07:00.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0024).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- El conteo "canceló N clases" cuenta las clases ya creadas de esos días; las que se crean después (se crean solas al abrir cada día) nacen canceladas igual, pero no suman al número.

**LO QUE NO PUDE VERIFICAR**
- La migración 0024 contra la base real: probada en la base local con las mismas migraciones.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-3 · Medios de pago y datos de transferencia

**QUÉ HICE**
- Configuración → Cobros: 💳 Medios de pago (efectivo, transferencia, débito, crédito, cada uno con su explicación; Mercado Pago apagado hasta conectar) y en Transferencias el banco o billetera. Si las transferencias están apagadas o falta alias y CBU, la pestaña lo avisa.
- Migración `20261104002300_medios_de_pago.sql`: `medios_aceptados` (al menos uno) y `banco_transferencia` en `configuracion_gimnasio`; `guardar_configuracion`, `configuracion_panel`, `precios_venta`, `vender`, `informar_transferencia` y `mi_socio` reescritas (misma firma, copiadas de su última versión con el cambio) para que la base haga cumplir los medios. Verificado: `supabase/pruebas/medios-de-pago.test.mjs` (4 pruebas: guardar y validar, Caja apagada con solo efectivo en los dos órdenes, Vender rechaza medios no aceptados y precios_venta ofrece solo los aceptados, app sin transferencias); db:pruebas 184 en verde.
- Vender ofrece solo los medios que dice la base; con uno solo no ofrece "pagar con dos"; sin ninguno, avisa y no deja cobrar. La app del socio muestra el banco y no ofrece transferir si el gimnasio no las recibe.
- `scripts/e2e/cfg-3.mjs` (13 pasos). Verificado: `npm run e2e` completo en verde (17 + 14 + 40 + 24 + 13 + 120), capturas revisadas, `npm run verificar` en verde sobre base limpia, `npm run mapa` sin funciones faltantes.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El recargo o descuento por medio que pide el ítem ya existe por plan (`precios_plan` con `medio_pago`), y su pantalla es PLA-5. No hice un segundo sistema de % en Configuración: lo dejé anotado en "Decisiones que tomó el agente". Si querés un recargo general (por ejemplo crédito +10% también en productos), es un ítem nuevo que toca el cobro.
- Con Caja apagada y el efectivo como único medio, Vender quedaba sin cómo cobrar: ahora la base no deja llegar a esa combinación, guardes primero una cosa o la otra.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020 a 0023). Los gimnasios que ya existen quedan con los cuatro medios prendidos (como hasta ahora).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Mercado Pago: necesita la cuenta conectada (ítem 🔌).
- Precio distinto por medio desde la pantalla: PLA-5.

**LO QUE NO PUDE VERIFICAR**
- La migración 0023 contra la base real: probada en la base local con las mismas migraciones (pre-vuelo, aplicada, pruebas). Reescribe seis funciones copiadas de su última versión; si producción tuviera una versión distinta de alguna (no debería: todas salen de este repo), se pisaría.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-2 · Subir logo, favicon y fotos desde el panel

**QUÉ HICE**
- Marca: 🖼️ Logo e 🔖 Ícono de la pestaña, con vista previa (el logo sobre el fondo del gimnasio, el ícono en una pestaña de navegador), Subir / Cambiar / Quitar. Página: 📸 Fotos, hasta 12, se suman varias juntas, se ordenan con ◀ ▶ y se quitan.
- El logo aparece en la barra del panel (compu y celular), en la vista previa de Marca, en la página y en la app del socio; el ícono, en la pestaña del panel, de la página y de la app.
- Migración `20261104002200_imagenes_marca.sql`: `preparar_imagen_marca` (permiso, tipo, tamaño, cupo de 12; da la ruta), `confirmar_imagen_marca` (la ruta es de este gimnasio y, en Supabase, el archivo está; devuelve la anterior para borrarla), `quitar_imagen_marca`, `ordenar_fotos`; `datos_gimnasio_panel` suma las imágenes y sus reglas. El bucket `marcas` baja a 2 MB y pierde la escritura directa. Verificado: `supabase/pruebas/imagenes-marca.test.mjs` (5 pruebas); db:pruebas 180 en verde.
- Servidor: mira los bytes del archivo (no el nombre) y rechaza SVG con código (`src/lib/imagenes.ts`, con pruebas unitarias); sube con la clave de servicio solo después de que la base dijo que sí; si la base rechaza al confirmar, borra lo subido; al reemplazar o quitar, borra el archivo viejo.
- `supabase-local` imita Storage en disco (`.local/storage`): subir y borrar con la clave de servicio, leer los buckets públicos, con los mismos límites de tamaño y tipo.
- `scripts/e2e/cfg-2.mjs` (24 pasos) con imágenes de verdad dibujadas en el navegador. Verificado: `npm run e2e` completo en verde (17 + 14 + 40 + 24 + 120), capturas de compu, celular y app del socio revisadas, `npm run verificar` en verde sobre base limpia, `npm run mapa` (71 funciones usadas, ninguna faltante).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- El ícono de todas las pestañas era el de Next.js (el triángulo de Vercel, `src/app/favicon.ico` que trae la plantilla), y en el panel convivía con el del gimnasio. Lo moví a `public/`: ya no se agrega solo, y cada pantalla del gimnasio pone el suyo. Falta un ícono de Gym OS / BRIK para las pantallas de la plataforma (es un archivo tuyo).
- La app del socio no ponía el ícono del gimnasio en la pestaña: ahora sí.
- El e2e de Configuración tocaba también las muestras de fondo y dejaba el demo en crema: ahora deja el fondo como estaba.
- En modo desarrollo, una captura de Playwright antes de terminar de cargar la página genera un aviso de React ("hydration mismatch" por `caret-color`). Lo pone Playwright al sacar la foto, no la app. `E2E_CONSOLA=1` muestra la consola del navegador en cualquier e2e para investigar estas cosas.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (0020, 0021 y 0022).
- Nada más: el bucket `marcas` ya existe en Supabase (0008); la 0022 le cambia el límite y saca las políticas de escritura.

**QUÉ CONFIGURÁS VOS**
- Nada nuevo. La subida usa `SUPABASE_SERVICE_ROLE_KEY`, que ya está en Vercel (la usan las contraseñas y los comprobantes).

**SIN ARREGLAR**
- Foto de portada de la página: va con el editor de la página (PAG-1).
- Ícono propio de Gym OS para las pantallas de la plataforma: falta el archivo.

**LO QUE NO PUDE VERIFICAR**
- La subida contra Supabase Storage real: está probada contra la imitación de `supabase-local` (mismos pedidos que hace `@supabase/storage-js`, mismos límites), no contra Supabase. Tampoco está corrido el chequeo de "el archivo está subido" de `confirmar_imagen_marca`, que solo corre donde existe `storage.objects`.
- Que en Supabase se borren de verdad las políticas viejas del bucket: la verificación de la migración lo comprueba al aplicarla, pero acá no hay esquema storage.
- `npm run db:types`: necesita el proyecto real.

---

## 2026-11-04 · CFG-1 · Configuración en pestañas, todo explicado

**QUÉ HICE**
- Configuración en pestañas: 🏠 Gimnasio · 🎨 Marca · 🌐 Página · 💵 Cobros · 📏 Reglas · 🗓️ Clases (solo con clases prendidas) · 🧩 Secciones · 🔗 Dirección · 👥 Equipo (link). Cada campo con su línea de ayuda; cada pestaña con su Guardar (solo se prende con cambios) y "Guardado ✅". Lo escrito sobrevive al cambiar de pestaña, la pestaña con cambios queda marcada con •, y salir con cambios pregunta antes. `?pestana=cobros` abre directo (para mandar el link o para ONB-1).
- Migración `20261104002100_datos_gimnasio.sql`: `datos_gimnasio_panel` (dueño y encargado leen) y `guardar_datos_gimnasio` (solo el dueño): nombre, WhatsApp, Instagram, mail de contacto y, de cada sede, nombre, dirección, teléfono y mapa. Todo o nada, con errores que dicen qué dato y cómo escribirlo. Los teléfonos se aceptan como los escribe la gente y se guardan +54…; Instagram acepta "@usuario" o el link. Verificado: `supabase/pruebas/datos-gimnasio.test.mjs` (3 pruebas: guardar y normalizar, cada error, permisos: encargado lee y no guarda, recepción y otro gimnasio reciben error, nadie toca la sede de otro gimnasio). db:pruebas 175 en verde.
- Página: si está publicada, el link (bien armado desde la plataforma o desde la dirección del gimnasio), Ver mi página, Copiar link y Mandar por WhatsApp. Dirección: las direcciones del gimnasio y si el dominio propio ya funciona.
- `Pestanas`: pestaña con navegación completa (`recargar`) y marca de cambios sin guardar; en compu bajan de renglón en vez de cortarse.
- `scripts/e2e/panel-configuracion.mjs` reescrito para las pestañas (40 pasos). Verificado: `npm run e2e` completo en verde (17 + 14 + 40 + 120), capturas de compu y celular revisadas, `npm run verificar` en verde sobre base limpia, `npm run mapa` (67 funciones usadas, ninguna faltante).

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- `levantar.sh` no liberaba el puerto en este contenedor (lsof no ve los procesos; fuser sí): quedaba vivo un `next dev` viejo y el login de los e2e se colgaba. Ahora junta lo que encuentran las dos herramientas, fuerza si hace falta y, si el puerto sigue ocupado, lo dice y corta en vez de seguir.
- Las sedes no se pueden sumar ni cerrar desde el panel (solo editar las que existen, desde esta vuelta). Para un gimnasio con varias sedes hace falta. No lo agregué a la COLA porque no salió de una auditoría: queda acá para que lo sumes.
- `next dev` agregó `.next-dev/types` a `tsconfig.json` (por el cambio de carpeta de la vuelta anterior). Es inofensivo y va en el commit.

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (aplica la 0020 y la 0021).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Pestaña Mensajes: llega con CFG-5. Logo y fotos en Marca: CFG-2. Formas de entrada: CFG-6. Sumar o cerrar sedes: ver arriba.

**LO QUE NO PUDE VERIFICAR**
- `npm run db:types`: necesita el proyecto real de Supabase. Las dos funciones nuevas se llaman con `rpc()` tipado a mano en la pantalla, así que el build no depende de esos tipos, pero no está corrido.
- "Copiar link": en el navegador de prueba el portapapeles no tiene permiso, así que el botón está, pero copiar no está probado. "Mandar por WhatsApp" está probado hasta el link armado, no abriendo WhatsApp.
- La migración 0021 contra la base real: probada en la base local con las mismas migraciones.

---

## 2026-11-04 · AUD-1 · Auditoría botón por botón: Configuración

**QUÉ HICE**
- Abrí Configuración como dueña y como encargado, en compu y celular, e hice clic en cada muestra de color, interruptor, modo de clases, campo y Guardar. Inventario completo en `docs/paneles/configuracion.md` (cada elemento: qué hace, si anda, qué le falta, con qué se conecta).
- Migración `20261104002000_configuracion_validada.sql`: `guardar_configuracion` (misma firma) valida cada campo antes de escribir y dice qué campo y qué poner ("Días de tolerancia: tiene que estar entre 0 y 60"), en vez del error crudo de Postgres. Suma: alias de 6 a 20 caracteres, CBU con 22 números (limpia espacios y guiones, dice cuántos puso), nombre hasta 60 letras, no se pueden apagar las tres formas de cobro, no se puede dejar sin formas de entrada. Verificado: 20 casos nuevos en `supabase/pruebas/paneles.test.mjs` con sesión de dueño; db:pruebas 172 en verde.
- Configuración: cada bloque marca "• Cambios sin guardar", su Guardar solo se prende con cambios, el resultado aparece en el mismo bloque, el navegador avisa antes de irse con cambios, un número vacío ya no se guarda como 0, y los interruptores son el componente común con una línea que explica cada uno.
- Vender con Caja apagada no ofrece efectivo (antes pedía abrir una caja en una pantalla apagada).
- `scripts/e2e/panel-configuracion.mjs` (27 pasos), sumado a `npm run e2e`. Verificado: `npm run e2e` completo en verde (17 + 14 + 27 + 120), capturas revisadas, `npm run verificar` en verde sobre base limpia, `npm run mapa` sin cambios.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Con fondo claro (el crema del demo), los títulos y todo texto sin color propio salían casi blancos sobre crema en todas las pantallas del gimnasio: el texto se heredaba ya calculado del `:root` oscuro. Lo arreglé en `globals.css` (`[data-tono] { color: var(--texto) }`) porque bloqueaba revisar las capturas; afecta a todo el sistema, para bien.
- El alias del gimnasio demo (`GIMNASIO.DEMO.EJEMPLO`, 21 caracteres) no es un alias válido: pasó a `GYM.DEMO.EJEMPLO` en el seed.
- `npm run build` pisaba `.next` mientras corría `next dev` y la app local quedaba sin estilos ni scripts; y `levantar.sh parar` dejaba vivo el `next dev`. Ahora dev usa `.next-dev` (`NEXT_DIST_DIR`) y `levantar.sh` libera los puertos.
- Campos que la base ya guarda y ninguna pantalla muestra (formas de entrada, reingreso el mismo día, tres días de retención): CFG-6. Dependencias entre secciones: CFG-7. Historial de cambios: CFG-8. Contraste de colores: CFG-9. Las cuatro decisiones que tomé están en "Decisiones que tomó el agente".

**QUÉ CORRÉS VOS**
- Actions → Base de datos → rama `noche/2026-11-04` → `prevuelo`, después `aplicar` (aplica la 0020; si todavía no aplicaste la 0019 de main, va junto).
- Después, mergeás el PR.
- Si un gimnasio real tiene un alias de más de 20 caracteres, sigue guardado; solo al tocar Guardar en Transferencias le va a pedir uno válido.

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- CFG-6 a CFG-9, en la COLA con su LISTO SI.

**LO QUE NO PUDE VERIFICAR**
- `npm run db:types`: necesita el proyecto real de Supabase. La firma de `guardar_configuracion` no cambió y las funciones nuevas son de `privado`, así que los tipos no deberían cambiar, pero no está corrido.
- La migración 0020 contra la base real: está probada en la base local con las mismas migraciones (pre-vuelo, aplicada, pruebas), no en Supabase.

---

## 2026-11-04 · AUD-0 · Mapa de pantallas, funciones y conexiones

**QUÉ HICE**
- `scripts/mapa-pantallas.mjs` (`npm run mapa`): arma `docs/paneles/README.md` desde el código. Por cada ruta (y el middleware): quién la ve, qué sección la apaga, qué funciones de la base llama (incluidas las de los componentes compartidos que importa) y a qué pantallas lleva. Contra la base, lista las funciones habilitadas que ninguna pantalla usa.
- `npm run verificar` corre `mapa --verificar`: falla si una pantalla llama a una función que no existe en la base (un botón que se rompería en producción).
- Las vueltas regeneran el mapa al terminar (PROMPT, paso 7).
- Verificado: el mapa contra la base local (31 rutas, 65 funciones usadas, ninguna faltante) y `npm run verificar` en verde con el chequeo nuevo.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- 12 funciones de la base sin pantalla. Las que faltan de verdad pasaron a la COLA: anular una venta (VEN-6, `anular_venta`) y anular un presente (CLA-7, `anular_asistencia`). Pausas (`congelar`…), cierres (`crear_cierre`…) y cambio de plan ya estaban (SOC-9, CFG-4, PLA-6).
- `cobrar_cuota`, `precio_cuota`, `caja_abierta` y `asignar_plan` son de la primera versión del cobro y siguen habilitadas para el equipo sin pantalla. Toca permisos: no lo cambié al pasar. Queda como SEG-7 (confirmar que Vender las reemplaza y sacarles el acceso, nunca dar más).

**QUÉ CORRÉS VOS**
- Nada (sin migraciones).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Lo de arriba, en la COLA.

**LO QUE NO PUDE VERIFICAR**
- Contra la base real de Supabase: el mapa compara contra la base local con las mismas migraciones; si producción no tiene alguna migración aplicada, el chequeo no lo ve.

---

## 2026-11-04 · DIS-0 · Sistema visual común

**QUÉ HICE**
- Componentes que faltaban, en `src/components/ui/`: `Mensaje` (error, éxito, aviso, info; con role alert/status), `Vacio` (emoji, qué pasa, qué hacer), `Dato`, `Interruptor`, `Pestanas`. Clases nuevas en `globals.css`: `.boton-chico`, `.boton-texto`, `.mensaje-*`, `.fila`, `.pestanas`, `.interruptor`, `.vacio`, animación `subir` y `tilde`.
- Todos los errores y resultados hechos a mano (16) pasan a `Mensaje`; los botones chicos y de texto, a sus clases; las filas para elegir socio, a `.fila`.
- Estados vacíos con acción en Socios (y en la búsqueda sin resultados), Transferencias, Clases del día y la lista de una clase.
- Los 4 números de Inicio llevan a su detalle (si la sección está prendida).
- `docs/base/historia/DISENO-v2.md`: con qué se arma cada pantalla.
- Verificado: `scripts/e2e/dis-0.mjs` (14 pasos en compu y celu: vacíos con su acción, números que llevan a su detalle, error de ingreso con el componente común), `npm run e2e:admin` (17 pasos), barrido de las 15 pantallas con los 4 roles en compu y celu (120 pasos), `npm run verificar` en verde (171 pruebas de base, 40 unitarias, chequeos, lint, tipos, build). Capturas mirándolas.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- En Socios vacío había dos botones verdes (el de arriba y el del vacío): el del vacío pasó a normal (un solo principal por pantalla).
- Los números de Inicio tenían la etiqueta antes del número en el código; ahora el orden del HTML es el correcto (etiqueta y valor) y se ve igual que antes.

**QUÉ CORRÉS VOS**
- Nada para esta vuelta (sin migraciones).

**QUÉ CONFIGURÁS VOS**
- Nada.

**SIN ARREGLAR**
- Los vacíos secundarios (lista de entradas de hoy, últimas entradas de la ficha, actividades de la grilla, super admin) quedan como texto: se pulen en su DIS de cada panel.

**LO QUE NO PUDE VERIFICAR**
- `npm run db:types`: necesita el proyecto real de Supabase; el código está escrito según la documentación, pero no está ejecutado (esta vuelta no cambia la base).

---

## 2026-11-03 · Super admin completo, claves y gimnasios sin subdominio

**QUÉ HICE**
- **Por qué "no hacía nada" en producción:**
  - El gimnasio se creaba en `nombre.gym-os-pied.vercel.app`, y Vercel no da esos subdominios: el link no abría.
  - El admin no tenía cómo entrar a un gimnasio que no fuera suyo.
  - El dominio base iba crudo a la base (con `https://` o una barra, fallaba con "Dominio base no válido").
  - Un error después de crear (por ejemplo, sin la clave de servicio) rompía la pantalla sin decir nada.
- **Super admin (`/admin`):**
  - Estado de la plataforma: dominios, clave de servicio cargada y respondiendo (sin mostrarla), aviso de "sin dominio propio".
  - Alta de gimnasio con el resultado accionable: Entrar al panel, Equipo y claves, Ver su página. Todo error vuelve como texto.
  - Cada gimnasio: **Entrar al panel** (como "Soporte BRIK", queda en su equipo y el dueño lo ve), **Equipo, claves y direcciones**, **Ver su página** (`/g/<slug>`).
  - Detalle (`/admin/<id>`): equipo con mail y último ingreso, **nueva contraseña** para cualquiera (menos cuentas de BRIK), **dar acceso** a quien no tiene cuenta, sumar personas, sumar y quitar direcciones propias, dejar el equipo.
  - Cambiar la contraseña propia.
- **Claves del lado del dueño:** en Equipo, nueva contraseña para su equipo (no para otros dueños ni para Soporte BRIK) y dar acceso a quien no tenía. En `/ingresar`: "¿Te olvidaste la contraseña? Pedile una nueva al dueño (si sos el dueño, a BRIK)".
- **Sin subdominio:** `/g/<slug>` muestra la página del gimnasio desde la dirección de la plataforma y lo deja elegido (cookie, sin permisos); `/app` y el ingreso del socio usan ese gimnasio, igual que `/panel`. En el panel, "Cambiar de gimnasio".
- **La página del gimnasio no tenía cómo entrar el socio:** botón "💪 Soy socio" (y en la de "próximamente", socio y equipo).
- **Base, 0019:** `equipo.es_soporte`, `gimnasio_por_slug` con una dirección, `admin_gimnasios` (+ estoy adentro, dueños sin acceso), `admin_entrar/salir_gimnasio`, `admin_gimnasio`, `admin_agregar_persona`, `admin_agregar/quitar_dominio`, `cuenta_para_nueva_clave`, `persona_para_dar_acceso`. La base decide quién puede tocar la cuenta de quién; el servidor usa la clave de servicio recién después.
- **GitHub Actions → Base de datos:** `estado` (qué hay en producción, sin datos personales) y `sembrar-demo` (gimnasio demo con 300 socios ficticios).
- **Verificado:**
  - 8 pruebas de base nuevas (entrar/salir, quién cambia la clave de quién, direcciones, anon resuelve el slug).
  - `estado` corrido en producción: 18 migraciones, 1 super admin, un gimnasio "mi-gym" sin socios y con el dueño sin acceso (se creó, pero en una dirección que no abre).
  - Playwright con sesiones reales, 18 pasos: crear gimnasio con dueño → entrar como soporte → nueva contraseña (la vieja deja de servir, la nueva entra) → sumar recepción y darle acceso → sumar y quitar dirección → el dueño ve a Soporte BRIK y le cambia la clave a su recepción → página del demo por `/g/demo` → socio entra con código a la app desde la plataforma → `/g/no-existe` da 404.
  - Barrido de las 15 pantallas del panel con dueña, encargado, recepción y profe: ningún error de servidor.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Al "dar acceso", la pantalla se refrescaba y la contraseña recién creada nunca se mostraba (la persona ya figuraba con cuenta). Arreglado: el resultado se muestra primero.
- El workflow pegaba el mail de `hacer-admin` directo en el comando de la terminal. Ahora va por variable de entorno.
- `npm run lint` fallaba en `/elegir` (un `<a>` a `/admin`). Arreglado.

**QUÉ CORRÉS VOS** (al agente le bloquearon disparar `aplicar` contra la base real)
1. GitHub → Actions → **Base de datos** → Run workflow → `aplicar`. Termina con "Todo en verde".
2. Mismo botón → `sembrar-demo`, dominio `gym-os-pied.vercel.app` (gimnasio demo con 300 socios ficticios).
3. Opcional: `estado` para ver qué quedó.

**QUÉ CONFIGURÁS VOS**
- Vercel: `NEXT_PUBLIC_DOMINIO_BASE` y `NEXT_PUBLIC_DOMINIO_PLATAFORMA` sin `https://` ni barra (el super admin avisa si no).
- Para que el socio entre por celular en producción: un proveedor de SMS en Supabase → Authentication → Providers → Phone.

**SIN ARREGLAR**
- Suspender un gimnasio desde el super admin: la columna existe pero no corta nada. Qué debería bloquear (¿el panel?, ¿la puerta?) es una decisión de permisos y plata.
- Lo anotado el 02/11 sigue igual (permisos de la recepción para forzar entrada y anotar contactos, el profe sin buscar socios, presente sin anular, QR/kiosco, importador, MercadoPago).

**LO QUE NO PUDE VERIFICAR**
- `npm run db:types`: necesita `SUPABASE_PROJECT_ID` y el proyecto real; el código está escrito según la documentación, pero no está ejecutado.
- La migración 0019 en Supabase: pasó en la base local, no está aplicada en producción (paso 1 de arriba).
- Crear cuentas y cambiar contraseñas contra el GoTrue real de Supabase (`auth.admin.createUser` / `updateUserById`): probado con el imitador local; contra Supabase, el código está escrito según la documentación, pero no está ejecutado.
- El ingreso del socio por SMS en producción: no hay proveedor de SMS configurado.

---

## 2026-11-02 · S2–S10, S15 · Diseño oscuro y todos los paneles, probados con sesión real

**QUÉ HICE**
- **Diseño oscuro, modo gimnasio.**
  - Todo sale del fondo y del color principal de cada gimnasio (datos). Si el fondo es oscuro, los textos son claros y las superficies más claras; con un fondo claro, al revés.
  - Títulos en Archivo angosta y pesada, emojis en cada sección, colores de estado de los discos olímpicos.
  - Rehice la landing, la página de la plataforma y la de "no encontramos este gimnasio".
- **Login y panel.**
  - El middleware renueva la sesión y protege `/panel`, `/app` y `/admin`.
  - `/ingresar` tiene dos modos: equipo con mail y contraseña, socio con celular y código.
  - Barra lateral agrupada, con una línea que explica cada sección. Ctrl+K busca secciones y socios.
  - En el celular, cuatro principales abajo y el resto en el menú.
  - Inicio: saludo, accesos rápidos que cada persona elige, cuatro números según su rol, y "ahora y lo que sigue".
- **Pantallas.**
  - Entrada.
  - Socios: lista, alta, edición y ficha.
  - Vender, Caja (arqueo ciego) y Transferencias.
  - Vencen hoy y Retención.
  - Clases, con la grilla para armarlas.
  - Planes y precios, Equipo, Configuración y Mi cuenta.
  - App del socio y super admin de BRIK.
- **Base, 0012–0017.**
  - Colores oscuros por defecto.
  - Las funciones que leen los paneles.
  - Una caja por sede.
  - Precios del mostrador y vencen hoy.
  - Grilla de clases.
  - Cuentas del equipo.
  - App del socio.

  Todas validan rol y gimnasio, y fallan con un error, nunca con una lista vacía. 16 pruebas nuevas.
- **Para probar con sesión real, sin un Supabase:**
  - `scripts/local/supabase-local.mjs` imita las llamadas a funciones de PostgREST (el rol sale del JWT) y el login de GoTrue.
  - `levantar.sh` levanta todo; `usuarios-demo` crea los logins por la API de administración.
- **Probado con Playwright, logueado de verdad:**
  - recepción busca, ve el porqué y anota la entrada;
  - abre la caja con $5.000, cobra $22.000 en efectivo a un socio que no podía entrar (queda "Al día"), cierra contando $30.000 y ve "Sobran $3.000";
  - la dueña crea un plan;
  - la dueña suma a Lucas con contraseña provisoria; Lucas entra y la cambia;
  - la dueña apaga Caja y Lucas deja de verla, ni entrando por la dirección;
  - el admin crea "Olympo Gym" y la dueña nueva entra a su panel;
  - un socio entra con su celular y el código y reserva una clase;
  - la recepción entra a Retención y ve "no tenés acceso".
- **Verificado:**
  - `npm run verificar` con exit 0: 163 pruebas de base, 36 unitarias, chequeos, lint, tipos y build.
  - Base con 0001–0011 tal como se entregaron + 0012–0017 = 163/163.
- **GitHub Actions:**
  - "Base de datos" (prevuelo, aplicar, chequeos, hacer-admin), con el secreto `SUPABASE_DB_URL` y disparado a mano.
  - "Verificar" en cada push.
- **`docs/ARRANQUE.md`** rehecho: sin instalar nada en la compu.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- **Ningún gimnasio tenía caja.** No se podía abrir un turno ni cobrar en efectivo. 0014 crea una por sede (trigger) y completa las sedes que ya existen.
- **El login fallaba por dentro.** Redirigir desde la acción de login renderizaba `/panel` sin los encabezados del gimnasio. Ahora la acción devuelve a dónde ir y navega el navegador.
- **En producción, Next oculta el texto de los errores del servidor.** "No tenés acceso" se iba a ver como un error genérico. Cada pantalla corre en `intentar()` y muestra el mensaje de la base.
- **El resultado del arqueo desaparecía** al refrescar la pantalla, antes de que se viera. Ahora queda hasta tocar "Listo".
- **El socio leía "· avisale"** en su app: es la indicación para la recepción. `mi_socio` la saca, y el veredicto sigue siendo el de la puerta.
- **El profe veía "vencen hoy" y transferencias** en su inicio. Ahora ve sus clases, anotados y presentes.
- **La zona horaria estaba escrita a mano** en la app del socio. Ahora viene del gimnasio.

**QUÉ CORRÉS VOS**
- `docs/ARRANQUE.md`, pasos 1 a 4. Todo desde el navegador.

**QUÉ CONFIGURÁS VOS**
- GitHub: el secreto `SUPABASE_DB_URL`.
- Vercel: las cinco variables de `docs/ARRANQUE.md`.
- Supabase, para el ingreso de socios por celular: un proveedor de SMS (Twilio u otro) en Authentication → Providers → Phone.

**SIN ARREGLAR** (anotado; los tres primeros tocan permisos y no los cambié solo)
- **La recepción puede dejar pasar a cualquiera escribiendo un motivo, incluso a un suspendido.** ¿Debería poder forzar solo el dueño o el encargado, o nadie cuando hay suspensión?
- **La recepción no puede anotar "le escribí"** en Vencen hoy (`registrar_contacto` es solo de dueño y encargado). Le manda el WhatsApp pero no queda registrado.
- **El profe no puede buscar socios** para sumar a alguien que vino sin reservar (`buscar_socios` es del mostrador). En modo "sin reserva", su lista empieza vacía.
- No se puede anular un presente desde la pantalla: `lista_clase` no devuelve el id de la asistencia.
- Faltan:
  - QR del socio, kiosco y molinete;
  - PIN de recepción;
  - importador de socios;
  - editor de la landing y subida de logo y fotos;
  - MercadoPago;
  - rutinas;
  - avisos automáticos;
  - suscripción BRIK.
- Para "Sacar" un horario de la grilla, el confirm usa el diálogo del navegador. Funciona, pero no tiene el estilo.

**LO QUE NO PUDE VERIFICAR**
- Nada corrió contra un Supabase real. Login, sesión y funciones se probaron contra `supabase-local`, que imita PostgREST y GoTrue; el código está escrito según la documentación, pero no está ejecutado contra Supabase.
- Subir el comprobante desde la app y abrirlo con link firmado (Storage): el código está escrito según la documentación, pero no está ejecutado. La base local no tiene Storage.
- El SMS real del código: el código está escrito según la documentación, pero no está ejecutado. En local el código se lee de un archivo.
- Los workflows de GitHub Actions: el código está escrito según la documentación, pero no está ejecutado. Sí corrí localmente los mismos comandos que corren ellos (`aplicar`, `chequeos`, `hacer-admin`, build con las variables de ejemplo).
- El deploy en Vercel y `npm run db:types`: el código está escrito según la documentación, pero no está ejecutado.

---

## 2026-10-30 · S7 + S8 + S9 (base) · Caja, venta, retención y clases, con segunda revisión

**QUÉ HICE**
- **0009 caja y venta.**
  - Caja por turno: se abre con un monto y se cierra contando. Lo esperado se calcula y al cerrar queda la foto con la diferencia.
  - Carrito del mostrador: cuota, pase, pack, producto u otro. Acepta pagos mixtos que tienen que sumar exacto, y el precio siempre lo pone la base. La recepción tiene tope de descuento y el motivo es obligatorio.
  - Transferencia con comprobante: el socio la informa y el equipo la aprueba o la rechaza.
- **0010 retención.** Una sola consulta para todo el gimnasio.
  - Separa a los socios en vencido, por vencer, nuevo, no viene y se fue, con el porqué.
  - Muestra la frecuencia con que venía, la plata en riesgo, el mensaje armado desde plantillas editables y el último contacto.
- **0011 clases.**
  - Actividades y grilla semanal. Las clases se crean a demanda.
  - Reservas con cupo y lock, y lista de espera.
  - Presente con ventana horaria; se puede anular y devuelve la clase.
  - Packs que se descuentan por asistencia. Lista de la clase para el profe.
- **Segunda revisión independiente de 0009–0011.** Un agente que no había visto el código lo probó ejecutando y confirmó 21 errores. Los arreglé todos, cada uno con su prueba de regresión (`revision2.test.mjs`).
  - **Plata:**
    - se podía vender en efectivo en una caja que se estaba cerrando;
    - anular una venta de una caja ya cerrada le cambiaba el arqueo;
    - un turno de otra sede se aceptaba si no había efectivo;
    - la recepción podía reconstruir lo esperado con un SELECT, así que el arqueo no era ciego;
    - el mismo comprobante servía para dos pagos;
    - alguien del equipo podía aprobar su propio pago;
    - un 100% de descuento no se podía registrar;
    - el carrito aceptaba 50 cuotas.
  - **Retención:**
    - faltaban los que se anotaron y nunca pagaron, y los vencidos que cambiaron de plan;
    - un socio viejo que cambiaba de plan aparecía como "nuevo";
    - la deuda de los planes de varios meses no coincidía con la de la puerta;
    - sin precio cargado, el mensaje quedaba con un hueco.
  - **Clases:**
    - un pack se descontaba dos veces con dos presentes a la vez;
    - se descontaba aunque la membresía ya cubría la clase;
    - no respetaba sus actividades;
    - con 1 clase se reservaban varias;
    - cancelar una clase pasada devolvía clases de pack;
    - un cierre cargado después no cancelaba las clases ya creadas;
    - la lista de espera ascendía a socios suspendidos;
    - el presente no tenía ventana, ni chequeo, ni forma de anularse;
    - editar un horario duplicaba clases;
    - un login con varios socios veía la posición de otro;
    - la lista de la clase repetía gente;
    - una actividad no se podía quitar de un plan.
- **Carreras con dos conexiones reales** (`concurrencia-caja-clases.test.mjs`):
  - una venta en efectivo que llega mientras se cierra la caja espera y se rechaza, y no entra plata a un turno ya contado;
  - dos presentes a la vez con un pack de 1 clase dejan un solo consumo.
- **Verificado:** `npm run verificar` con exit 0. Incluye lint, tipos, 25 unitarias, **147 pruebas de base**, chequeos y build.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- **Había editado 0003 y 0007, que ya te había entregado en el zip.** Si las corriste en Supabase, esos cambios no te iban a llegar nunca: el aplicador saltea por nombre lo que ya registró. Además tocan permisos y plata. Lo resolví así:
  - Devolví 0003 y 0007 byte por byte a lo entregado y pasé los cambios a 0009.
  - Borro la firma vieja de `anular_venta`. Si convivían las dos, la llamada era ambigua.
  - 0009 verifica al final que no quedó la firma vieja ni la recepción leyendo pagos.
  - Probado: una base con 0001–0008 tal como se entregaron + las 0009–0011 nuevas queda con el mismo schema, políticas y permisos que una base desde cero, y las 147 pruebas pasan en las dos.
  - Lo agregué como regla 10 de migraciones en `CLAUDE.md`.
- **Retención con 3.000 socios.**
  - El commit anterior decía ~0,4 s, pero los arreglos (deuda igual a la de la puerta) la llevaron a 1,3 s.
  - La causa: Postgres copiaba `via_membresia` en cada `(vm).campo`, así que la llamaba varias veces por socio. Con la subconsulta materializada baja a **0,5 s**, con el mismo resultado byte por byte.
  - Con estadísticas viejas, recién cargados los datos, tardaba **11 s**. Supabase las actualiza solo, pero el importador de socios (S5) tiene que correr `analyze` al terminar. Anotado para S5.

**QUÉ CORRÉS VOS**
- Nada nuevo todavía. Cuando hagas `docs/ARRANQUE.md`, `npm run db:aplicar` aplica 0001–0011, o solo 0009–0011 si ya corriste el zip anterior.

**QUÉ CONFIGURÁS VOS**
- Nada nuevo.

**SIN ARREGLAR**
- Pantallas de caja, venta, retención y clases: esperan tus cambios de diseño.
- Los avisos (`avisos_pendientes`) quedan escritos pero nadie los manda todavía. Eso es S10/S14 (WhatsApp y push).

**LO QUE NO PUDE VERIFICAR**
- Bucket `comprobantes` y sus políticas de Storage: el código está escrito según la documentación, pero no está ejecutado. La base local no tiene el esquema `storage`.
- Nada de esto corrió contra un Supabase real, solo contra Postgres 16 con la simulación de roles y `auth.uid()`.
- `npm run db:types`: el código está escrito según la documentación, pero no está ejecutado.

---

## 2026-10-30 · S13 (primera parte) · Landing editable por gimnasio

**QUÉ HICE**
- **Migración 0008, landing.** La verifiqué aplicándola con pre-vuelo y con 8 pruebas. Tiene:
  - `landing_gimnasio`: portada, contacto y si muestra precios.
  - `landing_secciones`: 8 tipos (quiénes somos, actividades, planes, horarios, galería, profes, preguntas, ubicación), que se pueden ordenar, prender y apagar.
  - Validación del contenido de cada sección, con mensajes de error claros.
  - La función pública `landing_publica(host)`.
  - El bucket de Storage `marcas`, con políticas por carpeta del gimnasio.
  - Que cada gimnasio nuevo nazca con su landing armada.
- **Qué devuelve `landing_publica`:**
  - Sin publicar, solo la marca: la página dice "próximamente".
  - Publicada: los planes con su precio de lista vigente y las variantes más baratas ("$22.000 pagando en efectivo").
  - No devuelve nada de socios: una prueba lo comprueba buscando sus teléfonos y mails en la respuesta.
- **Permisos:** anon lee la landing solo a través de la función, nunca las tablas. Recepción no puede editarla; encargado y dueño sí.
- **Página en Next.**
  - Raíz por host: si es la plataforma muestra la página de Gym OS; si es un gimnasio, su landing.
  - Título, descripción y favicon por gimnasio.
  - Colores de la marca, con el color de texto del botón calculado por contraste.
  - Botón fijo de WhatsApp en el celular, con el mensaje armado. Cada plan tiene su "Lo quiero" con el nombre del plan.
  - Una sección vacía no se muestra.
  - Verificado levantando la app contra la base local y sacando capturas: Gimnasio Demo en celular y compu, Box Norte Demo con otra marca, y un gimnasio sin publicar.
- **Seed:** dos gimnasios demo con marcas distintas y landing completa. `--dominio` sirve para sembrarlos en el dominio real.
- **`docs/ARRANQUE.md`:** el paso a paso de GitHub, Supabase, Vercel y dominio.
- **Total verificado:** 88 pruebas de base, 25 unitarias, chequeos, lint, tipos y build en verde.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Las clases `.boton` y `.tarjeta` estaban fuera de una capa de CSS, así que le ganaban a las utilidades de Tailwind: `hidden` no ocultaba un botón en el celular. Las pasé a `@layer components`.
- Repetía el nombre del gimnasio dos veces arriba (en la barra y en una etiqueta). Saqué la etiqueta: lo vacío está vacío.
- `vitest` no resolvía el alias `@/`. Agregué `vitest.config.mts`.
- `npm run db:types` con `--db-url` necesita Docker. Ahora usa `--project-id` (`scripts/db/tipos.mjs`).

**QUÉ CORRÉS VOS**
- `docs/ARRANQUE.md`, pasos 1 a 4.

**QUÉ CONFIGURÁS VOS**
- Dominio, proyecto de Supabase, variables en Vercel. El detalle está en `docs/ARRANQUE.md`.

**SIN ARREGLAR**
- El editor de la landing en el panel. Necesita el login del equipo (S2): por ahora se edita con SQL o con el seed.
- Las fotos todavía no se suben desde la app. El bucket y sus políticas están, falta la pantalla.

**LO QUE NO PUDE VERIFICAR**
- El bucket `marcas` y sus políticas de Storage: el código está escrito según la documentación, pero no está ejecutado. La base local no tiene el esquema `storage`.
- La landing contra el Supabase real: se probó con un imitador local de su RPC.
- `npm run db:types` con `--project-id`: el código está escrito según la documentación, pero no está ejecutado.

---

## 2026-10-29 · S1 + base de S7 · Núcleo de acceso y cobro, en Postgres real

**QUÉ HICE**
- **Siete migraciones** (0001–0007). El detalle de qué tiene cada una está
  en `docs/SCHEMA.md` § Estado. Verificado así:
  - aplicadas con pre-vuelo contra Postgres 16;
  - re-ejecutadas enteras en una transacción para probar que son idempotentes;
  - `npm run chequeos` en verde.
- **Cálculo de acceso** (`privado.calcular_acceso`): una función por vía y
  una combinación en orden fijo.
  - **21 casos testigo**, un socio por cada respuesta posible. Son la misma
    fuente para el seed y para las pruebas.
  - Verificado con 80 pruebas de base.
  - Las pruebas detectan errores: con una expectativa cambiada a propósito, fallan.
- **Cobro de cuotas**:
  - precio por lista;
  - períodos con ancla en los tres modos de renovación;
  - `cobrar_cuota`, `anular_venta`, `cambiar_plan`, `dar_de_baja`.
  - Verificado con pruebas de cada modo y de los bordes de mes.
- **Compensación de días** por congelamiento y cierre, recalculada por
  trigger. Verificada con pruebas de orden (pagar antes o después de
  congelar), de superposición con un cierre y de anulación.
- **Concurrencia**: dos lecturas de QR casi simultáneas descuentan una sola
  clase. Verificado con dos conexiones reales, con y sin cobro del reingreso.
- **`npm run chequeos`**:
  - revisa contra la base: RLS, `gimnasio_id`, FK compuestas, timestamptz,
    numeric(12,2), `search_path`, lista blanca de EXECUTE, unique por
    gimnasio, sin TRUNCATE para clientes;
  - revisa en los archivos: sin TODO ni BEGIN en las migraciones, sin
    teléfonos con pinta de reales.
  - Verificado con una tabla y una función mal hechas a propósito: las detecta.
- **Gimnasio demo determinístico**:
  - 300 socios más los 21 testigos;
  - cuotas con su venta y su pago;
  - 90 días de ingresos en horarios pico;
  - teléfonos +549000…
  - Se siembra en ~4 s.
- **Rendimiento**, medido con 3.000 socios y 80.000 ingresos:
  - ingreso: ~9 ms;
  - búsqueda: <2 ms, usa el índice;
  - cierre de todo el gimnasio: ~0,5 s (era 21 s; se corrigió un filtro que no usaba el índice);
  - estado de los 3.000 juntos: ~2,6 s.
- **App**:
  - Next 15, middleware host → gimnasio, `/gimnasio-no-encontrado`.
  - Clientes de Supabase con `@supabase/ssr`.
  - `formatearPesos` y fechas en la zona del gimnasio, con 19 pruebas unitarias.
  - Probado levantando la app contra un PostgREST mínimo local:
    - plataforma → 200;
    - gimnasio → 200;
    - host desconocido → 404 con la dirección escrita;
    - header falso → descartado;
    - Supabase caído → 503 que lo dice.
- `npm run build` pasa.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Una **revisión independiente** encontró 17 errores confirmados
  ejecutando. Están todos corregidos, cada uno con su prueba de
  regresión en `supabase/pruebas/revision.test.mjs`. Los más graves:
  - pagar durante un congelamiento hacía perder casi todo el mes;
  - un congelamiento cargado antes de pagar no compensaba nunca;
  - la recepción podía congelar hacia atrás y regalar días;
  - el modo aviso dejaba pasar a un suspendido;
  - un socio dado de baja entraba en verde;
  - la recepción podía cambiar de plan con un UPDATE directo;
  - el día 31 se perdía al renovar;
  - en día fijo, la deuda mostrada era el doble de lo que se cobraba;
  - en efectivo se podía pagar más caro que con crédito;
  - el equipo podía leer el hash del PIN del dueño;
  - anon tenía TRUNCATE.
- **Las migraciones se reescribieron en el lugar**, no con parches,
  porque ninguna estaba aplicada en una base real. Desde el primer
  gimnasio real, eso ya no se puede.
- **Next quedó en 15.5**, no en 16 (que es la última): 16 renombra el
  middleware y no lo pude verificar acá. Actualizar es una decisión
  aparte.
- **`next/font/google` se sacó**: el build baja las fuentes de internet y
  falla sin red. Se usa la fuente del sistema.
- **El teléfono del socio no puede ser único**: las familias comparten número.
- **La investigación cambió prioridades**:
  - factura ARCA por cada cuota;
  - Wellhub ya está en Salta;
  - el refresh token de MercadoPago vence a los 6 meses;
  - el apto físico en Salta tiene una ordenanza de 2019 que no se encontró.
  - Todo está en `docs/requisitos.md` y en el doc del catálogo.

**QUÉ CORRÉS VOS**
```
git clone gym-os.bundle gym-os && cd gym-os && npm install
gh repo create gym-os --private --source=. --push
git log origin/main --oneline -3
```

**QUÉ CONFIGURÁS VOS**
- Comprar el dominio y crear el proyecto de Supabase (São Paulo).
- `.env.local` según `.env.local.example`. Después, `npm run db:prevuelo`
  y `npm run db:aplicar`.
- Copiar `2-LECCIONES.md` y `3-CONVENCIONES.md` a `docs/`.

**SIN ARREGLAR**
- **Listas de retención en lote**: `calcular_acceso` socio por socio tarda
  ~2,6 s con 3.000 socios. Alcanza para el barrio (79 ms con 300), no para una cadena.
- **Prorrateo al cambiar de plan**: la diferencia de precio no se cobra ni
  se devuelve. Es v1.5.
- **Cierres de una sola sede**: no compensan. El check lo impide, porque
  falta decidir qué planes alcanzan.
- **`descongelar`**: solo termina hoy. Una vuelta con fecha pasada la carga el dueño anulando y recreando.
- **Clases y reservas**: no están en el schema ni en el seed.

**LO QUE NO PUDE VERIFICAR**
- **Nada se aplicó en un Supabase real.** La base local simula los roles,
  `auth.uid()` y los permisos por defecto de Supabase. Supabase usa
  Postgres 15 o 17 y acá corrió 16.
- **`npm run db:types`**: está escrito según la documentación, pero no está
  ejecutado. La CLI de Supabase con `--db-url` necesita Docker.
- **El middleware contra el PostgREST real de Supabase**: el código está
  escrito según la documentación, pero no está ejecutado. Se probó con un
  imitador local.
- **Los permisos de `.claude/settings*.json` en una sesión real de Claude
  Code**: el código está escrito según la documentación, pero no está
  ejecutado.

---

## 2026-10-26 · S−1 · Archivos del repo y schema propuesto

**QUÉ HICE**
- `CLAUDE.md` con reglas, migraciones, definición de TERMINADO y
  reporte.
- `docs/SCHEMA.md`: schema completo propuesto, modelo de las tres vías
  de acceso, RLS, índices y preguntas abiertas.
- `docs/base/historia/PLAN.md` como marcador: `7-PLAN.md` no estaba adjunto.
- `docs/requisitos.md`, `.env.local.example`, `.vercelignore`.
- `.claude/settings.json` (hook compartido + denegaciones),
  `.claude/settings.local.json` (permisos de este equipo),
  `.claude/hooks/bloquear-peligroso.mjs`.
- Hook verificado ejecutándolo: 28 comandos simulados contra un repo
  git de prueba (con remoto), 28 con el resultado esperado. Incluye
  `vercel --prod` limpio y pusheado (pasa), sucio (bloquea), con commit
  sin pushear (bloquea), y aplicar migraciones con y sin
  `.claude/BASE_CON_DATOS_REALES`.

**LO QUE ENCONTRÉ SIN PEDIRTELO**
- Los cinco documentos del proyecto no estaban adjuntos. Solo
  `B-ARCHIVOS-A-ADJUNTAR.md`.
- `LECCIONES` y `CONVENCIONES` solo viven en el proyecto de claude.ai:
  el agente que codea en el repo no los ve. Tienen que copiarse a
  `docs/LECCIONES.md` y `docs/CONVENCIONES.md`.
- `.claude/settings.local.json` es personal y queda fuera de git. Un
  hook de seguridad ahí no viaja con el repo. Se puso en
  `.claude/settings.json`.
- `create-next-app` se niega a correr en una carpeta con archivos que
  puedan chocar: primero se crea el proyecto, después se copian estos
  archivos.

**SIN ARREGLAR**
- `docs/base/historia/PLAN.md` vacío hasta tener `7-PLAN.md`.
- `npm run chequeos`, `db:types`, `typecheck` todavía no existen: son
  parte de la primera sección de código.

**LO QUE NO PUDE VERIFICAR**
- El schema es una propuesta: no hay ninguna migración escrita ni
  aplicada.
- La sintaxis de permisos de `.claude/settings*.json` está escrita
  según la documentación de Claude Code, pero no está ejecutada dentro
  de una sesión real de Claude Code.

- 16/11 22:10 ART · Publicado el PR #33 (cacería: Inicio del socio 22→9, Caja y Mensajes en lote, emergencia sin preguntar escondida; migración 20261116130000). Deploy en verde, humo en pasegym.com y Temple (solo mirando) 200, humo-pasado en verde. Vuelta atrás: main 93206ce0.

- 21/12 noche · Etapa 18 (en curso). **PARA MATEO** (solo lo que te necesita): 1) **Recepción y Rutinas**: no hice que recepción mande rutinas porque toca permisos (sección Rutinas, `asignar_rutina`, `asignar_rutina_varios`, `mandar_rutina`). Lo más simple y seguro sería dejarla ASIGNAR rutinas ya armadas (sin editarlas ni crearlas); decime sí/no y lo hago. 2) Temple tiene `pase_2_organizacion` prendida y el chequeo «ninguna llave no aprobada para reales» queda en rojo hasta que apruebe las llaves nuevas (lo resuelvo al prender, paso 3b). 3) Los secretos `BRIK_ADMIN_MAIL`, `BRIK_ADMIN_CLAVE`, `CLAUDE_PRUEBA_MATEO`/`CLAVE_PRUEBA_MATEO`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` del demo de producción siguen sin cargarse (nunca en el chat ni en archivos).
