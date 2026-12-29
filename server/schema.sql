create table if not exists users(id serial primary key,email text unique not null,senha text not null,inicio date not null default current_date);
create table if not exists cofres(id serial primary key,user_id int not null references users,nome text not null,descricao text,meta numeric(14,2) not null check(meta>0),criado date not null default current_date,arquivado boolean not null default false);
create table if not exists movs(id serial primary key,user_id int not null references users,cofre_id int not null references cofres,destino_id int references cofres,tipo text not null check(tipo in('deposito','retirada','transferencia')),valor numeric(14,2) not null check(valor>0),data date not null,dia int check(dia between 1 and 365),obs text);
create table if not exists taxas(data date primary key,anual numeric(7,4) not null,fonte text not null);
alter table movs add column if not exists criado_em timestamptz;
alter table movs alter column criado_em set default now();
alter table taxas add column if not exists em timestamptz default now();
create table if not exists taxas_usuario(user_id int not null references users,data date not null,anual numeric(7,4),em timestamptz not null default now(),primary key(user_id,data));
alter table users add column if not exists nome text;
