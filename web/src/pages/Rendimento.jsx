import { motion } from 'motion/react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { estaOculto } from '../utils/format.js';
export default function Rendimento({ d, cofres, brl, ajustar }) {
  const taxa = d.taxa?.anual ?? 0, soma = k => cofres.reduce((s, c) => s + c[k], 0);
  const projecao = v => [['Por dia útil', 1 / 252], ['Por mês', 1 / 12], ['Por ano', 1]].map(([t, e]) => [t, v * ((1 + taxa / 100) ** e - 1)]);
  const dados = d.evolucao.map(e => ({ mes: e.mes.slice(5) + '/' + e.mes.slice(2, 4), principal: e.principal, juros: e.saldo - e.principal }));
  const card = ([t, v], cls = 'box') => <div key={t} className={cls}><p className="text-sm opacity-70">{t}</p><p className="text-xl font-bold">{brl(v)}</p></div>;
  return <>
    <section className="grid gap-3 md:grid-cols-2">
      <div className="rounded-3xl p-6 bg-emerald-700 text-white"><p>Rendimento líquido acumulado</p><p className="text-4xl md:text-5xl font-black">{brl(soma('liquido'))}</p></div>
      <div className="rounded-3xl p-6 bg-indigo-800 text-white"><p>Saldo total com rendimento</p><p className="text-4xl md:text-5xl font-black">{brl(soma('saldo'))}</p></div>
    </section>
    <div className="grid gap-3 sm:grid-cols-3">{[['Principal investido', soma('principal')], ['Rendimento bruto acumulado', soma('bruto')], ['Impostos estimados', soma('impostos')]].map(x => card(x))}</div>
    <h2 className="font-bold">Projeção bruta {d.taxa ? `(CDI de ${taxa}% ao ano)` : '(sem taxa informada)'}</h2>
    <div className="grid gap-3 sm:grid-cols-3">{projecao(soma('saldo')).map(x => card(x))}</div>
    <button className="justify-self-start underline" onClick={ajustar}>Alterar a taxa em Ajustes</button>
    <div className="box"><h3 className="font-bold mb-3">Principal e juros líquidos por mês</h3><ResponsiveContainer height={260}><AreaChart data={dados}><XAxis dataKey="mes" /><YAxis hide={estaOculto()} /><Tooltip formatter={brl} contentStyle={{ color: '#0f172a' }} /><Legend />
      <Area dot stackId="a" name="Principal" dataKey="principal" stroke="#6366f1" fill="#6366f155" /><Area dot stackId="a" name="Juros" dataKey="juros" stroke="#10b981" fill="#10b98188" /></AreaChart></ResponsiveContainer></div>
    <div className="grid gap-4 md:grid-cols-2">{cofres.map(c => <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="box"><h3 className="font-bold mb-2">{c.icone} {c.nome}</h3>
      <dl>{[['Saldo com rendimento', c.saldo], ['Principal investido', c.principal], ['Rendimento bruto', c.bruto], ['Impostos estimados', c.impostos], ['Rendimento líquido', c.liquido], ...projecao(c.saldo)].map(([t, v]) => <div key={t} className="flex justify-between border-b border-slate-500/20 py-1"><dt>{t}</dt><dd className="font-bold">{brl(v)}</dd></div>)}</dl></motion.div>)}</div>
    {!cofres.length && <p className="box">Crie um cofrinho para ver os rendimentos.</p>}
    <p className="text-sm opacity-70">Estimativas, não garantidas. A projeção considera o saldo de hoje, sem novos depósitos.</p>
  </>;
}
