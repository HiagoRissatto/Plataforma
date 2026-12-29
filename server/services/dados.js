import { indice, resumo, previsao } from './calc.js';
import { db } from '../database/db.js';
import { hoje, ensure } from '../utils/validacao.js';
export async function ler(c, uid) {
  const q = async (s, p = []) => (await c.query(s, p)).rows;
  const [u] = await q('select nome,avatar,admin from users where id=$1', [uid]);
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
  return { id: uid, avatar: u.avatar, metas, admin: u.admin, nome: u.nome, hoje: h, taxa: taxas.at(-1) ?? null, previsao: previsao(taxas, movs, h), movs, evolucao, cofres: cofres.map(c => ({ ...c, ...(r[c.id] ?? { depositado: 0, principal: 0, bruto: 0, impostos: 0, liquido: 0, saldo: 0 }) })) };
}
export async function tx(uid, f) {
  const c = await db.connect();
  try {
    await c.query('begin'); await c.query('select 1 from users where id=$1 for update', [uid]);
    await f(c); await ler(c, uid).catch(e => { throw Object.assign(e, { status: 400 }); }); await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
export const ativo = async (c, id, uid) => ensure((await c.query('select 1 from cofres where id=$1 and user_id=$2 and not arquivado', [id, uid])).rowCount, 'Cofrinho inválido');
