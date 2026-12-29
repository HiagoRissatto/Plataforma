import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import limit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, cookieOpts } from '../config/env.js';

export default function (app, rota) {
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
  s.cookie('t', jwt.sign({ id: q.uid, v }, JWT_SECRET, { expiresIn: '7d' }), cookieOpts);
});
rota('post', '/nome', async q => { const n = String(q.body.nome ?? '').trim().slice(0, 40); ensure(n, 'Informe um nome'); await db.query('update users set nome=$1 where id=$2', [n, q.uid]); });
}
