# Convenciones: "¿cómo se hace esto acá?"

**Base de datos**
- Tablas, columnas, funciones y triggers en español. `gimnasio_id` en toda tabla, con FK compuesta `(gimnasio_id, x_id)` → `x(gimnasio_id, id)`; las excepciones están en `docs/SCHEMA.md` y en `scripts/chequeos.mjs` (`SIN_GIMNASIO_ID`).
- RLS activa en la misma migración que crea la tabla. Todo `unique` es por gimnasio.
- Fechas en `timestamptz`; los días calendario son intervalos `[desde, hasta)` en la medianoche local del gimnasio. Plata en `numeric(12,2)`; se muestra solo con `formatearPesos()`.
- Funciones: `set search_path = ''`, nombres calificados, `revoke execute ... from public` y después `grant` explícito. Las que solo llama el servidor van a `service_role` y empiezan con `privado.es_servicio()`.
- Migraciones: aditivas e idempotentes, sin `begin/commit`, con guarda de entrada y verificación final (`raise exception`). Una migración entregada no se edita: lo nuevo va en otra. Cuidado al generarlas con `String.replace` de JavaScript: un `$$` en el reemplazo se come un `$`.
- Nombres: `20261108BBNN00_descripcion.sql` (BB = bloque, NN = orden).

**Aplicación**
- Las pantallas solo llaman RPC (`rpc()` / `rpcLectura()`); el veredicto nunca se recalcula en TypeScript.
- Cada pantalla corre dentro de `intentar()`: un permiso denegado es un **error con texto**, nunca una lista vacía. Toda escritura verifica filas afectadas.
- `<Link>` en vez de `router.push`; `loading.tsx` en cada ruta con la forma real; press state con `:active`.
- Todo texto visible dice **Base**, no "Gym OS". Claro por defecto; el color sale de tokens (`globals.css`), no de hex sueltos.
- Variaciones por gimnasio = datos: `configuracion_gimnasio`, secciones apagables, planes, etc.

**Pruebas**
- Base: `npm run db:pruebas` en una base limpia (`scripts/db/local.sh nueva`), con momentos fijos. Recorridos: `scripts/e2e/*.mjs` con sesión real contra la app compilada (`APP_MODO=produccion scripts/local/levantar.sh nueva`). Una prueba no depende de lo que dejó la anterior.
- Para cerrar un bloque: `npm run verificar`, e2e del recorrido, capturas mirándolas, y la entrada en `docs/LOG.md`.

**Git y publicación**
- Rama de trabajo, PR a `main` por bloque. Migraciones nuevas: Actions → Base de datos → `prevuelo` y `aplicar` con la rama, y recién después el merge (producción nunca tiene código que espera una migración que no está). Nada de claves en el repo (es público); los logs de Actions también son públicos.

## Mapa "concepto → pantallas y funciones" (Vuelta 1, 7/12)

Cuando cambie cómo se ve o cómo se llama algo de esta lista, se revisan **todas** sus filas (y `src/lib/ayuda-preguntas.ts` y `src/lib/guias.ts`, que lo explican con palabras). El nombre de la primera columna es el que va en pantalla.

| Concepto (nombre en pantalla) | Panel | App del socio, kiosco, TV, web | Mensajes y textos | Funciones y tablas |
|---|---|---|---|---|
| **Socio** | `panel/socios` (lista, ficha, importar), `components/panel/PanelSocioLateral`, `panel/entrada`, Ctrl+K | `app/yo`, `app/`, `kiosco`, `hacete-socio` | plantillas de WhatsApp, Retención, Avisos | `buscar_socios`, `ficha_socio`, `calcular_acceso` / `estado_acceso` / `guia_entrada`, `socios` |
| **Plan** (menú: "Planes y precios") | `panel/planes` (y aumento), `panel/cupones`, `panel/asistente`, `panel/pagina`, hoja Cobrar, ficha | `app/plan`, `app/` (pagá tu plan), landing, `hacete-socio` | bienvenida, vencimiento | `planes`, `precios_plan`, `precio_para`, `suscripciones` |
| **Cobro** (botón "Cobrar") | `components/panel/cobrar`, `panel/vender`, `panel/transferencias`, Inicio, Entrada, Socios, "Para hacer hoy", `panel/recibo` | `app/Pagar`, `app/plan`, `app/historial`, `app/recibo` | comprobante, "debe $…" | `vender`, `ventas`, `venta_items`, `pagos`, `coberturas`, `cobros_pendientes` |
| **Clase** | `panel/clases` (día, `[id]`, grilla, TV), Inicio del profe, `panel/profes` | `app/clases`, `tv`, landing | cancelación, lugar liberado, antes de clase | `clases`, `reservas`, `actividades`, `reservar_clase`, `cancelar_reserva` |
| **Caja** | `panel/caja` (turno, registro, reporte, historial), hoja Cobrar (abrir turno), Inicio | — | alertas de diferencia | `abrir_caja`, `cerrar_caja`, `caja_para_cobrar`, `turnos_caja`, `cajas` |
| **Interesado** (en la base: prospecto) | `panel/prospectos`, pestaña de Socios, "Para hacer hoy" | landing (probá una clase), `hacete-socio`, referidos | seguimiento | `prospectos`, `actualizar_prospecto`, `alta_online` |

## Volver atrás en un paso: las llaves del diseño 2 (21/12)
Todo lo del diseño 2 (Inicio, Entrada, Caja, Socios, Cantina, Planes, Clases, Interesados, Rutinas, Resultado, app del socio y del profe, puerta, TV, kiosco) cuelga de llaves por gimnasio, y con la llave apagada la pantalla queda exactamente como antes. No hace falta tocar el código ni publicar nada.
- **Apagar todo el diseño nuevo en un gimnasio**: apagar `diseno_2`. Las llaves de cada pantalla (`hoy_2`, `caja_2`, `socios_2`, `cantina_2`, `planes_2`, `clases_2`, `interesados_2`, `rutinas_2`, `resultado_2`, `sueldos_2`, `app_2`, `puerta_2`, `tv_2`, `kiosco_2`) se apagan igual, de a una, si el problema es de una sola pantalla.
- **Cómo**: el dueño, en Configuración → Funciones nuevas (`cambiar_funcion_nueva(gimnasio, clave, false)`), o, con acceso a la base, `update public.funciones_nuevas_gimnasio set activa = false, cambiada_en = now() where gimnasio_id = '<id>' and clave = 'diseno_2'`. El cambio hecho por la función queda en `historial_configuracion` (campo `funcion_nueva.<clave>`, quién y cuándo). Las llaves viajan con la dirección del gimnasio: se nota en la próxima carga de la pantalla, sin caché que vaciar.
- **Después de apagar**: anotar en `docs/LOG.md` qué falló y arreglarlo antes de volver a prender.

**Cuánto tarda en notarse.** La dirección del gimnasio (y con ella sus llaves) se recuerda 60 segundos en `src/proxy.ts`. Al apagar una llave, durante ese minuto una pantalla puede mostrar «Esta función no está prendida» en vez de la versión vieja; pasado el minuto vuelve sola. Al prenderla pasa lo contrario: el cambio se ve dentro del minuto.

## Glosario: cómo se llama cada cosa (en pantalla y en el código)

Una palabra, un significado, en todos lados. Si una pantalla dice otra cosa, se corrige la pantalla.

| En pantalla | Qué es | En la base / el código |
|---|---|---|
| Socio | Persona con (o que tuvo) membresía | `socios` |
| Plan | Lo que se vende con precio y reglas | `planes` |
| Cobertura / «al día hasta» | Tramo de días pagado `[desde, hasta)` | `coberturas`, `socios.cubierto_hasta` |
| Entrada | Una vez que alguien pasa por la puerta | `ingresos` (la pantalla y el menú se llaman «Entrada») |
| Pase diario / Invitado | Entrada suelta que no es membresía | `pases_diarios` |
| Caja / Turno | La plata del día; un turno es de quien abre a quien cierra | `turnos_caja`, `movimientos_caja` |
| Cobrar y vender | Pestaña de Caja para cobrar cuotas y productos | `/panel/caja` |
| Cantina | Productos con stock que se venden en el mostrador | `productos`, `/panel/cantina` |
| Interesado | Alguien que preguntó y todavía no es socio | `prospectos`, `/panel/socios?vista=interesados` |
| Para hacer hoy | La lista de cosas pendientes del día (la campana avisa lo nuevo; no repite) | `/panel/hoy`, `tareas` |
| Resultado | Ingresos, gastos y ganancia del mes | `/panel/resultado` |
| Llave (Configuración → Funciones nuevas) | Lo nuevo que se prende o apaga por gimnasio | `funciones_nuevas_gimnasio`, `llavePrendida()` |
| Diseño nuevo | La interfaz «d2» (menú Hoy / Socios / Plata) | llave `diseno_2`, `src/components/d2/` |
| Pestaña / grupo | Pantallas que se juntan en una entrada del menú | `src/lib/panel/organizacion.ts`, `/panel/bloque/<grupo>` |
| «?» | La ayuda de la pantalla; sus textos están todos en un archivo | `src/lib/ayuda.ts` |
