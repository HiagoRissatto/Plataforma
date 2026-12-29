import { db } from '../database/db.js';
import { hoje, ensure, data } from '../utils/validacao.js';
import limit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, cookieOpts } from '../config/env.js';

export default function (app, rota) {
app.use('/api/auth', limit({ windowMs: 15 * 60e3, limit: 30 }));
rota('post', '/auth/:acao', async (q, s) => {
  const { email, senha } = q.body, nome = String(q.body.nome ?? '').trim().slice(0, 40);
  ensure(/.+@.+\..+/.test(email) && typeof senha === 'string' && senha.length >= 8, 'E-mail válido e senha de 8+ caracteres');
  const e = email.toLowerCase();
  if (q.params.acao === 'criar') {
    ensure(nome, 'Informe seu nome de exibição');
    const r = await db.query('insert into users(email,senha,nome) values($1,$2,$3) on conflict do nothing returning id', [e, await bcrypt.hash(senha, 12), nome]);
    ensure(r.rowCount, 'E-mail já cadastrado');
  }
  const u = (await db.query('select * from users where email=$1', [e])).rows[0];
  ensure(u && await bcrypt.compare(senha, u.senha), 'E-mail ou senha incorretos');
  s.cookie('t', jwt.sign({ id: u.id, v: u.versao }, JWT_SECRET, { expiresIn: '7d' }), cookieOpts);
});
rota('post', '/sair', (q, s) => { s.clearCookie('t'); });
}
