import jwt from 'jsonwebtoken';
import { db } from '../database/db.js';
import { JWT_SECRET } from '../config/env.js';
export const autenticar = async (q, s, n) => {
  const negar = () => s.status(401).json({ erro: 'Entre na sua conta' });
  let t; try { t = jwt.verify(q.cookies.t, JWT_SECRET); } catch { return negar(); }
  try {
    const u = (await db.query('select id,admin,versao from users where id=$1', [t.id])).rows[0];
    if (!u || u.versao !== (t.v ?? 0)) return negar();
    q.uid = u.id; q.admin = u.admin; n();
  } catch (e) { n(e); }
};
export const somenteAdmin = (q, s, n) => q.admin ? n() : s.status(403).json({ erro: 'Acesso restrito ao administrador' });
