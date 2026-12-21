-- Etapa 18 · paso 3b, ola 2 (21/12): Mateo pidió prender todo lo nuevo también en los gimnasios reales. Ola 2 = plata y funciones sueltas
-- (Caja 2, Cantina, Cantina 2, Sueldos, Traé un amigo, etc.). La ola 1 ya está en producción desde la migración 20261221210000.
-- Antes: «Botones Temple» sobre el clon con estas mismas llaves dio 0 hallazgos en los cuatro roles (run 50891646866).
-- Solo toca llaves (funciones_nuevas_gimnasio) y deja el rastro en historial_configuracion: ningún dato del gimnasio. Aditiva e idempotente.
-- Volver atrás en un paso: docs/CONVENCIONES.md («Volver atrás en un paso»).
do $g$ begin
  if to_regclass('public.funciones_nuevas_gimnasio') is null or to_regclass('public.historial_configuracion') is null then raise exception 'Guarda: faltan las tablas de llaves'; end if;
end $g$;

do $m$
declare k text; g record; antes boolean; n int := 0;
  ola2 text[] := array['caja_2', 'cantina', 'cantina_2', 'sueldos_2', 'trae_amigo', 'algo_especial', 'opinion_clase', 'pantalla_gimnasio', 'prospectos_embudo', 'riesgo_puntaje', 'primer_mes', 'pases_externos', 'mejoras_listas', 'ranking_constancia'];
begin
  for g in select id from public.gimnasios where not es_demo loop
    foreach k in array ola2 loop
      select f.activa into antes from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = k;
      if antes is distinct from true then
        insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
        values (g.id, k, true, now(), now())
        on conflict (gimnasio_id, clave) do update set activa = true, prendida_en = coalesce(public.funciones_nuevas_gimnasio.prendida_en, now()), cambiada_en = now();
        insert into public.historial_configuracion (gimnasio_id, campo, antes, despues)
        values (g.id, 'funcion_nueva.' || k, to_jsonb(coalesce(antes, false)), jsonb_build_object('activa', true, 'por', 'Mateo (Etapa 18, migración 20261221220000)'));
        n := n + 1;
      end if;
    end loop;
  end loop;
  raise notice 'Llaves prendidas en gimnasios reales: %', n;
end $m$;

do $v$ begin
  if exists (select 1 from public.gimnasios g where not g.es_demo
               and exists (select 1 from unnest(array['caja_2', 'cantina', 'cantina_2', 'sueldos_2']) k where not privado.funcion_activa(g.id, k))) then
    raise exception 'Verificación: alguna llave de la ola 2 no quedó prendida';
  end if;
end $v$;
