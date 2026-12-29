import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import { montarExtrato } from '../services/extrato.js';

export default function (app, rota) {
  rota('get', '/extrato', async q => {
    const { de = '', ate = hoje(), cofre = '', tipo = '' } = q.query;
    ensure((!de || data(de)) && data(ate) && de <= ate, 'Período inválido');
    ensure(['', 'deposito', 'retirada', 'transferencia'].includes(tipo), 'Tipo inválido');
    ensure(/^\d{0,9}$/.test(cofre), 'Cofrinho inválido');
    const sql = async (s, p) => (await db.query(s, p)).rows;
    let dono = q.uid, cofres;
    if (cofre) { // próprio ou compartilhado com o usuário
      cofres = await sql('select id,nome,user_id from cofres k where id=$1 and (user_id=$2 or (not arquivado and exists(select 1 from membros m where m.cofre_id=k.id and m.user_id=$2)))', [+cofre, q.uid]);
      ensure(cofres.length, 'Cofrinho inválido');
      dono = cofres[0].user_id;
    } else cofres = await sql('select id,nome,user_id from cofres where user_id=$1', [q.uid]);
    const ids = cofres.map(c => c.id);
    const movs = await sql('select id,cofre_id,destino_id,tipo,valor,data,obs from movs where user_id=$1 and (cofre_id=any($2) or destino_id=any($2))', [dono, ids]);
    // nomes só dos cofrinhos do dono; o convidado não vê os outros nem as observações
    const nomes = Object.fromEntries((dono === q.uid ? await sql('select id,nome from cofres where user_id=$1', [dono]) : cofres).map(c => [c.id, c.nome]));
    const r = montarExtrato(movs, ids, { de, ate, tipo });
    const [u] = await sql('select nome,email from users where id=$1', [q.uid]);
    return { usuario: u.nome || u.email, cofre: cofre ? cofres[0].nome : 'Todos os meus cofrinhos', de: de || r.linhas[0]?.data || ate, ate, gerado: new Date().toISOString(), ...r,
      linhas: r.linhas.map(({ obs, cofre_id, destino_id, ...l }) => ({ ...l, obs: dono === q.uid ? obs || '' : '',
        cofre: [cofre_id, destino_id].filter(Boolean).map(i => nomes[i] || 'Outro cofrinho').join(' → ') })) };
  });
}
