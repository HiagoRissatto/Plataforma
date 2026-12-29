// Saldos do extrato consideram só o dinheiro movimentado (sem rendimentos estimados). Cálculo em centavos.
export function montarExtrato(movs, ids, { de = '', ate, tipo = '' }) {
  const meus = new Set(ids), t = { deposito: 0, retirada: 0, recebido: 0, enviado: 0 }, linhas = [];
  let saldo = 0, inicial = 0;
  for (const m of [...movs].sort((a, b) => a.data.localeCompare(b.data) || a.id - b.id)) {
    const sai = meus.has(m.cofre_id), entra = meus.has(m.destino_id), transf = m.tipo === 'transferencia';
    if (m.data > ate || (!sai && !entra)) continue;
    const v = Math.round(m.valor * 100);
    const efeito = transf ? (entra ? v : 0) - (sai ? v : 0) : m.tipo === 'deposito' ? v : -v;
    saldo += efeito;
    if (m.data < de) { inicial = saldo; continue; }
    if (!transf) t[m.tipo] += v;
    else { if (entra) t.recebido += v; if (sai) t.enviado += v; }
    if (!tipo || tipo === m.tipo) linhas.push({ ...m, valor: v / 100, efeito: efeito / 100, saldo: saldo / 100 });
  }
  return { inicial: inicial / 100, final: saldo / 100, totais: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v / 100])), linhas };
}
