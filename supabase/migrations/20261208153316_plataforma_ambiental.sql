create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated;

create type public.publication_status as enum ('draft','published');
create type public.contact_status as enum ('novo','em_atendimento','respondido','finalizado','arquivado');
create type public.comment_status as enum ('pending','approved','rejected');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade, display_name text not null check (length(display_name) between 2 and 120),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.roles (
 user_id uuid primary key references auth.users(id) on delete cascade, role text not null check(role='admin'), created_at timestamptz not null default now()
);
create function app_private.is_admin() returns boolean
 language sql stable security definer set search_path='' as $$
   select exists(select 1 from public.roles where user_id=(select auth.uid()) and role='admin');
 $$;
revoke all on function app_private.is_admin() from public;
grant execute on function app_private.is_admin() to authenticated;

create table public.site_settings (
 id smallint primary key default 1 check(id=1),
 brand text not null default 'Raquel Graffin', subtitle text not null default 'Engenharia & Consultoria Ambiental',
 name text not null default 'Raquel de Moraes Graffin',
 headline text not null default 'Engenharia ambiental com responsabilidade, conhecimento e propósito.',
 introduction text not null default 'Soluções técnicas em engenharia florestal e consultoria ambiental para propriedades rurais, empresas, empreendimentos e instituições públicas.',
 about text not null default 'Raquel de Moraes Graffin é engenheira florestal e mestre. Sua atuação em consultoria ambiental abrange planejamento, avaliação técnica e projetos para contextos rurais e urbanos.',
 logo text not null default '', portrait text not null default '', email text not null default '',
 whatsapp text not null default '', instagram text not null default '', linkedin text not null default '',
 retention_days integer not null default 365 check(retention_days between 30 and 3650),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
insert into public.site_settings default values;

create table public.services (
 id uuid primary key default gen_random_uuid(), slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 2 and 180), icon text not null default 'file',
 summary text not null, purpose text not null, audience text not null, benefits text[] not null default '{}',
 seo_title text not null default '', seo_description text not null default '', sort_order integer not null default 0,
 status public.publication_status not null default 'published',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index services_public_sort on public.services(sort_order) where status='published';

create table public.posts (
 id uuid primary key default gen_random_uuid(), slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 2 and 180), summary text not null,
 body text not null default '', cover_url text not null default '', cover_alt text not null default '',
 seo_title text not null default '', seo_description text not null default '',
 status public.publication_status not null default 'draft', published_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(status='draft' or published_at is not null), check(cover_url='' or length(cover_alt)>0)
);
create index posts_public_date on public.posts(published_at desc,slug) where status='published';

create table public.projects (
 id uuid primary key default gen_random_uuid(), slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 2 and 180), summary text not null,
 body text not null default '', cover_url text not null default '', cover_alt text not null default '',
 seo_title text not null default '', seo_description text not null default '',
 service_slug text references public.services(slug) on update cascade on delete set null,
 location text not null default '', project_date date, status public.publication_status not null default 'draft',
 published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(status='draft' or published_at is not null), check(cover_url='' or length(cover_alt)>0)
);
create index projects_public_date on public.projects(published_at desc,slug) where status='published';
create index projects_service on public.projects(service_slug);

create table public.media_assets (
 id uuid primary key default gen_random_uuid(), storage_path text not null unique, mime_type text not null check(mime_type='image/webp'),
 size_bytes integer not null check(size_bytes between 1 and 5000000),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.post_media (
 id uuid primary key default gen_random_uuid(), post_id uuid not null references public.posts(id) on delete cascade,
 asset_id uuid not null references public.media_assets(id) on delete cascade,
 created_at timestamptz not null default now(), unique(post_id,asset_id)
);
create index post_media_asset on public.post_media(asset_id);
create table public.project_media (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
 image_url text not null, alt text not null check(length(alt) between 2 and 220),
 caption text not null default '', sort_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index project_media_sort on public.project_media(project_id,sort_order);
create table public.gallery_items (
 id uuid primary key default gen_random_uuid(), image_url text not null, alt text not null check(length(alt) between 2 and 220),
 caption text not null default '', sort_order integer not null default 0,
 status public.publication_status not null default 'draft', created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index gallery_public_sort on public.gallery_items(sort_order) where status='published';

create table public.feature_flags (
 key text primary key, enabled boolean not null default false, updated_at timestamptz not null default now()
);
insert into public.feature_flags (key,enabled) values ('comments',true),('newsletter',false),('accounts',false),('members',false),
 ('commerce',false),('payments',false),('ads',false),('i18n',false),('integrations',false),('monetization',false);
create table public.comments (
 id uuid primary key default gen_random_uuid(), post_id uuid not null references public.posts(id) on delete cascade,
 name text not null check(length(name) between 2 and 120), message text not null check(length(message) between 3 and 2500),
 status public.comment_status not null default 'pending', consent_at timestamptz not null, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index comments_post_created on public.comments(post_id,created_at);
create table public.contact_messages (
 id uuid primary key default gen_random_uuid(), name text not null, email text not null, subject text not null, message text not null,
 status public.contact_status not null default 'novo', consent_at timestamptz not null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.quote_requests (
 id uuid primary key default gen_random_uuid(), name text not null, email text not null, phone text not null, company text not null default '',
 city text not null, state text not null check(state in ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO')),
 service_slug text references public.services(slug) on update cascade on delete set null, description text not null,
 status public.contact_status not null default 'novo', consent_at timestamptz not null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index quote_requests_service on public.quote_requests(service_slug);
create index quote_status_date on public.quote_requests(status,created_at desc);
create index contact_status_date on public.contact_messages(status,created_at desc);
create table public.newsletter_subscribers (
 id uuid primary key default gen_random_uuid(), email text not null unique, cancel_token_hash text not null unique,
 consent_at timestamptz not null, created_at timestamptz not null default now()
);
create table public.audit_logs (
 id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null,
 entity text not null, record_id text, operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 created_at timestamptz not null default now()
);
create index audit_actor on public.audit_logs(actor_id);

create function app_private.touch() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now();return new;end $$;
create function app_private.audit_change() returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid(); payload jsonb;
begin
 if actor is null then return null; end if;
 payload := case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
 insert into public.audit_logs(actor_id,entity,record_id,operation) values (actor,tg_table_name,coalesce(payload->>'id',payload->>'key'),tg_op);
 return null;
end $$;
revoke all on function app_private.touch() from public;
revoke all on function app_private.audit_change() from public;

do $$
declare rel text;
begin
 foreach rel in array array['profiles','roles','site_settings','services','posts','post_media','comments','projects','project_media','gallery_items','contact_messages','quote_requests','newsletter_subscribers','media_assets','feature_flags','audit_logs'] loop
  execute format('alter table public.%I enable row level security',rel);
  execute format('revoke all on public.%I from anon, authenticated',rel);
  execute format('grant select,insert,update,delete on public.%I to service_role',rel);
 end loop;
 foreach rel in array array['site_settings','services','posts','post_media','comments','projects','project_media','gallery_items','contact_messages','quote_requests','newsletter_subscribers','media_assets','feature_flags'] loop
  execute format('grant select,insert,update,delete on public.%I to authenticated',rel);
  execute format('create policy admin_manage on public.%I for all to authenticated using ((select app_private.is_admin())) with check ((select app_private.is_admin()))',rel);
  execute format('create trigger record_admin_change after insert or update or delete on public.%I for each row execute function app_private.audit_change()',rel);
 end loop;
 foreach rel in array array['profiles','site_settings','services','posts','comments','projects','project_media','gallery_items','contact_messages','quote_requests','media_assets','feature_flags'] loop
  execute format('create trigger touch_row before update on public.%I for each row execute function app_private.touch()',rel);
 end loop;
end $$;

grant select on public.roles,public.audit_logs to authenticated;
create policy read_own_role on public.roles for select to authenticated using (user_id=(select auth.uid()));
create policy read_audit on public.audit_logs for select to authenticated using ((select app_private.is_admin()));
grant select,insert,update on public.profiles to authenticated;
create policy own_profile on public.profiles for all to authenticated
 using (id=(select auth.uid()) and (select app_private.is_admin())) with check(id=(select auth.uid()) and (select app_private.is_admin()));

grant select on public.site_settings,public.services,public.posts,public.projects,public.project_media,public.gallery_items,public.feature_flags to anon;
grant select (id,post_id,name,message,created_at) on public.comments to anon;
create policy public_settings on public.site_settings for select to anon using (true);
create policy public_service on public.services for select to anon using (status='published');
create policy public_post on public.posts for select to anon using (status='published' and published_at<=now());
create policy public_project on public.projects for select to anon using (status='published' and published_at<=now());
create policy public_media on public.project_media for select to anon using (exists(select 1 from public.projects where id=project_id));
create policy public_gallery on public.gallery_items for select to anon using (status='published');
create policy public_flags on public.feature_flags for select to anon using (key in ('comments','newsletter'));
create policy public_comment on public.comments for select to anon using (
 status='approved' and exists(select 1 from public.posts where id=post_id) and
 exists(select 1 from public.feature_flags where key='comments' and enabled)
);

create table app_private.form_rate_limits (
 fingerprint text not null, channel text not null, bucket timestamptz not null, hits smallint not null default 1,
 primary key(fingerprint,channel,bucket)
);
alter table app_private.form_rate_limits enable row level security;
create index form_rate_expiry on app_private.form_rate_limits(bucket);
create function public.take_submission_slot(fingerprint text,channel text) returns boolean
 language plpgsql security definer set search_path='' as $$
declare hits_now integer; window_start timestamptz := date_bin(interval '10 minutes',now(),timestamptz '2000-01-01 00:00:00+00');
begin
 if $1 !~ '^[0-9a-f]{64}$' or $2 not in ('quote','contact','comment','newsletter','login','recovery') then return false; end if;
 delete from app_private.form_rate_limits r where r.bucket < window_start-interval '1 day';
 insert into app_private.form_rate_limits(fingerprint,channel,bucket) values ($1,$2,window_start)
 on conflict on constraint form_rate_limits_pkey do update set hits=app_private.form_rate_limits.hits+1
 where app_private.form_rate_limits.hits<6 returning hits into hits_now;
 return coalesce(hits_now<=5,false);
end $$;
revoke all on function public.take_submission_slot(text,text) from public,anon,authenticated;
grant execute on function public.take_submission_slot(text,text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('editorial','editorial',false,5000000,array['image/webp']);
create policy editorial_admin on storage.objects for all to authenticated
 using (bucket_id='editorial' and (select app_private.is_admin()))
 with check(bucket_id='editorial' and (select app_private.is_admin()));

create function public.media_is_public(asset uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.site_settings where logo='/media/'||asset or portrait='/media/'||asset)
     or exists(select 1 from public.posts where cover_url='/media/'||asset or strpos(body,'src="/media/'||asset||'"')>0)
     or exists(select 1 from public.projects where cover_url='/media/'||asset or strpos(body,'src="/media/'||asset||'"')>0)
     or exists(select 1 from public.project_media where image_url='/media/'||asset)
     or exists(select 1 from public.gallery_items where image_url='/media/'||asset);
$$;
revoke all on function public.media_is_public(uuid) from public;
grant execute on function public.media_is_public(uuid) to anon;

insert into public.posts(slug,title,summary,body,status) values
 ('rascunho-licenciamento','Rascunho · Como se preparar para o licenciamento ambiental','Conteúdo pendente de revisão técnica.','<p>Roteiro editorial para revisão: documentos iniciais, escopo e dúvidas frequentes.</p>','draft'),
 ('rascunho-restauracao','Rascunho · Diagnóstico para restauração ambiental','Conteúdo pendente de revisão técnica.','<p>Roteiro editorial para revisão: histórico da área, observações de campo e acompanhamento.</p>','draft'),
 ('rascunho-car','Rascunho · Organização de documentos para o CAR','Conteúdo pendente de revisão técnica.','<p>Roteiro editorial para revisão: informações do imóvel e documentação disponível.</p>','draft');

insert into public.services (slug,title,icon,summary,purpose,audience,benefits,sort_order) values
('licenciamento-ambiental','Licenciamento ambiental','clipboard','Orientação técnica para planejar e instruir processos de licenciamento ambiental.','Identificar estudos e documentos pertinentes ao empreendimento e organizar as informações para avaliação do órgão responsável.','Proprietários rurais, empresas, indústrias, construtoras e empreendedores.',array['Clareza sobre os documentos necessários','Planejamento de etapas e prazos','Registro organizado das informações do empreendimento'],0),
('pericia-ambiental','Perícia ambiental','search','Análise técnica de aspectos ambientais para esclarecer fatos e caracterizar ocorrências.','Organizar evidências e avaliar condições ambientais relevantes ao objeto da análise.','Pessoas físicas, empresas, escritórios jurídicos e órgãos públicos.',array['Sistematização de evidências','Fundamentação das conclusões técnicas','Material de apoio à tomada de decisão'],1),
('auditoria-ambiental','Auditoria ambiental','shield','Avaliação de práticas e processos com referência à família de normas ISO 14000.','Mapear práticas de gestão ambiental, evidências e oportunidades de melhoria conforme o escopo acertado.','Indústrias, cooperativas e organizações com sistemas de gestão ambiental.',array['Identificação de pontos de melhoria','Organização das evidências de gestão','Apoio ao planejamento de ações corretivas'],2),
('restauracao-ambiental','Restauração ambiental','sprout','Projetos para restabelecer processos ecológicos em áreas alteradas.','Avaliar o contexto da área e propor estratégias de restauração e acompanhamento coerentes com seus objetivos.','Proprietários rurais, empresas, prefeituras e instituições.',array['Estratégias adequadas ao diagnóstico','Definição de indicadores de acompanhamento','Planejamento da implantação e manutenção'],3),
('laudos-tecnicos-ambientais','Laudos técnicos ambientais','file','Documentação técnica fundamentada em vistoria, análise e registro das condições ambientais.','Consolidar observações, métodos e resultados em um documento técnico adequado à necessidade apresentada.','Proprietários, condomínios, empreendimentos e instituições públicas.',array['Registro rastreável das observações','Comunicação clara dos resultados','Suporte para decisões e encaminhamentos'],4),
('paisagismo','Paisagismo','flower','Planejamento de áreas livres com atenção ao uso, à vegetação e à manutenção.','Organizar plantas e espaços de acordo com as condições do local e as necessidades de uso.','Proprietários, condomínios, construtoras e instituições.',array['Compatibilidade com as condições do local','Previsão de necessidades de manutenção','Melhor aproveitamento dos espaços'],5),
('urbanismo','Urbanismo','building','Apoio técnico ambiental para o planejamento e a qualificação de espaços urbanos.','Integrar aspectos ambientais ao diagnóstico e ao planejamento de áreas e intervenções urbanas.','Prefeituras, incorporadoras e equipes de planejamento.',array['Leitura integrada do espaço urbano','Identificação de condicionantes ambientais','Subsídios para priorizar intervenções'],6),
('arborizacao','Arborização','tree','Planejamento e avaliação técnica da vegetação arbórea em espaços urbanos e institucionais.','Analisar as condições de implantação e convivência da arborização com a infraestrutura e o uso do espaço.','Prefeituras, condomínios, empresas e proprietários urbanos.',array['Espécies e áreas de plantio avaliadas em conjunto','Planejamento de manejo','Identificação de interferências com infraestrutura'],7),
('prad','PRAD','mountain','Plano de Recuperação de Áreas Degradadas com diagnóstico e medidas de recuperação.','Estruturar ações de recuperação com etapas, métodos e acompanhamento alinhados às condições e aos objetivos da área.','Proprietários rurais, empreendimentos e órgãos públicos.',array['Planejamento das etapas de recuperação','Indicadores para acompanhar a evolução','Organização das informações técnicas'],8),
('car','Cadastro Ambiental Rural','map','Apoio técnico na organização das informações ambientais do imóvel rural para o CAR.','Analisar documentos e informações espaciais que auxiliam o cadastro ou a revisão dos dados do imóvel.','Produtores rurais, proprietários e possuidores de imóveis rurais.',array['Organização da documentação do imóvel','Revisão das informações espaciais','Identificação de dados que precisam ser complementados'],9);
