-- Cart prioritization schema + scoring RPC (mirrors src/lib/scoring.ts)

create extension if not exists pgcrypto;

create table if not exists public.abandoned_carts (
  id text primary key,
  customer_name text not null,
  cart_value numeric(12, 2) not null check (cart_value >= 0),
  hours_since_abandon integer not null check (hours_since_abandon >= 0),
  sms_replied boolean not null default false,
  sms_sent_count integer not null default 0 check (sms_sent_count >= 0),
  prior_orders integer not null default 0 check (prior_orders >= 0),
  prior_revenue numeric(12, 2) not null default 0 check (prior_revenue >= 0),
  product_category text not null,
  created_at timestamptz not null default now()
);

alter table public.abandoned_carts enable row level security;

drop policy if exists "Public read abandoned_carts" on public.abandoned_carts;
create policy "Public read abandoned_carts"
  on public.abandoned_carts
  for select
  to anon, authenticated
  using (true);

create or replace function public.score_carts(weights jsonb default '{}'::jsonb)
returns table (
  id text,
  customer_name text,
  cart_value numeric,
  hours_since_abandon integer,
  sms_replied boolean,
  sms_sent_count integer,
  prior_orders integer,
  prior_revenue numeric,
  product_category text,
  priority_score numeric,
  expected_value numeric,
  recovery_probability numeric,
  channel text,
  reasons text[],
  factor_value numeric,
  factor_recency numeric,
  factor_sms numeric,
  factor_history numeric
)
language plpgsql
stable
as $$
declare
  w_value numeric := greatest(coalesce((weights->>'value')::numeric, 0.35), 0);
  w_recency numeric := greatest(coalesce((weights->>'recency')::numeric, 0.25), 0);
  w_sms numeric := greatest(coalesce((weights->>'sms')::numeric, 0.25), 0);
  w_history numeric := greatest(coalesce((weights->>'history')::numeric, 0.15), 0);
  w_sum numeric;
begin
  w_sum := nullif(w_value + w_recency + w_sms + w_history, 0);
  w_value := w_value / w_sum;
  w_recency := w_recency / w_sum;
  w_sms := w_sms / w_sum;
  w_history := w_history / w_sum;

  return query
  with scored as (
    select
      c.*,
      least(1::numeric, sqrt(c.cart_value / 300.0)) as f_value,
      case
        when c.hours_since_abandon <= 6 then 1.0
        when c.hours_since_abandon <= 24 then 0.8
        when c.hours_since_abandon <= 48 then 0.55
        when c.hours_since_abandon <= 72 then 0.3
        else 0.12
      end as f_recency,
      case
        when c.sms_replied then 1.0
        when c.sms_sent_count > 0 then 0.35
        else 0.15
      end as f_sms,
      least(1::numeric, c.prior_orders / 5.0) * 0.7
        + least(1::numeric, c.prior_revenue / 1000.0) * 0.3 as f_history
    from public.abandoned_carts c
  ),
  weighted as (
    select
      s.*,
      (s.f_value * w_value
        + s.f_recency * w_recency
        + s.f_sms * w_sms
        + s.f_history * w_history) as w_score
    from scored s
  )
  select
    w.id,
    w.customer_name,
    w.cart_value,
    w.hours_since_abandon,
    w.sms_replied,
    w.sms_sent_count,
    w.prior_orders,
    w.prior_revenue,
    w.product_category,
    round(100 * w.w_score, 1) as priority_score,
    round(
      w.cart_value * least(0.65, greatest(0.05, 0.05 + 0.55 * w.w_score)),
      2
    ) as expected_value,
    round(least(0.65, greatest(0.05, 0.05 + 0.55 * w.w_score)), 4) as recovery_probability,
    case
      when w.hours_since_abandon > 96
        and round(w.cart_value * least(0.65, greatest(0.05, 0.05 + 0.55 * w.w_score)), 2) < 50
        then 'email'
      when round(100 * w.w_score, 1) >= 70
        and round(w.cart_value * least(0.65, greatest(0.05, 0.05 + 0.55 * w.w_score)), 2) >= 40
        then 'call'
      when round(100 * w.w_score, 1) >= 40
        or round(w.cart_value * least(0.65, greatest(0.05, 0.05 + 0.55 * w.w_score)), 2) >= 25
        then 'sms'
      else 'email'
    end as channel,
    array[
      case
        when w.f_value >= 0.75 then 'High cart value ($' || round(w.cart_value)::text || ')'
        when w.f_value >= 0.4 then 'Solid cart value ($' || round(w.cart_value)::text || ')'
        else 'Lower cart value ($' || round(w.cart_value)::text || ')'
      end,
      case
        when w.f_recency >= 0.8 then 'Fresh abandon (' || w.hours_since_abandon::text || 'h ago)'
        when w.f_recency >= 0.5 then 'Still recoverable window (' || w.hours_since_abandon::text || 'h)'
        else 'Aging cart (' || w.hours_since_abandon::text || 'h since abandon)'
      end,
      case
        when w.sms_replied then 'Replied to prior SMS — high intent signal'
        when w.sms_sent_count > 0 then 'SMS sent with no reply — nurture via automation'
        else 'No SMS touch yet'
      end,
      case
        when w.prior_orders >= 2 then 'Repeat buyer (' || w.prior_orders::text || ' prior orders, $' || round(w.prior_revenue)::text || ' LTV)'
        when w.prior_orders = 1 then 'One prior purchase — warm prospect'
        else 'New customer — no purchase history'
      end
    ]::text[] as reasons,
    round(w.f_value, 3) as factor_value,
    round(w.f_recency, 3) as factor_recency,
    round(w.f_sms, 3) as factor_sms,
    round(w.f_history, 3) as factor_history
  from weighted w
  order by expected_value desc, priority_score desc;
end;
$$;

grant execute on function public.score_carts(jsonb) to anon, authenticated;

-- Seed fictional carts (idempotent)
insert into public.abandoned_carts (
  id, customer_name, cart_value, hours_since_abandon, sms_replied, sms_sent_count,
  prior_orders, prior_revenue, product_category
) values
  ('c01','Ava Mitchell',248,4,true,1,3,620,'Skincare'),
  ('c02','Noah Patel',189,9,false,1,1,95,'Supplements'),
  ('c03','Mia Chen',412,2,true,2,5,1480,'Beauty'),
  ('c04','Liam Brooks',67,30,false,2,0,0,'Accessories'),
  ('c05','Sofia Alvarez',156,14,true,1,2,210,'Apparel'),
  ('c06','Ethan Cole',98,55,false,0,0,0,'Home'),
  ('c07','Harper Diaz',320,7,false,1,4,890,'Fitness'),
  ('c08','Owen Park',54,80,false,3,1,42,'Accessories'),
  ('c09','Isla Nguyen',275,11,true,1,0,0,'Skincare'),
  ('c10','Lucas Wright',145,22,false,1,2,310,'Supplements'),
  ('c11','Emma Rossi',510,5,true,1,6,2100,'Beauty'),
  ('c12','Jackson Lee',88,40,false,0,0,0,'Apparel'),
  ('c13','Chloe Bennett',198,18,false,2,3,450,'Fitness'),
  ('c14','Aiden Torres',72,100,false,2,0,0,'Home'),
  ('c15','Grace Kim',230,3,false,0,1,120,'Skincare'),
  ('c16','Henry Scott',134,28,true,2,2,260,'Supplements'),
  ('c17','Zoe Martin',61,65,false,1,0,0,'Accessories'),
  ('c18','Caleb Ortiz',355,8,true,1,2,400,'Fitness'),
  ('c19','Lily Adams',110,36,false,1,4,780,'Apparel'),
  ('c20','Mason Reed',45,120,false,3,0,0,'Home'),
  ('c21','Ella Vargas',289,6,false,1,1,150,'Beauty'),
  ('c22','Logan Hayes',175,16,true,1,0,0,'Skincare'),
  ('c23','Aria Foster',92,48,false,0,2,180,'Supplements'),
  ('c24','Leo Ramirez',420,12,true,2,7,2650,'Fitness'),
  ('c25','Nora Blake',78,70,false,2,1,55,'Accessories'),
  ('c26','Wyatt Hughes',205,20,false,1,3,540,'Apparel'),
  ('c27','Penelope Cruz',160,1,false,0,0,0,'Beauty'),
  ('c28','Sebastian Vogt',295,26,true,1,2,330,'Skincare'),
  ('c29','Camila Soto',118,44,false,2,0,0,'Home'),
  ('c30','Julian Price',380,10,false,0,5,1320,'Fitness')
on conflict (id) do update set
  customer_name = excluded.customer_name,
  cart_value = excluded.cart_value,
  hours_since_abandon = excluded.hours_since_abandon,
  sms_replied = excluded.sms_replied,
  sms_sent_count = excluded.sms_sent_count,
  prior_orders = excluded.prior_orders,
  prior_revenue = excluded.prior_revenue,
  product_category = excluded.product_category;
