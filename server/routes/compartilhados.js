import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import limit from 'express-rate-limit';
import { randomBytes } from 'node:crypto';
import { ler, tx, ativo } from '../services/dados.js';

export default function (app, rota) {
app.use('/api/convites', limit({ windowMs: 15 * 60e3, limit: 30 }));
const meuCofre = async (id, uid) => ativo(db, id, uid);
rota('post', '/convites', async q => {
  await meuCofre(+q.body.cofre_id, q.uid);
  const codigo = randomBytes(8).toString('hex');
  await db.query("insert into convites(codigo,cofre_id,expira) values($1,$2,now()+interval '7 days')", [codigo, +q.body.cofre_id]);
  return { codigo };
});
rota('post', '/convites/aceitar', async q => {
  const codigo = String(q.body.codigo ?? '').trim().toLowerCase();
  const r = await db.query(`with c as (delete from convites v using cofres k where v.codigo=$1 and v.expira>now() and k.id=v.cofre_id and not k.arquivado and k.user_id<>$2 returning v.cofre_id)
    , i as (insert into membros(cofre_id,user_id) select cofre_id,$2 from c on conflict do nothing) select * from c`, [codigo, q.uid]);
  ensure(r.rowCount, 'Código inválido, vencido ou criado por você');
});
// O convidado só enxerga o cofrinho dele: saldo, meta e movimentações desse cofrinho.
rota('get', '/compartilhados', async q => {
  const cofres = (await db.query(`select k.*, u.nome dono from cofres k join users u on u.id=k.user_id where not k.arquivado and exists(select 1 from membros m where m.cofre_id=k.id and (m.user_id=$1 or k.user_id=$1)) order by k.id`, [q.uid])).rows;
  return Promise.all(cofres.map(async k => {
    const d = await ler(db, k.user_id), c = d.cofres.find(x => x.id === k.id);
    const pessoas = (await db.query('select u.id,u.nome from membros m join users u on u.id=m.user_id where m.cofre_id=$1', [k.id])).rows;
    const nomes = Object.fromEntries([[k.user_id, k.dono], ...pessoas.map(p => [p.id, p.nome])]);
    return { id: k.id, nome: c.nome, cor: c.cor, icone: c.icone, meta: +c.meta, saldo: c.saldo, meu: k.user_id === q.uid, dono: k.dono || 'outra pessoa', membros: pessoas.map(p => ({ id: p.id, nome: p.nome || 'Convidado' })),
      movs: d.movs.filter(m => m.cofre_id === k.id || m.destino_id === k.id).reverse().map(m => ({ id: m.id, data: m.data, tipo: m.tipo, valor: m.valor, autor: nomes[m.autor_id ?? k.user_id] || 'ex-participante' })) };
  }));
});
rota('post', '/compartilhados/:id/depositar', async q => {
  const id = +q.params.id, v = Math.round(Number(q.body.valor) * 100) / 100;
  ensure(v > 0 && v < 1e8, 'Valor inválido');
  const k = (await db.query('select k.user_id from cofres k join membros m on m.cofre_id=k.id where k.id=$1 and m.user_id=$2 and not k.arquivado', [id, q.uid])).rows[0];
  ensure(k, 'Você não participa deste cofrinho');
  await tx(k.user_id, c => c.query("insert into movs(user_id,cofre_id,tipo,valor,data,autor_id) values($1,$2,'deposito',$3,$4,$5)", [k.user_id, id, v, hoje(), q.uid]));
});
rota('post', '/compartilhados/:id/sair', async q => { await db.query('delete from membros where cofre_id=$1 and user_id=$2', [+q.params.id, q.uid]); });
rota('delete', '/compartilhados/:id/membros/:uid', async q => { await meuCofre(+q.params.id, q.uid); await db.query('delete from membros where cofre_id=$1 and user_id=$2', [+q.params.id, +q.params.uid]); });
}
