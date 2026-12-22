-- Etapa 20 · 4 · CONTRAER las llaves normales. Las 17 llaves del diseño 2 ya son lo normal desde la Etapa 18 (prendidas en todos los gimnasios; la pantalla
-- ya no pregunta). Ahora la base tampoco: «¿está prendida?» da que sí para esas claves, tenga o no tenga el gimnasio la fila. Las filas NO se tocan
-- (son datos del gimnasio: quedan, inertes, como el catálogo). Aditiva e idempotente. Volver atrás: la versión anterior de la función (solo lee la fila).
do $g$ begin
  if to_regprocedure('privado.llaves_normales()') is null then raise exception 'Guarda: falta privado.llaves_normales (20261222100000)'; end if;
  if to_regprocedure('privado.funcion_activa(uuid, text)') is null then raise exception 'Guarda: falta privado.funcion_activa'; end if;
end $g$;

create or replace function privado.funcion_activa(p_gimnasio_id uuid, p_clave text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_clave = any (privado.llaves_normales())
      or coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p_gimnasio_id and f.clave = p_clave), false)
$$;
revoke all on function privado.funcion_activa(uuid, text) from public, anon, authenticated;

do $v$
declare g uuid := gen_random_uuid();
begin
  if not privado.funcion_activa(g, 'caja_2') then raise exception 'Verificación: una llave normal tiene que dar que sí sin fila'; end if;
  if privado.funcion_activa(g, 'una_llave_que_no_existe') then raise exception 'Verificación: una llave que no es normal sin fila tiene que dar que no'; end if;
  if has_function_privilege('anon', 'privado.funcion_activa(uuid, text)', 'execute') then raise exception 'Verificación: anon puede ejecutar funcion_activa'; end if;
end $v$;
