import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import { ler, tx, ativo } from '../services/dados.js';
import { atualizarCDI } from '../services/cdi.js';

export default function (app, rota) {
rota('get', '/dados', async q => { await db.query('update users set ultimo_acesso=now() where id=$1', [q.uid]); return ler(db, q.uid); });
rota('post', '/cofres/:id?', q => tx(q.uid, async c => {
  const cor = /^#[0-9a-f]{6}$/i.test(q.body.cor) ? q.body.cor : '#6366f1', icone = String(q.body.icone || '🐷').slice(0, 8);
  const { nome, descricao = '', meta } = q.body, v = [String(nome ?? '').trim().slice(0, 60), String(descricao ?? '').slice(0, 200), Number(meta)];
  ensure(v[0] && v[2] > 0 && v[2] < 1e10, 'Informe nome e meta');
  if (q.params.id) return c.query('update cofres set nome=$1,descricao=$2,meta=$3,cor=$6,icone=$7 where id=$4 and user_id=$5', [...v, +q.params.id, q.uid, cor, icone]);
  ensure((await c.query('select 1 from cofres where user_id=$1 and not arquivado', [q.uid])).rowCount < 2, 'Máximo de dois cofrinhos');
  await c.query('insert into cofres(nome,descricao,meta,user_id,cor,icone) values($1,$2,$3,$4,$5,$6)', [...v, q.uid, cor, icone]);
}));
rota('delete', '/cofres/:id', q => tx(q.uid, async c => {
  const x = (await ler(c, q.uid)).cofres.find(k => k.id === +q.params.id);
  ensure(x && x.saldo < .01, 'Transfira ou retire o saldo antes de excluir');
  await c.query('update cofres set arquivado=true where id=$1', [x.id]);
  for (const t of ['membros', 'convites']) await c.query(`delete from ${t} where cofre_id=$1`, [x.id]);
}));
rota('post', '/movs/:id?', q => tx(q.uid, async c => {
  const b = { ...q.body, data: q.body.data || hoje() }, v = Math.round(Number(b.valor) * 100) / 100, tr = b.tipo === 'transferencia';
  ensure(['deposito', 'retirada', 'transferencia'].includes(b.tipo) && v > 0 && v < 1e10 && data(b.data), 'Confira tipo, valor e data (não pode ser futura)');
  await ativo(c, +b.cofre_id, q.uid);
  if (tr) { ensure(+b.destino_id !== +b.cofre_id, 'Escolha outro destino'); await ativo(c, +b.destino_id, q.uid); }
  const p = [+b.cofre_id, tr ? +b.destino_id : null, b.tipo, v, b.data, String(b.obs ?? '').slice(0, 200), q.uid];
  if (q.params.id) await c.query('update movs set cofre_id=$1,destino_id=$2,tipo=$3,valor=$4,data=$5,obs=$6 where user_id=$7 and id=$8', [...p, +q.params.id]);
  else await c.query('insert into movs(cofre_id,destino_id,tipo,valor,data,obs,user_id) values($1,$2,$3,$4,$5,$6,$7)', p);
}));
rota('delete', '/movs/:id', q => tx(q.uid, c => c.query('delete from movs where id=$1 and user_id=$2', [+q.params.id, q.uid])));
rota('post', '/taxa', async q => {
  const v = q.body.anual === null ? null : Number(q.body.anual);
  ensure(v === null || (v > 0 && v < 100), 'Informe uma taxa anual entre 0 e 100');
  if (v === null) await atualizarCDI();
  await db.query('insert into taxas_usuario(user_id,data,anual) values($1,$2,$3) on conflict(user_id,data) do update set anual=$3, em=now()', [q.uid, hoje(), v]);
});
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
}
