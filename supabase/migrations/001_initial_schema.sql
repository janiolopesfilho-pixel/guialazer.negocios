-- ============================================================================
-- Guiar Lazer e Negócios — Script SQL completo para Supabase (PostgreSQL)
-- Cole no SQL Editor do Supabase e clique em RUN.
-- Seguro para executar mais de uma vez (idempotente).
--
-- IMPORTANTE DE SEGURANÇA:
-- Em Authentication -> Sign In / Providers (Email) no Supabase Dashboard,
-- desative "Allow new users to sign up" (cadastro público) e cadastre
-- manualmente apenas os usuários autorizados em Authentication -> Users.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabela de categorias
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "Categorias visiveis publicamente" on public.categories;
drop policy if exists "Apenas admins gerenciam categorias" on public.categories;
drop policy if exists "Usuarios cadastrados gerenciam categorias" on public.categories;

create policy "Categorias visiveis publicamente"
  on public.categories
  for select
  using (true);

create policy "Usuarios cadastrados gerenciam categorias"
  on public.categories
  for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- 2. Tabela principal de anunciantes (Reels e Imagens da Galeria)
create table if not exists public.advertisers (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  kind text not null check (kind in ('reel', 'photo')),
  name text not null check (char_length(trim(name)) between 1 and 80),
  category text not null check (char_length(trim(category)) between 1 and 48),
  tagline text not null check (char_length(trim(tagline)) between 1 and 160),
  whatsapp text not null default '' check (char_length(whatsapp) <= 20),
  instagram text not null default '' check (char_length(instagram) <= 60),
  address text not null default '' check (char_length(address) <= 200),
  -- Campos para Reels (vídeo)
  video_url text,
  poster_url text,
  -- Campos para Galeria (imagem)
  image_url text,
  pexels_photo_id integer,
  alt_text text check (alt_text is null or char_length(alt_text) <= 160),
  aspect_ratio text not null default '4 / 5' check (aspect_ratio in ('4 / 5', '3 / 4', '1 / 1', '9 / 16')),
  -- Controle editorial
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_advertisers_kind_active
  on public.advertisers (kind, is_active, sort_order);

create index if not exists idx_advertisers_category
  on public.advertisers (category);

-- Trigger de atualização automática de updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_advertisers_updated_at on public.advertisers;
create trigger trg_advertisers_updated_at
  before update on public.advertisers
  for each row
  execute function public.handle_updated_at();

-- Políticas RLS: visitantes veem apenas ativos; TODOS os usuários autenticados podem adicionar, editar e remover
alter table public.advertisers enable row level security;

drop policy if exists "Anunciantes ativos sao publicos" on public.advertisers;
drop policy if exists "Apenas admins criam anunciantes" on public.advertisers;
drop policy if exists "Apenas admins editam anunciantes" on public.advertisers;
drop policy if exists "Apenas admins removem anunciantes" on public.advertisers;
drop policy if exists "Usuarios cadastrados veem todos anunciantes" on public.advertisers;
drop policy if exists "Usuarios cadastrados criam anunciantes" on public.advertisers;
drop policy if exists "Usuarios cadastrados editam anunciantes" on public.advertisers;
drop policy if exists "Usuarios cadastrados removem anunciantes" on public.advertisers;

create policy "Anunciantes ativos sao publicos"
  on public.advertisers
  for select
  using (is_active = true or auth.uid() is not null);

create policy "Usuarios cadastrados criam anunciantes"
  on public.advertisers
  for insert
  to authenticated
  with check (auth.uid() is not null);

create policy "Usuarios cadastrados editam anunciantes"
  on public.advertisers
  for update
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "Usuarios cadastrados removem anunciantes"
  on public.advertisers
  for delete
  to authenticated
  using (auth.uid() is not null);

-- 3. Bucket de Storage para upload direto de imagens e vídeos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do nothing;

drop policy if exists "Midias publicas para leitura" on storage.objects;
drop policy if exists "Apenas admins enviam midias" on storage.objects;
drop policy if exists "Apenas admins atualizam midias" on storage.objects;
drop policy if exists "Apenas admins removem midias" on storage.objects;
drop policy if exists "Usuarios cadastrados enviam midias" on storage.objects;
drop policy if exists "Usuarios cadastrados atualizam midias" on storage.objects;
drop policy if exists "Usuarios cadastrados removem midias" on storage.objects;

create policy "Midias publicas para leitura"
  on storage.objects
  for select
  using (bucket_id = 'media');

create policy "Usuarios cadastrados enviam midias"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and auth.uid() is not null);

create policy "Usuarios cadastrados atualizam midias"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and auth.uid() is not null)
  with check (bucket_id = 'media' and auth.uid() is not null);

create policy "Usuarios cadastrados removem midias"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and auth.uid() is not null);

-- 4. Seed inicial de anunciantes (idempotente)
insert into public.advertisers (
  external_id, kind, name, category, tagline, whatsapp, instagram, address,
  video_url, poster_url, image_url, pexels_photo_id, alt_text, aspect_ratio, sort_order
)
values
  ('r1', 'reel', 'Doce Vidraça', 'Confeitaria', 'Doces artesanais feitos todo dia.', '5511999990001', 'docevidraca', 'Rua Augusta, 1200, São Paulo',
   'https://videos.pexels.com/video-files/13736641/13736641-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/13736641/adult-baking-business-chef-13736641.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 1),
  ('r2', 'reel', 'Grão Dourado', 'Cafeteria & brunch', 'Grãos selecionados, extração perfeita.', '5511999990002', 'graodourado.cafe', 'Rua dos Pinheiros, 450, São Paulo',
   'https://videos.pexels.com/video-files/13737108/13737108-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/13737108/adult-apron-baker-bakery-13737108.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 2),
  ('r3', 'reel', 'Sol & Farinha', 'Padaria', 'Pão quente saindo do forno.', '5511999990003', 'solefarinha', 'Alameda Santos, 800, São Paulo',
   'https://videos.pexels.com/video-files/6202079/6202079-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/6202079/pexels-photo-6202079.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 3),
  ('r4', 'reel', 'Casa Caneca', 'Presentes & design', 'Peças autorais para presentear.', '5511999990004', 'casacaneca', 'Rua Oscar Freire, 300, São Paulo',
   'https://videos.pexels.com/video-files/7308223/7308223-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/7308223/adult-advertising-art-branding-7308223.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 4),
  ('r5', 'reel', 'Balcão 21', 'Cafeteria & brunch', 'Seu café da manhã, sem pressa.', '5511999990005', 'balcao21', 'Rua Harmonia, 21, São Paulo',
   'https://videos.pexels.com/video-files/9046254/9046254-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/9046254/adult-apron-architecture-chair-9046254.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 5),
  ('r6', 'reel', 'Flor de Esquina', 'Floricultura', 'Buquês que contam histórias.', '5511999990006', 'flordeesquina', 'Rua Cardeal Arcoverde, 90, São Paulo',
   'https://videos.pexels.com/video-files/5404958/5404958-sd_540_960_25fps.mp4',
   'https://images.pexels.com/videos/5404958/pexels-photo-5404958.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 6),
  ('r7', 'reel', 'Empório Aberto', 'Empório local', 'Do produtor para a sua mesa.', '5511999990007', 'emporioaberto', 'Rua Teodoro Sampaio, 1500, São Paulo',
   'https://videos.pexels.com/video-files/6201679/6201679-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/6201679/pexels-photo-6201679.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 7),
  ('r8', 'reel', 'Café Avental', 'Cafeteria & brunch', 'Brunch artesanal aos finais de semana.', '5511999990008', 'cafeavental', 'Rua Fradique Coutinho, 700, São Paulo',
   'https://videos.pexels.com/video-files/13737127/13737127-sd_540_960_24fps.mp4',
   'https://images.pexels.com/videos/13737127/adult-apron-child-coffee-13737127.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640',
   null, null, null, '9 / 16', 8),
  ('p1', 'photo', 'Forno de Lenha', 'Padaria', 'Fermentação natural desde 2012.', '5511999991001', 'fornodelenha', 'Rua Mourato Coelho, 120, São Paulo',
   null, null, null, 38959004, 'Vitrine de padaria artesanal com pães frescos', '4 / 5', 9),
  ('p2', 'photo', 'Ateliê Flora Viva', 'Floricultura', 'Arranjos sazonais e assinaturas.', '5511999991002', 'floraviva.atelie', 'Rua Wisard, 88, São Paulo',
   null, null, null, 21835295, 'Interior aconchegante de floricultura', '1 / 1', 10),
  ('p3', 'photo', 'Barro & Mão', 'Cerâmica & ateliê', 'Peças únicas, modeladas à mão.', '5511999991003', 'barroemao', 'Rua Aspicuelta, 410, São Paulo',
   null, null, null, 6611418, 'Xícaras e tigelas de cerâmica em prateleiras de madeira', '3 / 4', 11),
  ('p4', 'photo', 'Prana Pilates', 'Bem-estar & pilates', 'Aulas reduzidas, atenção total.', '5511999991004', 'pranapilates', 'Alameda Lorena, 1050, São Paulo',
   null, null, null, 37573625, 'Estúdio de pilates iluminado por luz natural', '4 / 5', 12),
  ('p5', 'photo', 'Navalha Fina', 'Barbearia', 'Corte clássico, atendimento exclusivo.', '5511999991005', 'navalhafina', 'Rua Bela Cintra, 640, São Paulo',
   null, null, null, 4969864, 'Produtos de barbearia vintage sobre mesa de madeira', '3 / 4', 13),
  ('p6', 'photo', 'Livraria Entrelinhas', 'Livraria & vinil', 'Curadoria e café na mesma casa.', '5511999991006', 'livrariaentrelinhas', 'Rua Frei Caneca, 569, São Paulo',
   null, null, null, 34149049, 'Livraria aconchegante com prateleiras iluminadas', '1 / 1', 14),
  ('p7', 'photo', 'Noite em Flor', 'Floricultura', 'Aberto até as 22h, todos os dias.', '5511999991007', 'noiteemflor', 'Rua Joaquim Floriano, 233, São Paulo',
   null, null, null, 18393677, 'Vitrine de floricultura iluminada à noite', '3 / 4', 15),
  ('p8', 'photo', 'Oficina do Barro', 'Cerâmica & ateliê', 'Workshops de cerâmica para iniciantes.', '5511999991008', 'oficinadobarro', 'Rua Gomes de Carvalho, 77, São Paulo',
   null, null, null, 29286722, 'Peças de cerâmica rústica em estante', '4 / 5', 16),
  ('p9', 'photo', 'Cadeira Cinco', 'Barbearia', 'Tradição e conforto em cada detalhe.', '5511999991009', 'cadeiracinco', 'Rua Cônego Eugênio Leite, 90, São Paulo',
   null, null, null, 12505400, 'Cadeira de barbeiro clássica em barbearia retrô', '1 / 1', 17),
  ('p10', 'photo', 'Linha Pilates', 'Bem-estar & pilates', 'Equipamentos completos e turmas pequenas.', '5511999991010', 'linhapilates', 'Rua Cerro Corá, 1200, São Paulo',
   null, null, null, 25599827, 'Sala branca de pilates com torre e equipamentos', '3 / 4', 18),
  ('p11', 'photo', 'Sebo Aurora', 'Livraria & vinil', 'Raridades e leituras do dia a dia.', '5511999991011', 'seboaurora', 'Rua Barão de Itapetininga, 255, São Paulo',
   null, null, null, 32517434, 'Livraria com estantes variadas e iluminação quente', '4 / 5', 19),
  ('p12', 'photo', 'Janela de Rosas', 'Floricultura', 'Flores frescas direto do produtor.', '5511999991012', 'janeladerosas', 'Rua Amauri, 330, São Paulo',
   null, null, null, 31765826, 'Arranjo floral na vitrine rústica de uma loja', '1 / 1', 20)
on conflict (external_id) do nothing;

-- 5. Habilita atualização em tempo real na página inicial
do $$
begin
  alter publication supabase_realtime add table public.advertisers;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
