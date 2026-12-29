-- 워크북 사이트 챗봇의 설정과 사용량. 브라우저에서 직접 읽을 수 없고 답변 서버(workbook-qna)만 씁니다.
create schema if not exists qna;
revoke all on schema qna from public, anon, authenticated;
create table qna.config (k text primary key, v text not null);
create table qna.sites (
  site text primary key,
  enabled boolean not null default true,
  model text not null default 'claude-sonnet-5-6',
  per_visitor int not null default 30 check (per_visitor between 1 and 1000),
  per_day int not null default 300 check (per_day between 1 and 10000),
  key_secret uuid,            -- vault.secrets 의 id. 키 원문은 이 표에 두지 않습니다
  key_hint text,
  key_set_at timestamptz,
  last_error text,
  last_error_at timestamptz,
  updated_at timestamptz not null default now()
);
create table qna.daily (
  site text not null, day date not null,
  questions int not null default 0, tokens_in bigint not null default 0, tokens_out bigint not null default 0, cost_usd numeric(12,6) not null default 0,
  primary key (site, day)
);
create table qna.visits (site text not null, day date not null, visitor text not null, n int not null default 0, primary key (site, day, visitor));
alter table qna.config enable row level security;
alter table qna.sites enable row level security;
alter table qna.daily enable row level security;
alter table qna.visits enable row level security;
