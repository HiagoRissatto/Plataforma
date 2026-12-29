// Valores internos em centavos. Índice = CDI acumulado por dia útil (seg–sex; feriados não descontados).
const next = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);
export const util = d => ![0, 6].includes(new Date(d).getUTCDay());
export function indice(taxas, de, ate) {
  const m = new Map(); let i = 1, k = 0, a = taxas[0]?.anual ?? 0;
  for (let d = de; d <= ate; d = next(d)) {
    m.set(d, i);
    while (taxas[k] && taxas[k].data <= d) a = taxas[k++].anual;
    if (util(d)) i *= (1 + a / 100) ** (1 / 252);
  }
  return m;
}
const ir = n => n <= 180 ? .225 : n <= 360 ? .2 : n <= 720 ? .175 : .15;
const iof = n => n < 30 ? Math.floor((30 - n) / 30 * 100) / 100 : 0;
export function resumo(movs, idx, hoje) {
  const lotes = {}, dep = {};
  for (const m of movs) {
    if (m.data > hoje) continue;
    const v = Math.round(m.valor * 100), I = idx.get(m.data), a = (lotes[m.cofre_id] ??= []);
    if (m.tipo === 'deposito') { a.push({ u: v / I, p: v, d: m.data }); dep[m.cofre_id] = (dep[m.cofre_id] || 0) + v; continue; }
    let falta = v / I;
    while (falta > 1e-6) {
      const l = a[0];
      if (!l) throw Error('Saldo insuficiente na data da movimentação');
      const u = Math.min(l.u, falta), p = l.p * u / l.u;
      if (m.tipo === 'transferencia') (lotes[m.destino_id] ??= []).push({ u, p, d: l.d });
      l.u -= u; l.p -= p; falta -= u;
      if (l.u <= 1e-6) a.shift();
    }
    lotes[m.destino_id]?.sort((x, y) => x.d.localeCompare(y.d));
  }
  const out = {};
  for (const [id, a] of Object.entries(lotes)) {
    const r = { depositado: dep[id] || 0, principal: 0, bruto: 0, impostos: 0 };
    for (const l of a) {
      const y = Math.max(0, l.u * idx.get(hoje) - l.p), n = (Date.parse(hoje) - Date.parse(l.d)) / 864e5;
      r.principal += l.p; r.bruto += y; r.impostos += y * iof(n) + y * (1 - iof(n)) * ir(n);
    }
    r.liquido = r.bruto - r.impostos; r.saldo = r.principal + r.liquido;
    out[id] = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v) / 100]));
  }
  return out;
}
// Rendimento líquido total daqui a 30 e 365 dias, sem novas movimentações e com a taxa atual.
export function previsao(taxas, movs, hoje) {
  const em = dias => new Date(Date.parse(hoje) + dias * 864e5).toISOString().slice(0, 10);
  const idx = indice(taxas, movs[0]?.data ?? hoje, em(365));
  return [30, 365].map(dias => Math.round(Object.values(resumo(movs.filter(m => m.data <= hoje), idx, em(dias))).reduce((s, c) => s + c.liquido * 100, 0)) / 100);
}
