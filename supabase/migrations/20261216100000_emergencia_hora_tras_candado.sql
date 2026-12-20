-- Diseño 2 · Parte 4 (16/12): dos activaciones del modo emergencia a la vez dejaban DOS emergencias vivas.
-- Causa: la hora "ahora" se tomaba con now() (inicio de la transacción) ANTES del candado; la que esperaba el candado
-- tenía un now() anterior al iniciada_en de la que ganó, y privado.emergencia_activa (iniciada_en <= ahora) no la veía.
-- Arreglo: tras el candado, la hora es la mayor entre now() y el último iniciada_en del gimnasio (así la que esperaba SIEMPRE ve a la que ganó;
-- dentro de una misma transacción, como en las pruebas, now() sigue siendo el reloj). Misma firma (no queda una versión vieja que haga ambigua la llamada).
do $g$ begin
  if to_regprocedure('public.activar_emergencia_puerta(uuid,uuid,text,integer)') is null then
    raise exception 'Guarda: falta public.activar_emergencia_puerta';
  end if;
end $g$;

do $f$
declare def text := pg_get_functiondef('public.activar_emergencia_puerta(uuid,uuid,text,integer)'::regprocedure);
begin
  if position('max(e.iniciada_en)' in def) = 0 then
    if position('ahora timestamptz := now();' in def) = 0 or position('perform pg_advisory_xact_lock(hashtextextended(''gymos:emergencia:'' || p_gimnasio_id::text, 0));' in def) = 0 then
      raise exception 'Guarda: activar_emergencia_puerta no tiene la forma esperada';
    end if;
    def := replace(def, 'ahora timestamptz := now();', 'ahora timestamptz;');
    def := replace(def, 'perform pg_advisory_xact_lock(hashtextextended(''gymos:emergencia:'' || p_gimnasio_id::text, 0));',
      E'perform pg_advisory_xact_lock(hashtextextended(''gymos:emergencia:'' || p_gimnasio_id::text, 0));\n  ahora := greatest(now(), coalesce((select max(e.iniciada_en) from public.emergencias_puerta e where e.gimnasio_id = p_gimnasio_id), now()));');
    execute def;
  end if;
end $f$;

revoke execute on function public.activar_emergencia_puerta(uuid, uuid, text, int) from public;
grant execute on function public.activar_emergencia_puerta(uuid, uuid, text, int) to authenticated;

do $v$ begin
  if position('max(e.iniciada_en)' in pg_get_functiondef('public.activar_emergencia_puerta(uuid,uuid,text,integer)'::regprocedure)) = 0 then
    raise exception 'Verificación: la hora no se toma después del candado';
  end if;
end $v$;
