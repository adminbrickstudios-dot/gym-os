-- Ficha de Socios (diseño 2): "Veces por semana · últimas 8". Una función de solo lectura, todo calculado, nada guardado.
--   asistencia_semanal_socio(gimnasio, socio, semanas, momento)  los días distintos que vino en cada una de las últimas N semanas
--   (lunes a domingo, hora del gimnasio), de la más vieja a la actual. Mismo permiso y misma llave que numeros_socio:
--   otro gimnasio o un rol sin permiso dan error, nunca una lista vacía. Aditiva e idempotente.

do $g$ begin
  if to_regprocedure('privado.exigir_organizacion(uuid, text[])') is null or to_regprocedure('privado.entradas_socio(uuid, timestamptz, timestamptz)') is null then
    raise exception 'Guarda: falta Pase 2.0 organización (20261126100000)';
  end if;
end $g$;

create or replace function public.asistencia_semanal_socio(p_gimnasio_id uuid, p_socio_id uuid, p_semanas int default 8, p_momento timestamptz default now())
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; lunes date; n int := least(greatest(coalesce(p_semanas, 8), 1), 26); res jsonb;
begin
  perform privado.exigir_organizacion(p_gimnasio_id);
  if not exists (select 1 from public.socios s where s.id = p_socio_id and s.gimnasio_id = p_gimnasio_id) then
    raise exception 'Ese socio no es de este gimnasio' using errcode = '42501';
  end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  lunes := date_trunc('week', (p_momento at time zone zona))::date;
  select jsonb_agg(coalesce(x.veces, 0) order by k.i) into res
    from generate_series(0, n - 1) k(i)
    left join (
      select ((lunes - date_trunc('week', (m at time zone zona))::date) / 7)::int as atras, count(distinct (m at time zone zona)::date)::int as veces
        from privado.entradas_socio(p_socio_id, privado.medianoche(lunes - (n - 1) * 7, zona), p_momento) m group by 1) x
      on x.atras = n - 1 - k.i;
  return jsonb_build_object('semanas', n, 'veces', res);
end $$;

revoke all on function public.asistencia_semanal_socio(uuid, uuid, int, timestamptz) from public, anon;
grant execute on function public.asistencia_semanal_socio(uuid, uuid, int, timestamptz) to authenticated, service_role;

do $v$ begin
  if to_regprocedure('public.asistencia_semanal_socio(uuid, uuid, int, timestamptz)') is null then raise exception 'Verificación: falta asistencia_semanal_socio'; end if;
end $v$;
