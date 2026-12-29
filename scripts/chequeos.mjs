#!/usr/bin/env node
// npm run chequeos — las reglas del proyecto, verificadas contra la base
// y los archivos. Sale con código 1 si alguna falla.
//
// Base: DB_PRUEBAS_URL, o SUPABASE_DB_URL de .env.local, o --url.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(join(raiz, ".env.local"))) process.loadEnvFile(join(raiz, ".env.local"));
const iUrl = process.argv.indexOf("--url");
const url = iUrl >= 0 ? process.argv[iUrl + 1] : process.env.DB_PRUEBAS_URL || process.env.SUPABASE_DB_URL;

// ── Listas cerradas de excepciones (docs/SCHEMA.md § Excepciones) ────
const SIN_GIMNASIO_ID = new Set(["gimnasios", "administradores_plataforma", "plataforma_planes", "eventos_webhook", "documentos_legales", "novedades_plataforma", "pedidos_codigo", "intentos_ingreso_fallidos", "pedidos_demo_brik", "plataforma_contacto", "ayudas_usuario", "envios_publicos", "registro_brik", "favoritos_brik", "errores_app", "plantillas_texto", "plataforma_ajustes", "avisos_mantenimiento", "descuentos_brik", "funciones_prueba", "huellas_brik"]);
const UNIQUE_GLOBAL = new Set([
  "gimnasios_slug_key", "slugs_anteriores_slug_key", "dominios_gimnasio_host_key", "dispositivos_tokens_token_hash_key", "pantallas_puerta_token_hash_key", "tv_codigos_token_hash_key", "eventos_webhook_origen_tipo_id_externo_key",
]);
// Llaves de funciones_nuevas_gimnasio aprobadas para gimnasios reales. Las 7 son las anteriores a Pase 2.0 que Temple Gym ya tenía prendidas desde el panel
// (LOG 25/11: pista_semaforo, landing_nueva, aviso_vencimiento, vuelto_efectivo, panel_pago; y horarios_pico y borrador_alta, de la Fase N). Toda llave nueva
// (Pase 2.0 en adelante: pase_2_organizacion, diseno_2, *_2…) entra acá solo cuando Mateo la aprueba tras la prueba en producción.
const LLAVES_APROBADAS_PARA_REALES = new Set(["pista_semaforo", "landing_nueva", "aviso_vencimiento", "vuelto_efectivo", "panel_pago", "horarios_pico", "borrador_alta",
  // Las que siguen siendo llave (se prenden por gimnasio); aprobadas por Mateo tras Botones Temple en 0 (ola 2, migración 20261221220000).
  "origen_altas", "cantina", "trae_amigo", "algo_especial", "opinion_clase", "pantalla_gimnasio", "prospectos_embudo", "riesgo_puntaje", "primer_mes", "pases_externos", "mejoras_listas", "ranking_constancia"]);
// Etapa 20: las 17 llaves del diseño 2 ya no son llaves (la base da que sí: migración 20261222150000): este chequeo no las mira; privado.llaves_normales() es la lista.
const EJECUTABLES = {
  anon: new Set(["public.tv_bloques", "public.puerta_pantalla_nueva", "public.puerta_pantalla_estado", "public.puerta_pantalla_estado_2", "public.tv_codigo_nuevo", "public.tv_codigo_estado", "public.tv_bloques_2", "public.kiosco_entrar_2", "public.puerta_pantalla_esperar", "public.interesado_por_campana", "public.politica_privacidad_publica", "public.terminos_publicos", "public.gimnasio_por_host", "public.gimnasio_por_slug", "public.slug_actual_de", "public.landing_publica", "public.agenda_publica", "public.clases_semana_publica", "public.quiero_probar", "public.alta_publica", "public.alta_online", "public.kiosco_estado", "public.kiosco_emergencia", "public.kiosco_entrar", "public.kiosco_qr", "public.kiosco_ultimo", "public.kiosco_habituales", "public.kiosco_entrar_habitual", "public.kiosco_salida_activa", "public.kiosco_alta", "public.kiosco_salir", "public.clases_para_probar", "public.reservar_prueba_publica", "public.eventos_publicos", "public.medicion_publica", "public.tv_estado", "public.inscribirse_evento_publico", "public.pedir_demo_brik", "public.mantenimiento_vigente", "public.planes_brik_publicos", "public.contacto_plataforma_publico", "public.foto_equipo"]),
  authenticated: new Set([
    // Las que la tablet, la TV y la pantalla de la puerta llaman SIN sesión también las puede llamar un usuario con sesión (mismo rol de base): leen con su token, nunca por gimnasio.
    "public.interesado_por_campana", "public.kiosco_entrar_2", "public.puerta_pantalla_esperar", "public.puerta_pantalla_estado", "public.puerta_pantalla_estado_2", "public.puerta_pantalla_nueva", "public.tv_bloques", "public.tv_bloques_2", "public.tv_codigo_estado", "public.tv_codigo_nuevo",
    "public.gimnasio_por_host", "public.gimnasio_por_slug", "public.slug_actual_de", "public.landing_publica", "public.estado_acceso", "public.registrar_ingreso", "public.anular_ingreso",
    "public.congelar", "public.descongelar", "public.anular_congelamiento", "public.crear_cierre", "public.anular_cierre",
    "public.precio_cuota", "public.cobrar_cuota", "public.anular_venta", "public.asignar_plan", "public.cambiar_plan",
    "public.dar_de_baja", "public.abrir_caja", "public.cerrar_caja", "public.resumen_caja", "public.caja_abierta", "public.movimiento_caja",
    "public.vender", "public.caja_para_cobrar", "public.guardar_doble_cobro", "public.contexto_cobro", "public.periodo_cuota_propuesto", "public.periodo_alta_propuesto", "public.config_cobro", "public.guardar_config_cobro", "public.reglas_vencimiento", "public.config_dejar_pasar", "public.guardar_config_dejar_pasar", "public.guardar_regla_vencimiento", "public.guardar_regla_plan", "public.simular_cuota","public.version_registro", "public.verificar_version", "public.informar_transferencia", "public.aprobar_pago", "public.rechazar_pago", "public.pagos_por_aprobar",
    "public.retencion", "public.retencion_resumen", "public.registrar_contacto",
    "public.calcular_devolucion_baja", "public.registrar_devolucion", "public.devolucion_baja_config", "public.guardar_devolucion_baja_modo",
    "public.constancia_baja",
    "public.plan_familiar_estado", "public.guardar_plan_familiar", "public.fijar_titular_familia", "public.quitar_titular_familia", "public.plan_familiar_socio",
    "public.motivos_beneficio_gimnasio", "public.guardar_motivo_beneficio", "public.guardar_topes_beneficios", "public.dar_cortesia", "public.anular_cortesia", "public.cortesias_socio", "public.beneficios_mes",
    "public.suspender_socio", "public.levantar_suspension", "public.revisar_suspension", "public.suspension_socio", "public.moderacion_control",
    "public.config_liquidacion", "public.guardar_config_liquidacion", "public.liquidacion_profes", "public.liquidacion_profe_detalle", "public.mi_liquidacion",
    "public.guardar_regla_profe", "public.cargar_horas_profe", "public.anular_horas_profe", "public.pagar_profe", "public.anular_pago_profe",
    "public.recibo_venta",
    "public.crear_cuenta_panel", "public.guardar_crear_cuenta", "public.aceptar_reglamento", "public.admin_funcion_gimnasio", "public.funciones_del_gimnasio", "public.cambios_restaurables", "public.restaurar_cambio_configuracion", "public.terminos_propios", "public.guardar_terminos", "public.terminos_publicos",
    "public.config_cierres", "public.guardar_config_cierres", "public.previsualizar_cierre",
    "public.fichar", "public.fichar_con_pin", "public.config_fichaje", "public.guardar_config_fichaje", "public.mi_fichaje", "public.mis_horas", "public.horas_equipo", "public.fichajes_persona", "public.corregir_fichaje", "public.anular_fichaje",
    "public.clases_del_dia", "public.reservar", "public.cancelar_reserva", "public.cancelar_clase", "public.crear_clase_extra", "public.tomar_asistencia",
    "public.lista_clase", "public.anular_asistencia",
    "public.estado_emergencia_puerta", "public.habilitar_emergencia_puerta", "public.activar_emergencia_puerta", "public.entradas_de_emergencia", "public.cerrar_emergencia_puerta", "public.historial_emergencias_puerta",
    "public.mi_sesion", "public.mi_seguridad", "public.ayudas_vistas", "public.marcar_ayuda", "public.apagar_ayudas", "public.reiniciar_ayudas", "public.panel_gimnasio", "public.guardar_accesos_rapidos", "public.panel_inicio",
    "public.buscar_socios", "public.ficha_socio", "public.guardar_socio", "public.planes_gimnasio", "public.guardar_plan",
    "public.programar_precio", "public.productos_gimnasio", "public.guardar_producto", "public.ingresos_del_dia",
    "public.configuracion_panel", "public.guardar_configuracion", "public.equipo_gimnasio", "public.guardar_equipo",
    "public.datos_gimnasio_panel", "public.guardar_datos_gimnasio", "public.preparar_imagen_marca", "public.confirmar_imagen_marca",
    "public.quitar_imagen_marca", "public.ordenar_fotos", "public.agenda_publica", "public.guardar_estilo_pagina", "public.guardar_estilo_gimnasio", "public.admin_guardar_estilo", "public.estilo_gimnasio", "public.pagina_por_defecto", "public.clases_semana_publica", "public.horarios_apertura_panel",
    "public.guardar_horarios_apertura", "public.cierres_panel", "public.mensajes_panel", "public.guardar_mensaje",
    "public.pasos_asistente", "public.espera_plazo_gimnasio", "public.alertas_patron_entradas", "public.invitados_sin_seguimiento", "public.invitado_a_interesado", "public.tasa_de_cobro", "public.fotos_de_clase", "public.diferencia_caja_por_cajero", "public.no_escribirles_de", "public.avisar_sin_bloquear_estado", "public.guardar_avisar_sin_bloquear", "public.foto_socio_permitida_gimnasio", "public.guardar_tema_usuario", "public.mi_tema", "public.guardar_politica_privacidad", "public.politica_privacidad_propia", "public.politica_privacidad_publica", "public.pedir_mis_datos", "public.pedidos_datos_panel", "public.resolver_pedido_datos", "public.restaurar_mensaje", "public.vista_previa_mensaje", "public.primeros_pasos", "public.ocultar_primeros_pasos",
    "public.publicar_pagina", "public.historial_configuracion", "public.pagina_panel", "public.guardar_pagina",
    "public.volver_a_dar_de_alta", "public.botones_caja", "public.clase_proxima", "public.pin_actividad", "public.gasto_de_caja", "public.abrir_cajon", "public.aperturas_cajon", "public.reabrir_caja", "public.lista_proveedores_cantina", "public.guardar_proveedor_cantina", "public.registrar_merma", "public.llego_mercaderia", "public.pedido_sugerido_cantina", "public.cantina_resumen", "public.aplicar_lista_precios", "public.deshacer_lista_precios", "public.duplicar_plan", "public.historial_precios_plan", "public.descuentos_adelantado_plan", "public.guardar_descuento_adelantado", "public.estadisticas_clases", "public.copiar_semana_clases", "public.guardar_campana_interesados", "public.guardar_inversion_campana", "public.campanas_interesados_resumen", "public.crear_objetivo", "public.quitar_objetivo", "public.objetivos_de_socio", "public.biblioteca_pase", "public.traer_plantilla_pase", "public.resultado_historia", "public.mis_preferencias", "public.guardar_contacto_emergencia", "public.guardar_consentimiento_whatsapp", "public.vincular_pantalla_puerta", "public.desvincular_pantalla_puerta", "public.pantallas_puerta_gimnasio", "public.guardar_salir_ranking", "public.mi_ranking_tv", "public.configurar_tv_bloques", "public.ajustes_tv_gimnasio", "public.programar_cambio_plan_lote", "public.entrenar_datos", "public.entrenar_serie", "public.guardar_rutina_2", "public.tv_vincular_codigo", "public.guardar_tv_promo", "public.quitar_tv_promo", "public.tv_promos_panel", "public.configurar_tv_bloques_2", "public.avisar_puerta_rojo", "public.ajustar_pantalla_puerta", "public.pantallas_puerta_gimnasio_2", "public.avisos_app_config", "public.guardar_avisos_app_config", "public.avisos_app_socio_2", "public.cambios_gastos_fijos", "public.visto_cambio_gasto_fijo", "public.morosidad_resultado", "public.resultado_todo", "public.pagar_sueldo", "public.anular_sueldo", "public.recibo_sueldo", "public.ritmo_objetivos", "public.mis_clases_profe", "public.destinos_rutina", "public.mandar_rutina", "public.opciones_mandar_rutina", "public.lista_gimnasio", "public.archivar_lote", "public.restaurar_lote", "public.importar_vista_previa", "public.importar_confirmar", "public.rutina_detalle_2", "public.campana_de_mensaje", "public.interesados_sin_seguimiento", "public.mover_clase_2", "public.deshacer_mover_clase_2", "public.cancelar_dia_clases", "public.clases_por_avisar", "public.avisar_anotados_clase", "public.guardar_beneficio_referido", "public.beneficio_referido", "public.beneficios_referido_socio", "public.guardar_promo", "public.opciones_adelantado", "public.cobrar_adelantado", "public.cambios_plan_programados_gimnasio", "public.anular_cambio_plan_programado", "public.transferir_sede_socio", "public.historial_sede_socio", "public.registrar_consentimiento_whatsapp", "public.contacto_emergencia_socio", "public.guardar_combo", "public.combos_gimnasio", "public.guardar_precio_cantidad", "public.guardar_vencimiento_producto", "public.productos_vencen_semana", "public.precios_cantidad", "public.ganancia_mes_2", "public.productos_cantina_2", "public.ajustes_hoy", "public.guardar_ajustes_hoy", "public.anotar_respuesta_aviso", "public.hoy_extra", "public.anotar_motivo_cierre", "public.deshacer_gasto_de_caja", "public.codigos_productos", "public.guardar_codigo_producto", "public.guardar_botones_caja", "public.notas_y_etiquetas", "public.agregar_nota", "public.borrar_nota", "public.poner_etiqueta", "public.sacar_etiqueta", "public.etiquetas_gimnasio", "public.socios_con_etiqueta", "public.exportar_socios", "public.alta_socio_pasado", "public.cumplen_hoy", "public.preparar_foto_socio", "public.confirmar_foto_socio", "public.foto_socio", "public.posibles_duplicados", "public.unir_socios", "public.familia_socio", "public.vincular_familia", "public.sacar_de_familia", "public.pausas_socio", "public.pedir_pausa", "public.resolver_pedido_pausa", "public.pedidos_pausa_pendientes", "public.apto_socio", "public.cargar_apto", "public.anular_apto", "public.filtros_socios", "public.origen_socio", "public.reglamento_aceptado", "public.formas_de_entrada", "public.mi_qr", "public.leer_qr", "public.cupo_dejar_pasar", "public.dejados_pasar", "public.tablets_panel", "public.autorizar_tablet", "public.revocar_tablet", "public.kiosco_estado", "public.kiosco_emergencia", "public.kiosco_entrar", "public.kiosco_qr", "public.kiosco_ultimo", "public.entrar_por_qr_pared", "public.usa_qr_pared", "public.asignar_llavero", "public.quitar_llavero", "public.llavero_socio", "public.leer_llavero", "public.registrar_invitado", "public.invitar", "public.confirmar_invitado", "public.anular_invitado", "public.invitados_de_hoy", "public.mis_invitados", "public.control_entrada", "public.lista_precios_plan", "public.programar_lista_precios", "public.anular_precio_programado", "public.vista_aumento", "public.aplicar_aumento", "public.actividades_por_plan", "public.guardar_actividades_plan", "public.guardar_matricula_plan", "public.matriculas_planes", "public.vista_cambio_plan", "public.ventas_socio", "public.ultimas_ventas", "public.planilla_caja", "public.numeros_caja", "public.comprobante_venta", "public.stock_productos", "public.convenios_gimnasio", "public.historial_caja", "public.preparar_ticket", "public.confirmar_ticket", "public.ticket_movimiento", "public.alertas_caja", "public.cajas_olvidadas", "public.guardar_mi_pin", "public.bandeja_avisos", "public.marcar_avisado", "public.campana", "public.campana_socio", "public.leer_campana", "public.resumen_dueno", "public.resultado_mes", "public.exportar_mes", "public.gastos_mes", "public.guardar_gasto", "public.quitar_gasto", "public.repetir_gastos", "public.guardar_mercadopago", "public.quitar_mercadopago", "public.estado_pagos_online", "public.pago_online_disponible", "public.iniciar_pago_online", "public.pago_online", "public.pago_online_revisable", "public.avisos_pagos_mp", "public.faltas_socio", "public.politica_reservas", "public.guardar_turnos_fijos", "public.abonar_turno", "public.quitar_turno", "public.turnos_socio", "public.horarios_para_turno", "public.config_turnos_fijos", "public.anular_presente", "public.ocupacion_horarios", "public.guardar_wod", "public.wods_socio", "public.editar_horario", "public.tablero_retencion", "public.motivos_baja_mes", "public.racha_socio", "public.mi_historial", "public.pedir_pausa_socio", "privado.faltas_pack", "public.novedades_panel", "public.publicar_novedad", "public.quitar_novedad", "public.novedades_socio", "public.vincular_socios_por_email", "public.mi_link_referido", "public.permisos_equipo", "public.guardar_permisos_equipo", "public.buscar_socios_profe", "public.actividad_equipo", "public.ejercicios_gimnasio", "public.guardar_ejercicio", "public.rutinas_gimnasio", "public.rutina_detalle", "public.guardar_rutina", "public.archivar_rutina", "public.asignar_rutina", "public.quitar_rutina_socio", "public.rutina_de_socio", "public.anotar_ejercicio", "public.anular_registro", "public.progreso_socio", "public.pedidos_baja_pendientes", "public.admin_aplicar_plantilla", "public.admin_salud_gimnasios", "public.admin_novedades", "public.admin_publicar_novedad", "public.admin_retirar_novedad", "public.novedades_dueno", "public.cerrar_novedad_plataforma", "public.estado_abono_panel", "public.admin_planes_brik", "public.admin_guardar_plan_brik", "public.admin_asignar_plan_brik", "public.admin_registrar_pago_brik", "public.admin_anular_pago_brik", "public.admin_abonos", "public.admin_landing_venta", "public.admin_guardar_landing_venta", "public.admin_guardar_detalle_plan_brik", "public.registrar_pedido_codigo", "public.telefono_para_ingresar", "public.sumar_sede", "public.prometieron_pagar", "public.riesgo_baja", "public.primer_mes_socio", "public.avisar_clase", "public.avisos_clase", "public.tareas_panel", "public.crear_tarea", "public.marcar_tarea", "public.editar_tarea", "public.borrar_tarea", "public.retencion_numeros", "public.documentos_panel", "public.guardar_documento", "public.archivar_documento", "public.documentos_socio", "public.firmar_documento", "public.kiosco_habituales", "public.kiosco_entrar_habitual", "public.kiosco_salida_activa", "public.kiosco_alta", "public.kiosco_salir", "public.registrar_salida", "public.registra_salida", "public.salir_por_qr_pared", "public.config_prueba_gratis", "public.guardar_prueba_gratis", "public.prueba_por_dni", "public.dar_prueba_gratis", "public.anular_prueba_gratis", "public.clases_para_probar", "public.reservar_prueba_publica", "public.crear_evento", "public.eventos_panel", "public.cerrar_evento", "public.eventos_publicos", "public.eventos_socio", "public.guardar_cupon", "public.desactivar_cupon", "public.cupones_panel", "public.validar_cupon", "public.registrar_uso_cupon", "public.guardar_link_resena", "public.encuesta_socio", "public.responder_encuesta", "public.encuestas_panel", "public.medicion_panel", "public.guardar_medicion", "public.prueba_social_panel", "public.guardar_prueba_social", "public.medicion_publica", "public.guardar_lugares", "public.lugares_clase", "public.elegir_lugar", "public.grados_panel", "public.guardar_grado", "public.archivar_grado", "public.otorgar_grado", "public.anular_grado_socio", "public.grados_socio", "public.crear_tv", "public.revocar_tv", "public.tvs_panel", "public.tv_estado", "public.copia_entrada", "public.sincronizar_sin_internet", "public.exportar_gimnasio", "public.dar_de_baja_equipo", "public.registrar_sesion_equipo", "public.seguridad_dueno", "public.marcar_alertas_vistas", "public.datos_ejemplo", "public.cargar_socios_ejemplo", "public.borrar_socios_ejemplo", "public.mis_datos", "public.anonimizar_socio", "public.pedir_baja_socio", "public.pedido_baja_socio", "public.resolver_pedido_baja", "public.guardar_suscripcion_push", "public.borrar_suscripcion_push", "public.suscripcion_push", "public.entrar_con_pin", "public.operador_actual", "public.guardar_convenio", "public.asignar_convenio", "public.quitar_convenio", "public.convenio_socio", "public.configurar_stock", "public.entrada_stock", "public.contar_stock", "public.movimientos_stock_producto", "public.anular_venta_panel", "public.pedir_anulacion", "public.pedidos_anulacion_pendientes", "public.resolver_pedido_anulacion", "public.asistencia_socio", "public.revisar_importacion", "public.importar_socios", "public.importaciones_panel", "public.deshacer_importacion", "public.quiero_probar", "public.alta_publica", "public.alta_online", "public.altas_panel", "public.guardar_altas", "public.prospectos_panel", "public.anotar_prospecto", "public.prospectos_embudo", "public.primer_mes_pendientes", "public.registrar_pase_externo", "public.pases_externos_prendido", "public.mi_orden_listas", "public.guardar_orden_lista", "public.notas_de", "public.agregar_nota_sobre", "public.anular_nota_sobre", "public.campos_alta_panel", "public.guardar_campos_alta", "public.cambiar_clase", "public.crear_prospecto", "public.actualizar_prospecto", "public.prospecto_es_socio", "public.numeros_inicio", "public.guardar_numeros_inicio", "public.pestanas_app", "public.progreso_inicio", "public.marcar_bienvenida", "public.config_entrada", "public.contexto_pantalla", "public.lote_lecturas", "public.panel_vivo", "public.admin_guardar_datos_fiscales", "public.admin_datos_fiscales", "public.admin_sesiones_gimnasio", "public.admin_cerrar_sesiones_gimnasio", "public.valor_del_socio", "public.guardar_config_entrada", "public.guia_entrada", "public.planes_para_alta", "public.prospecto_por_telefono", "public.prospecto_por_dni", "public.autoaltas_web","public.ultimas_entradas", "public.para_hacer_hoy", "public.meta_visitas_panel", "public.guardar_meta_visitas", "public.config_visita", "public.guardar_config_visita", "public.alertas_prestamo", "public.entradas_desde", "public.config_caja", "public.guardar_config_caja", "public.mi_turno_caja", "public.cajas_para_revisar", "public.contar_caja_sin_contar", "public.dejar_caja_sin_contar", "public.reporte_turno", "public.reporte_dia", "public.ganancia_mes", "public.cargar_gasto", "public.anular_gasto", "public.preparar_comprobante_gasto", "public.confirmar_comprobante_gasto", "public.comprobante_gasto", "public.guardar_gasto_fijo", "public.terminar_gasto_fijo", "public.guardar_presupuesto_gasto", "public.guardar_permiso_gastos", "public.exportar_gastos", "public.linea_de_control", "public.campana_control", "public.checklist_hoy", "public.guardar_checklist_item", "public.tildar_checklist", "public.tareas_auto_config", "public.guardar_tarea_auto", "public.pendientes_panel", "public.campana_panel", "public.preferencias_aviso_panel", "public.guardar_preferencia_aviso", "public.permisos_mensajes", "public.guardar_permisos_mensajes", "public.mensajes_estado_socio", "public.escribir_al_gimnasio", "public.responder_hilo_socio", "public.mis_mensajes", "public.mi_hilo", "public.preparar_foto_mensaje", "public.confirmar_foto_mensaje", "public.foto_mensaje", "public.bandeja_mensajes", "public.hilo_mensajes", "public.responder_mensaje", "public.cambiar_estado_hilo", "public.historial_mensajes_socio", "public.mensajes_sin_responder", "public.ver_mensajes_equipo", "public.respuestas_rapidas", "public.guardar_respuesta_rapida", "public.quitar_respuesta_rapida", "privado.puede_ver_mensajes", "public.registro_socios_panel", "public.guardar_registro_socios", "public.qr_alta_panel", "public.guardar_alta_plan_sugerido", "public.opciones_compra_app", "public.vista_compra_app", "public.informar_compra_app", "public.iniciar_compra_online", "public.autoservicio_panel", "public.guardar_compras_app", "public.motivo_reserva", "public.motivos_reserva", "public.avisos_lugar_socio", "public.marcar_plantilla", "public.copiar_rutina", "public.asignar_rutina_varios", "public.marcar_dia_rutina", "public.desmarcar_dia_rutina", "public.rutinas_progreso_equipo", "public.publicar_evento", "public.inscribirse_evento", "public.cancelar_inscripcion_evento", "public.inscribirse_evento_publico", "public.evento_marcar_presente", "public.evento_quitar_presente", "public.eventos_del_dia_socio", "public.info_gimnasio_socio", "public.cobros_de_turnos", "public.cobros_sin_turno", "public.cobradas_en_mostrador", "public.marcar_transferencia_vista", "public.inicio_semaforo", "public.config_clases_panel", "public.movimientos_turno", "public.admin_alta_gimnasio", "public.admin_crear_demo_prospecto", "public.admin_demos_prospectos", "public.admin_preparar_logo_demo", "public.admin_confirmar_logo_demo", "public.numeros_socio", "public.numeros_socios", "public.asistencia_semanal_socio", "public.volvieron_mes", "public.plata_en_juego", "public.si_cobras_lo_que_falta", "public.transferencias_a_revisar", "public.ocupacion_por_hora", "public.hecho_hoy", "public.tildar_hecho", "public.deshacer_ultimo_hecho", "public.numeros_fila_socio", "public.historia_socio", "public.guardar_lateral", "public.lateral_panel", "public.mis_avisos_preferencias", "public.guardar_avisos_preferencias", "public.clase_para_opinar", "public.opinar_clase", "public.opiniones_bajas", "public.hablado_opinion", "public.antes_de_clase", "public.guardar_meta_socio", "public.logros_hoy", "public.ranking_constancia", "public.mejor_racha_gimnasio", "public.progreso_fechas", "public.abrir_caja_sola", "public.adelanto_equipo", "public.algo_especial_socio", "public.anular_precio_acordado", "public.bandeja_por_socio", "public.conversacion_socio", "public.corregir_fondo", "public.dar_precio_acordado", "public.guardar_caja_sola", "public.guardar_contacto_equipo", "public.guardar_plan_privado", "public.plan_privado", "public.planes_privados", "public.registro_caja", "public.sueldo_persona", "public.turnos_abiertos_solos",
    "public.admin_gimnasios", "public.admin_crear_gimnasio", "public.cajas_sede", "public.precios_venta", "public.vencen_hoy", "public.vencen_pestanas", "public.retencion_periodo",
    "public.actividades_gimnasio", "public.guardar_actividad", "public.horarios_gimnasio", "public.agregar_horario",
    "public.cerrar_horario", "public.clase_detalle", "public.mi_socio",
    "public.admin_entrar_gimnasio", "public.admin_salir_gimnasio", "public.estado_soporte", "public.soportes_del_gimnasio", "public.admin_soportes",
    "public.admin_salud_v2", "public.admin_uso_semanal", "public.admin_metricas", "public.pedir_ayuda_brik", "public.admin_ayudas",
    "public.admin_resolver_ayuda", "public.pedir_demo_brik", "public.mantenimiento_vigente", "public.planes_brik_publicos", "public.admin_pedidos_demo", "public.admin_atender_demo", "public.admin_guardar_contacto_plataforma", "public.contacto_plataforma_publico", "public.guardar_video_portada", "public.admin_guardar_marca", "public.admin_notas", "public.admin_agregar_nota","public.admin_gimnasio", "public.admin_buscar_persona", "public.admin_cambiar_dueno", "public.admin_cambiar_slug", "public.admin_ficha_extra", "public.admin_guardar_modulos", "public.admin_lista_gimnasios", "public.admin_marcar_favorito", "public.admin_tablero", "public.admin_guardar_limites_plan", "public.admin_limites_gimnasios", "public.admin_planes_con_limites", "public.admin_tamano_tablas", "public.admin_alertas", "public.admin_almacenamiento", "public.admin_dnis_repetidos", "public.admin_plantillas_texto", "public.admin_guardar_plantilla_texto", "public.admin_restaurar_plantilla_texto", "public.admin_restaurar_texto_gimnasio", "public.admin_guardar_tipo_gimnasio", "public.admin_anotar_registro", "public.admin_probar_acceso", "public.admin_probar_acceso_gimnasio", "public.admin_confirmar_cuenta", "public.admin_estado_persona", "public.admin_cambiar_rol_persona", "public.admin_mover_persona", "public.admin_guardar_prueba", "public.admin_guardar_descuento", "public.admin_quitar_descuento", "public.admin_guardar_link_pago", "public.admin_link_pago", "public.novedades_historial", "public.admin_programar_mantenimiento", "public.admin_cancelar_mantenimiento", "public.admin_mantenimientos", "public.mantenimiento_vigente", "public.admin_plataforma_estado", "public.admin_uso_gimnasios", "public.admin_prender_funcion", "public.admin_funciones_prueba", "public.funcion_prendida", "public.admin_papelera", "public.admin_restaurar_socio", "public.admin_restaurar_plan", "public.admin_clonar_configuracion", "public.admin_borrar_definitivo", "public.admin_evento_webhook", "public.admin_guardar_ciudad", "public.registrar_error_app", "public.admin_errores", "public.admin_pausar_gimnasio", "public.admin_reanudar_gimnasio", "public.admin_dar_de_baja", "public.admin_restaurar_baja", "public.admin_lanzamiento", "public.admin_crear_demo", "public.admin_demos_vencidas", "public.admin_borrar_demos_vencidas", "public.admin_exportar_gimnasio", "public.admin_exportar_socio", "public.admin_borrar_socio", "public.admin_estado_seguridad", "public.admin_exigir_2fa", "public.admin_dar_rol_brik", "public.admin_quitar_rol_brik", "public.admin_registro_brik", "public.admin_ver_socio", "public.admin_plan_publico", "public.ocupacion_en_vivo", "public.autonomia_socios_estado", "public.guardar_autonomia_socios", "public.estado_gimnasio_aviso", "public.admin_estado_copias", "public.admin_registrar_equipo", "public.admin_agregar_persona",
    "public.admin_agregar_dominio", "public.admin_quitar_dominio", "public.cuenta_para_nueva_clave", "public.persona_para_dar_acceso",
    "public.servicios_gimnasio", "public.guardar_servicio", "public.asignar_servicio", "public.ajustes_planes", "public.guardar_ajustes_plan", "public.ordenar_planes",
    "public.productos_mostrador", "public.guardar_ficha_producto", "public.preparar_foto_producto", "public.confirmar_foto_producto", "public.quitar_foto_producto",
    "public.preparar_remito_stock", "public.confirmar_remito_stock", "public.remito_stock",
    "public.equipo_perfiles", "public.guardar_equipo_ajuste", "public.guardar_perfil_equipo", "public.preparar_foto_equipo", "public.guardar_foto_equipo", "public.foto_equipo", "public.profes_de_clases",
    "public.config_aumento", "public.guardar_config_aumento", "public.aviso_previo_aumento", "public.aumentos_hechos", "public.mis_avisos", "public.marcar_aviso_leido", "public.deuda_con_socios", "public.resultado_por_sede", "public.firmas_propias_pendientes",
    "privado.mis_gimnasios", "privado.mi_equipo_id", "privado.soy_admin_plataforma", "privado.es_servicio",
    "privado.mis_socios", "privado.sin_acentos",
    "public.reemplazar_profe", "public.reemplazos_clase",   // VD-46K
    "public.perdonar_falta", "public.perdonar_bloqueo", "public.faltas_socio_detalle", "public.faltas_clase",   // VD-46Q
    "public.crear_incidente", "public.corregir_incidente", "public.incidentes_panel", "privado.es_gestion_de",   // VD-46I
    "public.marcar_no_escribirle", "public.no_escribirle_socio",   // VD-46N
    "public.ex_socios",   // VD-46O
    "public.anular_devolucion", "public.devoluciones_socio", "public.reglas_beneficios",   // VD-46U
    "public.crear_maquina", "public.dar_de_baja_maquina", "public.reportar_falla", "public.asignar_responsable_falla", "public.arreglar_falla",   // VD-54
    "public.preparar_foto_falla", "public.confirmar_foto_falla", "public.foto_falla", "public.maquinas_panel", "public.historial_maquina", "public.maquinas_fuera_de_servicio",
    "public.crear_locker", "public.crear_lockers_serie", "public.dar_de_baja_locker", "public.guardar_tarifa_locker", "public.alquilar_locker",   // VD-55
    "public.renovar_alquiler_locker", "public.liberar_locker", "public.lockers_panel", "public.mi_locker", "public.lockers_vencen_semana",
    "public.guardar_pack_pt", "public.guardar_config_pt", "public.cargar_franjas_pt", "public.quitar_franja_pt", "public.reservar_sesion_pt",   // VD-58
    "public.cancelar_sesion_pt", "public.marcar_sesion_pt", "public.agenda_pt", "public.pt_socio", "public.sesiones_dictadas_pt",
    // Carril C (09/11): series hechas (FA-15), resumen de la app (FA-14), foto propia (FA-16). El de "mail para ingresar" es solo del servidor.
    "public.marcar_serie_rutina", "public.series_hechas_hoy", "public.resumen_app_socio",
    "public.foto_propia_permitida", "public.preparar_foto_propia", "public.confirmar_foto_propia", "public.foto_propia",
    "public.foto_estado_socio", "public.confirmar_foto_subida", "public.guardar_foto_socio_permitida",
    // F4/F5: horarios pico (el interruptor de las funciones nuevas es uno solo: N5, ver abajo)
    "public.ingresos_por_hora_y_dia",
    // FA-23 (lista de espera con plazo) y FA-12 (avisos en la app del socio)
    "public.ofertas_socio", "public.aceptar_oferta", "public.rechazar_oferta", "public.guardar_espera_plazo",
    "public.avisos_app_socio", "public.guardar_aviso_clase", "public.aviso_clase_socio",
    // C1: nueva clave sin mails (la valida la base; el servidor toca la cuenta recién después)
    "public.cuenta_para_clave_socio", "public.registrar_clave_entregada",
    // C1b: el socio se entera de la clave nueva (lee solo su ficha; permiso denegado = error)
    "public.aviso_clave_socio", "public.marcar_aviso_clave_visto",
    // H3b: el socio lee su propio DNI (permiso denegado = error); vincular_cuenta_socio y socio_para_reclamar son solo del servidor
    "public.mi_dni",
    // Fase N (11/11): funciones nuevas apagadas por gimnasio (N5) y las que cuelgan de ellas. Cada una pide el rol del equipo que corresponde
    // y falla con un texto claro si la función no está prendida. acreditar_cobro_debito y actualizar_adhesion_debito son solo del servidor.
    "public.funciones_nuevas_panel", "public.cambiar_funcion_nueva", "public.funciones_nuevas_activas", "public.que_hay_de_nuevo",   // N5, N6
    "public.anotar_origen_alta", "public.origen_altas_reporte", "public.origen_alta_socio",   // N4 (anotar_origen_alta: el propio socio)
    "public.resumen_noche",   // N3
    "public.apto_config", "public.guardar_apto_config", "public.aptos_por_vencer",   // N2
    "public.debito_estado", "public.registrar_adhesion_debito", "public.cancelar_adhesion_debito",   // N1
  ]),
};

import { problemasDiseno } from "./diseno-chequeo.mjs";
import { buscarSecretos, secretosEnElRepo } from "./secretos-chequeo.mjs";
const resultados = [];
const chequeo = (nombre, problemas) => resultados.push({ nombre, problemas });

// ── Archivos ─────────────────────────────────────────────────────────
const carpetaMig = join(raiz, "supabase", "migrations");
const migraciones = readdirSync(carpetaMig).filter((f) => f.endsWith(".sql")).sort();
const conTodo = [], conTransaccion = [], malNombre = [];
for (const f of migraciones) {
  const sql = readFileSync(join(carpetaMig, f), "utf8");
  if (/\b(TODO|FIXME|XXX)\b/.test(sql)) conTodo.push(f);
  if (/^\s*(begin|commit)\s*;/im.test(sql.replace(/\$\$[\s\S]*?\$\$/g, ""))) conTransaccion.push(f);
  if (!/^\d{14}_[a-z0-9_]+\.sql$/.test(f)) malNombre.push(f);
}
chequeo("Ningún TODO en migraciones", conTodo);
chequeo("Ninguna migración abre su propia transacción", conTransaccion);
chequeo("Migraciones con nombre AAAAMMDDHHMMSS_nombre.sql", malNombre);
{
  // schema_migrations guarda solo la versión (los 14 dígitos): dos archivos con la misma versión chocan al aplicar.
  const porVersion = new Map();
  for (const f of readdirSync(carpetaMig).filter((n) => n.endsWith(".sql"))) { const v = f.slice(0, 14); porVersion.set(v, [...(porVersion.get(v) ?? []), f]); }
  chequeo("Cada migración tiene su propia versión (los 14 dígitos no se repiten)", [...porVersion.values()].filter((l) => l.length > 1).map((l) => l.join(" y ")));
}

{
  // BASE-8 / F1.7: ninguna contraseña demo débil o conocida fuera de la compu local. Se prueba ejecutando: contra un Supabase "real"
  // (no localhost) usuarios-demo se niega, antes de conectarse a nada, con la de siempre, con una corta y con una repetida;
  // y ningún workflow que usa los secretos de Supabase lleva "demo-gymos" ni una contraseña escrita a mano.
  const problemas = [];
  const remoto = "https://proyecto-de-prueba.supabase.co";
  const casos = [["(la de siempre, sin --contrasena)", null], ["demo-gymos", "demo-gymos"], ["Demo-Gymos-2026", "Demo-Gymos-2026"], ["una corta", "corta123"], ["repetida", "aaaaaaaaaaaa"], ["password123456", "password123456"]];
  for (const [nombre, c] of casos) {
    const args = ["scripts/datos/usuarios-demo.mjs", "--url", "postgres://nadie@127.0.0.1:1/nada", "--supabase", remoto, "--servicio", "x", ...(c ? ["--contrasena", c] : [])];
    const r = spawnSync(process.execPath, args, { cwd: raiz, encoding: "utf8", timeout: 20000 });
    if (r.status !== 1 || !/débil/.test(r.stderr ?? "")) problemas.push(`usuarios-demo acepta la contraseña ${nombre} contra un Supabase real`);
  }
  const carpetaWf = join(raiz, ".github", "workflows");
  for (const f of existsSync(carpetaWf) ? readdirSync(carpetaWf) : []) {
    const t = readFileSync(join(carpetaWf, f), "utf8");
    if (!/secrets\.SUPABASE_/.test(t)) continue;
    if (/demo-?gymos/i.test(t)) problemas.push(`.github/workflows/${f}: usa los secretos de Supabase y nombra la contraseña de siempre`);
    for (const m of t.matchAll(/usuarios-demo\.mjs[^\n]*--contrasena\s+(\S+)/g)) {
      if (!/^["']?\$/.test(m[1])) problemas.push(`.github/workflows/${f}: --contrasena con un valor escrito a mano (${m[1].slice(0, 12)}…)`);
    }
  }
  const wfBase = join(carpetaWf, "base-de-datos.yml");
  if (existsSync(wfBase) && !/\$\{#CONTRASENA\}\s*-lt\s*10/.test(readFileSync(wfBase, "utf8"))) problemas.push("base-de-datos.yml: falta exigir 10 letras o más a la contraseña de usuarios-demo");
  chequeo("Ninguna contraseña demo débil o conocida fuera de la compu local", problemas);
}

{
  // D4 / SEG-02: ninguna clave ni secreto escrito en un archivo versionado (el repo es público). Se prueba con casos malos armados acá.
  const malos = [
    "eyJ" + "hbGciOiJIUzI1NiIsInR5cCI6IkpX" + "." + "eyJ" + "yb2xlIjoic2VydmljZV9yb2xlIiwiaXNzIjoic3Vw" + "." + "abcdefghijklmnopqrstuvwxyz0123456789",
    "sb_" + "secret_" + "abcdefghijklmnopqrstuvwx",
    "post" + "gresql://postgres.abcdefgh:UnaClaveReal123@aws-0-sa-east-1.pooler.supabase.com:6543/postgres",
    "APP_" + "USR-1234567890123456-111111-0123456789abcdef0123456789abcdef-123456",
    "-----BEGIN " + "PRIVATE KEY-----",
  ];
  const buenos = ["postgres://postgres:postgres@127.0.0.1:5432/gymos", "postgresql://usuario:${PASSWORD}@host/db", "SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}"];
  const problemas = [];
  malos.forEach((m, i) => { if (!buscarSecretos(m).length) problemas.push(`el detector no ve el caso malo ${i + 1}`); });
  buenos.forEach((b) => { if (buscarSecretos(b).length) problemas.push(`el detector marca de más: ${b.slice(0, 30)}…`); });
  chequeo("Ninguna clave ni secreto escrito en el código (SEG-02)", [...problemas, ...secretosEnElRepo(raiz)]);
}

const telefonosReales = [];
const carpetaDatos = join(raiz, "scripts", "datos");
for (const f of readdirSync(carpetaDatos)) {
  const texto = readFileSync(join(carpetaDatos, f), "utf8");
  for (const m of texto.matchAll(/\+?54\s?9?\s?(\d[\d\s-]{7,})/g)) {
    const digitos = m[0].replace(/\D/g, "");
    if (!/^5490{3}/.test(digitos) && !/^540{3}/.test(digitos)) telefonosReales.push(`${f}: ${m[0].trim()}`);
  }
}
chequeo("Datos de prueba sin teléfonos con pinta de reales (+549000…)", telefonosReales);

// BASE-6: ningún color suelto ni emoji como ícono de más (trinquete: scripts/diseno-base.json; ver scripts/diseno-chequeo.mjs).
{
  const d = problemasDiseno(raiz, process.argv.includes("--actualizar-diseno"));
  const suma = Object.values(d.total).reduce((a, c) => ({ hex: a.hex + c.hex, emoji: a.emoji + c.emoji }), { hex: 0, emoji: 0 });
  chequeo(`Diseño: sin colores sueltos ni emojis de ícono nuevos (quedan por convertir: ${suma.hex} colores, ${suma.emoji} emojis)`, d.problemas);
}

// Pase 1.0 (F0.2/E8): "nunca más lento que hoy". Los topes de viajes por pantalla (scripts/medir/topes-viajes.json) existen y están completos;
// los compara scripts/medir/viajes.mjs contra la app compilada (último paso de la cadena e2e).
{
  const problemas = [];
  const rutaTopes = join(raiz, "scripts/medir/topes-viajes.json");
  if (!existsSync(rutaTopes)) problemas.push("Falta scripts/medir/topes-viajes.json (corré viajes.mjs con ACTUALIZAR_TOPES=1)");
  else {
    try {
      const topes = JSON.parse(readFileSync(rutaTopes, "utf8"));
      const fuente = readFileSync(join(raiz, "scripts/medir/viajes.mjs"), "utf8");
      const rutas = [...(fuente.match(/const PANTALLAS = \[([\s\S]*?)\];/)?.[1] ?? "").matchAll(/"(\/[^"]*)"/g)].map((m) => m[1]);
      for (const [k, v] of Object.entries(topes)) if (!Number.isInteger(v) || v < 1) problemas.push(`Tope inválido: ${k} = ${v}`);
      for (const r of rutas) if (!("duena " + r in topes)) problemas.push(`Sin tope de viajes: duena ${r}`);
      // 29/11: las cinco que eran lentas tienen además tope de tiempo (scripts/medir/topes-tiempo.json, lo mide tiempos-lentas.mjs).
      const tiempos = JSON.parse(readFileSync(join(raiz, "scripts/medir/topes-tiempo.json"), "utf8"));
      for (const r of ["/panel/bloque/socios?pestana=retencion", "/panel/bloque/hoy?pestana=hoy", "/panel/bloque/hoy?pestana=vencen_hoy", "/panel/clases", "/panel/bloque/resultado?pestana=resultado"]) {
        if (!Number.isInteger(tiempos[r]) || tiempos[r] < 1 || tiempos[r] > 1500) problemas.push(`Sin tope de tiempo (o de más de 1500 ms): ${r}`);
      }
    } catch (e) { problemas.push(`topes-viajes.json no se puede leer: ${e.message}`); }
  }
  chequeo("Velocidad: cada pantalla tiene su tope de viajes a la base (nunca más lento que hoy)", problemas);
}
{
  // Vuelta 1 (6/12) · C6: los techos de tiempo en la base (los mide scripts/medir/funciones.mjs con 50 gimnasios cargados). La puerta no pasa de
  // 50 ms ni admite excepciones; las que ya pasan de 150 ms tienen su techo anotado y no se suman otras.
  const problemas = [];
  const ruta = join(raiz, "scripts/medir/topes-funciones.json");
  if (!existsSync(ruta)) problemas.push("Falta scripts/medir/topes-funciones.json");
  else {
    const t = JSON.parse(readFileSync(ruta, "utf8"));
    if (!(t.puerta <= 50)) problemas.push(`El tope de la puerta subió: ${t.puerta} ms`);
    if (!(t.pantalla <= 150)) problemas.push(`El tope de pantalla subió: ${t.pantalla} ms`);
    for (const f of ["registrar_ingreso", "estado_acceso", "guia_entrada", "buscar_socios", "kiosco_entrar", "mi_qr"]) if (f in (t.excepciones ?? {})) problemas.push(`La puerta no tiene excepciones: ${f}`);
    if (Object.keys(t.excepciones ?? {}).length > 14) problemas.push("Hay más funciones lentas anotadas que al cerrar la Vuelta 1 (14)");
  }
  chequeo("Velocidad: la puerta bajo 50 ms en la base, y las lentas ni más ni más lentas", problemas);
}

// Parte 3 (24/11): el JS de la primera carga de cada pantalla clave (KB gzip) tiene su tope en scripts/medir/topes-js.json; lo compara
// scripts/medir/modulos-pesados.mjs --topes después de next build (workflow Analizar bundle). Acá: que exista y esté completo.
{
  const problemas = [];
  const ruta = join(raiz, "scripts/medir/topes-js.json");
  if (!existsSync(ruta)) problemas.push("Falta scripts/medir/topes-js.json");
  else {
    try {
      const topes = JSON.parse(readFileSync(ruta, "utf8"));
      for (const r of ["/panel", "/panel/entrada", "/panel/socios", "/app", "/"]) if (!(typeof topes[r] === "number" && topes[r] > 0)) problemas.push(`Sin tope de JS: ${r}`);
    } catch (e) { problemas.push(`topes-js.json no se puede leer: ${e.message}`); }
  }
  chequeo("Peso: cada pantalla clave tiene su tope de JS de primera carga (nunca más pesada que hoy)", problemas);
}

// ── Base ─────────────────────────────────────────────────────────────
if (!url) {
  chequeo("Conexión a la base", ["Falta DB_PRUEBAS_URL o SUPABASE_DB_URL: no se revisó la base"]);
} else {
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const q = async (sql, params) => (await db.query(sql, params)).rows;

  chequeo("RLS activa en toda tabla de public", (await q(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r','p') and not c.relrowsecurity order by 1`)).map((r) => r.relname));

  chequeo("gimnasio_id en toda tabla (salvo la lista de excepciones)", (await q(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind = 'r'
       and not exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'gimnasio_id' and not a.attisdropped)
     order by 1`)).map((r) => r.relname).filter((t) => !SIN_GIMNASIO_ID.has(t)));

  chequeo("FK entre tablas con gimnasio_id son compuestas (incluyen gimnasio_id)", (await q(`
    select con.conname, c.relname as tabla, r.relname as ref
      from pg_constraint con
      join pg_class c on c.oid = con.conrelid join pg_namespace n on n.oid = c.relnamespace
      join pg_class r on r.oid = con.confrelid join pg_namespace rn on rn.oid = r.relnamespace
     where con.contype = 'f' and n.nspname = 'public' and rn.nspname = 'public'
       and r.relname <> 'gimnasios'
       and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'gimnasio_id')
       and exists (select 1 from pg_attribute a where a.attrelid = r.oid and a.attname = 'gimnasio_id')
       and not exists (select 1 from unnest(con.conkey) k join pg_attribute a on a.attrelid = c.oid and a.attnum = k
                        where a.attname = 'gimnasio_id')
     order by 1`)).map((r) => `${r.tabla} → ${r.ref} (${r.conname})`));

  chequeo("Ninguna fecha 'timestamp' sin zona", (await q(`
    select table_name || '.' || column_name as col from information_schema.columns
     where table_schema in ('public','privado') and data_type = 'timestamp without time zone' order by 1`)).map((r) => r.col));

  chequeo("Plata en numeric(12,2)", (await q(`
    select table_name || '.' || column_name || ' (' || data_type || coalesce('(' || numeric_precision || ',' || numeric_scale || ')', '') || ')' as col
      from information_schema.columns
     where table_schema = 'public'
       and column_name ~ '^(monto|precio|descuento|para_regularizar)' and column_name !~ '(_motivo|_max_recepcion)$' and column_name <> 'precio_x_cantidad_desde'
       and not (data_type = 'numeric' and numeric_precision = 12 and numeric_scale = 2)
     order by 1`)).map((r) => r.col));

  chequeo("Toda función con search_path fijo", (await q(`
    select n.nspname || '.' || p.proname as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname in ('public','privado') and p.prokind = 'f'
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
     order by 1`)).map((r) => r.f));

  const ejecutables = await q(`
    select distinct rol, n.nspname || '.' || p.proname as f
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      cross join (values ('anon'), ('authenticated')) as r(rol)
     where n.nspname in ('public','privado') and p.prokind = 'f'
       and has_schema_privilege(rol, n.oid, 'usage')
       and has_function_privilege(rol, p.oid, 'execute')
     order by 1, 2`);
  chequeo("Solo se ejecuta lo que está en la lista blanca (REVOKE en el resto)",
    ejecutables.filter((r) => !EJECUTABLES[r.rol].has(r.f)).map((r) => `${r.rol}: ${r.f}`));

  chequeo("Todo unique es por gimnasio (salvo la lista de excepciones)", (await q(`
    select i.relname as indice, c.relname as tabla
      from pg_index x
      join pg_class i on i.oid = x.indexrelid
      join pg_class c on c.oid = x.indrelid join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and x.indisunique and not x.indisprimary
       and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'gimnasio_id')
       and not exists (select 1 from unnest(x.indkey) k join pg_attribute a on a.attrelid = c.oid and a.attnum = k
                        where a.attname = 'gimnasio_id')
     order by 1`)).map((r) => `${r.tabla}: ${r.indice}`).filter((s) => !UNIQUE_GLOBAL.has(s.split(": ")[1])));

  chequeo("Nadie del lado del cliente tiene TRUNCATE, REFERENCES ni TRIGGER", (await q(`
    select rol || ': ' || c.relname || ' ' || priv as p
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      cross join (values ('anon'), ('authenticated')) r(rol)
      cross join (values ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) x(priv)
     where n.nspname = 'public' and c.relkind = 'r' and has_table_privilege(rol, c.oid, priv)
     order by 1`)).map((r) => r.p));

  // BASE-5: la vigencia guardada nunca queda vieja: lo guardado es lo que dan los hechos, para todos los socios.
  chequeo("socios.cubierto_hasta guardado = recalculado desde las coberturas", (await q(`
    select s.id::text || ' guardado ' || coalesce(s.cubierto_hasta::text, 'null') || ' recalculado ' || coalesce(privado.calcular_cubierto_hasta(s.id)::text, 'null') as p
      from public.socios s where s.cubierto_hasta is distinct from privado.calcular_cubierto_hasta(s.id) limit 20`)).map((r) => r.p));

  // Vuelta 2 (8/12): prospectos.estado es un espejo de prospectos_eventos; nunca puede decir otra cosa.
  chequeo("prospectos.estado guardado = calculado desde sus hechos", (await q(`
    select p.id::text || ' guardado ' || p.estado || ' calculado ' || privado.prospecto_estado(p.id) as p
      from public.prospectos p where p.estado <> privado.prospecto_estado(p.id) limit 20`)).map((r) => r.p));

  // Etapa 16 · A.2: ninguna llave nueva prendida en un gimnasio real que no esté aprobada para reales. Los [demo] prenden lo que quieran.
  chequeo("Ningún gimnasio real tiene prendida una llave que no está aprobada para reales", (await q(`
    select g.slug || ': ' || f.clave as p
      from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id
     where f.activa and not g.es_demo and g.slug not like 'prueba-%' and f.clave <> all ($1::text[]) and f.clave <> all (privado.llaves_normales())
     order by 1`, [[...LLAVES_APROBADAS_PARA_REALES]])).map((r) => r.p));

  chequeo("Gimnasios demo sin teléfonos con pinta de reales", (await q(`
    select s.telefono from public.socios s join public.gimnasios g on g.id = s.gimnasio_id
     where g.es_demo and s.telefono is not null and s.telefono not like '+549000%' limit 20`)).map((r) => r.telefono));

  await db.end();
}

// ── Reporte ──────────────────────────────────────────────────────────
let fallas = 0;
for (const r of resultados) {
  const ok = r.problemas.length === 0;
  if (!ok) fallas++;
  console.log(`${ok ? "✓" : "✗"} ${r.nombre}`);
  for (const p of r.problemas.slice(0, 15)) console.log(`    ${p}`);
  if (r.problemas.length > 15) console.log(`    … y ${r.problemas.length - 15} más`);
}
console.log(fallas ? `\n${fallas} chequeo(s) en rojo.` : "\nTodo en verde.");
process.exit(fallas ? 1 : 0);
