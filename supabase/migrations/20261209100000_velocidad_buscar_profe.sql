-- C1 (9/12) · buscar_socios_profe más rápida, con la misma salida.
-- Antes la cuenta del acceso (calcular_acceso) se hacía para TODOS los socios que coinciden con el texto y recién después se ordenaba y
-- se cortaba en 10: con "ma" en un gimnasio de 25.000 socios eran miles de cuentas para mostrar 10 filas (775 ms). Ahora se eligen primero los
-- 10 que se muestran (mismo orden) y la cuenta del acceso se hace solo para esos. Misma firma, mismos permisos, mismo texto.

do $$
begin
  if to_regprocedure('public.buscar_socios_profe(uuid, text)') is null then raise exception 'Guarda: falta buscar_socios_profe'; end if;
end $$;

create or replace function public.buscar_socios_profe(p_gimnasio_id uuid, p_texto text)
returns table (socio_id uuid, nombre text, tiene_foto boolean, color text, puede boolean, texto text)
language plpgsql stable security definer set search_path = '' as $$
declare t text := privado.sin_acentos(lower(trim(coalesce(p_texto, ''))));
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  if length(t) < 2 then raise exception 'Escribí al menos 2 letras' using errcode = '22023'; end if;
  return query
  select m.id, trim(m.nombre || ' ' || m.apellido), m.foto_path is not null, v.color, v.puede,
         case when v.puede then 'Puede entrar' else 'No puede entrar' end
    from (select s.id, s.nombre, s.apellido, s.foto_path
            from public.socios s
           where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null
             and (privado.sin_acentos(lower(s.nombre || ' ' || s.apellido)) like '%' || t || '%'
               or privado.sin_acentos(lower(s.apellido || ' ' || s.nombre)) like '%' || t || '%')
           order by s.apellido, s.nombre
           limit 10) m
    cross join lateral privado.calcular_acceso(m.id, now()) v
   order by m.apellido, m.nombre;
end $$;

revoke all on function public.buscar_socios_profe(uuid, text) from public, anon, authenticated;
grant execute on function public.buscar_socios_profe(uuid, text) to authenticated, service_role;

do $$
begin
  if not exists (select 1 from pg_proc where oid = 'public.buscar_socios_profe(uuid, text)'::regprocedure and 'search_path=""' = any (proconfig)) then
    raise exception 'Verificación: buscar_socios_profe sin search_path vacío';
  end if;
  if has_function_privilege('anon', 'public.buscar_socios_profe(uuid, text)', 'execute') then raise exception 'Verificación: anon puede buscar socios'; end if;
  if not has_function_privilege('authenticated', 'public.buscar_socios_profe(uuid, text)', 'execute') then raise exception 'Verificación: authenticated no puede ejecutar'; end if;
end $$;
