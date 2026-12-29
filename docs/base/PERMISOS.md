# Permisos por rol (sacado de la base real)

Generado con `node scripts/datos/permisos-md.mjs` leyendo el cuerpo de cada función en la base (`pg_proc`). 434 funciones piden un rol del equipo con `privado.exigir_equipo`; 532 no (las decide la propia función con la sesión, el socio o RLS); 35 son solo del servidor.
**Un permiso denegado es un error, nunca una lista vacía.** Lo prueba `supabase/pruebas/permisos-equipo.test.mjs` y el chequeo de RLS de `npm run chequeos`.

| Función | dueno | encargado | recepcion | profe |
|---|:-:|:-:|:-:|:-:|
| `actividades_por_plan` | ✓ | ✓ | — | — |
| `actualizar_prospecto` | ✓ | ✓ | ✓ | — |
| `adelanto_equipo` | ✓ | — | — | — |
| `agregar_horario` | ✓ | ✓ | — | — |
| `ajustar_pantalla_puerta` | ✓ | ✓ | ✓ | — |
| `ajustes_planes` | ✓ | ✓ | — | — |
| `ajustes_tv_gimnasio` | ✓ | ✓ | ✓ | ✓ |
| `alertas_caja` | ✓ | ✓ | — | — |
| `alertas_patron_entradas` | ✓ | ✓ | — | — |
| `alertas_prestamo` | ✓ | ✓ | — | — |
| `algo_especial_socio` | ✓ | ✓ | ✓ | — |
| `alta_socio_pasado` | ✓ | ✓ | — | — |
| `altas_panel` | ✓ | ✓ | — | — |
| `anotar_prospecto` | ✓ | ✓ | ✓ | — |
| `anular_apto` | ✓ | ✓ | ✓ | — |
| `anular_cambio_plan_programado` | ✓ | ✓ | — | — |
| `anular_fichaje` | ✓ | — | — | — |
| `anular_grado_socio` | ✓ | ✓ | — | — |
| `anular_horas_profe` | ✓ | — | — | — |
| `anular_invitado` | ✓ | ✓ | ✓ | — |
| `anular_nota_sobre` | ✓ | ✓ | ✓ | ✓ |
| `anular_pago_profe` | ✓ | — | — | — |
| `anular_precio_programado` | ✓ | ✓ | — | — |
| `anular_presente` | ✓ | ✓ | ✓ | ✓ |
| `anular_sueldo` | ✓ | — | — | — |
| `aplicar_aumento` | ✓ | ✓ | — | — |
| `apto_config` | ✓ | ✓ | — | — |
| `aptos_por_vencer` | ✓ | ✓ | ✓ | — |
| `archivar_documento` | ✓ | — | — | — |
| `archivar_grado` | ✓ | ✓ | — | — |
| `archivar_lote` | ✓ | ✓ | — | — |
| `archivar_rutina` | ✓ | ✓ | — | ✓ |
| `asignar_rutina` | ✓ | ✓ | ✓ | ✓ |
| `asignar_rutina_varios` | ✓ | ✓ | ✓ | ✓ |
| `aumentos_hechos` | ✓ | ✓ | — | — |
| `autoaltas_web` | ✓ | ✓ | ✓ | — |
| `autonomia_socios_estado` | ✓ | ✓ | — | — |
| `autorizar_tablet` | ✓ | — | — | — |
| `autoservicio_panel` | ✓ | ✓ | — | — |
| `avisar_sin_bloquear_estado` | ✓ | ✓ | — | — |
| `aviso_previo_aumento` | ✓ | ✓ | — | — |
| `avisos_app_config` | ✓ | ✓ | — | — |
| `avisos_pagos_mp` | ✓ | ✓ | — | — |
| `bandeja_avisos` | ✓ | ✓ | ✓ | — |
| `beneficio_referido` | ✓ | ✓ | — | — |
| `beneficios_mes` | ✓ | ✓ | — | — |
| `beneficios_referido_socio` | ✓ | ✓ | ✓ | — |
| `biblioteca_pase` | ✓ | ✓ | — | ✓ |
| `borrar_nota` | ✓ | ✓ | ✓ | — |
| `borrar_socios_ejemplo` | ✓ | — | — | — |
| `borrar_tarea` | ✓ | ✓ | ✓ | ✓ |
| `buscar_socios` | ✓ | ✓ | ✓ | — |
| `buscar_socios_profe` | ✓ | ✓ | ✓ | ✓ |
| `cajas_olvidadas` | ✓ | ✓ | ✓ | — |
| `cajas_para_revisar` | ✓ | ✓ | — | — |
| `calcular_devolucion_baja` | ✓ | ✓ | ✓ | — |
| `cambiar_clase` | ✓ | ✓ | — | — |
| `cambios_gastos_fijos` | ✓ | — | — | — |
| `cambios_plan_programados_gimnasio` | ✓ | ✓ | — | — |
| `cambios_restaurables` | ✓ | ✓ | — | — |
| `campana` | ✓ | ✓ | ✓ | ✓ |
| `campana_control` | ✓ | ✓ | — | — |
| `campana_de_mensaje` | ✓ | ✓ | ✓ | — |
| `campana_panel` | ✓ | ✓ | ✓ | ✓ |
| `campanas_interesados_resumen` | ✓ | ✓ | — | — |
| `campos_alta_panel` | ✓ | — | — | — |
| `cancelar_dia_clases` | ✓ | ✓ | — | — |
| `cantina_resumen` | ✓ | ✓ | — | — |
| `cargar_horas_profe` | ✓ | — | — | — |
| `cargar_socios_ejemplo` | ✓ | — | — | — |
| `cerrar_emergencia_puerta` | ✓ | ✓ | — | — |
| `cerrar_evento` | ✓ | ✓ | — | — |
| `cerrar_horario` | ✓ | ✓ | — | — |
| `cerrar_novedad_plataforma` | ✓ | — | — | — |
| `checklist_hoy` | ✓ | ✓ | ✓ | — |
| `cierres_panel` | ✓ | ✓ | — | — |
| `clases_por_avisar` | ✓ | ✓ | ✓ | — |
| `comprobante_venta` | ✓ | ✓ | ✓ | — |
| `config_aumento` | ✓ | ✓ | — | — |
| `config_caja` | ✓ | ✓ | ✓ | — |
| `config_clases_panel` | ✓ | ✓ | ✓ | ✓ |
| `config_cobro` | ✓ | ✓ | ✓ | — |
| `config_dejar_pasar` | ✓ | ✓ | — | — |
| `config_entrada` | ✓ | ✓ | ✓ | ✓ |
| `config_liquidacion` | ✓ | — | — | — |
| `config_prueba_gratis` | ✓ | ✓ | ✓ | — |
| `config_turnos_fijos` | ✓ | ✓ | — | — |
| `config_visita` | ✓ | ✓ | ✓ | ✓ |
| `configuracion_panel` | ✓ | ✓ | — | — |
| `configurar_stock` | ✓ | ✓ | — | — |
| `configurar_tv_bloques` | ✓ | ✓ | — | — |
| `configurar_tv_bloques_2` | ✓ | ✓ | — | — |
| `confirmar_foto_producto` | ✓ | ✓ | — | — |
| `confirmar_foto_socio` | ✓ | ✓ | ✓ | — |
| `confirmar_foto_subida` | ✓ | ✓ | ✓ | — |
| `confirmar_imagen_marca` | ✓ | — | — | — |
| `confirmar_ticket` | ✓ | ✓ | ✓ | — |
| `constancia_baja` | ✓ | ✓ | ✓ | — |
| `contacto_emergencia_socio` | ✓ | ✓ | ✓ | ✓ |
| `contexto_cobro` | ✓ | ✓ | ✓ | — |
| `control_entrada` | ✓ | ✓ | — | — |
| `convenio_socio` | ✓ | ✓ | ✓ | — |
| `convenios_gimnasio` | ✓ | ✓ | ✓ | — |
| `copiar_rutina` | ✓ | ✓ | — | ✓ |
| `corregir_fichaje` | ✓ | — | — | — |
| `cortesias_socio` | ✓ | ✓ | ✓ | — |
| `crear_cuenta_panel` | ✓ | ✓ | — | — |
| `crear_evento` | ✓ | ✓ | — | — |
| `crear_prospecto` | ✓ | ✓ | ✓ | — |
| `crear_tarea` | ✓ | ✓ | ✓ | ✓ |
| `crear_tv` | ✓ | ✓ | ✓ | ✓ |
| `cuenta_para_clave_socio` | ✓ | — | ✓ | — |
| `cumplen_hoy` | ✓ | ✓ | ✓ | — |
| `cupo_dejar_pasar` | ✓ | ✓ | ✓ | — |
| `cupones_panel` | ✓ | ✓ | — | — |
| `dar_de_baja_equipo` | ✓ | — | — | — |
| `datos_ejemplo` | ✓ | — | — | — |
| `datos_gimnasio_panel` | ✓ | ✓ | — | — |
| `debito_estado` | ✓ | ✓ | — | — |
| `dejados_pasar` | ✓ | ✓ | — | — |
| `desactivar_cupon` | ✓ | — | — | — |
| `descuentos_adelantado_plan` | ✓ | ✓ | — | — |
| `deshacer_importacion` | ✓ | ✓ | — | — |
| `deshacer_mover_clase_2` | ✓ | ✓ | — | — |
| `destinos_rutina` | ✓ | ✓ | ✓ | ✓ |
| `desvincular_pantalla_puerta` | ✓ | ✓ | — | — |
| `devolucion_baja_config` | ✓ | ✓ | — | — |
| `diferencia_caja_por_cajero` | ✓ | ✓ | — | — |
| `documentos_panel` | ✓ | ✓ | — | — |
| `editar_horario` | ✓ | ✓ | — | — |
| `editar_tarea` | ✓ | ✓ | ✓ | ✓ |
| `ejercicios_gimnasio` | ✓ | ✓ | ✓ | ✓ |
| `encuestas_panel` | ✓ | ✓ | — | — |
| `entradas_de_emergencia` | ✓ | ✓ | — | — |
| `entradas_desde` | ✓ | ✓ | ✓ | — |
| `equipo_gimnasio` | ✓ | ✓ | — | — |
| `equipo_perfiles` | ✓ | ✓ | ✓ | ✓ |
| `espera_plazo_gimnasio` | ✓ | ✓ | — | — |
| `estadisticas_clases` | ✓ | ✓ | — | — |
| `estado_emergencia_puerta` | ✓ | ✓ | ✓ | — |
| `estado_pagos_online` | ✓ | ✓ | — | — |
| `estilo_gimnasio` | ✓ | ✓ | ✓ | ✓ |
| `etiquetas_gimnasio` | ✓ | ✓ | ✓ | — |
| `evento_marcar_presente` | ✓ | ✓ | ✓ | — |
| `evento_quitar_presente` | ✓ | ✓ | ✓ | — |
| `eventos_del_dia_socio` | ✓ | ✓ | ✓ | — |
| `eventos_panel` | ✓ | ✓ | ✓ | — |
| `exportar_socios` | ✓ | ✓ | — | — |
| `faltas_clase` | ✓ | ✓ | — | — |
| `faltas_socio` | ✓ | ✓ | ✓ | ✓ |
| `faltas_socio_detalle` | ✓ | ✓ | ✓ | ✓ |
| `ficha_socio` | ✓ | ✓ | ✓ | — |
| `fichajes_persona` | ✓ | ✓ | — | — |
| `fichar` | — | ✓ | ✓ | ✓ |
| `filtros_socios` | ✓ | ✓ | ✓ | — |
| `firmar_documento` | ✓ | ✓ | ✓ | — |
| `firmas_propias_pendientes` | ✓ | ✓ | ✓ | — |
| `formas_de_entrada` | ✓ | ✓ | ✓ | — |
| `foto_estado_socio` | ✓ | ✓ | ✓ | ✓ |
| `foto_socio` | ✓ | ✓ | ✓ | ✓ |
| `foto_socio_permitida_gimnasio` | ✓ | ✓ | — | — |
| `fotos_de_clase` | ✓ | ✓ | ✓ | ✓ |
| `funciones_del_gimnasio` | ✓ | ✓ | — | — |
| `funciones_nuevas_activas` | ✓ | ✓ | ✓ | ✓ |
| `funciones_nuevas_panel` | ✓ | ✓ | — | — |
| `gastos_mes` | ✓ | — | — | — |
| `grados_panel` | ✓ | ✓ | ✓ | ✓ |
| `grados_socio` | ✓ | ✓ | ✓ | ✓ |
| `guardar_actividad` | ✓ | ✓ | — | — |
| `guardar_actividades_plan` | ✓ | ✓ | — | — |
| `guardar_ajustes_plan` | ✓ | ✓ | — | — |
| `guardar_alta_plan_sugerido` | ✓ | — | — | — |
| `guardar_altas` | ✓ | — | — | — |
| `guardar_autonomia_socios` | ✓ | — | — | — |
| `guardar_avisar_sin_bloquear` | ✓ | — | — | — |
| `guardar_avisos_app_config` | ✓ | — | — | — |
| `guardar_beneficio_referido` | ✓ | — | — | — |
| `guardar_caja_sola` | ✓ | — | — | — |
| `guardar_campos_alta` | ✓ | — | — | — |
| `guardar_checklist_item` | ✓ | ✓ | — | — |
| `guardar_compras_app` | ✓ | — | — | — |
| `guardar_config_aumento` | ✓ | — | — | — |
| `guardar_config_caja` | ✓ | — | — | — |
| `guardar_config_cobro` | ✓ | ✓ | — | — |
| `guardar_config_dejar_pasar` | ✓ | — | — | — |
| `guardar_config_entrada` | ✓ | ✓ | — | — |
| `guardar_config_fichaje` | ✓ | — | — | — |
| `guardar_config_liquidacion` | ✓ | — | — | — |
| `guardar_config_visita` | ✓ | ✓ | — | — |
| `guardar_configuracion` | ✓ | — | — | — |
| `guardar_contacto_equipo` | ✓ | — | — | — |
| `guardar_convenio` | ✓ | ✓ | — | — |
| `guardar_crear_cuenta` | ✓ | — | — | — |
| `guardar_cupon` | ✓ | — | — | — |
| `guardar_datos_gimnasio` | ✓ | — | — | — |
| `guardar_doble_cobro` | ✓ | — | — | — |
| `guardar_documento` | ✓ | — | — | — |
| `guardar_ejercicio` | ✓ | ✓ | — | ✓ |
| `guardar_equipo` | ✓ | — | — | — |
| `guardar_equipo_ajuste` | ✓ | — | — | — |
| `guardar_espera_plazo` | ✓ | — | — | — |
| `guardar_estilo_gimnasio` | ✓ | — | — | — |
| `guardar_estilo_pagina` | ✓ | — | — | — |
| `guardar_ficha_producto` | ✓ | ✓ | — | — |
| `guardar_foto_socio_permitida` | ✓ | — | — | — |
| `guardar_grado` | ✓ | ✓ | — | — |
| `guardar_horarios_apertura` | ✓ | — | — | — |
| `guardar_lateral` | ✓ | — | — | — |
| `guardar_link_resena` | ✓ | — | — | — |
| `guardar_matricula_plan` | ✓ | ✓ | — | — |
| `guardar_medicion` | ✓ | — | — | — |
| `guardar_mensaje` | ✓ | ✓ | — | — |
| `guardar_meta_socio` | ✓ | ✓ | ✓ | — |
| `guardar_meta_visitas` | ✓ | — | — | — |
| `guardar_numeros_inicio` | ✓ | — | — | — |
| `guardar_orden_lista` | ✓ | ✓ | ✓ | — |
| `guardar_pagina` | ✓ | — | — | — |
| `guardar_perfil_equipo` | ✓ | ✓ | — | — |
| `guardar_plan` | ✓ | ✓ | — | — |
| `guardar_plan_familiar` | ✓ | — | — | — |
| `guardar_politica_privacidad` | ✓ | — | — | — |
| `guardar_preferencia_aviso` | ✓ | ✓ | ✓ | ✓ |
| `guardar_producto` | ✓ | ✓ | — | — |
| `guardar_promo` | ✓ | — | — | — |
| `guardar_prueba_gratis` | ✓ | — | — | — |
| `guardar_prueba_social` | ✓ | — | — | — |
| `guardar_registro_socios` | ✓ | — | — | — |
| `guardar_regla_plan` | ✓ | — | — | — |
| `guardar_regla_profe` | ✓ | — | — | — |
| `guardar_regla_vencimiento` | ✓ | — | — | — |
| `guardar_respuesta_rapida` | ✓ | ✓ | — | — |
| `guardar_rutina` | ✓ | ✓ | — | ✓ |
| `guardar_rutina_2` | ✓ | ✓ | — | ✓ |
| `guardar_servicio` | ✓ | ✓ | — | — |
| `guardar_socio` | ✓ | ✓ | ✓ | — |
| `guardar_tarea_auto` | ✓ | ✓ | — | — |
| `guardar_tema_usuario` | ✓ | ✓ | ✓ | ✓ |
| `guardar_terminos` | ✓ | — | — | — |
| `guardar_tv_promo` | ✓ | ✓ | — | — |
| `guardar_video_portada` | ✓ | — | — | — |
| `habilitar_emergencia_puerta` | ✓ | — | — | — |
| `hablado_opinion` | ✓ | ✓ | ✓ | — |
| `historial_configuracion` | ✓ | ✓ | — | — |
| `historial_emergencias_puerta` | ✓ | ✓ | — | — |
| `historial_precios_plan` | ✓ | ✓ | — | — |
| `historial_sede_socio` | ✓ | ✓ | ✓ | — |
| `horarios_apertura_panel` | ✓ | ✓ | ✓ | — |
| `horarios_para_turno` | ✓ | ✓ | ✓ | — |
| `horas_equipo` | ✓ | ✓ | — | — |
| `importaciones_panel` | ✓ | ✓ | — | — |
| `importar_confirmar` | ✓ | ✓ | — | — |
| `importar_socios` | ✓ | ✓ | — | — |
| `importar_vista_previa` | ✓ | ✓ | — | — |
| `ingresos_del_dia` | ✓ | ✓ | ✓ | — |
| `ingresos_por_hora_y_dia` | ✓ | ✓ | — | — |
| `inicio_semaforo` | ✓ | ✓ | ✓ | — |
| `interesados_sin_seguimiento` | ✓ | ✓ | ✓ | — |
| `invitado_a_interesado` | ✓ | ✓ | ✓ | — |
| `invitados_de_hoy` | ✓ | ✓ | ✓ | — |
| `invitados_sin_seguimiento` | ✓ | ✓ | ✓ | — |
| `lateral_panel` | ✓ | ✓ | ✓ | ✓ |
| `leer_llavero` | ✓ | ✓ | ✓ | — |
| `leer_qr` | ✓ | ✓ | ✓ | — |
| `lista_gimnasio` | ✓ | ✓ | — | — |
| `lista_precios_plan` | ✓ | ✓ | — | — |
| `lista_proveedores_cantina` | ✓ | ✓ | — | — |
| `lockers_vencen_semana` | ✓ | ✓ | ✓ | — |
| `logros_hoy` | ✓ | ✓ | ✓ | — |
| `maquinas_fuera_de_servicio` | ✓ | ✓ | ✓ | ✓ |
| `marcar_alertas_vistas` | ✓ | — | — | — |
| `marcar_avisado` | ✓ | ✓ | ✓ | — |
| `marcar_no_escribirle` | ✓ | ✓ | ✓ | — |
| `marcar_plantilla` | ✓ | ✓ | — | ✓ |
| `marcar_tarea` | ✓ | ✓ | ✓ | ✓ |
| `matriculas_planes` | ✓ | ✓ | — | — |
| `medicion_panel` | ✓ | ✓ | — | — |
| `mensajes_panel` | ✓ | ✓ | — | — |
| `mensajes_sin_responder` | ✓ | ✓ | ✓ | ✓ |
| `meta_visitas_panel` | ✓ | ✓ | — | — |
| `mi_historial` | ✓ | ✓ | ✓ | — |
| `mi_locker` | ✓ | ✓ | ✓ | — |
| `mi_orden_listas` | ✓ | ✓ | ✓ | — |
| `mi_tema` | ✓ | ✓ | ✓ | ✓ |
| `mis_clases_profe` | ✓ | ✓ | — | ✓ |
| `motivos_baja_mes` | ✓ | ✓ | — | — |
| `motivos_beneficio_gimnasio` | ✓ | ✓ | ✓ | — |
| `motivos_reserva` | ✓ | ✓ | ✓ | — |
| `mover_clase_2` | ✓ | ✓ | — | — |
| `movimientos_stock_producto` | ✓ | ✓ | — | — |
| `no_escribirle_socio` | ✓ | ✓ | ✓ | — |
| `no_escribirles_de` | ✓ | ✓ | ✓ | — |
| `novedades_dueno` | ✓ | — | — | — |
| `novedades_historial` | ✓ | ✓ | — | — |
| `novedades_panel` | ✓ | ✓ | ✓ | — |
| `numeros_inicio` | ✓ | ✓ | ✓ | — |
| `ocultar_primeros_pasos` | ✓ | — | — | — |
| `ocupacion_horarios` | ✓ | ✓ | — | — |
| `opciones_mandar_rutina` | ✓ | ✓ | ✓ | ✓ |
| `opiniones_bajas` | ✓ | ✓ | ✓ | — |
| `ordenar_fotos` | ✓ | — | — | — |
| `ordenar_planes` | ✓ | ✓ | — | — |
| `origen_altas_reporte` | ✓ | ✓ | ✓ | — |
| `otorgar_grado` | ✓ | ✓ | — | ✓ |
| `pagar_profe` | ✓ | — | — | — |
| `pagar_sueldo` | ✓ | — | — | — |
| `pagina_panel` | ✓ | ✓ | — | — |
| `pagina_por_defecto` | ✓ | ✓ | — | — |
| `pantallas_puerta_gimnasio` | ✓ | ✓ | ✓ | — |
| `pantallas_puerta_gimnasio_2` | ✓ | ✓ | ✓ | — |
| `pases_externos_prendido` | ✓ | ✓ | ✓ | — |
| `pasos_asistente` | ✓ | — | — | — |
| `pedido_baja_socio` | ✓ | ✓ | ✓ | — |
| `pedido_sugerido_cantina` | ✓ | ✓ | — | — |
| `pedidos_anulacion_pendientes` | ✓ | ✓ | — | — |
| `pedidos_baja_pendientes` | ✓ | ✓ | ✓ | — |
| `pedidos_datos_panel` | ✓ | ✓ | — | — |
| `pedidos_pausa_pendientes` | ✓ | ✓ | — | — |
| `pedir_ayuda_brik` | ✓ | ✓ | — | — |
| `pendientes_panel` | ✓ | ✓ | ✓ | ✓ |
| `perdonar_bloqueo` | ✓ | ✓ | — | — |
| `perdonar_falta` | ✓ | ✓ | — | — |
| `periodo_alta_propuesto` | ✓ | ✓ | — | — |
| `periodo_cuota_propuesto` | ✓ | ✓ | ✓ | — |
| `permisos_equipo` | ✓ | ✓ | — | — |
| `permisos_mensajes` | ✓ | ✓ | — | — |
| `plan_familiar_estado` | ✓ | ✓ | — | — |
| `plan_privado` | ✓ | ✓ | — | — |
| `planes_para_alta` | ✓ | ✓ | ✓ | — |
| `planes_privados` | ✓ | ✓ | — | — |
| `politica_privacidad_propia` | ✓ | ✓ | — | — |
| `posibles_duplicados` | ✓ | ✓ | — | — |
| `precios_venta` | ✓ | ✓ | ✓ | — |
| `preferencias_aviso_panel` | ✓ | ✓ | ✓ | ✓ |
| `preparar_foto_producto` | ✓ | ✓ | — | — |
| `preparar_foto_socio` | ✓ | ✓ | ✓ | — |
| `preparar_imagen_marca` | ✓ | — | — | — |
| `preparar_remito_stock` | ✓ | ✓ | — | — |
| `preparar_ticket` | ✓ | ✓ | ✓ | — |
| `primer_mes_pendientes` | ✓ | ✓ | ✓ | — |
| `primer_mes_socio` | ✓ | ✓ | ✓ | — |
| `primeros_pasos` | ✓ | — | — | — |
| `productos_gimnasio` | ✓ | ✓ | ✓ | — |
| `productos_mostrador` | ✓ | ✓ | — | — |
| `programar_cambio_plan_lote` | ✓ | ✓ | — | — |
| `programar_lista_precios` | ✓ | ✓ | — | — |
| `programar_precio` | ✓ | ✓ | — | — |
| `progreso_fechas` | ✓ | ✓ | ✓ | ✓ |
| `progreso_inicio` | ✓ | ✓ | ✓ | ✓ |
| `prometieron_pagar` | ✓ | ✓ | ✓ | — |
| `prospecto_es_socio` | ✓ | ✓ | ✓ | — |
| `prospecto_por_dni` | ✓ | ✓ | ✓ | — |
| `prospecto_por_telefono` | ✓ | ✓ | ✓ | — |
| `prospectos_embudo` | ✓ | ✓ | ✓ | — |
| `prospectos_panel` | ✓ | ✓ | ✓ | — |
| `prueba_por_dni` | ✓ | ✓ | ✓ | — |
| `prueba_social_panel` | ✓ | ✓ | — | — |
| `pt_socio` | ✓ | ✓ | ✓ | — |
| `publicar_evento` | ✓ | ✓ | — | — |
| `publicar_pagina` | ✓ | — | — | — |
| `qr_alta_panel` | ✓ | ✓ | — | — |
| `que_hay_de_nuevo` | ✓ | ✓ | — | — |
| `quitar_foto_producto` | ✓ | ✓ | — | — |
| `quitar_imagen_marca` | ✓ | — | — | — |
| `quitar_respuesta_rapida` | ✓ | ✓ | — | — |
| `quitar_rutina_socio` | ✓ | ✓ | ✓ | ✓ |
| `quitar_tv_promo` | ✓ | ✓ | — | — |
| `mejor_racha_gimnasio` | ✓ | ✓ | ✓ | ✓ |
| `racha_socio` | ✓ | ✓ | ✓ | ✓ |
| `ranking_constancia` | ✓ | ✓ | ✓ | ✓ |
| `recibo_sueldo` | ✓ | — | — | — |
| `recibo_venta` | ✓ | ✓ | ✓ | — |
| `registrar_clave_entregada` | ✓ | — | ✓ | — |
| `registrar_consentimiento_whatsapp` | ✓ | ✓ | ✓ | — |
| `registrar_pase_externo` | ✓ | ✓ | ✓ | — |
| `registrar_uso_cupon` | ✓ | ✓ | ✓ | — |
| `registro_socios_panel` | ✓ | ✓ | — | — |
| `reglas_beneficios` | ✓ | ✓ | — | — |
| `reglas_vencimiento` | ✓ | ✓ | — | — |
| `remito_stock` | ✓ | ✓ | — | — |
| `resolver_pedido_datos` | ✓ | ✓ | — | — |
| `resolver_pedido_pausa` | ✓ | ✓ | — | — |
| `restaurar_cambio_configuracion` | ✓ | — | — | — |
| `restaurar_lote` | ✓ | ✓ | — | — |
| `restaurar_mensaje` | ✓ | ✓ | — | — |
| `resultado_historia` | ✓ | — | — | — |
| `resultado_todo` | ✓ | — | — | — |
| `resumen_dueno` | ✓ | ✓ | — | — |
| `resumen_noche` | ✓ | — | — | — |
| `retencion_numeros` | ✓ | ✓ | — | — |
| `retencion_periodo` | ✓ | ✓ | — | — |
| `revisar_importacion` | ✓ | ✓ | — | — |
| `revocar_tablet` | ✓ | — | — | — |
| `revocar_tv` | ✓ | ✓ | — | — |
| `rutina_detalle` | ✓ | ✓ | ✓ | ✓ |
| `rutina_detalle_2` | ✓ | ✓ | ✓ | ✓ |
| `rutinas_gimnasio` | ✓ | ✓ | ✓ | ✓ |
| `rutinas_progreso_equipo` | ✓ | ✓ | — | ✓ |
| `sacar_de_familia` | ✓ | ✓ | — | — |
| `seguridad_dueno` | ✓ | — | — | — |
| `servicios_gimnasio` | ✓ | ✓ | — | — |
| `simular_cuota` | ✓ | ✓ | — | — |
| `socios_con_etiqueta` | ✓ | ✓ | ✓ | — |
| `soportes_del_gimnasio` | ✓ | — | — | — |
| `stock_productos` | ✓ | ✓ | ✓ | — |
| `sumar_sede` | ✓ | — | — | — |
| `suspension_socio` | ✓ | ✓ | ✓ | — |
| `tablero_retencion` | ✓ | ✓ | — | — |
| `tablets_panel` | ✓ | ✓ | — | — |
| `tareas_auto_config` | ✓ | ✓ | — | — |
| `tareas_panel` | ✓ | ✓ | ✓ | ✓ |
| `tasa_de_cobro` | ✓ | ✓ | — | — |
| `terminos_propios` | ✓ | ✓ | — | — |
| `ticket_movimiento` | ✓ | ✓ | — | — |
| `tildar_checklist` | ✓ | ✓ | ✓ | — |
| `traer_plantilla_pase` | ✓ | ✓ | — | — |
| `transferir_sede_socio` | ✓ | ✓ | — | — |
| `turnos_socio` | ✓ | ✓ | ✓ | ✓ |
| `tv_promos_panel` | ✓ | ✓ | ✓ | ✓ |
| `tv_vincular_codigo` | ✓ | ✓ | — | — |
| `tvs_panel` | ✓ | ✓ | ✓ | ✓ |
| `ultimas_entradas` | ✓ | ✓ | ✓ | — |
| `unir_socios` | ✓ | — | — | — |
| `validar_cupon` | ✓ | ✓ | ✓ | — |
| `valor_del_socio` | ✓ | ✓ | — | — |
| `vencen_hoy` | ✓ | ✓ | ✓ | — |
| `vencen_pestanas` | ✓ | ✓ | ✓ | — |
| `ventas_socio` | ✓ | ✓ | — | — |
| `ver_mensajes_equipo` | ✓ | ✓ | ✓ | ✓ |
| `version_registro` | ✓ | ✓ | ✓ | — |
| `vincular_familia` | ✓ | ✓ | — | — |
| `vincular_pantalla_puerta` | ✓ | ✓ | ✓ | — |
| `vista_aumento` | ✓ | ✓ | — | — |
| `vista_previa_mensaje` | ✓ | ✓ | — | — |
| `visto_cambio_gasto_fijo` | ✓ | — | — | — |

## Sin rol del equipo en la función (lo decide otra regla)
- `abonar_turno`
- `abrir_caja`
- `abrir_caja_sola`
- `abrir_cajon`
- `aceptar_oferta`
- `aceptar_reglamento`
- `activar_emergencia_puerta`
- `actividad_equipo`
- `actividades_gimnasio`
- `admin_abonos`
- `admin_agregar_dominio`
- `admin_agregar_nota`
- `admin_agregar_persona`
- `admin_alertas`
- `admin_almacenamiento`
- `admin_alta_gimnasio`
- `admin_anotar_registro`
- `admin_anular_pago_brik`
- `admin_aplicar_plantilla`
- `admin_asignar_plan_brik`
- `admin_atender_demo`
- `admin_ayudas`
- `admin_borrar_definitivo`
- `admin_borrar_demos_vencidas`
- `admin_borrar_socio`
- `admin_buscar_persona`
- `admin_cambiar_dueno`
- `admin_cambiar_rol_persona`
- `admin_cambiar_slug`
- `admin_cancelar_mantenimiento`
- `admin_cerrar_sesiones_gimnasio`
- `admin_clonar_configuracion`
- `admin_confirmar_cuenta`
- `admin_confirmar_logo_demo`
- `admin_crear_demo`
- `admin_crear_demo_prospecto`
- `admin_crear_gimnasio`
- `admin_dar_de_baja`
- `admin_dar_rol_brik`
- `admin_datos_fiscales`
- `admin_demos_prospectos`
- `admin_demos_vencidas`
- `admin_dnis_repetidos`
- `admin_entrar_gimnasio`
- `admin_errores`
- `admin_estado_copias`
- `admin_estado_persona`
- `admin_estado_seguridad`
- `admin_evento_webhook`
- `admin_exigir_2fa`
- `admin_exportar_gimnasio`
- `admin_exportar_socio`
- `admin_ficha_extra`
- `admin_funcion_gimnasio`
- `admin_funciones_prueba`
- `admin_gimnasio`
- `admin_gimnasios`
- `admin_guardar_ciudad`
- `admin_guardar_contacto_plataforma`
- `admin_guardar_datos_fiscales`
- `admin_guardar_descuento`
- `admin_guardar_detalle_plan_brik`
- `admin_guardar_estilo`
- `admin_guardar_landing_venta`
- `admin_guardar_limites_plan`
- `admin_guardar_link_pago`
- `admin_guardar_marca`
- `admin_guardar_modulos`
- `admin_guardar_plan_brik`
- `admin_guardar_plantilla_texto`
- `admin_guardar_prueba`
- `admin_guardar_tipo_gimnasio`
- `admin_landing_venta`
- `admin_lanzamiento`
- `admin_limites_gimnasios`
- `admin_link_pago`
- `admin_lista_gimnasios`
- `admin_mantenimientos`
- `admin_marcar_favorito`
- `admin_metricas`
- `admin_mover_persona`
- `admin_notas`
- `admin_novedades`
- `admin_papelera`
- `admin_pausar_gimnasio`
- `admin_pedidos_demo`
- `admin_plan_publico`
- `admin_planes_brik`
- `admin_planes_con_limites`
- `admin_plantillas_texto`
- `admin_plataforma_estado`
- `admin_prender_funcion`
- `admin_preparar_logo_demo`
- `admin_probar_acceso`
- `admin_probar_acceso_gimnasio`
- `admin_programar_mantenimiento`
- `admin_publicar_novedad`
- `admin_quitar_descuento`
- `admin_quitar_dominio`
- `admin_quitar_rol_brik`
- `admin_reanudar_gimnasio`
- `admin_registrar_equipo`
- `admin_registrar_pago_brik`
- `admin_registro_brik`
- `admin_resolver_ayuda`
- `admin_restaurar_baja`
- `admin_restaurar_plan`
- `admin_restaurar_plantilla_texto`
- `admin_restaurar_socio`
- `admin_restaurar_texto_gimnasio`
- `admin_retirar_novedad`
- `admin_salir_gimnasio`
- `admin_salud_gimnasios`
- `admin_salud_v2`
- `admin_sesiones_gimnasio`
- `admin_soportes`
- `admin_tablero`
- `admin_tamano_tablas`
- `admin_uso_gimnasios`
- `admin_uso_semanal`
- `admin_ver_socio`
- `agenda_pt`
- `agenda_publica (también anónimo)`
- `agregar_nota`
- `agregar_nota_sobre`
- `ajustes_hoy`
- `alquilar_locker`
- `alta_online (también anónimo)`
- `alta_publica (también anónimo)`
- `anonimizar_socio`
- `anotar_ejercicio`
- `anotar_motivo_cierre`
- `anotar_origen_alta`
- `anotar_respuesta_aviso`
- `antes_de_clase`
- `anular_asistencia`
- `anular_cierre`
- `anular_congelamiento`
- `anular_cortesia`
- `anular_devolucion`
- `anular_gasto`
- `anular_ingreso`
- `anular_precio_acordado`
- `anular_prueba_gratis`
- `anular_registro`
- `anular_venta`
- `anular_venta_panel`
- `apagar_ayudas`
- `aperturas_cajon`
- `aplicar_lista_precios`
- `aprobar_pago`
- `apto_socio`
- `arreglar_falla`
- `asignar_convenio`
- `asignar_llavero`
- `asignar_plan`
- `asignar_responsable_falla`
- `asignar_servicio`
- `asistencia_semanal_socio`
- `asistencia_socio`
- `avisar_anotados_clase`
- `avisar_clase`
- `avisar_puerta_rojo`
- `aviso_clase_socio`
- `aviso_clave_socio`
- `avisos_app_socio`
- `avisos_app_socio_2`
- `avisos_clase`
- `avisos_lugar_socio`
- `ayudas_vistas`
- `bandeja_mensajes`
- `bandeja_por_socio`
- `borrar_suscripcion_push`
- `botones_caja`
- `caja_para_cobrar`
- `cajas_sede`
- `cambiar_estado_hilo`
- `cambiar_funcion_nueva`
- `cambiar_plan`
- `campana_socio`
- `cancelar_adhesion_debito`
- `cancelar_clase`
- `cancelar_inscripcion_evento`
- `cancelar_reserva`
- `cancelar_sesion_pt`
- `cargar_apto`
- `cargar_franjas_pt`
- `cargar_gasto`
- `cerrar_caja`
- `clase_detalle`
- `clase_para_opinar`
- `clases_del_dia`
- `clases_para_probar (también anónimo)`
- `clases_semana_publica (también anónimo)`
- `cobradas_en_mostrador`
- `cobrar_adelantado`
- `cobros_de_turnos`
- `cobros_sin_turno`
- `codigos_productos`
- `combos_gimnasio`
- `comprobante_gasto`
- `config_cierres`
- `config_fichaje`
- `confirmar_comprobante_gasto`
- `confirmar_foto_falla`
- `confirmar_foto_mensaje`
- `confirmar_foto_propia`
- `confirmar_invitado`
- `confirmar_remito_stock`
- `congelar`
- `contacto_plataforma_publico (también anónimo)`
- `contar_caja_sin_contar`
- `contar_stock`
- `contexto_pantalla`
- `conversacion_socio`
- `copia_entrada`
- `copiar_semana_clases`
- `corregir_fondo`
- `corregir_incidente`
- `crear_cierre`
- `crear_clase_extra`
- `crear_incidente`
- `crear_locker`
- `crear_lockers_serie`
- `crear_maquina`
- `crear_objetivo`
- `cuenta_para_nueva_clave`
- `dar_cortesia`
- `dar_de_baja`
- `dar_de_baja_locker`
- `dar_de_baja_maquina`
- `dar_precio_acordado`
- `dar_prueba_gratis`
- `dejar_caja_sin_contar`
- `descongelar`
- `deshacer_gasto_de_caja`
- `deshacer_lista_precios`
- `deshacer_ultimo_hecho`
- `desmarcar_dia_rutina`
- `deuda_con_socios`
- `devoluciones_socio`
- `documentos_socio`
- `duplicar_plan`
- `elegir_lugar`
- `encuesta_socio`
- `entrada_stock`
- `entrar_con_pin`
- `entrar_por_qr_pared`
- `entrenar_datos`
- `entrenar_serie`
- `escribir_al_gimnasio`
- `estado_abono_panel`
- `estado_acceso`
- `estado_gimnasio_aviso`
- `estado_soporte`
- `eventos_publicos (también anónimo)`
- `eventos_socio`
- `ex_socios`
- `exportar_gastos`
- `exportar_gimnasio`
- `exportar_mes`
- `familia_socio`
- `fichar_con_pin`
- `fijar_titular_familia`
- `foto_equipo (también anónimo)`
- `foto_falla`
- `foto_mensaje`
- `foto_propia`
- `foto_propia_permitida`
- `funcion_prendida`
- `ganancia_mes`
- `ganancia_mes_2`
- `gasto_de_caja`
- `gimnasio_por_host (también anónimo)`
- `gimnasio_por_slug (también anónimo)`
- `guardar_accesos_rapidos`
- `guardar_ajustes_hoy`
- `guardar_apto_config`
- `guardar_aviso_clase`
- `guardar_avisos_preferencias`
- `guardar_botones_caja`
- `guardar_campana_interesados`
- `guardar_codigo_producto`
- `guardar_combo`
- `guardar_config_cierres`
- `guardar_config_pt`
- `guardar_consentimiento_whatsapp`
- `guardar_contacto_emergencia`
- `guardar_descuento_adelantado`
- `guardar_devolucion_baja_modo`
- `guardar_foto_equipo`
- `guardar_gasto`
- `guardar_gasto_fijo`
- `guardar_inversion_campana`
- `guardar_lugares`
- `guardar_mercadopago`
- `guardar_mi_pin`
- `guardar_motivo_beneficio`
- `guardar_pack_pt`
- `guardar_permiso_gastos`
- `guardar_permisos_equipo`
- `guardar_permisos_mensajes`
- `guardar_plan_privado`
- `guardar_precio_cantidad`
- `guardar_presupuesto_gasto`
- `guardar_proveedor_cantina`
- `guardar_salir_ranking`
- `guardar_suscripcion_push`
- `guardar_tarifa_locker`
- `guardar_topes_beneficios`
- `guardar_turnos_fijos`
- `guardar_vencimiento_producto`
- `guardar_wod`
- `guia_entrada`
- `hecho_hoy`
- `hilo_mensajes`
- `historia_socio`
- `historial_caja`
- `historial_maquina`
- `historial_mensajes_socio`
- `horarios_gimnasio`
- `hoy_extra`
- `incidentes_panel`
- `info_gimnasio_socio`
- `informar_compra_app`
- `informar_transferencia`
- `iniciar_compra_online`
- `iniciar_pago_online`
- `inscribirse_evento`
- `inscribirse_evento_publico (también anónimo)`
- `interesado_por_campana (también anónimo)`
- `invitar`
- `kiosco_alta (también anónimo)`
- `kiosco_emergencia (también anónimo)`
- `kiosco_entrar (también anónimo)`
- `kiosco_entrar_2 (también anónimo)`
- `kiosco_entrar_habitual (también anónimo)`
- `kiosco_estado (también anónimo)`
- `kiosco_habituales (también anónimo)`
- `kiosco_qr (también anónimo)`
- `kiosco_salida_activa (también anónimo)`
- `kiosco_salir (también anónimo)`
- `kiosco_ultimo (también anónimo)`
- `landing_publica (también anónimo)`
- `leer_campana`
- `levantar_suspension`
- `liberar_locker`
- `linea_de_control`
- `liquidacion_profe_detalle`
- `liquidacion_profes`
- `lista_clase`
- `llavero_socio`
- `llego_mercaderia`
- `lockers_panel`
- `lote_lecturas`
- `lugares_clase`
- `mandar_rutina`
- `mantenimiento_vigente (también anónimo)`
- `maquinas_panel`
- `marcar_aviso_clave_visto`
- `marcar_aviso_leido`
- `marcar_ayuda`
- `marcar_bienvenida`
- `marcar_dia_rutina`
- `marcar_serie_rutina`
- `marcar_sesion_pt`
- `marcar_transferencia_vista`
- `medicion_publica (también anónimo)`
- `mensajes_estado_socio`
- `mi_dni`
- `mi_fichaje`
- `mi_hilo`
- `mi_link_referido`
- `mi_liquidacion`
- `mi_qr`
- `mi_ranking_tv`
- `mi_seguridad`
- `mi_sesion`
- `mi_socio`
- `mi_turno_caja`
- `mis_avisos`
- `mis_avisos_preferencias`
- `mis_datos`
- `mis_horas`
- `mis_invitados`
- `mis_mensajes`
- `mis_preferencias`
- `moderacion_control`
- `morosidad_resultado`
- `motivo_reserva`
- `movimiento_caja`
- `movimientos_turno`
- `notas_de`
- `notas_y_etiquetas`
- `novedades_socio`
- `numeros_caja`
- `numeros_fila_socio`
- `numeros_socio`
- `numeros_socios`
- `objetivos_de_socio`
- `ocupacion_en_vivo`
- `ocupacion_por_hora`
- `ofertas_socio`
- `opciones_adelantado`
- `opciones_compra_app`
- `operador_actual`
- `opinar_clase`
- `origen_alta_socio`
- `origen_socio`
- `pago_online`
- `pago_online_disponible`
- `pago_online_revisable`
- `pagos_por_aprobar`
- `panel_gimnasio`
- `panel_inicio`
- `panel_vivo`
- `para_hacer_hoy`
- `pausas_socio`
- `pedir_anulacion`
- `pedir_baja_socio`
- `pedir_demo_brik (también anónimo)`
- `pedir_mis_datos`
- `pedir_pausa`
- `pedir_pausa_socio`
- `persona_para_dar_acceso`
- `pestanas_app`
- `plan_familiar_socio`
- `planes_brik_publicos (también anónimo)`
- `planes_gimnasio`
- `planilla_caja`
- `plata_en_juego`
- `politica_privacidad_publica (también anónimo)`
- `politica_reservas`
- `poner_etiqueta`
- `precios_cantidad`
- `preparar_comprobante_gasto`
- `preparar_foto_equipo`
- `preparar_foto_falla`
- `preparar_foto_mensaje`
- `preparar_foto_propia`
- `previsualizar_cierre`
- `productos_cantina_2`
- `productos_vencen_semana`
- `profes_de_clases`
- `progreso_socio`
- `publicar_novedad`
- `puerta_pantalla_esperar (también anónimo)`
- `puerta_pantalla_estado (también anónimo)`
- `puerta_pantalla_estado_2 (también anónimo)`
- `puerta_pantalla_nueva (también anónimo)`
- `quiero_probar (también anónimo)`
- `quitar_convenio`
- `quitar_franja_pt`
- `quitar_gasto`
- `quitar_llavero`
- `quitar_mercadopago`
- `quitar_novedad`
- `quitar_objetivo`
- `quitar_titular_familia`
- `quitar_turno`
- `reabrir_caja`
- `rechazar_oferta`
- `rechazar_pago`
- `reemplazar_profe`
- `reemplazos_clase`
- `registra_salida`
- `registrar_adhesion_debito`
- `registrar_contacto`
- `registrar_devolucion`
- `registrar_error_app`
- `registrar_ingreso`
- `registrar_invitado`
- `registrar_merma`
- `registrar_salida`
- `registrar_sesion_equipo`
- `registro_caja`
- `reglamento_aceptado`
- `reiniciar_ayudas`
- `renovar_alquiler_locker`
- `repetir_gastos`
- `reportar_falla`
- `reporte_dia`
- `reporte_turno`
- `reservar`
- `reservar_prueba_publica (también anónimo)`
- `reservar_sesion_pt`
- `resolver_pedido_anulacion`
- `resolver_pedido_baja`
- `responder_encuesta`
- `responder_hilo_socio`
- `responder_mensaje`
- `respuestas_rapidas`
- `resultado_mes`
- `resultado_por_sede`
- `resumen_app_socio`
- `resumen_caja`
- `retencion`
- `retencion_resumen`
- `revisar_suspension`
- `riesgo_baja`
- `ritmo_objetivos`
- `rutina_de_socio`
- `sacar_etiqueta`
- `salir_por_qr_pared`
- `series_hechas_hoy`
- `sesiones_dictadas_pt`
- `si_cobras_lo_que_falta`
- `sincronizar_sin_internet`
- `slug_actual_de (también anónimo)`
- `sueldo_persona`
- `suscripcion_push`
- `suspender_socio`
- `terminar_gasto_fijo`
- `terminos_publicos (también anónimo)`
- `tildar_hecho`
- `tomar_asistencia`
- `transferencias_a_revisar`
- `turnos_abiertos_solos`
- `tv_bloques (también anónimo)`
- `tv_bloques_2 (también anónimo)`
- `tv_codigo_estado (también anónimo)`
- `tv_codigo_nuevo (también anónimo)`
- `tv_estado (también anónimo)`
- `ultimas_ventas`
- `usa_qr_pared`
- `vender`
- `verificar_version`
- `vista_cambio_plan`
- `vista_compra_app`
- `volver_a_dar_de_alta`
- `volvieron_mes`
- `wods_socio`

## Solo el servidor (`service_role`)
- `acreditar_cobro_debito`
- `acreditar_pago_mp`
- `actualizar_adhesion_debito`
- `anular_envio_publico_persona`
- `baja_push`
- `caja_abierta`
- `cerrar_evento_webhook`
- `cobrar_cuota`
- `credenciales_mp`
- `destinos_push`
- `destinos_push_clases`
- `destinos_push_mensajes`
- `documentos_socio_base`
- `estado_para_ingresar`
- `entrar_con_google`
- `ingreso_permitido`
- `landing_publica_base`
- `landing_publica_sin_cuenta`
- `mail_para_ingresar`
- `precio_cuota`
- `registrar_envio_publico`
- `registrar_evento_webhook`
- `registrar_ingreso_fallido`
- `registrar_pedido_codigo`
- `revertir_pago_mp`
- `revisar_pagos_mp`
- `socio_para_reclamar`
- `socio_para_vincular_google`
- `telefono_para_ingresar`
- `usuario_por_mail`
- `vincular_cuenta_socio`
- `vincular_google`
- `vincular_socios_por_email`
- `vincular_socios_por_telefono`
- `vincular_usuario_equipo`
