import { motion } from 'motion/react';
import { PiggyBank, TrendingUp } from 'lucide-react';
export default function Rendimento({ d, cofres, brl, ajustar }) {
  const taxa = d.taxa?.anual ?? 0;
  const estimativa = saldo => [['Por dia útil', 1 / 252], ['Por mês', 1 / 12], ['Por ano', 1]].map(([t, e]) => [t, saldo * ((1 + taxa / 100) ** e - 1)]);
  const total = cofres.reduce((s, c) => s + c.saldo, 0);
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-emerald-800 to-indigo-900 text-white p-6 grid gap-3">
      <p className="flex gap-2 items-center"><TrendingUp />{d.taxa ? `CDI de ${taxa}% ao ano, rendendo 100%` : 'Nenhuma taxa CDI informada'}</p>
      <div className="grid gap-3 sm:grid-cols-3">{estimativa(total).map(([t, v]) => <div key={t} className="rounded-xl bg-white/10 p-3"><p className="text-sm">{t}</p><p className="text-2xl font-black">{brl(v)}</p></div>)}</div>
      <button className="justify-self-start underline" onClick={ajustar}>Alterar a taxa em Ajustes</button>
    </section>
    <div className="grid gap-4 md:grid-cols-2">{cofres.map((c, i) => <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .1 }} className="box">
      <h3 className="flex gap-2 font-bold text-lg mb-2"><PiggyBank className="text-amber-500" />{c.nome}</h3>
      <dl className="grid gap-1">{[['Principal investido', c.principal], ...estimativa(c.saldo), ['Rendimento bruto acumulado', c.bruto], ['Impostos estimados', c.impostos], ['Rendimento líquido acumulado', c.liquido], ['Saldo com rendimento', c.saldo]].map(([t, v]) => <div key={t} className="flex justify-between gap-2 border-b border-slate-500/20 py-1"><dt>{t}</dt><dd className="font-bold">{brl(v)}</dd></div>)}</dl>
    </motion.div>)}</div>
    <p className="text-sm opacity-70">Projeção bruta para dia, mês e ano sobre o saldo de hoje, sem novos depósitos. Não é garantida.</p>
  </>;
}
