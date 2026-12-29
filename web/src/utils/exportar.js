import { dt, quando } from './format.js';
// Arquivos baixados sempre trazem os valores reais, mesmo com "ocultar valores" ligado.
const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const tipos = { deposito: 'Depósito', retirada: 'Retirada', transferencia: 'Transferência' };
export const resumoExtrato = x => [['Saldo inicial', x.inicial], ['Depósitos', x.totais.deposito], ['Retiradas', x.totais.retirada],
  ['Transferências recebidas', x.totais.recebido], ['Transferências enviadas', x.totais.enviado], ['Saldo final', x.final]];
const cab = ['Data', 'Descrição', 'Cofrinho', 'Tipo', 'Valor', 'Saldo após'];
const linha = (l, f) => [dt(l.data), l.obs || tipos[l.tipo], l.cofre, tipos[l.tipo], f(l.tipo === 'retirada' ? -l.valor : l.valor), f(l.saldo)];
const nome = (x, ext) => `extrato-cofrinho365-${x.de}-a-${x.ate}.${ext}`;
export function baixarCSV(x) {
  const num = v => v.toFixed(2).replace('.', ',');
  const cel = s => `"${String(s).replace(/^[=+@\t\r]|^-(?!\d)/, "'$&").replace(/"/g, '""')}"`;
  const texto = [cab, ...x.linhas.map(l => linha(l, num))].map(r => r.map(cel).join(';')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + texto], { type: 'text/csv' })), download: nome(x, 'csv') });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export async function baixarPDF(x) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const p = new jsPDF(), cor = [49, 46, 129];
  p.setFillColor(...cor).rect(0, 0, 210, 26, 'F');
  p.setTextColor(255).setFontSize(18).text('Cofrinho 365', 14, 12).setFontSize(10).text('Extrato financeiro', 14, 20);
  p.setTextColor(30).text([`Titular: ${x.usuario}`, `Cofrinho: ${x.cofre}`, `Período: ${dt(x.de)} a ${dt(x.ate)}`, `Gerado em: ${quando(x.gerado)}`], 14, 34);
  autoTable(p, { startY: 56, theme: 'grid', headStyles: { fillColor: cor }, body: resumoExtrato(x).map(([t, v]) => [t, real(v)]), head: [['Resumo', 'Valor']] });
  autoTable(p, { startY: p.lastAutoTable.finalY + 8, head: [cab], body: x.linhas.map(l => linha(l, real)), headStyles: { fillColor: cor }, styles: { fontSize: 8 }, margin: { bottom: 18 } });
  const n = p.getNumberOfPages();
  for (let i = 1; i <= n; i++) { p.setPage(i); p.setFontSize(8).text(`Saldos sem rendimentos estimados. Página ${i} de ${n}`, 14, 290); }
  p.save(nome(x, 'pdf'));
}
