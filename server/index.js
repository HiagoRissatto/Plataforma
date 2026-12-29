import express from 'express'; import pg from 'pg'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken';
import cookie from 'cookie-parser'; import limit from 'express-rate-limit'; import fs from 'node:fs';
import { indice, resumo } from './calc.js';
pg.types.setTypeParser(1082, v => v);
const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env;
if (!JWT_SECRET) throw Error('Defina JWT_SECRET no .env');
const db = new pg.Pool({ connectionString: DATABASE_URL });
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const ensure = (ok, msg) => { if (!ok) throw Object.assign(Error(msg), { status: 400 }); };
const data = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && d >= '2000-01-01' && d <= hoje();
async function atualizarCDI() {
  try {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(5000) });
    const [x] = await r.json(); const [d, m, a] = x.data.split('/');
    await db.query("insert into taxas(data,anual,fonte) values($1,$2,'Banco Central (SGS 4389)') on conflict(data) do nothing", [`${a}-${m}-${d}`, x.valor]);
  } catch { console.warn('CDI indisponível; mantendo a última taxa'); }
}
// Prepara o banco na primeira requisição e busca o CDI no máximo a cada 6 h (serve para servidor e Vercel).
let pronto, ultimoCDI = 0;
async function preparar() {
  pronto ??= db.query(fs.readFileSync(new URL('schema.sql', import.meta.url), 'utf8')).catch(e => { pronto = undefined; throw e; });
  await pronto;
  if (Date.now() - ultimoCDI > 6 * 3600e3) { ultimoCDI = Date.now(); await atualizarCDI(); }
}
const app = express(); app.set('trust proxy', 1); app.use(express.json({ limit: '20kb' }), cookie());
app.use('/api', (q, s, n) => preparar().then(() => n(), n));
const rota = (m, p, f) => app[m]('/api' + p, async (q, s, n) => { try { s.json(await f(q, s) ?? { ok: true }); } catch (e) { n(e); } });
app.use('/api/auth', limit({ windowMs: 15 * 60e3, limit: 30 }));
rota('post', '/auth/:acao', async (q, s) => {
  const { email, senha } = q.body, nome = String(q.body.nome ?? '').trim().slice(0, 40);
  ensure(/.+@.+\..+/.test(email) && typeof senha === 'string' && senha.length >= 8, 'E-mail válido e senha de 8+ caracteres');
  const e = email.toLowerCase();
  if (q.params.acao === 'criar') {
    ensure(nome, 'Informe seu nome de exibição');
    const r = await db.query('insert into users(email,senha,nome) values($1,$2,$3) on conflict do nothing returning id', [e, await bcrypt.hash(senha, 12), nome]);
    ensure(r.rowCount, 'E-mail já cadastrado');
    await db.query("insert into cofres(user_id,nome,meta) values($1,'Desafio dos 365 dias',66795)", [r.rows[0].id]);
  }
  const u = (await db.query('select * from users where email=$1', [e])).rows[0];
  ensure(u && await bcrypt.compare(senha, u.senha), 'E-mail ou senha incorretos');
  s.cookie('t', jwt.sign({ id: u.id, v: u.versao }, JWT_SECRET, { expiresIn: '7d' }), { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 6048e5 });
});
rota('post', '/sair', (q, s) => { s.clearCookie('t'); });
app.use('/api', async (q, s, n) => {
  const negar = () => s.status(401).json({ erro: 'Entre na sua conta' });
  let t; try { t = jwt.verify(q.cookies.t, JWT_SECRET); } catch { return negar(); }
  try {
    const u = (await db.query('select id,admin,versao from users where id=$1', [t.id])).rows[0];
    if (!u || u.versao !== (t.v ?? 0)) return negar();
    q.uid = u.id; q.admin = u.admin; n();
  } catch (e) { n(e); }
});
async function ler(c, uid) {
  const q = async (s, p = []) => (await c.query(s, p)).rows;
  const [u] = await q('select inicio,nome,avatar,admin from users where id=$1', [uid]);
  const cofres = await q('select * from cofres where user_id=$1 order by id', [uid]);
  const movs = await q('select * from movs where user_id=$1 order by data,id', [uid]);
  const linhas = [...await q('select * from taxas'), ...await q("select *,'Informada por você' fonte, true meu from taxas_usuario where user_id=$1", [uid])]
    .sort((a, b) => a.data.localeCompare(b.data) || (a.meu ? 1 : -1));
  let manual = null, auto = null; const taxas = [];
  for (const t of linhas) {
    if (t.meu) manual = t.anual === null ? null : t; else auto = t;
    const v = manual ?? auto; if (v) taxas.push({ data: t.data, anual: +v.anual, fonte: v.fonte, em: v.em, manual: !!manual });
  }
  const h = hoje(), idx = indice(taxas, movs[0]?.data ?? h, h), r = resumo(movs, idx, h);
  const datas = [...new Set([...movs.map(m => m.data.slice(0, 7)), h.slice(0, 7)])];
  const evolucao = datas.map(mes => {
    const d = [...idx.keys()].filter(k => k.startsWith(mes)).at(-1) ?? h, x = Object.values(resumo(movs, idx, d));
    return { mes, principal: x.reduce((s, c) => s + c.principal, 0), saldo: x.reduce((s, c) => s + c.saldo, 0),
      depositos: movs.filter(m => m.tipo === 'deposito' && m.data.startsWith(mes)).reduce((s, m) => s + +m.valor, 0) };
  });
  const metas = await q('select * from metas where user_id=$1 order by id', [uid]);
  return { id: uid, avatar: u.avatar, metas, admin: u.admin, nome: u.nome, hoje: h, inicio: u.inicio, taxa: taxas.at(-1) ?? null, movs, evolucao, cofres: cofres.map(c => ({ ...c, ...(r[c.id] ?? { depositado: 0, principal: 0, bruto: 0, impostos: 0, liquido: 0, saldo: 0 }) })) };
}
rota('get', '/dados', async q => { await db.query('update users set ultimo_acesso=now() where id=$1', [q.uid]); return ler(db, q.uid); });
rota('post', '/perfil/avatar', async q => {
  const a = q.body.avatar;
  ensure(a === null || (typeof a === 'string' && a.length < 18000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a)), 'Imagem inválida');
  await db.query('update users set avatar=$1 where id=$2', [a, q.uid]);
});
app.use('/api/perfil/senha', limit({ windowMs: 15 * 60e3, limit: 10 }));
rota('post', '/perfil/senha', async (q, s) => {
  const { atual, nova } = q.body;
  ensure(typeof nova === 'string' && nova.length >= 8, 'A nova senha precisa de 8+ caracteres');
  const u = (await db.query('select senha from users where id=$1', [q.uid])).rows[0];
  ensure(await bcrypt.compare(String(atual), u.senha), 'Senha atual incorreta');
  const v = (await db.query('update users set senha=$1, versao=versao+1 where id=$2 returning versao', [await bcrypt.hash(nova, 12), q.uid])).rows[0].versao;
  s.cookie('t', jwt.sign({ id: q.uid, v }, JWT_SECRET, { expiresIn: '7d' }), { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 6048e5 });
});
app.use('/api/admin', (q, s, n) => q.admin ? n() : s.status(403).json({ erro: 'Acesso restrito ao administrador' }));
rota('get', '/admin/contas', async () => (await db.query('select id,nome,email,admin,criado_em,ultimo_acesso,(select count(*)::int from movs where user_id=users.id) movs from users order by id')).rows);
rota('delete', '/admin/contas/:id', async q => {
  const c = await db.connect();
  try {
    await c.query('begin');
    const id = +q.params.id;
    ensure((await c.query('select 1 from users where id=$1 and not admin for update', [id])).rowCount, 'Conta não encontrada ou é de administrador');
    for (const t of ['metas', 'movs', 'taxas_usuario', 'cofres']) await c.query(`delete from ${t} where user_id=$1`, [id]);
    await c.query('delete from users where id=$1', [id]);
    await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
});
// Toda escrita é transacional e revalida o histórico inteiro antes do commit.
async function tx(uid, f) {
  const c = await db.connect();
  try {
    await c.query('begin'); await c.query('select 1 from users where id=$1 for update', [uid]);
    await f(c); await ler(c, uid).catch(e => { throw Object.assign(e, { status: 400 }); }); await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
const ativo = async (c, id, uid) => ensure((await c.query('select 1 from cofres where id=$1 and user_id=$2 and not arquivado', [id, uid])).rowCount, 'Cofrinho inválido');
rota('post', '/cofres/:id?', q => tx(q.uid, async c => {
  const { nome, descricao = '', meta } = q.body, v = [String(nome ?? '').trim().slice(0, 60), String(descricao ?? '').slice(0, 200), Number(meta)];
  ensure(v[0] && v[2] > 0 && v[2] < 1e10, 'Informe nome e meta');
  if (q.params.id) return c.query('update cofres set nome=$1,descricao=$2,meta=$3 where id=$4 and user_id=$5', [...v, +q.params.id, q.uid]);
  ensure((await c.query('select 1 from cofres where user_id=$1 and not arquivado', [q.uid])).rowCount < 2, 'Máximo de dois cofrinhos');
  await c.query('insert into cofres(nome,descricao,meta,user_id) values($1,$2,$3,$4)', [...v, q.uid]);
}));
rota('delete', '/cofres/:id', q => tx(q.uid, async c => {
  const x = (await ler(c, q.uid)).cofres.find(k => k.id === +q.params.id);
  ensure(x && x.saldo < .01, 'Transfira ou retire o saldo antes de excluir');
  await c.query('update cofres set arquivado=true where id=$1', [x.id]);
}));
rota('post', '/movs/:id?', q => tx(q.uid, async c => {
  const b = { ...q.body, data: q.body.data || hoje() }, v = Math.round(Number(b.valor) * 100) / 100, tr = b.tipo === 'transferencia';
  ensure(['deposito', 'retirada', 'transferencia'].includes(b.tipo) && v > 0 && v < 1e10 && data(b.data), 'Confira tipo, valor e data (não pode ser futura)');
  await ativo(c, +b.cofre_id, q.uid);
  if (tr) { ensure(+b.destino_id !== +b.cofre_id, 'Escolha outro destino'); await ativo(c, +b.destino_id, q.uid); }
  const dia = b.tipo === 'deposito' && b.dia ? +b.dia : null;
  ensure(dia === null || (Number.isInteger(dia) && dia >= 1 && dia <= 365), 'Dia deve ser de 1 a 365');
  const p = [+b.cofre_id, tr ? +b.destino_id : null, b.tipo, v, b.data, dia, String(b.obs ?? '').slice(0, 200), q.uid];
  if (q.params.id) await c.query('update movs set cofre_id=$1,destino_id=$2,tipo=$3,valor=$4,data=$5,dia=$6,obs=$7 where user_id=$8 and id=$9', [...p, +q.params.id]);
  else await c.query('insert into movs(cofre_id,destino_id,tipo,valor,data,dia,obs,user_id) values($1,$2,$3,$4,$5,$6,$7,$8)', p);
}));
rota('delete', '/movs/:id', q => tx(q.uid, c => c.query('delete from movs where id=$1 and user_id=$2', [+q.params.id, q.uid])));
rota('post', '/taxa', async q => {
  const v = q.body.anual === null ? null : Number(q.body.anual);
  ensure(v === null || (v > 0 && v < 100), 'Informe uma taxa anual entre 0 e 100');
  if (v === null) await atualizarCDI();
  await db.query('insert into taxas_usuario(user_id,data,anual) values($1,$2,$3) on conflict(user_id,data) do update set anual=$3, em=now()', [q.uid, hoje(), v]);
});
rota('post', '/nome', async q => { const n = String(q.body.nome ?? '').trim().slice(0, 40); ensure(n, 'Informe um nome'); await db.query('update users set nome=$1 where id=$2', [n, q.uid]); });
rota('post', '/metas/:id?', async q => {
  const b = q.body, nome = String(b.nome ?? '').trim().slice(0, 60), valor = Number(b.valor), cofre = b.cofre_id ? +b.cofre_id : null;
  ensure(nome && valor > 0 && valor < 1e10, 'Informe nome e valor');
  ensure(!b.prazo || (/^\d{4}-\d\d-\d\d$/.test(b.prazo) && !isNaN(Date.parse(b.prazo))), 'Prazo inválido');
  if (cofre) await ativo(db, cofre, q.uid);
  const p = [nome, valor, b.prazo || null, String(b.icone || '🎯').slice(0, 8), cofre, q.uid];
  if (q.params.id) await db.query('update metas set nome=$1,valor=$2,prazo=$3,icone=$4,cofre_id=$5 where user_id=$6 and id=$7', [...p, +q.params.id]);
  else await db.query('insert into metas(nome,valor,prazo,icone,cofre_id,user_id) values($1,$2,$3,$4,$5,$6)', p);
});
rota('delete', '/metas/:id', async q => { await db.query('delete from metas where id=$1 and user_id=$2', [+q.params.id, q.uid]); });
rota('post', '/inicio', async q => { ensure(data(q.body.inicio), 'Data inválida'); await db.query('update users set inicio=$1 where id=$2', [q.body.inicio, q.uid]); });
app.use(express.static('web/dist'));
app.use((e, q, s, n) => { if (!e.status) console.error(e); s.status(e.status || 500).json({ erro: e.status ? e.message : 'Erro no servidor' }); });
if (!process.env.VERCEL) app.listen(PORT, () => console.log('http://localhost:' + PORT));
export default app;
import express from 'express'; import pg from 'pg'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken';
import cookie from 'cookie-parser'; import limit from 'express-rate-limit'; import fs from 'node:fs';
import { indice, resumo } from './calc.js';
pg.types.setTypeParser(1082, v => v);
const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env;
if (!JWT_SECRET) throw Error('Defina JWT_SECRET no .env');
const db = new pg.Pool({ connectionString: DATABASE_URL });
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const ensure = (ok, msg) => { if (!ok) throw Object.assign(Error(msg), { status: 400 }); };
const data = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && d >= '2000-01-01' && d <= hoje();
async function atualizarCDI() {
  try {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(5000) });
    const [x] = await r.json(); const [d, m, a] = x.data.split('/');
    await db.query("insert into taxas(data,anual,fonte) values($1,$2,'Banco Central (SGS 4389)') on conflict(data) do nothing", [`${a}-${m}-${d}`, x.valor]);
  } catch { console.warn('CDI indisponível; mantendo a última taxa'); }
}
// Prepara o banco na primeira requisição e busca o CDI no máximo a cada 6 h (serve para servidor e Vercel).
let pronto, ultimoCDI = 0;
async function preparar() {
  pronto ??= db.query(fs.readFileSync(new URL('schema.sql', import.meta.url), 'utf8')).catch(e => { pronto = undefined; throw e; });
  await pronto;
  if (Date.now() - ultimoCDI > 6 * 3600e3) { ultimoCDI = Date.now(); await atualizarCDI(); }
}
const app = express(); app.set('trust proxy', 1); app.use(express.json({ limit: '20kb' }), cookie());
app.use('/api', (q, s, n) => preparar().then(() => n(), n));
const rota = (m, p, f) => app[m]('/api' + p, async (q, s, n) => { try { s.json(await f(q, s) ?? { ok: true }); } catch (e) { n(e); } });
app.use('/api/auth', limit({ windowMs: 15 * 60e3, limit: 30 }));
rota('post', '/auth/:acao', async (q, s) => {
  const { email, senha } = q.body, nome = String(q.body.nome ?? '').trim().slice(0, 40);
  ensure(/.+@.+\..+/.test(email) && typeof senha === 'string' && senha.length >= 8, 'E-mail válido e senha de 8+ caracteres');
  const e = email.toLowerCase();
  if (q.params.acao === 'criar') {
    ensure(nome, 'Informe seu nome de exibição');
    const r = await db.query('insert into users(email,senha,nome) values($1,$2,$3) on conflict do nothing returning id', [e, await bcrypt.hash(senha, 12), nome]);
    ensure(r.rowCount, 'E-mail já cadastrado');
    await db.query("insert into cofres(user_id,nome,meta) values($1,'Desafio dos 365 dias',66795)", [r.rows[0].id]);
  }
  const u = (await db.query('select * from users where email=$1', [e])).rows[0];
  ensure(u && await bcrypt.compare(senha, u.senha), 'E-mail ou senha incorretos');
  s.cookie('t', jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '7d' }), { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 6048e5 });
});
rota('post', '/sair', (q, s) => { s.clearCookie('t'); });
app.use('/api', (q, s, n) => { try { q.uid = jwt.verify(q.cookies.t, JWT_SECRET).id; n(); } catch { s.status(401).json({ erro: 'Entre na sua conta' }); } });
async function ler(c, uid) {
  const q = async (s, p = []) => (await c.query(s, p)).rows;
  const [u] = await q('select inicio,nome from users where id=$1', [uid]);
  const cofres = await q('select * from cofres where user_id=$1 order by id', [uid]);
  const movs = await q('select * from movs where user_id=$1 order by data,id', [uid]);
  const linhas = [...await q('select * from taxas'), ...await q("select *,'Informada por você' fonte, true meu from taxas_usuario where user_id=$1", [uid])]
    .sort((a, b) => a.data.localeCompare(b.data) || (a.meu ? 1 : -1));
  let manual = null, auto = null; const taxas = [];
  for (const t of linhas) {
    if (t.meu) manual = t.anual === null ? null : t; else auto = t;
    const v = manual ?? auto; if (v) taxas.push({ data: t.data, anual: +v.anual, fonte: v.fonte, em: v.em, manual: !!manual });
  }
  const h = hoje(), idx = indice(taxas, movs[0]?.data ?? h, h), r = resumo(movs, idx, h);
  const datas = [...new Set([...movs.map(m => m.data.slice(0, 7)), h.slice(0, 7)])];
  const evolucao = datas.map(mes => {
    const d = [...idx.keys()].filter(k => k.startsWith(mes)).at(-1) ?? h, x = Object.values(resumo(movs, idx, d));
    return { mes, principal: x.reduce((s, c) => s + c.principal, 0), saldo: x.reduce((s, c) => s + c.saldo, 0),
      depositos: movs.filter(m => m.tipo === 'deposito' && m.data.startsWith(mes)).reduce((s, m) => s + +m.valor, 0) };
  });
  const metas = await q('select * from metas where user_id=$1 order by id', [uid]);
  return { metas, nome: u.nome, hoje: h, inicio: u.inicio, taxa: taxas.at(-1) ?? null, movs, evolucao, cofres: cofres.map(c => ({ ...c, ...(r[c.id] ?? { depositado: 0, principal: 0, bruto: 0, impostos: 0, liquido: 0, saldo: 0 }) })) };
}
rota('get', '/dados', q => ler(db, q.uid));
// Toda escrita é transacional e revalida o histórico inteiro antes do commit.
async function tx(uid, f) {
  const c = await db.connect();
  try {
    await c.query('begin'); await c.query('select 1 from users where id=$1 for update', [uid]);
    await f(c); await ler(c, uid).catch(e => { throw Object.assign(e, { status: 400 }); }); await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
const ativo = async (c, id, uid) => ensure((await c.query('select 1 from cofres where id=$1 and user_id=$2 and not arquivado', [id, uid])).rowCount, 'Cofrinho inválido');
rota('post', '/cofres/:id?', q => tx(q.uid, async c => {
  const { nome, descricao = '', meta } = q.body, v = [String(nome ?? '').trim().slice(0, 60), String(descricao ?? '').slice(0, 200), Number(meta)];
  ensure(v[0] && v[2] > 0 && v[2] < 1e10, 'Informe nome e meta');
  if (q.params.id) return c.query('update cofres set nome=$1,descricao=$2,meta=$3 where id=$4 and user_id=$5', [...v, +q.params.id, q.uid]);
  ensure((await c.query('select 1 from cofres where user_id=$1 and not arquivado', [q.uid])).rowCount < 2, 'Máximo de dois cofrinhos');
  await c.query('insert into cofres(nome,descricao,meta,user_id) values($1,$2,$3,$4)', [...v, q.uid]);
}));
rota('delete', '/cofres/:id', q => tx(q.uid, async c => {
  const x = (await ler(c, q.uid)).cofres.find(k => k.id === +q.params.id);
  ensure(x && x.saldo < .01, 'Transfira ou retire o saldo antes de excluir');
  await c.query('update cofres set arquivado=true where id=$1', [x.id]);
}));
rota('post', '/movs/:id?', q => tx(q.uid, async c => {
  const b = { ...q.body, data: q.body.data || hoje() }, v = Math.round(Number(b.valor) * 100) / 100, tr = b.tipo === 'transferencia';
  ensure(['deposito', 'retirada', 'transferencia'].includes(b.tipo) && v > 0 && v < 1e10 && data(b.data), 'Confira tipo, valor e data (não pode ser futura)');
  await ativo(c, +b.cofre_id, q.uid);
  if (tr) { ensure(+b.destino_id !== +b.cofre_id, 'Escolha outro destino'); await ativo(c, +b.destino_id, q.uid); }
  const dia = b.tipo === 'deposito' && b.dia ? +b.dia : null;
  ensure(dia === null || (Number.isInteger(dia) && dia >= 1 && dia <= 365), 'Dia deve ser de 1 a 365');
  const p = [+b.cofre_id, tr ? +b.destino_id : null, b.tipo, v, b.data, dia, String(b.obs ?? '').slice(0, 200), q.uid];
  if (q.params.id) await c.query('update movs set cofre_id=$1,destino_id=$2,tipo=$3,valor=$4,data=$5,dia=$6,obs=$7 where user_id=$8 and id=$9', [...p, +q.params.id]);
  else await c.query('insert into movs(cofre_id,destino_id,tipo,valor,data,dia,obs,user_id) values($1,$2,$3,$4,$5,$6,$7,$8)', p);
}));
rota('delete', '/movs/:id', q => tx(q.uid, c => c.query('delete from movs where id=$1 and user_id=$2', [+q.params.id, q.uid])));
rota('post', '/taxa', async q => {
  const v = q.body.anual === null ? null : Number(q.body.anual);
  ensure(v === null || (v > 0 && v < 100), 'Informe uma taxa anual entre 0 e 100');
  if (v === null) await atualizarCDI();
  await db.query('insert into taxas_usuario(user_id,data,anual) values($1,$2,$3) on conflict(user_id,data) do update set anual=$3, em=now()', [q.uid, hoje(), v]);
});
rota('post', '/nome', async q => { const n = String(q.body.nome ?? '').trim().slice(0, 40); ensure(n, 'Informe um nome'); await db.query('update users set nome=$1 where id=$2', [n, q.uid]); });
rota('post', '/metas/:id?', async q => {
  const b = q.body, nome = String(b.nome ?? '').trim().slice(0, 60), valor = Number(b.valor), cofre = b.cofre_id ? +b.cofre_id : null;
  ensure(nome && valor > 0 && valor < 1e10, 'Informe nome e valor');
  ensure(!b.prazo || (/^\d{4}-\d\d-\d\d$/.test(b.prazo) && !isNaN(Date.parse(b.prazo))), 'Prazo inválido');
  if (cofre) await ativo(db, cofre, q.uid);
  const p = [nome, valor, b.prazo || null, String(b.icone || '🎯').slice(0, 8), cofre, q.uid];
  if (q.params.id) await db.query('update metas set nome=$1,valor=$2,prazo=$3,icone=$4,cofre_id=$5 where user_id=$6 and id=$7', [...p, +q.params.id]);
  else await db.query('insert into metas(nome,valor,prazo,icone,cofre_id,user_id) values($1,$2,$3,$4,$5,$6)', p);
});
rota('delete', '/metas/:id', async q => { await db.query('delete from metas where id=$1 and user_id=$2', [+q.params.id, q.uid]); });
rota('post', '/inicio', async q => { ensure(data(q.body.inicio), 'Data inválida'); await db.query('update users set inicio=$1 where id=$2', [q.body.inicio, q.uid]); });
app.use(express.static('web/dist'));
app.use((e, q, s, n) => { if (!e.status) console.error(e); s.status(e.status || 500).json({ erro: e.status ? e.message : 'Erro no servidor' }); });
if (!process.env.VERCEL) app.listen(PORT, () => console.log('http://localhost:' + PORT));
export default app;
