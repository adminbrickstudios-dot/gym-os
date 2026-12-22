-- Etapa 18 · paso 4 (22/12): las llaves del diseño 2 pasan a ser lo normal. Estaban prendidas en todos los gimnasios (reales y demo) desde la
-- ola 1 y 2 (migraciones 20261221210000 y 20261221220000, después de «Botones Temple» en 0). Expandir antes de contraer: la columna y las filas
-- NO se tocan, y las funciones que preguntan «¿está prendida?» siguen leyendo la fila (así las pruebas de permisos «sin la llave» siguen valiendo).
-- Lo que cambia: (1) hay UNA lista de las llaves normales; (2) un gimnasio nuevo (el alta única de BRIK) nace con sus filas prendidas, porque la
-- pantalla ya no pregunta y la base sí. Aditiva e idempotente. Volver atrás: apagar la fila con cambiar_funcion_nueva y sacar la clave de
-- src/lib/panel/llaves-normales.ts.
do $g$ begin
  if to_regclass('public.funciones_nuevas_gimnasio') is null then raise exception 'Guarda: falta funciones_nuevas_gimnasio'; end if;
  if to_regprocedure('public.admin_alta_gimnasio(text,text,text,text,text,text,text,uuid)') is null then raise exception 'Guarda: falta admin_alta_gimnasio'; end if;
end $g$;

-- La lista (la misma que src/lib/panel/llaves-normales.ts; llaves-normales.test.ts las compara).
create or replace function privado.llaves_normales() returns text[]
language sql immutable set search_path = '' as $$
  select array['diseno_2', 'hoy_2', 'pase_2_organizacion', 'socios_2', 'clases_2', 'interesados_2', 'rutinas_2', 'planes_2', 'resultado_2',
               'app_2', 'puerta_2', 'tv_2', 'kiosco_2', 'novedades_d2', 'caja_2', 'sueldos_2', 'cantina_2']
$$;
revoke all on function privado.llaves_normales() from public, anon, authenticated;

-- El alta única siembra las filas (se agrega una línea a la función vigente, como lo hizo permisos_r1_r5).
do $a$
declare d text; n text;
begin
  d := pg_get_functiondef('public.admin_alta_gimnasio(text,text,text,text,text,text,text,uuid)'::regprocedure);
  if position('llaves_normales' in d) > 0 then return; end if;
  n := replace(d, E'  perform privado.registrar_brik(''alta_gimnasio'', gid,',
    E'  insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)\n  select gid, k, true, now(), now() from unnest(privado.llaves_normales()) k on conflict (gimnasio_id, clave) do nothing;\n  perform privado.registrar_brik(''alta_gimnasio'', gid,');
  if n = d then raise exception 'Guarda: admin_alta_gimnasio no tiene lo que se esperaba'; end if;
  execute n;
end $a$;

do $v$ begin
  if position('llaves_normales' in pg_get_functiondef('public.admin_alta_gimnasio(text,text,text,text,text,text,text,uuid)'::regprocedure)) = 0 then
    raise exception 'Verificación: el alta no siembra las llaves normales';
  end if;
  if has_function_privilege('anon', 'public.admin_alta_gimnasio(text,text,text,text,text,text,text,uuid)', 'execute') then raise exception 'Verificación: anon no puede dar de alta'; end if;
  if has_function_privilege('authenticated', 'public.admin_alta_gimnasio(text,text,text,text,text,text,text,uuid)', 'execute') then raise exception 'Verificación: authenticated no puede dar de alta'; end if;
end $v$;
