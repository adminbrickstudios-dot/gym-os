-- Rutinas 8 (19/12, etapa 15 · C11f) · «A este ritmo llegás en…»: la proyección de cada objetivo del socio, calculada con lo que ya anotó.
-- Fuerza: pendiente del mejor peso de cada semana (últimas 12). Asistencia: el promedio de las últimas 4 semanas contra la meta.
-- Si todavía no hay datos suficientes no se inventa nada (no devuelve proyección). Llave "rutinas_2". Solo lectura, aditiva e idempotente.
do $g$ begin
  if to_regclass('public.objetivos_socio') is null then raise exception 'Guarda: faltan los objetivos (20261219160000_rutinas_2)'; end if;
end $g$;

create or replace function public.ritmo_objetivos(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_g uuid; v_zona text; v_hoy date; v_o record; v_res jsonb := '[]'::jsonb; v_n int; v_pend numeric; v_max numeric; v_sem int; v_fecha date; v_prom numeric; v_texto text;
begin
  v_g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(v_g, 'rutinas_2');
  select z.zona_horaria into v_zona from public.gimnasios z where z.id = v_g;
  v_hoy := (now() at time zone v_zona)::date;
  for v_o in select o.id, o.tipo, o.meta, o.ejercicio_id, e.nombre as ejercicio from public.objetivos_socio o left join public.ejercicios e on e.id = o.ejercicio_id
              where o.socio_id = p_socio_id and o.quitado_en is null and o.tipo in ('fuerza', 'asistencia') order by o.creado_en loop
    v_texto := null; v_sem := null; v_fecha := null;
    if v_o.tipo = 'fuerza' then
      select max(r.peso) into v_max from public.registros_ejercicio r where r.socio_id = p_socio_id and r.ejercicio_id = v_o.ejercicio_id and r.anulado_en is null and r.peso is not null;
      select count(*), regr_slope(s.m, s.w) into v_n, v_pend from (
        select extract(epoch from date_trunc('week', r.momento at time zone v_zona))::numeric / 604800 as w, max(r.peso) as m
          from public.registros_ejercicio r
         where r.socio_id = p_socio_id and r.ejercicio_id = v_o.ejercicio_id and r.anulado_en is null and r.peso is not null and r.momento > now() - interval '84 days'
         group by 1) s;
      if v_max is not null and v_max >= v_o.meta then
        v_texto := 'Ya llegaste: tu mejor marca en ' || v_o.ejercicio || ' es ' || replace(trim_scale(v_max)::text, '.', ',') || ' kg.';
      elsif v_n >= 2 and v_pend is not null and v_pend > 0 then
        v_sem := ceil((v_o.meta - v_max) / v_pend);
        if v_sem <= 104 then
          v_fecha := v_hoy + (v_sem * 7);
          v_texto := 'A este ritmo llegás a ' || replace(trim_scale(v_o.meta)::text, '.', ',') || ' kg en ' || v_o.ejercicio || ' en unas ' || v_sem || case when v_sem = 1 then ' semana' else ' semanas' end
                     || ' (alrededor del ' || to_char(v_fecha, 'DD/MM') || ').';
        else
          v_texto := 'Con el ritmo de estos meses la meta queda a más de 2 años: probá sumar peso de a poco cada semana.';
        end if;
      elsif v_n >= 2 then
        v_texto := 'Tu marca se mantiene igual hace varias semanas: probá subir un poco el peso para acercarte a la meta.';
      end if;
    else
      select coalesce(avg(s.dias), 0) into v_prom from (
        select count(distinct d) as dias from (
          select h.fecha d, date_trunc('week', h.fecha) w from public.rutina_dias_hechos h where h.socio_id = p_socio_id and h.fecha >= v_hoy - 28
          union select (a.creado_en at time zone v_zona)::date, date_trunc('week', (a.creado_en at time zone v_zona)::date) from public.asistencias a
           where a.socio_id = p_socio_id and a.anulada_en is null and (a.creado_en at time zone v_zona)::date >= v_hoy - 28) x group by w) s;
      select count(*) into v_n from public.rutina_dias_hechos h where h.socio_id = p_socio_id and h.fecha >= v_hoy - 28;
      if v_prom > 0 then
        v_texto := 'Venís con ' || replace(trim_scale(round(v_prom, 1))::text, '.', ',') || ' ' || case when round(v_prom, 1) = 1 then 'vez' else 'veces' end || ' por semana' ||
                   case when v_prom >= v_o.meta then ': ya estás en tu meta.' else '; tu meta es ' || trim_scale(v_o.meta)::text || '.' end;
      end if;
    end if;
    if v_texto is not null then
      v_res := v_res || jsonb_build_array(jsonb_build_object('objetivo_id', v_o.id, 'tipo', v_o.tipo, 'texto', v_texto, 'semanas', v_sem, 'fecha', v_fecha));
    end if;
  end loop;
  return v_res;
end $$;

revoke all on function public.ritmo_objetivos(uuid) from public, anon, authenticated;
grant execute on function public.ritmo_objetivos(uuid) to authenticated, service_role;

do $v$
declare f text := 'public.ritmo_objetivos(uuid)';
begin
  if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
  if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
end $v$;
