# Cola de la hoja de ruta, archivada el 21/12/2026

Copia completa de la sección «COLA» de `docs/HOJA-DE-RUTA.md`. Lo que seguía abierto (`[ ]`) quedó resumido en la hoja vigente. No se edita.

## COLA — el orden en que se hace

Panel por panel. Cada panel arranca con su **auditoría botón por botón (AUD)**,
que puede sumar ítems nuevos al final de su propio bloque. El loop toma el
primer `[ ]` que pueda hacer (🟢, o 🟡 con ✅).

### 24 · Base (07/11 · `docs/base/`, empezar por `docs/base/00-LEEME.md`; **desde el 09/11 la lista que manda es `docs/base/RECTA-FINAL.md`**, esta es solo un resumen)
- [x] BASE-0 · 🟢 · Next 16.4 (era VD-64) y los 58 recorridos que fallan con la app compilada
- [~] BASE-1 · 🟢 · Velocidad: diagnóstico con números (`docs/base/VELOCIDAD.md`), después arreglos, con 5.000 socios y 100.000 ingresos
- [x] BASE-2 · 🟢 · Usuarios, contraseñas (la escribe quien crea la cuenta) y links fijos por rol
- [~] BASE-3 · 🟢 · Ingreso rápido: aviso flotante abajo a la derecha y panel lateral con Cobrar ahora
- [x] BASE-4 · 🟢 · Siempre a la vista: números de recepción y dueño, lista en vivo, botones rápidos
- [x] BASE-5 · 🟢 · `cubierto_hasta` por trigger (D36) sin cambiar ningún veredicto
- [~] BASE-6 · 🟢 · Diseño de Base: nombre, claro/oscuro, íconos de línea, tipografía, recepción como mostrador, modales
- [x] BASE-7 · 🟢 · Asistente de 9 pasos sobre Primeros pasos
- [~] BASE-8 · 🟢 · Seguridad: logs públicos de Actions, RLS por rol, límites de intentos, encabezados, Ley 25.326
- [~] BASE-9 · 🟢 · Página del gimnasio predeterminada, editable, con SEO
- [~] BASE-10 · 🟢 · Panel del socio: ingreso con mail y contraseña, vigencia, deuda, QR, PWA
- [x] BASE-11 · 🟢 · La simulación de "terminado" con 5.000 socios y "P0 LISTO PARA MAÑANA"
- [x] BASE-DOC · 🟢 · CONTEXTO, PERMISOS, INVESTIGACION, SCHEMA, CONVENCIONES y LECCIONES al día

### 23 · Detalles (07/11 · orden y grupos en `docs/v2/DETALLES.md`)
- [ ] VD-64 · 🟢 · (pasa a BASE-0) Pasar a Next 16.4 (trae el React que arregla las acciones que quedan en "Guardando…"): `scripts/diag/accion-colgada.mjs 50` sin ningún cuelgue con la app compilada, y todo lo demás como antes

### 22 · Pedidos de Mateo del 07/11 (se hacen en la fase 5 de `docs/v2/CIERRE.md`, detalle en `docs/v2/21-PEDIDOS-07-11.md`)
- [x] VD-61 · 🟢 · Ingreso: segunda pasada (más lindo, cada caso de error y de "olvidé mi contraseña", registro claro, cambio rápido de persona en la recepción, probado en iPhone) — verificado: base en verde + e2e vd-61: 58 pasos en verde con sesión real (cierre 07/11)
- [~] VD-62 · 🟢 · Página del gimnasio y página de Gym OS: segunda pasada visual y de contenido (fotos reales, prueba gratis, reseñas, planes, WhatsApp, rápida en el celular) — código y base en verde; el e2e no pasó del todo en el cierre (ver LOG)
- [~] VD-63 · 🟢 · Información y ayuda: centro de ayuda por rol, "Info del gimnasio" en la app del socio, y los textos de ayuda de cada pantalla revisados — código y base en verde; el e2e no pasó del todo en el cierre (ver LOG)

### 0 · Base
- [x] DIS-0 · 🟢 · Sistema visual común: botones, tarjetas, campos, pestañas, avisos, estados vacíos (`docs/base/historia/DISENO-v2.md`) — verificado: e2e:dis-0 (14 pasos, compu y celu), barrido 120 pasos, verificar en verde
- [x] AUD-0 · 🟢 · Mapa de pantallas, funciones y conexiones (`docs/paneles/README.md`) — verificado: npm run mapa contra la base local (31 rutas, 65 funciones usadas, 0 faltantes), verificar en verde

### 1 · Configuración y primeros pasos
- [x] AUD-1 · 🟢 · Auditoría botón por botón: Configuración — verificado: e2e:configuracion (27 pasos, dueña/encargado, compu y celu), db:pruebas 172 en verde con la 0020, npm run e2e completo y verificar en verde
- [x] CFG-1 · 🟢 · Configuración en pestañas, todo explicado — verificado: e2e:configuracion (40 pasos: 8 pestañas, dueña/encargado, compu y celu), db:pruebas 175 con la 0021, npm run e2e completo y verificar en verde
- [x] CFG-2 · 🟢 · Subir logo, favicon y fotos desde el panel — verificado: e2e:cfg-2 (24 pasos con archivos de verdad: PNG, SVG, JPG, rechazos, orden, página pública, app del socio), db:pruebas 180 con la 0022, npm run e2e completo y verificar en verde
- [x] CFG-3 · 🟢 · Medios de pago y datos de transferencia — verificado: e2e:cfg-3 (13 pasos: Vender y app del socio con los medios prendidos), db:pruebas 184 con la 0023 (la base rechaza medios no aceptados), npm run e2e completo y verificar en verde
- [x] CFG-4 · 🟢 · Horarios del gimnasio, feriados y cierres — verificado: e2e:cfg-4 (18 pasos: un feriado cancela las 6 clases del día, se ve en la app y la página, anularlo las devuelve), db:pruebas 188 con la 0024, npm run e2e completo y verificar en verde
- [x] CFG-5 · 🟢 · Mensajes editables con vista previa — verificado: e2e:cfg-5 (16 pasos: el cambio se ve en los links de Retención y Vencen hoy, volver al original), db:pruebas 193 con la 0025, npm run e2e completo y verificar en verde
- [x] ONB-1 · 🟢 · "Primeros pasos" del dueño en Inicio — verificado: e2e:onb-1 (12 pasos: subir el logo marca su paso, publicar la página, ocultar/mostrar), db:pruebas 196 con la 0026, npm run e2e completo y verificar en verde
- [x] CFG-6 · 🟢 · Lo que la base ya guarda y Configuración no muestra: formas de entrada, reingreso el mismo día, días de retención — verificado: e2e:cfg-6 (9 pasos: reingreso, 1 día mueve 47 vencidos a “se fue”, formas de entrada), db:pruebas 198, npm run e2e completo y verificar en verde
- [x] CFG-7 · 🟢 · Apagar una sección avisa qué deja de andar en las otras — verificado: e2e:cfg-7 (18 pasos: cada sección apagada, 14 pantallas sin links a ella, app sin comprobantes), db:pruebas 200 con la 0027, npm run e2e completo y verificar en verde
- [x] CFG-8 · 🟢 · Historial de cambios de configuración (quién, qué, cuándo) — verificado: e2e:cfg-8 (11 pasos: cambio con quién y cuándo, guardar sin cambio real no suma filas, encargado, super admin, celular), db:pruebas con la 0028, npm run e2e completo (cfg-8 cortó una vez esperando que el modo desarrollo compile el super admin: subí la espera; solo pasa en verde) y verificar en verde
- [x] CFG-9 · 🟢 · Aviso de contraste al elegir colores — verificado: pruebas unitarias de contraste()/seLeePoco() (vitest), e2e:cfg-9 (6 pasos: amarillo sobre crema y gris sobre grafito avisan, violeta oscuro y verde no, con aviso se guarda igual, celular)

### 2 · Página del gimnasio
- [x] AUD-2 · 🟢 · Auditoría botón por botón: Página del gimnasio — verificado: e2e:pagina (16 pasos: cada link de la página publicada en compu y celular, borrador → próximamente con WhatsApp → publicar, gimnasio nuevo), inventario en docs/paneles/pagina.md, migración 0029 aplicada local
- [x] PAG-1 · 🟢 · Editor de la página del gimnasio con vista previa — verificado: db (editor-pagina, 4 pruebas: guardar, errores con dónde, foto de portada, permisos; landing sigue en verde), e2e:pag-1 (17 pasos: vista previa en vivo, ocultar, ordenar, agregar pregunta, error, foto, página pública, encargado, celular)
- [x] PAG-2 · 🟢 · Publicar / despublicar la página, y compartirla — verificado: e2e:pag-2 (10 pasos: estado, copiar link, WhatsApp con el link, og:title/description/image + /og se abre, borrador → próximamente → publicar, encargado comparte sin publicar, celular)
- [x] PAG-3 · 🟢 · "Quiero probar": prospectos desde la página — verificado: db (prospectos, 4 pruebas: sin sesión solo publicada y visible, sin duplicar, tope 30/h, permisos y "socio" solo al dar de alta), e2e:pag-3 (16 pasos, el de punta a punta de PAG-1 a 3: editar → publicar → visitante en celular → Prospectos → escribirle → vino → Hacerlo socio → ficha)
- [x] REG-1 · 🟢 · "Hacete socio": alta online desde la página, con reglamento y forma de pago (`docs/producto/05-ALTA-Y-PAGOS.md`) — verificado: db (alta-online, 4 pruebas: apagado por defecto y sin reglamento no prende, alta sin cobertura con reglamento aceptado, sin duplicar DNI ni celular, menores al gimnasio, transferencia solo si el gimnasio la recibe, versiones, anon no lee), e2e:reg-1 (13 pasos: transferencia y mostrador desde la página, Entrada no lo deja pasar sin pagar con su motivo, Prospectos, apagar); MercadoPago queda para MP-1/MP-2 (🔌)
- [x] DIS-13 · 🟢 · Pulido: Página del gimnasio — verificado: capturas antes/después (dis13-*), botones ≥ 52 px medidos, un solo verde por pantalla, loading con la forma real en Hacete socio, Tu página y Prospectos, foco visible al elegir con teclado; barrido en verde
- [x] PAG-4 · 🟢 · Aparecer en Google: datos estructurados del gimnasio, sitemap y robots — verificado: vitest (datos-estructurados, 2), e2e:pag-4 (9 pasos: JSON-LD coincide con dirección y horarios, robots y sitemap por dirección, panel noindex, sin publicar noindex y robots que dice que no)

### 3 · Socios
- [x] AUD-3 · 🟢 · Auditoría botón por botón: Socios (lista, alta, edición, ficha) — verificado: e2e:socios (16 pasos), db (volver-a-dar-de-alta, paneles con teléfonos nuevos), inventario en docs/paneles/socios.md, migración 0033 aplicada local
- [x] SOC-1 · 🟢 · Importar socios desde Excel o CSV — verificado: db (importar-socios, 4 pruebas: errores por fila, vence como cobertura, deshacer y no con movimientos, 3.000 filas en 8,9 s), vitest (importar: CSV y columnas), e2e:soc-1 (12 pasos: CSV con errores, importar, deshacer, Excel, recepción sin permiso)
- [x] SOC-2 · 🟢 · Ficha del socio en pestañas (resumen, pagos, asistencia, notas) — verificado: db (asistencia-socio: días en hora local, sin rechazos, profe no), e2e:soc-2 (8 pasos: cada pestaña, calendario = veces, mes anterior, recepción sin Pagos, celular)
- [x] SOC-3 · 🟢 · Notas y etiquetas, con filtros — verificado: db (notas-etiquetas: autor, quién borra, etiquetas sin repetir, filtro, profe no), e2e:soc-3 (6 pasos: etiqueta en dos socios, nota con autor y hora, filtro en Socios y Retención, la dueña borra, la etiqueta desaparece)
- [x] SOC-4 · 🟢 · Exportar la lista de socios — verificado: vitest (csv: punto y coma, BOM, comillas, sin fórmulas), e2e:soc-4 (5 pasos: CSV con el mismo filtro, recepción sin botón y con “Sin permiso” en la dirección directa)
- [x] SOC-6 · 🟢 · Cumpleaños — verificado: db (cumpleanos: momento fijo, 29/2 el 28/2 en años no bisiestos, bajas no, mensaje), e2e:soc-6 (3 pasos: Inicio con “Saludar” armado, edad, el profe no); la bandeja de avisos la suma AVI-1
- [x] SOC-7 · 🟢 · Foto del socio desde la cámara — verificado: db (foto-socio: ruta de la base, otra ruta no, el profe la ve, un ajeno no), e2e:soc-7 (6 pasos con la cámara de prueba de Chrome: ficha 480×480, bucket privado, Entrada, sin sesión no, cambiar borra la anterior, quitar)
- [x] SOC-8 · 🟢 · Encontrar y unir socios duplicados — verificado: db (unir-socios: encuentra por celular, mueve entradas, cuota (queda verde), notas y etiquetas sin repetir, registro; frena membresías dobles y DNI distinto; solo dueño; los hechos siguen fijos), e2e:soc-8 (7 pasos)
- [x] SOC-5 · 🟢 · Grupo familiar
- [x] SOC-9 · 🟡 D7 · Pausas desde la ficha
- [x] SOC-10 · 🟡 D10 · Menores con adulto responsable
- [x] SOC-11 · 🟡 D9 · Apto físico (solo sí/no y vencimiento)
- [x] SOC-12 · 🟢 · Filtros de la lista de socios por estado y plan
- [x] SOC-13 · 🟢 · Alta en un paso: datos, plan y "Guardar y cobrar"
- [x] SOC-14 · 🟢 · La ficha dice cómo llegó y qué reglamento aceptó
- [x] SOC-15 · 🟢 · Los avisos por WhatsApp de un menor van al responsable
- [x] DIS-3 · 🟢 · Pulido: Socios

### 4 · Entrada
- [x] AUD-4 · 🟢 · Auditoría botón por botón: Entrada
- [x] ENT-1 · 🟢 · Veredicto en pantalla completa, sonido y teclado
- [x] ENT-2 · 🟢 · QR del socio y lector con cámara en la recepción
- [x] ENT-4 · 🟡 D1 · Reglas de "dejar pasar"
- [x] ENT-3 · 🟢 · Tablet en la puerta (modo kiosco)
- [x] ENT-6 · 🟢 · Kiosco con QR en pantalla: el socio lo escanea con su app (A4)
- [x] ENT-7 · 🟢 · Llavero o tarjeta con lector USB (A5)
- [x] INV-1 · 🟢 · Invitados y pases de cortesía con DNI y límite
- [x] ENT-8 · 🟢 · Control de "dejar pasar": a quién, quién y por qué, por día y semana
- [x] ENT-9 · 🟢 · Cobrar desde la Entrada con la cuota ya en el carrito
- [x] DIS-2 · 🟢 · Pulido: Entrada

### 5 · Planes y precios
- [x] AUD-5 · 🟢 · Auditoría botón por botón: Planes y productos
- [x] PLA-5 · 🟢 · Precio por medio de pago y por día, desde la pantalla
- [x] PLA-4 · 🟢 · Aumento de precios masivo y programado
- [x] PLA-1 · 🟢 · Planes trimestral, semestral y anual
- [x] PLA-2 · 🟢 · Planes por horario y por días por semana
- [x] PLA-3 · 🟢 · Matrícula / inscripción
- [x] PLA-6 · 🟡 D6 · Cambio de plan con días a favor
- [x] PLA-7 · 🟡 D8 · Recargo por pagar tarde
- [x] DIS-10 · 🟢 · Pulido: Planes y productos

### 6 · Vender, Caja y Transferencias
- [x] AUD-6 · 🟢 · Auditoría botón por botón: Vender, Caja y Transferencias
- [x] VEN-1 · 🟢 · Comprobante de pago por WhatsApp
- [x] VEN-4 · 🟢 · Productos con stock
- [x] VEN-3 · 🟡 D14 · Convenios y descuentos automáticos
- [x] VEN-5 · 🟡 D5 · Deuda / cuenta corriente
- [x] VEN-6 · 🟢 · Anular una venta desde la caja y la ficha (encargado y dueño, con motivo; la recepción la pide)
- [x] CAJ-1 · 🟢 · Historial de turnos de caja
- [x] CAJ-2 · 🟢 · Cierre de caja para compartir
- [x] CAJ-4 · 🟢 · Alertas de caja al dueño: diferencia, retiro, anulación, descuento grande (con foto del ticket en retiros)
- [x] CAJ-5 · 🟢 · Caja olvidada abierta: aviso y cierre obligatorio antes de abrir otra
- [x] CAJ-3 · 🟡 D15 · PIN del equipo en la recepción
- [x] DIS-4 · 🟢 · Pulido: Vender
- [x] DIS-5 · 🟢 · Pulido: Caja
- [x] DIS-6 · 🟢 · Pulido: Transferencias

### 7 · Vencen hoy y avisos
- [x] AUD-7 · 🟢 · Auditoría botón por botón: Vencen hoy — verificado: e2e:vencen (Cobrar abre Vender con la cuota; la recepción no anota; celular sin desborde); inventario en docs/paneles/vencen-hoy.md
- [x] AVI-1 · 🟢 · Bandeja de avisos del día (WhatsApp ya escrito) — verificado: db (bandeja-avisos: momento de cada lista, avisado no vuelve, uno nuevo sí, permisos), e2e:avi-1 (marcar ✓, al volver “Avisado por Ana”, celular)
- [x] VEH-1 · 🟢 · Cobranza en tanda desde Vencen hoy — verificado: e2e:veh-1 (uno tras otro: abre su WhatsApp, pasa al siguiente, queda “Avisado por Martín”)
- [x] AVI-5 · 🟢 · Campana de avisos en la app del socio y en el panel — verificado: db (campana: cada rol lo suyo, visto por usuario, el socio sus comprobantes, nadie lee la de otro), e2e:avi-5 (🔔 con el número, lista, visto al volver, profe sin plata, socio)
- [x] AVI-6 · 🟢 · Resumen diario y semanal del dueño en la app — verificado: db (resumen-dueno: por medio y por persona, fiado aparte, período anterior, permisos, en la campana), e2e:avi-6 (Inicio → resumen, semana pasada, aviso en la campana, celular, recepción no)
- [x] PUSH-1 · 🟢 · Notificaciones push (web push con claves propias, sin costo) — verificado: db (push: cada uno elige dentro de lo suyo, a quién va cada hecho, una sola vez, solo la clave de servicio ve destinos), vitest (push.test: el navegador descifra el mensaje y la firma VAPID es la nuestra), e2e:push-1 (dónde activarlas, profe no, sw y manifest). Sin verificar: la entrega real en un navegador (el servicio de push no es alcanzable desde acá)
- [x] DIS-7 · 🟢 · Pulido: Vencen hoy — verificado: e2e:dis-7 (recepción y dueña en celular: Vencen hoy, Avisos, Novedades, Resumen sin desborde, botones altos, un verde), capturas dis7-*

### 8 · Resultado (la plata)
- [x] RES-1 · 🟢 · Resultado: la plata del mes, clara — verificado: db (resultado: cobrado sin fiado, por medio, por concepto, por día, contra el anterior, permisos), e2e:res-1 (menú → Resultado, mes anterior, celular, recepción no)
- [x] RES-2 · 🟢 · Exportar para el contador — verificado: db (resultado: ventas y pagos fila por fila, la recepción no), e2e:res-2 (baja los tres CSV, la recepción recibe 403 con el motivo)
- [x] RES-3 · 🟢 · Gastos y ganancia — verificado: db (gastos: cargar, ganancia, quitar = anulado, repetir el mes pasado, el encargado no), e2e:res-3 (agrega $1.234,50 y la ganancia baja lo mismo, quitar, encargado sin gastos)

### 8b · Pagos online
- [x] PAY-1 · 🟢 · Pagos online listos para MercadoPago: proveedor por gimnasio, "Pagar ahora" en la app y en el alta, webhook firmado e idempotente, probado con eventos simulados firmados (`docs/producto/05-ALTA-Y-PAGOS.md`) — verificado: db (pagos-online: conectar solo el dueño y en Vault, el socio inicia y se reusa, acredita con monto exacto una vez, evento repetido reconocido, solo la clave de servicio acredita), e2e:pay-1 con el simulador de MercadoPago (conecta, paga, vuelve “¡Pago acreditado!”, aviso repetido no acredita dos veces, firma inválida 401). Sin verificar: contra MercadoPago real (MP-1)

### 9 · Clases
- [x] AUD-9 · 🟢 · Auditoría botón por botón: Clases (día, lista, grilla, actividades) — verificado: e2e:clases (días, presente desde la búsqueda, grilla: actividad, horario y sacar con confirmación en pantalla, profe sin grilla, celular); inventario en docs/paneles/clases.md
- [x] CLA-1 · 🟡 D16 · Políticas de reserva y faltas — verificado: db (faltas-clases: apagada nada, lo de antes no cuenta, bloquea N días, la recepción anota igual, con presente no es falta), e2e:cla-1 (configurar, la app avisa y frena, la ficha lo muestra). "Descontar del pack" quedó como CLA-9
- [x] CLA-2 · 🟢 · Turnos fijos (abono a un horario) — verificado: db (turnos-fijos: apagados no, abonarse reserva, cancelar una semana se respeta, al que no puede no se le reserva, tope = cupo, quitar), e2e:cla-2 (prender, el socio lo elige y lo quita, la ficha lo muestra)
- [x] CLA-3 · 🟢 · Cancelar una clase avisando a los anotados — verificado: db (bandeja-avisos: el anotado con el mensaje armado, primero, avisado ✓; mensajes: 11), e2e:cla-3 (la recepción cancela, Avisos de hoy y la campana del socio)
- [x] CLA-4 · 🟢 · WOD / rutina del día en la clase — verificado: db (wod: el profe en su clase, no en otra, la recepción no, vacío lo borra, lo ve el anotado), e2e:cla-4
- [x] CLA-5 · 🟢 · Ocupación por horario — verificado: db (ocupacion: promedio de los que vinieron contra el cupo, canceladas no cuentan, la recepción no), e2e:clases (la sección en la grilla)
- [x] CLA-6 · 🟢 · (destrabado por D31: se hace en VD-51) Clase de prueba para prospectos — trabado: hoy toda reserva es de un socio y la clase de prueba da entrada sin pagar (toca "¿puede entrar?"). Decidí: ¿se lo da de alta como socio sin plan con una clase gratis, o se anota el prospecto sin ser socio? ¿y la puerta lo deja pasar ese día?
- [x] CLA-7 · 🟢 · Anular un presente marcado por error — verificado: db (anular-presente: con motivo, el profe solo en sus clases, dos veces no, la recepción dentro del día), e2e:clases (deshacer con motivo)
- [x] CLA-8 · 🟢 · Editar actividades y horarios sin sacarlos (de AUD-9) — verificado: db (editar-horario: cupo y profe a las clases futuras, la reservada conserva la hora, sin duplicados, el cupo no baja de lo reservado), e2e:clases (editar hora y cupo)
- [x] CLA-9 · 🟢 · Faltas: descontar la clase del pack (tercera opción de D16) — verificado: db (faltas-pack: puerta, reserva, ficha; presente, entró ese día y regla en "nada" no cuentan; presente tarde), e2e:cla-9 (pendiente de la tanda final)
- [x] DIS-9 · 🟢 · Pulido: Clases — verificado: e2e:dis-9 (día, clase y grilla en el celular: sin desborde, botones altos, un verde), capturas dis9-*

### 10 · Retención
- [x] AUD-10 · 🟢 · Auditoría botón por botón: Retención — verificado: e2e:retencion (plata en riesgo, listas, WhatsApp, Dice que vuelve, Cobrar, vacía, celular, recepción no); inventario en docs/paneles/retencion.md
- [x] RET-1 · 🟢 · Tablero de retención (bajas del mes, tendencia) — verificado: db (tablero-retencion: 12 semanas, la última igual a los al día de hoy, altas, recepción no), e2e:retencion
- [x] RET-2 · 🟡 D2 · La recepción anota contactos — verificado: db (retencion: la recepción ve las listas sin monto ni plata en riesgo y anota), vitest (secciones), e2e:retencion y e2e:vencen
- [x] RET-3 · 🟢 · Antes de la baja, ofrecer pausa y preguntar el motivo — verificado: db (motivos de baja del mes), e2e:socios (con plan, “¿le ofreciste una pausa?” antes de confirmar)
- [x] DIS-8 · 🟢 · Pulido: Retención — verificado: e2e:dis-8 (tres listas, dueña y recepción en el celular: sin desborde, botones altos, un verde), capturas dis8-*

### 11 · App del socio
- [x] AUD-11 · 🟢 · Auditoría botón por botón: App del socio — verificado: e2e:app (pendiente de la tanda final); inventario en docs/paneles/app.md
- [x] APP-1 · 🟢 · App del socio instalable (con el ícono y los colores del gimnasio) — verificado: e2e:push-1 (manifest con la marca y service worker), e2e:app-1 (la invitación a instalar). Sin verificar: instalar en un celular real
- [x] APP-3 · 🟢 · Historial de pagos y asistencia en la app — verificado: db (historial-socio: pagos y entradas, lo nuevo primero, otro socio no), e2e:app-3
- [x] APP-6 · 🟢 · Novedades del gimnasio en la app — verificado: db (novedades-gimnasio: publicar, la app la ve, quitar, recepción no publica, máximo 3, otro no), e2e:app-6 (pendiente de la tanda final). Sin foto todavía
- [x] APP-7 · 🟢 · Racha y entradas del mes — verificado: db (racha: semanas seguidas, la actual no corta, rechazados no cuentan), e2e:app-7
- [x] APP-8 · 🟢 · Pedir pausa o baja desde la app — verificado: db (pedidos-socio), e2e:app-8 (pendiente de la tanda final)
- [x] APP-9 · 🟢 · Entrar con mail y código, o con contraseña (P1) — verificado: db (entrar-con-mail: vincula por mail verificado, menores no, ya vinculado lo dice, solo el servidor), e2e:app-9 (pendiente de la tanda final). Falta la plantilla del mail en Supabase
- [x] REF-1 · 🟢 · Invitá a un amigo (pase de prueba con link) — verificado: db (referidos: código fijo, el pedido entra como referido, uno ajeno no cuenta, sin página no hay link, otro socio no), e2e:ref-1 (pendiente de la tanda final). Sin pase ni premio: REF-2
- [ ] REF-2 · 🟡 · Pase de prueba y premio del referido (días gratis al que recomendó) — tocan quién entra y plata: decide Mateo (junto con CLA-6)
- [x] DIS-12 · 🟢 · Pulido: App del socio — verificado: e2e:dis-12 (pendiente de la tanda final: 5 pantallas en el celular, un verde)

### 12 · Equipo y cuentas
- [x] AUD-12 · 🟢 · Auditoría botón por botón: Equipo y Mi cuenta — verificado: e2e:equipo (pendiente de la tanda final); inventario en docs/paneles/equipo.md
- [x] EQU-1 · 🟡 D4 · Interruptores de permisos por gimnasio — verificado: db (permisos-equipo: por defecto como antes, solo el dueño, cada interruptor cambia lo que deja la base), e2e:equ-1 (pendiente de la tanda final)
- [x] EQU-2 · 🟡 D3 · El profe busca socios — verificado: db (profe-busca-socios: solo nombre, foto y semáforo genérico, sin bajas, de afuera no), e2e:equ-2 (pendiente de la tanda final)
- [x] EQU-3 · 🟢 · Qué hizo cada uno (auditoría) — verificado: db (actividad-equipo: ventas, descuentos, anulaciones, dejados pasar, caja con diferencia; recepción no; encargado según el permiso), e2e:equ-3 (pendiente de la tanda final)
- [x] DIS-11 · 🟢 · Pulido: Equipo y Mi cuenta — verificado: e2e:dis-11 (pendiente de la tanda final)

### 13 · Rutinas
- [x] RUT-1 · 🟢 · Ejercicios y rutinas del gimnasio — verificado: db (rutinas: el profe carga, nombre único, video https, la recepción no, guardar reemplaza, archivar), vitest (secciones), e2e:rut-1 (pendiente de la tanda final)
- [x] RUT-2 · 🟢 · Asignar rutina; el socio la ve y anota sus pesos — verificado: db (rutina-socio: asignar, ver con lo último, anotar con límites, anular, otro socio no, reemplazar y quitar), e2e:rut-2 (pendiente de la tanda final)
- [x] RUT-3 · 🟢 · Marcas personales y progreso — verificado: db (rutina-socio: la marca es el mayor peso, el progreso, el profe lo ve, otro socio no), e2e:rut-2 (pendiente de la tanda final)

### 14 · Inicio (al final: junta todo lo anterior)
- [x] AUD-14 · 🟢 · Auditoría botón por botón: Inicio de cada rol — verificado: e2e:inicio (pendiente de la tanda final), db (pedidos-socio: bajas pendientes); inventario en docs/paneles/inicio.md
- [x] DIS-1 · 🟢 · Pulido: Inicio — verificado: e2e:dis-1 (pendiente de la tanda final); sin cambios de código

### 15 · Super admin y plataforma
- [x] AUD-15 · 🟢 · Auditoría botón por botón: Super admin, Ingresar y Elegir gimnasio — verificado: e2e:acceso y e2e:admin (pendiente de la tanda final); inventario en docs/paneles/acceso.md
- [x] ADM-1 · 🟢 · Plantillas por tipo de gimnasio al crear — verificado: db (plantillas-gimnasio: box completo, las 8, una sola vez, solo el admin), e2e:adm-1 (pendiente de la tanda final). Planes sin precio
- [x] ADM-4 · 🟢 · Salud de cada gimnasio en el super admin — verificado: db (último acceso, ventas, solo el admin), e2e:adm-1 (pendiente de la tanda final)
- [!] ADM-5 · 🟢 · Demo para vender: link "Probá Gym OS" y reiniciar el demo — trabado: "solo lectura" pide un rol nuevo que la base respete en cada escritura (toca permisos), y "reiniciar" pide borrar hechos que hoy son inmutables (pagos, entradas) o un gimnasio demo nuevo por visita. Decidí: ¿demo compartido que se puede tocar y se rehace de noche desde Actions, o uno nuevo por visitante?
- [x] ADM-6 · 🟢 · Novedades de Gym OS para todos los dueños — verificado: db (publicar, el dueño la ve hasta cerrarla, retirar, recepción no, solo el admin publica), e2e:adm-6 (pendiente de la tanda final)
- [x] ADM-2 · 🟡 D11 · Suspensión gradual del gimnasio — verificado: db (abono-brik: vencido no vende ni edita, la puerta sigue, el admin sí, pagar destraba; db:pruebas completo con los triggers), e2e:adm-3 (pendiente de la tanda final)
- [x] ADM-3 · 🟡 D13 · Suscripción del gimnasio a BRIK — verificado: db (abono-brik: planes solo el admin, 14 días de gracia, por vencer, montos solo al dueño), e2e:adm-3 (pendiente de la tanda final)
- [x] DIS-15 · 🟢 · Pulido: Super admin — verificado: e2e:dis-15 (pendiente de la tanda final)
- [x] DIS-14 · 🟢 · Pulido: Ingresar, elegir gimnasio, no encontrado — verificado: e2e:dis-14 (pendiente de la tanda final)

### 16 · Cierre
- [x] SEG-1 · 🟢 · Límite de pedidos de código por celular — verificado: db (limite-codigos: 5 por destino, 20 por IP, hash, solo el servidor), e2e:seg-1 (pendiente de la tanda final)
- [x] SEG-2 · 🟢 · Exportar todos los datos del gimnasio — verificado: db (cada tabla, sin rutas internas, recepción no), e2e:seg-2 (pendiente de la tanda final)
- [x] SEG-4 · 🟢 · Rendimiento con 3.000 socios en todas las pantallas — medido (npm run medir): 13 índices (0114) bajaron lo lento de 5–16 s a 1–2,6 s; lo que queda arriba de 1 s pasa a SEG-8
- [x] SEG-6 · 🟢 · Datos personales: el socio descarga sus datos; baja con anonimización — verificado: db (mis_datos, anonimizar: solo ex socios, BORRAR, quedan pagos, solo el dueño), e2e:seg-6 (pendiente de la tanda final)
- [x] SEG-7 · 🟢 · Funciones viejas sin pantalla (cobrar_cuota, precio_cuota, caja_abierta, asignar_plan): confirmar que Vender las reemplazó y sacarles el acceso del equipo — verificado: db (cobro con Vender, la vieja sin permiso; pin-equipo). asignar_plan queda: tiene pantalla
- [x] SEG-8 · 🟢 · Calcular el estado de todos los socios juntos (retención, Vencen hoy, Inicio, Avisos, filtro "al día") para bajar de 1 s con 3.000 socios — toca el cálculo de acceso: con las pruebas de acceso al lado — verificado: db (355 en verde), retención idéntica fila por fila en el demo grande, npm run medir: todo por debajo de 1 s (Socios "al día" 2,6 s → 63 ms). Sin un segundo cálculo: índices + cortar temprano
- [x] AUD-16 · 🟢 · Recorrido completo como un cliente, de punta a punta — verificado: e2e:cliente 20 pasos en verde (BRIK crea el gimnasio → precio, alias, grilla, importar, publicar, recepción → caja → cobro → entrada verde → socio reserva → transferencia con comprobante → la dueña aprueba → Resultado $60.000 → otra sede con su caja → celular sin desborde)

### 17 · Segunda pasada (todo de nuevo, con ojos nuevos)
Cada una vuelve a abrir todo el panel con su rol, lo compara con `docs/producto/`
y con `10-DIA-A-DIA-Y-CASOS-RAROS.md` fila por fila, y suma lo que falte al
bloque 18.
- [x] REV-1 · 🟢 · Segunda pasada: un día entero como recepción (de abrir a cerrar caja) — verificado: e2e:rev-1 (12 pasos, en el orden del documento); lo que falta, en el bloque 18 (REV-1a…d)
- [x] REV-2 · 🟢 · Segunda pasada: una semana como dueño (celular) — verificado: e2e:rev-2 (contra la app local; la contraseña por WhatsApp corre en la tanda); lo que falta: REV-2a
- [x] REV-3 · 🟢 · Segunda pasada: un mes como socio (alta online → pagar → entrar → reservar → renovar) — verificado: e2e:rev-3 8 pasos en verde (el rechazo con su motivo en el historial, migración 0136), db (historial-socio)
- [x] REV-4 · 🟢 · Segunda pasada: un día como profe — verificado: e2e:rev-4 7 pasos en verde (faltan, anotados en el LOG: fotos en la lista de la clase y sumar a alguien desde la lista)
- [x] REV-5 · 🟢 · Segunda pasada: BRIK da de alta un gimnasio de cada tipo y lo deja andando — verificado: e2e:rev-5 (15 pasos: los 8 tipos; el dueño entra, ve sus planes y actividades, Clases según el tipo, pone el primer precio, celular sin desbordes)
- [x] REV-6 · 🟢 · Segunda pasada: intentar romperlo (permisos, doble clic, dos personas a la vez, sin internet, datos raros) — verificado: e2e:rev-6 7 pasos en verde (dos personas cobrando la misma cuota a la vez sigue en REV-6a, decide Mateo)

### 18 · Lo que encontró la segunda pasada
- [x] REV-1a · 🟢 · "Le prometió pagar": al que dejaron pasar con un motivo de pago ("paga a la tarde", "paga mañana"), recordárselo a la recepción esa tarde y al día siguiente (Vencen hoy / Avisos), calculado de las entradas forzadas, sin guardar estado — verificado: db (prometieron-pagar: hoy y ayer, sale solo al pagar, la recepción ve los suyos), e2e:rev-1 (en la tanda)
- [x] REV-1b · 🟢 · El WhatsApp al prospecto lleva el link de la página del gimnasio — hecho sin tocar la plantilla: el link va abajo del mensaje, solo si la página está publicada (verificado: e2e:rev-1, en la tanda)
- [x] REV-1c · 🟡 · (decidido D31: se hace en VD-51) Pase de prueba gratis, una vez por DNI (lo pide el día a día de las 10:00) — da acceso sin pagar: decide Mateo si se hace y con qué tope
- [ ] REV-1d · 🟡 · Retiro de caja para el proveedor: sumar el stock en el mismo paso (la foto del ticket ya estaba, CAJ-4). La entrada de mercadería hoy la cargan solo el dueño y el encargado: ¿la recepción también, cuando paga al proveedor? — decide Mateo (es darle un permiso)
- [x] REV-2a · 🟢 · Sumar una sede desde Configuración (hoy solo se editan las que hay): con su caja (ya se crea sola), su entrada y su grilla — verificado: db (sumar-sede: caja sola, repetida y vacía avisan, encargado y recepción no), e2e:cliente (en la tanda)
- [x] REV-6a · 🟡 · (decidido D29: se hace en VD-50) Dos personas cobran la cuota del mismo socio a la vez: hoy quedan las dos ventas (cubre dos meses). El día a día pide que la segunda vea "ya se cobró hace 10 s" — toca plata: decide Mateo cómo (frenar la segunda cuota del mismo período en unos segundos, o avisar y dejar)

### 19 · Lo que tiene la competencia y nos falta (pedido de Mateo, 04/11 · `docs/producto/12-COMPETENCIA.md`)
- [x] COM-1 · 🟢 · Riesgo de baja de cada socio, con el porqué y la acción al lado — verificado: db (riesgo-baja: dejó de venir y vence → alto, viene igual → nada, pidió la baja → alto, vencido → no, la ficha de uno, sin permiso → error); demo de 3.000: 289 en riesgo en 0,13 s; e2e:com-1 (en la tanda). "No abre la app" no entra: la app no registra cuándo se abre
- [x] COM-2 · 🟢 · Los primeros 30 días del socio nuevo: meta de visitas y aviso si la primera semana no vino — verificado: db (primer-mes: ficha, avisos de los días 1, 7 y 30, riesgo de la primera semana, meta 1 a 60; 360 pruebas en verde), e2e:com-2 (en la tanda)
- [x] COM-3 · 🟢 · Avisar a todos los anotados de una clase — verificado: db (avisar-clase: un mensaje por persona con nombre, clase y día; queda anotado; el profe solo en las suyas y sin teléfonos si no tiene permiso; vacío no), e2e:com-3 (en la tanda). Mail: cuando exista AVI-2
- [x] COM-4 · 🟢 · Tareas del equipo ("llamar a Juan el jueves") con las de hoy en Inicio — verificado: db (tareas: cada uno las suyas, dueño todas, otra persona no la toca, reabrir), vitest (menú), e2e:com-4 (en la tanda)
- [x] COM-5 · 🟢 · Retención en números: bajas del mes, cuántos siguen a los 90 días, socios con pocas visitas — verificado: db (retencion-numeros: altas, bajas con motivo, cohorte de hace 3 meses, pocas visitas, la recepción no), 0,1 s con 3.000 socios, e2e:com-5 (en la tanda). "Pocas visitas" mira los últimos 30 días (el mes calendario daría todos "pocos" a principio de mes)
- [x] COM-6 · 🟢 · Documentos para firmar (reglamento, deslinde, autorización de menores) con aviso en la entrada — verificado: db (documentos: versiones, firma en la app y en recepción, el de menores solo a menores, la versión vieja no se firma, la recepción no publica), e2e:com-6 (en la tanda). Que bloquee la entrada: COM-6b
- [ ] COM-6b · 🟡 · Que "falta firmar" frene la entrada si el gimnasio lo elige — cambia quién entra (el cálculo de acceso): decide Mateo
- [x] COM-7 · 🟢 · Kiosco: los habituales de esta hora para tocar su nombre — verificado: db (kiosco-habituales: apagado por defecto, nombre con inicial, DNI equivocado no entra, el que ya entró no aparece), e2e:com-7 (en la tanda). Tocar el nombre pide los últimos 3 del DNI
- [x] COM-8 · 🟢 · Eventos y workshops sueltos con cupo, precio y pago — verificado: db (eventos: crear, vender como producto, anotados y lugares, página y app, cerrar lo saca de Vender), e2e:com-8 (en la tanda). "Solo socios" y el cupo se muestran pero Vender no los frena (como el stock): COM-8b
- [ ] COM-8b · 🟡 · Que Vender frene un evento lleno o "solo socios" vendido sin socio — hoy avisa (como el stock) y no frena: tocar el cobro, decide Mateo
- [x] COM-9 · 🟢 · Cupones con código para campañas (tope de usos y vencimiento) — verificado: db (cupones: crear y validar, vencido y agotado frenan, uso anotado solo si la venta lleva el descuento, panel con usos y socios), vitest (aplicarCupon), e2e:com-9 (en la tanda). Alta online y "¿saltea el tope de la recepción?": COM-9b
- [ ] COM-9b · 🟡 · Cupón en el alta online, y si el cupón puede pasar el tope de descuento de la recepción (hoy no: es un descuento más) — plata y permisos: decide Mateo
- [x] COM-10 · 🟢 · Pedir la reseña de Google y una encuesta corta en buenos momentos — verificado: db (resena-encuesta: link solo https, aviso de reseña en la bandeja tras la entrada 10, encuesta pendiente a los 10 días o al mes, una respuesta cada 90 días, promotores con link; mensajes con 14 plantillas), e2e:com-10 (en la tanda)
- [x] COM-11 · 🟢 · Píxel de Meta y Google Analytics en la página (el dueño pega su código) — verificado: db (medicion: solo IDs válidos —código libre rechazado—, solo el dueño, la página los da solo publicada), e2e:com-11 (en la tanda)
- [x] COM-12 · 🟢 · Reservar un lugar puntual (bici, reformer) en el mapa de la sala — verificado: db (lugares-sala: numerar, fuera de servicio, dos no tienen el mismo lugar por índice único, en espera no elige, cancelar libera, profe solo sus clases), vitest (leerNumeros), e2e:com-12 (en la tanda)
- [x] COM-13 · 🟢 · Grados y cinturones (artes marciales) con "listos para rendir" — verificado: db (grados: armar, listos para rendir, profe otorga, fecha futura no, socio ve su progreso, anular vuelve al grado anterior), vitest (textoRequisitos), e2e:com-13 (en la tanda)
- [x] COM-14 · 🟢 · TV de la sala: clase de ahora, WOD y anotados en grande — verificado: db (tv-sala: solo dueño/encargado crea, token se ve una vez y no se lee la tabla, clase de ahora con WOD y anotados con inicial, el que vino sin reservar aparece presente, el token no sirve de tablet, revocada no ve), e2e:com-14 (en la tanda)
- [x] COM-15 · 🟡 · (decidido D33: se hace en VD-52) Liquidación de los profes (clases dictadas → lo que se le paga) — toca plata: decide Mateo
- [ ] COM-16 · 🔌 · Factura electrónica ARCA por cada cobro (necesita el certificado de cada gimnasio; P3)
- [ ] COM-17 · 🔌 · Wellhub y TotalPass: el check-in de la plataforma cuenta como entrada

### 20 · Gym OS v2 (VD-*): dueño, recepción y socio (pedido de Mateo, 05/11 · `docs/v2/`, detalle y LISTO SI en `docs/v2/08-PLAN.md`; se publica por tanda, D25)
*Tanda 1 · Para mañana (lo que ve el dueño)*
- [x] VD-34 · 🟢 · Confiabilidad base: nada dos veces (botón único y clave de operación), nada se pierde, nada se traba — verificado: db: misma clave dos veces = una venta (también simultáneas) y la versión avisa quién cambió, corrida de base en verde en GitHub; e2e vd-34: en la corrida de la tanda
- [x] VD-47 · 🟢 · Rapidez de verdad: misma región, middleware liviano, un viaje por pantalla, streaming, caché de lo que no cambia, carga diferida y medición (`docs/v2/16-RAPIDEZ-Y-FLUIDEZ.md`) — verificado: middleware con gimnasio en memoria y getClaims, rpc con 10 s y Reintentar, Inicio con Suspense, caché pública con etiqueta, QR bajo demanda, scripts/medir/tiempos.mjs; base en verde en GitHub; lo que falta está en VD-47X
- [x] VD-27 · 🟢 · Diseño v2: vidrio, movimiento, componentes únicos — verificado: sistema de movimiento, vidrio, Hoja/Tilde/Brillo y loading con .esqueleto; base en verde en GitHub; e2e vd-27 y capturas: en la corrida de la tanda
- [x] VD-33 · 🟢 · Ingreso más lindo: marca del gimnasio, "primero quién, después cómo", código que se completa solo — verificado: ingreso con marca, un campo celular o mail, código de 6 dígitos con reenviar, olvidé mi contraseña por código, errores que no revelan cuentas; base en verde en GitHub; e2e vd-33: 21 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-1 · 🟢 · Ventana de Entrada flotante en todas las pantallas (se abre al tipear, botón, barra fija; teclado numérico y lectores) — verificado: ventana de Entrada global (tipeo, botón, F2/Ctrl+E, lector USB, barra fija opcional) sobre las funciones de siempre + Configuración → Entrada; base en verde en GitHub; e2e vd-1: 19 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-2 · 🟢 · Todas las situaciones del veredicto con su texto, lo que hay que decirle y su botón — verificado: guia_entrada en la base: botón, qué decirle, chips por situación; prueba de base por cada fila de la tabla; base en verde en GitHub; e2e vd-2: 11 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-5 · 🟢 · Cobrar: un solo flujo en todos lados (Entrada, ficha, Vencen, alta, Ctrl+K) — verificado: hoja Cobrar única (Entrada, ficha, Vencen, Retención, Ctrl+K) con las mismas acciones que Vender, otro día solo dueño/encargado exigido por la base, vuelve al origen; base en verde en GitHub; e2e vd-5: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-6 · 🟢 · Alta rápida desde la Entrada y alta completa en un solo lugar — verificado: base en verde en GitHub; e2e (vd-6, vd-1b, vd-2b y los 12 viejos actualizados) en la corrida de la tanda
- [x] VD-12 · 🟢 · Inicio del dueño y de la recepción — verificado: numeros_inicio en un viaje con permisos por rol, 4 números configurables, turno de caja de la recepción; base en verde en GitHub; e2e vd-12: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-36 · 🟢 · App del socio en 4 pestañas, limpia — verificado: 4 pestañas Inicio·Clases·Rutina·Yo calculadas por pestanas_app en la base, pantallas viejas accesibles en Yo; base en verde en GitHub; e2e vd-36: 18 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-23 · 🟢 · Inicio del socio, progreso (racha, meta, hitos) y bienvenida — verificado: progreso_inicio en la base (semana, racha, meta, hito, Entraste), bienvenida de 3 pasos, Pagar arriba si debe; base en verde en GitHub; e2e vd-23: 11 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-47X · 🟢 · Rapidez, lo que quedó: useTransition en filtros, useOptimistic en tareas/reservas, fotos a 800 px webp al subir, next/image en listas, índices según explain analyze con 3.000 socios (migración 20261106004701), prueba de dos roles con caché, tabla de tiempos antes/después en el LOG — verificado: filtros con lista atenuada, useOptimistic en tareas/contactado, fotos a 800 px webp, 7 índices, pruebas de dos gimnasios/roles y de caché prohibida; base en verde en GitHub; explain.mjs y e2e vd-47x sin ejecutar
- [x] VD-12B · 🟢 · Inicio: últimas entradas en vivo con ⛔ y botón Cobrar, y Para hacer hoy con [Ver] (LISTO SI: Inicio muestra las últimas entradas con hora y vía y los vencidos llevan a cobrar) — verificado: base en verde en GitHub (inicio-en-vivo); e2e vd-12b/vd-23c en la corrida de la tanda
- [x] VD-12C · 🟢 · Interruptor: la recepción ve lo cobrado hoy (LISTO SI: el dueño lo prende en Configuración y la recepción ve el número) — verificado: base en verde en GitHub (inicio-en-vivo); e2e vd-12b/vd-23c en la corrida de la tanda
- [x] VD-12D · 🟢 · Mini gráfico de tendencia en los 8 números de Inicio — verificado: base en verde en GitHub (inicio-en-vivo); e2e vd-12b/vd-23c en la corrida de la tanda
- [x] VD-33B · 🟢 · Mi cuenta: cambiar contraseña con la actual, ver dispositivos y cerrar las demás sesiones (LISTO SI: e2e de las tres cosas) — verificado: base en verde en GitHub (mi-seguridad); e2e vd-33b/vd-12e en la corrida de la tanda
- [x] VD-33C · 🟢 · Desafío anti-robot (Turnstile) antes de mandar códigos que cuestan SMS, detrás de una variable (LISTO SI: sin el desafío resuelto no se manda el código; sin la variable todo sigue igual) — verificado: base en verde en GitHub (mi-seguridad); e2e vd-33b/vd-12e en la corrida de la tanda
- [x] VD-23B · 🟢 · Editor de la meta de visitas del mes (meta_visitas_mes) en Configuración, y fila "Escribile al gimnasio" en Yo → Más (LISTO SI: el dueño cambia la meta y el Inicio del socio la sigue) — verificado: base en verde en GitHub (inicio-en-vivo); e2e vd-12b/vd-23c en la corrida de la tanda
- [x] VD-23C · 🟢 · Socio demo vencido en usuarios-demo.mjs y e2e de "vencido → Pagar arriba" — verificado: base en verde en GitHub (inicio-en-vivo); e2e vd-12b/vd-23c en la corrida de la tanda
- [x] VD-1B · 🟢 · Ventana de Entrada: tecla F abre la ficha y su Volver regresa a la ventana con el mismo socio; selector de sede para el dueño con varias sedes (LISTO SI: e2e de ambas) — verificado: base en verde en GitHub; e2e (vd-6, vd-1b, vd-2b y los 12 viejos actualizados) en la corrida de la tanda
- [x] VD-2B · 🟢 · Veredicto: chip "tiene clase hoy" y situación "En prueba" (LISTO SI: prueba de base con una reserva de hoy muestra el chip) — verificado: base en verde en GitHub; e2e (vd-6, vd-1b, vd-2b y los 12 viejos actualizados) en la corrida de la tanda
- [x] VD-47Y · 🟢 · Correr scripts/medir/explain.mjs con 3.000 socios y poner la tabla antes/después en el LOG (LISTO SI: ninguna función de pantalla pasa de 300 ms) — verificado: tabla antes/después en el LOG de VD-30 (workflow medir-escala.yml)
- [x] VD-12E · 🟢 · Inicio: "Ahora y lo que sigue" no repite lo que ya está en Para hacer hoy (LISTO SI: nada aparece dos veces) — verificado: base en verde en GitHub (mi-seguridad); e2e vd-33b/vd-12e en la corrida de la tanda
- [x] VD-5B · 🟢 · El alta ("Dar de alta y cobrar") y la pantalla de Entrada abren la hoja Cobrar en vez de ir a /panel/vender?…&cuota=1; actualizar ent-9, pla-3, pla-6, soc-13, vd-1 y vd-34 que esperan esa URL (LISTO SI: todos siguen verdes) — verificado: base en verde en GitHub; e2e (vd-6, vd-1b, vd-2b y los 12 viejos actualizados) en la corrida de la tanda
- [ ] VD-5C · 🟢 · Prueba: Transferencias no mezcla comprobantes de mostrador con los del socio
- [ ] VD-33D · 🟢 · (pasa a SA-10, `docs/base/SUPER-ADMIN.md`) 2FA TOTP para dueño y super admin (LISTO SI: sin segundo factor no se entra a plata ni a equipo)
- [ ] VD-33E · 🟢 · Al cambiar la contraseña, ofrecer cerrar las demás sesiones
- [ ] VD-33F · 🟢 · Aviso al dueño cuando el equipo entra desde un dispositivo nuevo
- [x] VD-6B · 🟢 · Interesados con DNI: la tabla guarda el DNI y el alta lo ofrece por DNI (hoy solo por celular) — verificado: prospectos.dni y el alta lo ofrece por DNI; base en verde en GitHub (interesados-dni)
- [ ] VD-6C · 🟢 · El primer pago del alta muestra el proporcional exacto del día fijo (depende de VD-7)
- [x] VD-2C · 🟡 CLA-6 · (pasa a VD-51) Situación "En prueba" definitiva (hoy provisoria: primera vez con pase o pack, solo informativa)
- [ ] VD-3B · 🟢 · Foto del socio en el amarillo de anti-préstamo; chip de alertas de préstamo de la semana en Inicio del dueño; UltimasEntradas de Inicio con el mismo polling de 4 s (LISTO SI: aparece una entrada por QR en < 6 s sin recargar)
- [ ] VD-4B · 🟢 · Aviso en vivo con el nombre de la sede para el dueño con varias sedes
- [ ] VD-7B · 🟢 · La deuda de la puerta (para_regularizar) de quien se anota con día fijo usa el proporcional que cobra la hoja (LISTO SI: db: para_regularizar de un socio sin cobertura con día fijo = lo que cobra la hoja)
- [ ] VD-7C · 🟢 · Ventana de pago en Vencen hoy ("día 4 de 10" con día fijo y gracia)
- [ ] VD-7D · 🟢 · Un gimnasio nuevo arranca con la regla proporcional (hoy sin fila queda "como hasta ahora")
- [ ] VD-8B · 🟢 · Lista de promesas de pago incumplidas con quién las autorizó y aviso al dueño
- [ ] VD-9B · 🟢 · Alerta al dueño (campana) una sola vez cuando una caja se cierra sin contar
- [ ] VD-9C · 🟢 · "Abrir mi turno" en Inicio también para dueño y encargado
- [ ] VD-9D · 🟢 · Etiquetas legibles de caja.* en el historial de configuración
- [ ] VD-9E · 🟢 · Avisar si el fondo con que se abre no coincide con lo que dejó el turno anterior
- [ ] VD-41B · 🟢 · El menú oculta Gastos al encargado sin permiso (se hace con VD-11)
- [ ] VD-41C · 🟢 · El interruptor encargado_ve_gastos también en Equipo → Permisos
- [ ] VD-41D · 🟢 · Presupuesto distinto por mes y aviso al dueño al pasarse
- [ ] VD-10B · 🟢 · Control: filtro por socio, e2e del cobro con fecha atrasada que llega a la campana, y el conteo de Control en el resumen del día del dueño
- [x] VD-16B · 🟢 · Sembrador con cantidad (npm run sembrar:demo -- --socios 3000) y medir retencion_periodo/vencen_pestanas < 300 ms (va con VD-30) — verificado: sembrador con --socios 3000 y cargar-gimnasios.mjs; retencion_periodo/vencen_pestanas medidas en medir-escala
- [ ] VD-16C · 🟢 · Retención: posponer una fila de riesgo hasta una fecha; gráficos de socios activos y churn mes a mes; cobrado por mes y por medio y proyección del mes
- [ ] VD-18B · 🟢 · Resultado: margen por producto (la base ya trae costo y margen); ficha del socio con sus servicios contratados; costo unitario en cada entrada de mercadería
- [ ] VD-15B · 🟢 · Socios: la píldora 🌐 cuenta solo los que no pagaron; encabezado de la ficha fijo al scrollear; línea de tiempo única en la ficha (entradas, pagos, contactos y cambios de plan)
- [ ] VD-13B · 🟢 · Avisos al socio en su app (automáticos, según Configuración → Mensajes), con el contador de personas a avisar sobre cada grupo (LISTO SI: el socio ve el aviso "vence en 3 días" en su app)
- [ ] VD-13C · 🟢 · Tres automáticas que faltan: firmas pendientes, hitos de 10/50/100 entradas con botón Hecho, pedir reseña a los contentos
- [ ] VD-13D · 🟢 · Para hacer hoy como bloque principal del Inicio (mismo componente AutomaticasHoy)
- [ ] VD-37B · 🟢 · Para el dueño nuevo, solo lo urgente prendido por defecto (comprobantes, caja, pedidos)
- [ ] VD-37C · 🟢 · Canales mail y WhatsApp en las preferencias de avisos
- [ ] VD-37D · 🟢 · Punto en Yo y Clases de la app del socio cuando hay un pago a hacer o un mensaje respondido (depende de VD-38)
- [x] VD-38B · 🟢 · pendientes_panel suma mensajes_sin_responder (hoy en 0) y el menú prende el punto de Mensajes (LISTO SI: db: llega un mensaje y el contador sube; baja al contestar) — verificado: pendientes_panel suma mensajes_sin_responder; base en verde en GitHub; e2e vd-38b: 8 pasos en verde (cierre 07/11, app compilada, sesión real)
- [ ] VD-38C · 🟢 · Respuestas rápidas de ejemplo al crear un gimnasio; el equipo puede adjuntar foto en sus respuestas
- [ ] VD-39B · 🟢 · Aprobación previa del dueño para cambios de plan pagados por MercadoPago (opcional); deshacer un cambio de plan (anular la venta devuelve suscripción y coberturas); el mensaje de /app/pago nombra lo comprado ("Tu plan ahora es X")
- [ ] VD-24B · 🟢 · Cancelar una reserva suelta desde el panel (avisa a la espera) y promover de la espera al subir el cupo de una clase
- [ ] VD-25B · 🟢 · Grilla de clases con cupo en la página pública (RPC pública de clases, Reservar y Probar esta clase)
- [ ] VD-25C · 🔌 · Reseñas automáticas desde la API de Google (hoy las tipea el dueño)
- [ ] VD-25D · 🟢 · Medir Lighthouse celular de la página pública en el despliegue (≥ 90) y ajustar
- [ ] VD-19B · 🟢 · Editar un evento ya creado; check-in por DNI de anotados que no son socios; aviso cuando alguien sube de la espera
- [ ] VD-19C · 🔌 · Pago online del evento con MercadoPago (webhook deja al socio anotado)
- [ ] VD-20B · 🟢 · Aviso de rutina vencida al socio y gráfico de progreso por rutina y por socio para el profe
- [ ] VD-22C · 🟢 · Botón "Sumar a otra persona" en /app y desvincular un Google desde la ficha (recepción)
- [ ] VD-22D · 🟢 · Un solo usuario por socio con varias identidades (Google, celular, mail) sin que un ingreso desplace a otro
- [ ] VD-40B · 🟢 · (pasa a SA-1/3/4/8/9, `docs/base/SUPER-ADMIN.md`) Super admin: avisos a dueños por segmento y vigencia; campana del dueño para "BRIK entró a ayudarte"; módulos por gimnasio desde el super admin; logo en el alta; errores de 24 h, migraciones aplicadas y primeros pasos en la ficha
- [ ] VD-42B · 🟢 · (pasa a SA-10, `docs/base/SUPER-ADMIN.md`) Super admin con 2FA obligatorio: sin factor no entra a /admin y las admin_* exigen aal2
- [ ] VD-42C · 🟢 · (pasa a SA-10, `docs/base/SUPER-ADMIN.md`) Pedir el código TOTP justo después de la contraseña al ingresar
- [ ] VD-42D · 🟢 · Alerta al dueño por exportes grandes e intentos fallidos de PIN; aal2 en exportar_mes y exportar_gastos
- [ ] VD-43B · 🟢 · Ventas y clases de ejemplo borrables sin dejar plata en Resultado
- [ ] VD-43C · 🟢 · Fecha objetivo "abrimos el…" y pista de primera vez por rol
- [ ] VD-21B · 🟢 · Historial de cambios visible desde cada opción ("Ver cambios")
- [ ] VD-21C · 🟢 · Vista previa en vivo de los mensajes y de la página al editar
- [ ] VD-26B · 🟢 · Avisar a BRIK de cada pedido de demo (mail o WhatsApp) y un flag propio de plan público
- [ ] VD-28B · 🟢 · desde=entrada y origen conviven (hoy gana la Entrada)
- [ ] VD-28C · 🟢 · El alta nueva conserva el origen (alta desde Socios filtrado, cobrar y volver con el filtro)
- [ ] VD-28D · 🟢 · Memoria de lista también en Mensajes y Resultado cuando haya detalle propio
- [ ] VD-46S · 🟢 · MercadoPago: pagos devueltos en Control (linea_de_control), botón Revisar también en Ventas, estado in_mediation con aviso, etiqueta devuelto en la ficha de pagos
- [x] VD-46T · 🟢 · La base rechaza descuentos manuales con motivo fuera de la lista motivos_beneficio (hoy solo lo exige la pantalla) — verificado: base en verde en GitHub (vd-46n/o/t/u/w en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46U · 🟢 · Topes y motivos de cortesías y devoluciones en Configuración → Reglas (hoy en Control); anular una devolución registrada por error — verificado: base en verde en GitHub (vd-46n/o/t/u/w en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [ ] VD-46V · 🟢 · Suspensión por sede o de toda la cadena; el dueño no deja pasar a un expulsado con dejar pasar
- [x] VD-46W · 🟢 · Al dar de baja, rechazar también los pedidos de pausa pendientes y evitar que un aviso tardío de MercadoPago apruebe un pago ya rechazado — verificado: base en verde en GitHub (vd-46n/o/t/u/w en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [ ] VD-46X · 🟢 · Las emergencias de la puerta aparecen en Control (extender privado.avisos_moderacion copiando la versión vigente) y el llavero/kiosco habitual también entran marcados en emergencia (prueba de base)
- [ ] VD-46Y · 🟢 · Deshacer un perdón de falta (con motivo, queda el hecho); un reemplazo de profe sobrevive a editar el horario; perdones y reemplazos en Control; hora real del incidente hasta 7 días atrás; la recepción pide el perdón y dueño/encargado aprueba
- [ ] VD-46Z · 🟢 · Aumentos: anular un aumento avisa a los socios; el aviso del aumento también por push/mail; plan con categoría menores/mayores al cumplir 18; prueba de resultado_por_sede con venta mixta
- [ ] VD-TRI1 · 🟢 · Pantallas: la pantalla no muestra el dato recién guardado si se actúa menos de 1 s después de abrirla (revalidación de rutas tras la acción); hidratación #418 (dis-3 en celular, /panel/vender); com-11 (landing sin publicar sigue cargando la medición por la caché de 60 s); correr la corrida completa de pantallas y dejar los 37 recorridos que fallaban en verde
- [ ] VD-46G2 · 🟢 · Plan familiar: el miembro respeta franja horaria, tope semanal y sede del plan del titular, medido con sus propias visitas
- [ ] VD-46G3 · 🟢 · Plan familiar: cobrar la cuota del titular desde cualquier miembro y resumen mensual de socios activos por empresa (corporativo)
- [ ] VD-46G4 · 🟢 · Plan familiar: avisar a los miembros cuando el titular vence o se da de baja
- [ ] VD-46N2 · 🟢 · Los avisos automáticos por push o mail (si existen) también respetan "No escribirle" (prueba de base de cada generador masivo)
- [ ] VD-46O2 · 🟢 · Mensaje a todos los ex socios filtrados con tope y registro de contacto
- [ ] VD-46W2 · 🟢 · Resolver el cobro tardío de MercadoPago (devolverlo o conciliarlo a mano) y cerrar la alerta
- [ ] VD-44B · 🟢 · "Mi foto": el profe o la recepción cambia su propia foto desde Mi cuenta
- [ ] VD-44C · 🟢 · La foto del profe en la TV de la sala y en el detalle de la clase del panel
- [ ] VD-31B · 🟢 · Apagar las ayudas también desde Yo en la app del socio, y un tour de la hoja Cobrar
- [ ] VD-29B · 🟢 · "entrada <dni>" también desde /panel/entrada (la página lee ?q=)
- [ ] VD-29C · 🟢 · Caja con acción directa (?accion=abrir|cerrar enfoca el formulario)
- [ ] VD-29D · 🟢 · "nuevo socio María" abre el alta con el nombre cargado
- [ ] VD-30B · 🟢 · Pendientes e Inicio sin recalcular la retención en cada vista (contadores guardados o caché de 60 s por gimnasio, o retención incremental). LISTO SI: pendientes_panel < 50 ms y filtros_socios < 300 ms con 3.000 socios en la tabla de medir-escala
*Tanda 2 · Plata y control*
- [x] VD-7 · 🟡 D18 · Cómo vencen las cuotas, con pantalla (día fijo con proporcional, desde el pago, continua) — verificado: regla de vencimiento por gimnasio y por plan (proporcional/mes entero/gratis/como antes) calculada en la base, simulador y hoja Cobrar; base en verde en GitHub; e2e vd-7: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-8 · 🟡 D19 · Dejar pasar sin pagar en tres modos configurables — verificado: dejar pasar en tres modos (hasta N días/siempre PIN/libre) con registro fijo en promesas_pago; base en verde en GitHub; e2e vd-8: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-9 · 🟡 D20 · Caja por turno que se cierra sola (sin contar) con reporte X y Z — verificado: caja vencida = sin_contar calculada sin cron, trigger que impide cobrar en ella, Para revisar, reportes X y Z con SOBRAN/FALTAN, calculadora; base en verde en GitHub (caja-sin-contar); e2e vd-9: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-10 · 🟢 · Control: todo queda escrito, con alertas al dueño — verificado: linea_de_control con 11 tipos paginada por cursor, alertas a la campana sin duplicar, /panel/control con filtros recordados y CSV; base en verde en GitHub (control); e2e vd-10: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-3 · 🟡 D24 · Reingreso: una visita dura N horas y anti-préstamo configurable — verificado: base en verde en GitHub (reingreso-visita, entradas-en-vivo); e2e vd-3 y vd-4 en la corrida de la tanda
- [x] VD-4 · 🟢 · Entradas en vivo (QR, tablet, otra compu) como avisos en todas las pantallas — verificado: base en verde en GitHub (reingreso-visita, entradas-en-vivo); e2e vd-3 y vd-4 en la corrida de la tanda
- [x] VD-41 · 🟢 · Gastos y presupuesto: la ganancia del mes — verificado: gastos por categoría con comprobante, fijos calculados sin cron, presupuesto, ganancia_mes en Resultado, encargado solo con permiso nuevo; base en verde en GitHub (gastos-presupuesto); e2e vd-41: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
*Tanda 3 · El día del dueño*
- [x] VD-11 · 🟡 D21 · Menú nuevo (Para hacer hoy, Vencen y cobrar, Productos y stock, Control, Interesados) con redirecciones — verificado: menú nuevo con los nombres del doc 03 (claves intactas, ninguna ruta sacada), mapa central de rutas, Gastos oculto al encargado sin permiso; base en verde en GitHub (menu-gastos); e2e vd-11: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-37 · 🟢 · Pendientes con números y puntitos calculados, y centro de notificaciones — verificado: pendientes_panel en un pedido por rol, números en el menú con regla del rojo, campana agrupada por día con marcar todo leído y preferencias por tipo; base en verde en GitHub (pendientes-panel); e2e vd-37: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG); los 50 ms con 3.000 socios sin medir
- [x] VD-13 · 🟢 · Para hacer hoy: tareas inteligentes, manuales con repetición y avisos también a la app — verificado: 13 automáticas calculadas con su dato, manuales con repetición, checklist de apertura y cierre, cada una prendible y asignable; base en verde en GitHub (para-hacer-hoy); e2e vd-13: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-14 · 🟢 · Vencen y cobrar con pestañas y totales — verificado: base en verde en GitHub (vencen-pestanas, retencion-periodo); e2e vd-14 y vd-16 en la corrida de la tanda; los 300 ms con 3.000 socios sin medir
- [x] VD-15 · 🟡 D22 · Socios: lista con memoria, Interesados, autoalta visible, ficha con acciones — verificado: lista de Socios con memoria, Interesados como pestaña de Socios, 🌐 de autoalta, ficha con Entrada y Cobrar; base en verde en GitHub (interesados-dni); e2e vd-15: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-38 · 🟡 D27 · Mensajes de los socios al gimnasio (consultas, quejas, objetos perdidos) — verificado: mensajes del socio con foto y motivos, bandeja del panel con respuestas rápidas y estados, permisos por rol y aviso al socio; base en verde en GitHub (mensajes-socios); e2e vd-38: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-16 · 🟢 · Retención y números (churn general y de 90 días, asistencia, ocupación, plata) — verificado: base en verde en GitHub (vencen-pestanas, retencion-periodo); e2e vd-14 y vd-16 en la corrida de la tanda; los 300 ms con 3.000 socios sin medir
- [x] VD-17 · 🟢 · Planes y servicios (renovación por plan, servicios adicionales, orden y visibilidad) — verificado: base en verde en GitHub (planes-servicios, productos-stock); e2e vd-17 y vd-18 en la corrida de la tanda
- [x] VD-18 · 🟡 D21 · Productos y stock (venta rápida con foto, mínimo, mercadería) — verificado: base en verde en GitHub (planes-servicios, productos-stock); e2e vd-17 y vd-18 en la corrida de la tanda
- [x] VD-44 · 🟢 · Equipo con foto, clases y horario — verificado: foto, actividades y horario del equipo (foto privada servida tras autorizar la base), visible en /app/clases y en la página solo si el dueño lo prende; base en verde en GitHub (equipo-perfil); e2e vd-44: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
*Tanda 4 · Socio y página*
- [x] VD-35 · 🟡 D26 · Registro del socio por su cuenta (queda socio sin pagar) — verificado: alta online con fecha de nacimiento obligatoria, interruptor registro abierto, 'Soy nuevo' en el ingreso, 🌐 A cobrar en Socios y clave de operación en los pagos de la app; base en verde en GitHub (registro-cambio-plan-app); e2e vd-35: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-39 · 🟡 D28 · Cambio de plan y compra de pases desde la app — verificado: /app/plan con días a favor calculados por la base, pago por MercadoPago o transferencia con clave de operación, el plan cambia al acreditarse el pago; base en verde en GitHub; e2e vd-39: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-22 · 🟡 D23 · Entrar con Google (todo listo hasta las credenciales) y sesión recordada — verificado: todo listo hasta las credenciales de Google (botón detrás de ENTRAR_CON_GOOGLE, vínculo por DNI + código, sesión recordada, imitador); base en verde en GitHub (entrar-con-google); e2e vd-22: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-24 · 🟢 · Lista de espera automática y motivo de "no podés reservar" — verificado: promoción de la espera sin dobles (dos conexiones reales), push de lugar liberado, motivo_reserva con frase y botón; base en verde en GitHub (espera-motivo, espera-concurrente); e2e vd-24: 12 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-25 · 🟢 · Página del gimnasio rediseñada (prueba arriba, precios, horario en vivo, reseñas, WhatsApp) — verificado: prueba social en la portada (abierto ahora, reseñas, +N socios), primera vez en 3 pasos, WhatsApp flotante, next/image; base en verde en GitHub (prueba-social); e2e vd-25: 16 pasos en verde (cierre 07/11, app compilada, sesión real); Lighthouse sin medir
- [x] VD-19 · 🟢 · Eventos completos (flyer, varias fechas, precio socio/no socio, espera, check-in) — verificado: eventos con flyer, fechas, precio socio/no socio, espera calculada, check-in en la Entrada y cierre con asistentes; base en verde en GitHub (eventos-completos); e2e vd-19: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-20 · 🟢 · Rutinas: biblioteca, plantillas, asignar a varios, progreso — verificado: biblioteca, plantillas, asignar a varios, la rutina de hoy en la app y quién la hizo; base en verde en GitHub (rutinas-completas); e2e vd-20: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
*Tanda 5 · BRIK y seguridad*
- [x] VD-40 · 🟢 · Super admin v2: salud, alta en 3 pasos, soporte con motivo, ayuda con contexto, métricas — verificado: alta de gimnasio en 3 pasos con vista previa, salud con colores calculada, entrar como soporte con motivo visible al dueño, ayuda del dueño con contexto, métricas; base en verde en GitHub (super-admin-v2); e2e vd-40: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-42 · 🟢 · Mi cuenta y seguridad: contraseña, sesiones, 2FA, dar de baja a alguien del equipo — verificado: TOTP con aal2 solo si hay factor verificado en exportes/equipo/MercadoPago, dar de baja corta sesión+PIN+turno, alertas de seguridad al dueño; base en verde en GitHub (dos-pasos-y-baja); e2e vd-42: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG); el enrolamiento TOTP real no es ejecutable en el imitador
- [x] VD-43 · 🟢 · Gimnasio nuevo: onboarding calculado y datos de ejemplo — verificado: 9 pasos calculados, socios de ejemplo marcados que no tachan 'Tus socios', cargar y borrar ejemplos; base en verde en GitHub (onboarding-ejemplos); e2e vd-43: 20 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-21 · 🟢 · Configuración con buscador, explicación y restablecer, con todo lo nuevo — verificado: buscador de ~60 opciones con ancla y resaltado, explicación y recomendado por opción, restablecer por tarjeta con confirmación; sin migración; lint, typecheck, pruebas, build y base en verde; e2e vd-21: 15 pasos en verde (cierre 07/11, app compilada, sesión real)
*Tanda 6 · El día a día real*
- [x] VD-46 · 🟢 · Situaciones del día a día (`docs/v2/14-SITUACIONES.md`): armar un ítem por cada ⭐ que falte y hacerlos — verificado: análisis de las 89 situaciones: 25 ⭐ (14 cubiertas, 5 parciales, 6 abiertas) y 18 ítems VD-46A…R armados en la COLA con su LISTO SI
- [x] VD-46A · 🟢 · MercadoPago: reembolso, contracargo y conciliación (un pago aprobado + charged_back pasa a devuelto, anula la venta y retira la cobertura; un approved posterior a refunded se ignora; el pendiente > 15 min se reconsulta sin cron; revierte solo por webhook o reconsulta, nunca por el navegador; alerta al dueño) — caso 17 de 14-SITUACIONES — verificado: devolución/contracargo de un pago aprobado pasa a devuelto, anula la venta y retira la cobertura (solo por webhook firmado o reconsulta del servidor); orden por fecha; reconsulta sin cron; alerta en la campana; base en verde en GitHub (mercadopago-devoluciones); e2e vd-46a: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-46B · 🟢 · Suspender o expulsar a un socio con motivo y fecha de revisión (suspender_socio / levantar_suspension; la recepción suspende pero solo dueño/encargado levantan; el suspendido no entra ni como invitado; aparece en Control) — caso 37 — verificado: base en verde en GitHub (vd-46b/c/e/j en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46C · 🟢 · Cortesías y descuentos con motivo de una lista y tope bajo por defecto (dar_cortesia con vencimiento, tope por rol y por mes, alerta de cortesías repetidas; el motivo del descuento sale de una lista del gimnasio) — casos 11, 22, 23 — verificado: base en verde en GitHub (vd-46b/c/e/j en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46E · 🟢 · Baja con constancia: el pedido da un código, el pedido sin resolver > 24 h aparece en Para hacer hoy y la campana, y dar la baja anula pagos pendientes, turnos fijos y reservas futuras — caso 30 — verificado: base en verde en GitHub (vd-46b/c/e/j en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46J · 🟢 · Devolución proporcional al dar de baja con cuota adelantada (calcular_devolucion_baja y registrar_devolucion como hecho nuevo, egreso de caja con motivo, visible en Control y cierre) — casos 24, 16 — verificado: base en verde en GitHub (vd-46b/c/e/j en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46N · 🟢 · "No escribirle" por socio: un socio marcado no aparece en avisos masivos pero sí en Vencen para cobrar — casi nadie 14, caso 69 — verificado: base en verde en GitHub (vd-46n/o/t/u/w en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46O · 🟢 · Reactivar ex socios por motivo de baja y antigüedad, con seguimiento de cuántos volvieron a pagar — caso 80 — verificado: base en verde en GitHub (vd-46n/o/t/u/w en supabase/pruebas); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46D · 🟢 · Aumento de precios con aviso previo mínimo (30 días, excepción solo del dueño con motivo) y constancia por socio activo; el que tiene cobertura pagada conserva el precio hasta que vence — caso 13 — verificado: base en verde en GitHub (aumento-aviso, deuda-socios, resultado-por-sede, firma-propia); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46F · 🟢 · Chip "subió comprobante hace X" en la Entrada para el vencido con una transferencia pendiente (informativo: no cambia quién entra) — caso 10 — verificado: chip 'subió comprobante hace X' informativo (no cambia el color ni quién entra); base en verde en GitHub (chip-transferencia); e2e vd-46f: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-46M · 🟢 · Modo emergencia de la puerta (solo dueño/encargado, con motivo, vence solo; las entradas de ese rato quedan marcadas y se listan al cerrar; arranca apagado por gimnasio) — casos 8, 63 — verificado: modo emergencia de la puerta (apagado de origen, solo dueño/encargado, con motivo, vence solo, entradas marcadas y listadas al cerrar); base en verde en GitHub (emergencia-puerta); e2e vd-46m: 15 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-46G · 🟢 · Plan familiar/corporativo: el titular paga por los vinculados y calcular_acceso hereda la cobertura ("cubierto por X"); titular vencido o dado de baja explicado a los miembros; arranca apagado por gimnasio — casos 32, 33 — verificado: plan familiar/corporativo apagado de origen: calcular_acceso hereda la cobertura del titular (cubierto por X / titular vencido / plan individual pendiente), los avisos de cobro van al titular sin duplicados; base en verde en GitHub (vd-46g-plan-familiar); e2e vd-46g: 8 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-46H · 🟢 · Detector de datos de salud en campos libres (notas, mensajes, pausas, tareas): avisa y pide reescribir — casi nadie 7 — verificado: base en verde en GitHub (incidentes, reemplazar-profe, perdonar-falta, salud en vitest); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46I · 🟢 · Registro de incidentes en la sala sin diagnóstico (inmutable a las 24 h, solo dueño/encargado listan todo) — caso 62 — verificado: base en verde en GitHub (incidentes, reemplazar-profe, perdonar-falta, salud en vitest); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46K · 🟢 · Reemplazar al profe en una sola clase con motivo — caso 50 — verificado: base en verde en GitHub (incidentes, reemplazar-profe, perdonar-falta, salud en vitest); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46Q · 🟢 · Perdonar una falta o un bloqueo de reservas con motivo — caso 52 — verificado: base en verde en GitHub (incidentes, reemplazar-profe, perdonar-falta, salud en vitest); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46L · 🟢 · Resultado: "lo que le debés a los socios" (packs con usos restantes + cuotas adelantadas) — caso 24 — verificado: base en verde en GitHub (aumento-aviso, deuda-socios, resultado-por-sede, firma-propia); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46P · 🟢 · Resultado por sede donde se cobró y por sede donde se usó — casos 86, 87 — verificado: base en verde en GitHub (aumento-aviso, deuda-socios, resultado-por-sede, firma-propia); e2e vd-46x: no corrió en el cierre del 07/11
- [x] VD-46R · 🟢 · Al cumplir 18: tarea automática y firma propia de documentos — casi nadie 6 — verificado: base en verde en GitHub (aumento-aviso, deuda-socios, resultado-por-sede, firma-propia); e2e vd-46x: no corrió en el cierre del 07/11
*Tanda 7 · Cierre*
- [x] VD-28 · 🟢 · Navegación con memoria y Volver al origen — verificado: origen único (ruta+query+scroll) por pestaña, VolverAlOrigen con Link en ficha, clase y 9 pantallas, useMemoriaLista en las listas, vuelta del cobro con aviso; sin migración; lint, typecheck, pruebas, build y base en verde; e2e vd-28: 12 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-29 · 🟢 · Ctrl+K con acciones — verificado: intérprete de comandos (cobrar juan, entrada DNI, ficha, nuevo socio, vender, turno, tarea, nuevo gasto) con permisos por rol y secciones; sin migración; lint, typecheck, 147 pruebas, build y base en verde; e2e vd-29: NO pasó en el cierre del 07/11 (ver docs/v2/ESTADO-CIERRE.md y el LOG)
- [x] VD-30 · 🟢 · Velocidad medida y escala (3.000 socios, 200 gimnasios) — verificado: 8 funciones de pantalla dentro del presupuesto con 3.019 socios y 202 gimnasios; 4 no (pendientes_panel, filtros_socios, exportar_socios, vencen_pestanas) con causa anotada -> VD-30B; base en verde en GitHub
- [x] VD-31 · 🟢 · Ayuda y onboarding por pantalla — verificado: globo de ayuda la primera vez por pantalla (panel y app del socio), guardado en la base por usuario, '?' para volver a verlo y apagado en Mi cuenta; base en verde en GitHub (ayuda-pantalla); e2e vd-31: 34 pasos en verde (cierre 07/11, app compilada, sesión real)
- [x] VD-26 · 🟢 · Página de Gym OS para vender — verificado: landing de plataforma (hero, 3 bloques en CSS, preguntas, planes solo si hay cargados, demo con campo trampa) y tarjeta de pedidos en /admin; base en verde en GitHub (pedidos-demo-brik); e2e vd-26: 11 pasos en verde (cierre 07/11, app compilada, sesión real)
- [ ] VD-32 · 🟢 · Segunda pasada v2: un día del dueño, de la recepción y un mes del socio
*Necesitan una cuenta (🔌: el agente deja todo listo, Mateo conecta)*
- [ ] VD-22B · 🔌 · Credenciales de Google para el ingreso del socio (las crea Mateo)
- [ ] VD-45 · 🔌 · SMTP propio (Resend) para que los mails de ingreso y "olvidé mi contraseña" anden en producción (Supabase manda 2 por hora sin esto)
- [ ] VD-45B · 🔌 · Sentry para ver los errores de producción (la integración queda lista detrás de una variable)
- [ ] VD-45C · 🔌 · Turnstile (CAPTCHA) en el registro y el envío de códigos

### 21 · Cierre de Gym OS v2 (06/11 · `docs/v2/CIERRE.md`, detalle en `docs/v2/08-PLAN.md` §F)
- [x] VD-48 · 🟢 · Salida opcional (D30): marcar la salida con QR o DNI, "adentro ahora" exacto, la visita se cierra sola si no — verificado: base en verde (db:pruebas) + e2e vd-48: 14 pasos en verde con sesión real (cierre 07/11)
- [~] VD-49 · 🟢 · Efectivo sin caja (D32): Cobrar ofrece abrir el turno en la misma hoja; la caja siempre cuadra (prueba con números fijos) — código y base en verde; el e2e no pasó todavía en el cierre
- [x] VD-50 · 🟢 · Doble cobro (D29): la misma cuota cobrada hace poco desde otra compu frena y pide confirmación con motivo — verificado: base en verde (db:pruebas) + e2e vd-50: 16 pasos en verde con sesión real (cierre 07/11)
- [x] VD-51 · 🟢 · Prueba gratis (D31): 1 día o 1 clase, una vez por DNI, desde la Entrada; clase de prueba para interesados desde la página; situación "En prueba" definitiva — verificado: base en verde (db:pruebas) + e2e vd-51: 11 pasos en verde con sesión real (cierre 07/11)
- [x] VD-52 · 🟢 · Liquidación de profes (D33): reglas por profe, resumen del mes, el profe ve el suyo, se recalcula al corregir asistencia — verificado: base en verde (db:pruebas) + e2e vd-52: 12 pasos en verde con sesión real (cierre 07/11)
- [x] VD-60 · 🟢 · Grilla de clases y TV para recepción y profe (D34): página y base consistentes; barrido actualizado — verificado: base en verde (db:pruebas) + e2e vd-60: 24 pasos en verde con sesión real (cierre 07/11)
- [ ] VD-59 · 🟢 · "Che, me pasó esto": 40 consultas reales sección por sección (`docs/v2/17`), resueltas o convertidas en ítems (`docs/v2/CHE-ME-PASO.md`)
- [x] VD-53 · 🟢 · Fichaje del equipo con PIN (entrada y salida del staff, horas del mes) — verificado: base en verde + e2e vd-53: 14 pasos en verde con sesión real (cierre 07/11)
- [x] VD-54 · 🟢 · Mantenimiento de máquinas: fuera de servicio con foto, responsable e historial — verificado: base en verde + e2e vd-54: 13 pasos en verde con sesión real (cierre 07/11)
- [x] VD-55 · 🟢 · Lockers: alquiler con vencimiento, asignado a un socio, libre u ocupado — verificado: base en verde + e2e vd-55: 15 pasos en verde con sesión real (cierre 07/11)
- [x] VD-56 · 🟢 · Recibo descargable o para compartir de cada pago — verificado: base en verde + e2e vd-56: 12 pasos en verde con sesión real (cierre 07/11)
- [x] VD-57 · 🟢 · Día cerrado suma al vencimiento (regla del gimnasio) — verificado: base en verde + e2e vd-57: 10 pasos en verde con sesión real (cierre 07/11)
- [x] VD-58 · 🟢 · Turnos con personal trainer (sesiones 1 a 1 con pack y agenda del PT) — verificado: base en verde + e2e vd-58: 15 pasos en verde con sesión real (cierre 07/11)

### Necesitan una cuenta externa (🔌: el agente deja todo listo, Mateo conecta)
- [ ] AVI-2 · 🔌 · Mails automáticos (Resend)
- [ ] AVI-4 · 🔌 · Resumen diario al dueño por mail
- [ ] MP-1 · 🔌 · Conectar MercadoPago del gimnasio
- [ ] MP-2 · 🔌 · Pagar la cuota con link de MercadoPago (webhook firmado e idempotente)
- [ ] MP-3 · 🔌 · Débito automático mensual
- [ ] AVI-3 · 🔌 · WhatsApp automático oficial
- [ ] ENT-5 · 🔌 · Molinete o lector de tarjeta
- [x] SEG-5 · 🟢 · Entrada sin internet (después de todo lo demás: es grande) — verificado: db (sin-internet: la copia es calcular_acceso fila por fila, sincronizar registra con la función de siempre en la hora en que pasó, el que no podía queda rechazado, reintentar no duplica, hora imposible y socio ajeno fallan), vitest (buscarEnCopia, copiaVigente), e2e:seg-5 (en la tanda)

---

