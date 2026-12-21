-- Etapa 18 · paso 3b (21/12): Mateo pidió prender el diseño nuevo también en los gimnasios reales (Temple). Ola 1 = lo que cambia cómo se ve y se navega.
-- La ola 2 (plata: Caja 2, Cantina, Sueldos) va aparte, después de verificar esta en producción.
-- Antes: «Botones Temple» sobre el clon con estas mismas llaves dio 0 hallazgos en los cuatro roles (run 50885868262).
-- Solo toca llaves (funciones_nuevas_gimnasio) y deja el rastro en historial_configuracion: ningún dato del gimnasio. Aditiva e idempotente.
-- Volver atrás en un paso: docs/CONVENCIONES.md («Volver atrás en un paso»).
do $g$ begin
  if to_regclass('public.funciones_nuevas_gimnasio') is null or to_regclass('public.historial_configuracion') is null then raise exception 'Guarda: faltan las tablas de llaves'; end if;
end $g$;

do $m$
declare k text; g record; antes boolean; n int := 0;
  ola1 text[] := array['diseno_2', 'hoy_2', 'pase_2_organizacion', 'socios_2', 'clases_2', 'interesados_2', 'rutinas_2', 'planes_2', 'resultado_2', 'app_2', 'puerta_2', 'tv_2', 'kiosco_2', 'novedades_d2', 'origen_altas'];
begin
  for g in select id from public.gimnasios where not es_demo loop
    foreach k in array ola1 loop
      select f.activa into antes from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = k;
      if antes is distinct from true then
        insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
        values (g.id, k, true, now(), now())
        on conflict (gimnasio_id, clave) do update set activa = true, prendida_en = coalesce(public.funciones_nuevas_gimnasio.prendida_en, now()), cambiada_en = now();
        insert into public.historial_configuracion (gimnasio_id, campo, antes, despues)
        values (g.id, 'funcion_nueva.' || k, to_jsonb(coalesce(antes, false)), jsonb_build_object('activa', true, 'por', 'Mateo (Etapa 18, migración 20261221210000)'));
        n := n + 1;
      end if;
    end loop;
  end loop;
  raise notice 'Llaves prendidas en gimnasios reales: %', n;
end $m$;

do $v$ begin
  if exists (select 1 from public.gimnasios g where not g.es_demo
               and exists (select 1 from unnest(array['diseno_2', 'hoy_2', 'clases_2', 'planes_2', 'resultado_2']) k where not privado.funcion_activa(g.id, k))) then
    raise exception 'Verificación: alguna llave de la ola 1 no quedó prendida';
  end if;
end $v$;
