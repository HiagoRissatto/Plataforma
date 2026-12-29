import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db } from '../database/db.js';
import { ensure } from '../utils/validacao.js';
import { emailAtivo, producao, enviarRedefinicao } from '../services/email.js';

const resumir = t => createHash('sha256').update(t).digest('hex'); // o banco guarda só o hash do link

export default function (app, rota) {
  rota('post', '/auth/senha/esqueci', async q => {
    ensure(emailAtivo() || !producao(), 'Recuperação de senha indisponível no momento');
    const e = String(q.body.email ?? '').toLowerCase();
    const u = (await db.query('select id from users where email=$1', [e])).rows[0];
    // no máximo um e-mail a cada 2 minutos por conta
    if (u && !(await db.query("select 1 from redefinicoes where user_id=$1 and criado>now()-interval '2 minutes'", [u.id])).rowCount) {
      const token = randomBytes(32).toString('hex');
      await db.query('delete from redefinicoes where user_id=$1', [u.id]);
      await db.query('insert into redefinicoes(hash,user_id) values($1,$2)', [resumir(token), u.id]);
      await enviarRedefinicao(e, token);
    }
    return { ok: true }; // mesma resposta exista ou não a conta
  });
  rota('post', '/auth/senha/redefinir', async q => {
    const { token, senha } = q.body;
    ensure(typeof senha === 'string' && senha.length >= 8, 'A senha precisa de 8+ caracteres');
    const novo = await bcrypt.hash(senha, 12);
    // uso único; versao+1 encerra as sessões abertas
    const r = await db.query(`with t as (delete from redefinicoes where hash=$1 and criado>now()-interval '1 hour' returning user_id)
      update users set senha=$2,versao=versao+1 from t where users.id=t.user_id`, [resumir(String(token ?? '')), novo]);
    ensure(r.rowCount, 'Link inválido ou expirado. Peça um novo.');
    return { ok: true };
  });
}
