import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import { somenteAdmin } from '../middlewares/auth.js';

export default function (app, rota) {
app.use('/api/admin', somenteAdmin);
rota('get', '/admin/contas', async () => (await db.query('select id,nome,email,admin,criado_em,ultimo_acesso,(select count(*)::int from movs where user_id=users.id) movs from users order by id')).rows);
rota('delete', '/admin/contas/:id', async q => {
  const c = await db.connect();
  try {
    await c.query('begin');
    const id = +q.params.id;
    ensure((await c.query('select 1 from users where id=$1 and not admin for update', [id])).rowCount, 'Conta não encontrada ou é de administrador');
    await c.query('update movs set autor_id=null where autor_id=$1', [id]);
    await c.query('delete from membros where user_id=$1 or cofre_id in (select id from cofres where user_id=$1)', [id]);
    await c.query('delete from convites where cofre_id in (select id from cofres where user_id=$1)', [id]);
    for (const t of ['metas', 'movs', 'taxas_usuario', 'cofres']) await c.query(`delete from ${t} where user_id=$1`, [id]);
    await c.query('delete from users where id=$1', [id]);
    await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
});
}
