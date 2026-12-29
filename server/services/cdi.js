import fs from 'node:fs';
import { db } from '../database/db.js';
export async function atualizarCDI() {
  try {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(5000) });
    const [x] = await r.json(); const [d, m, a] = x.data.split('/');
    await db.query("insert into taxas(data,anual,fonte) values($1,$2,'Banco Central (SGS 4389)') on conflict(data) do nothing", [`${a}-${m}-${d}`, x.valor]);
  } catch { console.warn('CDI indisponível; mantendo a última taxa'); }
}
// Prepara o banco na primeira requisição e busca o CDI no máximo a cada 6 h (serve para servidor e Vercel).
let pronto, ultimoCDI = 0;
export async function preparar() {
  pronto ??= db.query(fs.readFileSync(new URL('../schema.sql', import.meta.url), 'utf8')).catch(e => { pronto = undefined; throw e; });
  await pronto;
  if (Date.now() - ultimoCDI > 6 * 3600e3) { ultimoCDI = Date.now(); await atualizarCDI(); }
}
