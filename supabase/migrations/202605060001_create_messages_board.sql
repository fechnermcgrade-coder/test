create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  nickname varchar(16) not null,
  content varchar(160) not null,
  created_at timestamptz not null default now(),
  constraint messages_nickname_not_blank check (char_length(btrim(nickname)) between 1 and 16),
  constraint messages_content_not_blank check (char_length(btrim(content)) between 1 and 160)
);

alter table public.messages enable row level security;

create index if not exists messages_created_at_desc_idx
  on public.messages (created_at desc);

insert into public.messages (nickname, content, created_at)
values
  ('晴天同学', '今天把房间整理好了，连阳光都像被擦亮了一点。希望路过这里的人也有好心情。', '2026-05-06 09:30:00+08'),
  ('南风', '刚学会做一个纯前端小页面，虽然简单，但完成的那一刻真的很开心。', '2026-05-05 20:18:00+08'),
  ('糖果盒', '愿每一条留言都像一张小纸条，轻轻放下，也被温柔看见。', '2026-05-04 16:42:00+08')
on conflict do nothing;
