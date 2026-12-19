-- Caja nueva (17/12, etapa 3 · A.7) · "Lo último que cobraste": las ventas de HOY de una sede, con la forma de privado.venta_json.
-- Dueño y encargado ven todas; la recepción, solo las que cobró (las mismas que puede pedir anular). Aditiva.
do $g$ begin
  if to_regprocedure('privado.venta_json(uuid)') is null or to_regprocedure('privado.dia_local(timestamptz,text)') is null then
    raise exception 'Guarda: faltan venta_json o dia_local';
  end if;
end $g$;

create or replace function public.ultimas_ventas(p_sede_id uuid, p_limite int default 8) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; eid uuid; rol text;
begin
  select s.gimnasio_id, x.zona_horaria into g, zona from public.sedes s join public.gimnasios x on x.id = s.gimnasio_id where s.id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion']);
  select e.rol::text into rol from public.equipo e where e.id = eid;
  return coalesce((select jsonb_agg(privado.venta_json(v.id) order by v.creado_en desc)
                     from (select id, creado_en from public.ventas
                            where gimnasio_id = g and sede_id = p_sede_id
                              and creado_en >= now() - interval '2 days' and privado.dia_local(creado_en, zona) = privado.dia_local(now(), zona)
                              and (rol <> 'recepcion' or creado_por = eid)
                            order by creado_en desc limit least(greatest(coalesce(p_limite, 8), 1), 50)) v), '[]'::jsonb);
end $$;
revoke all on function public.ultimas_ventas(uuid, int) from public, anon, authenticated;
grant execute on function public.ultimas_ventas(uuid, int) to authenticated, service_role;

-- ── Verificación ──
do $v$ begin
  if has_function_privilege('anon', 'public.ultimas_ventas(uuid,int)', 'execute') then raise exception 'Verificación: anon no puede ejecutar ultimas_ventas'; end if;
end $v$;
