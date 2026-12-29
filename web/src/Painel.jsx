import Metas from './Metas.jsx';
import { motion } from 'motion/react';
import { ResponsiveContainer as RC, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, Receipt, Target, CalendarCheck, Scale, PiggyBank, Landmark } from 'lucide-react';
const cores = ['#6366f1', '#f59e0b'];
const mesBR = m => m.slice(5) + '/' + m.slice(2, 4);
export default function Painel({ d, ativos, brl, Num, Cofre, soma, previsto, feito, proximo, doDia, salvar }) {
  const total = soma(ativos, 'saldo'), meta = soma(ativos, 'meta'), pct = Math.min(100, feito / 667.95);
  const dados = d.evolucao.map(e => ({ ...e, juros: e.saldo - e.principal }));
  const tip = <Tooltip formatter={brl} labelFormatter={mesBR} contentStyle={{ borderRadius: 12, border: 0, color: '#0f172a' }} />;
  const eixos = [<CartesianGrid key="g" vertical={false} stroke="#94a3b833" />, <XAxis key="x" dataKey="mes" tickFormatter={mesBR} stroke="#94a3b8" axisLine={false} tickLine={false} />, <YAxis key="y" width={50} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? v / 1000 + ' mil' : v} />];
  const grafico = (t, el) => <div className="box shadow-sm"><h3 className="font-bold mb-3">{t}</h3><RC height={240}>{el}</RC></div>;
  const cards = [['Total depositado', soma(ativos, 'depositado'), Wallet], ['Principal investido', soma(ativos, 'principal'), Landmark], ['Rendimento bruto', soma(ativos, 'bruto'), TrendingUp], ['Impostos estimados', soma(ativos, 'impostos'), Receipt], ['Rendimento líquido', soma(ativos, 'liquido'), PiggyBank], ['Metas somadas', meta, Target], ['Previsto até hoje', previsto, CalendarCheck], ['Realizado menos previsto', feito - previsto, Scale]];
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-indigo-950 to-indigo-700 text-white p-6 grid gap-4 md:grid-cols-[1fr_220px] items-center">
      <div><p className="text-indigo-200">Olá{d.nome ? `, ${d.nome}` : ''}! Seu saldo total estimado é</p>
        <p className="text-4xl md:text-6xl font-black my-2"><Num v={total} /></p>
        <p className="inline-block rounded-full bg-amber-400 text-slate-900 font-semibold px-4 py-2">{proximo ? `Próximo depósito: dia ${proximo}, ${brl(proximo - doDia(proximo))}` : 'Desafio concluído 🎉'}</p>
        <p className="mt-3 text-sm text-indigo-200">Faltam {brl(Math.max(0, meta - total))} para suas metas.</p></div>
      <div className="relative h-52">
        <RC><RadialBarChart data={[{ v: pct }]} innerRadius="78%" outerRadius="100%" startAngle={90} endAngle={-270}><PolarAngleAxis type="number" domain={[0, 100]} tick={false} /><RadialBar dataKey="v" fill="#fbbf24" cornerRadius={20} background={{ fill: '#ffffff22' }} /></RadialBarChart></RC>
        <div className="absolute inset-0 grid place-content-center text-center"><b className="text-3xl">{pct.toFixed(1)}%</b><span className="text-xs text-indigo-200">do desafio de<br />{brl(66795)}</span></div>
      </div>
    </section>
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">{cards.map(([t, v, I], i) => <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} whileHover={{ y: -4 }} className="box shadow-sm">
      <span className="inline-grid place-items-center rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 p-2 mb-2"><I size={20} /></span><p className="text-sm opacity-70">{t}</p><p className="text-lg md:text-xl font-bold"><Num v={v} /></p></motion.div>)}</div>
    <Metas metas={d.metas} cofres={ativos} total={total} brl={brl} hoje={d.hoje} salvar={salvar} />
    <div className="grid gap-4 md:grid-cols-2">{ativos.map(c => <Cofre key={c.id} c={c} />)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      {grafico('Evolução do patrimônio', <AreaChart data={dados}><defs>{cores.map((c, i) => <linearGradient key={c} id={'g' + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={.5} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>)}</defs>{eixos}{tip}<Legend />
        <Area type="monotone" dot name="Principal" dataKey="principal" stroke={cores[0]} strokeWidth={3} fill="url(#g0)" /><Area type="monotone" dot name="Com rendimento" dataKey="saldo" stroke={cores[1]} strokeWidth={3} fill="url(#g1)" /></AreaChart>)}
      {grafico('Depósitos por mês', <BarChart data={dados}>{eixos}{tip}<Bar name="Depósitos" dataKey="depositos" fill={cores[0]} radius={[8, 8, 0, 0]} maxBarSize={48} /></BarChart>)}
      {grafico('Juros líquidos acumulados', <AreaChart data={dados}>{eixos}{tip}<Area type="monotone" dot name="Juros" dataKey="juros" stroke={cores[1]} strokeWidth={3} fill={cores[1] + '33'} /></AreaChart>)}
      {total > 0 ? grafico('Distribuição entre cofrinhos', <PieChart><Pie data={ativos} dataKey="saldo" nameKey="nome" innerRadius={60} outerRadius={90} paddingAngle={4} cornerRadius={8}>{ativos.map((c, i) => <Cell key={c.id} fill={cores[i]} />)}</Pie><Tooltip formatter={brl} /><Legend /></PieChart>)
        : <div className="box grid place-content-center justify-items-center text-center gap-2 min-h-60"><PiggyBank size={40} className="text-indigo-500" /><p>Registre seu primeiro depósito para ver a distribuição.</p></div>}
    </div>
    <div className="box text-sm"><b>Rendimento CDI (projeção, não garantido)</b><p>{d.taxa ? `${d.taxa.anual}% ao ano, 100% do CDI. ${d.taxa.fonte}.` : 'Sem taxa CDI. Informe em Ajustes.'}</p>
      <p>Estimativa bruta: {[['dia', 1 / 252], ['mês', 1 / 12], ['ano', 1]].map(([n, e]) => `${brl(total * ((1 + (d.taxa?.anual ?? 0) / 100) ** e - 1))} por ${n}`).join(', ')}.</p></div>
  </>;
}
import Metas from './Metas.jsx';
import { motion } from 'motion/react';
import { ResponsiveContainer as RC, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, Receipt, Target, CalendarCheck, Scale, PiggyBank, Landmark } from 'lucide-react';
const cores = ['#6366f1', '#f59e0b'];
const mesBR = m => m.slice(5) + '/' + m.slice(2, 4);
export default function Painel({ d, ativos, brl, Num, Cofre, soma, previsto, feito, proximo, doDia, salvar }) {
  const total = soma(ativos, 'saldo'), meta = soma(ativos, 'meta'), pct = Math.min(100, feito / 667.95);
  const dados = d.evolucao.map(e => ({ ...e, juros: e.saldo - e.principal }));
  const tip = <Tooltip formatter={brl} labelFormatter={mesBR} contentStyle={{ borderRadius: 12, border: 0, color: '#0f172a' }} />;
  const eixos = [<CartesianGrid key="g" vertical={false} stroke="#94a3b833" />, <XAxis key="x" dataKey="mes" tickFormatter={mesBR} stroke="#94a3b8" axisLine={false} tickLine={false} />, <YAxis key="y" width={50} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? v / 1000 + ' mil' : v} />];
  const grafico = (t, el) => <div className="box shadow-sm"><h3 className="font-bold mb-3">{t}</h3><RC height={240}>{el}</RC></div>;
  const cards = [['Total depositado', soma(ativos, 'depositado'), Wallet], ['Principal investido', soma(ativos, 'principal'), Landmark], ['Rendimento bruto', soma(ativos, 'bruto'), TrendingUp], ['Impostos estimados', soma(ativos, 'impostos'), Receipt], ['Rendimento líquido', soma(ativos, 'liquido'), PiggyBank], ['Metas somadas', meta, Target], ['Previsto até hoje', previsto, CalendarCheck], ['Realizado menos previsto', feito - previsto, Scale]];
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-indigo-950 to-indigo-700 text-white p-6 grid gap-4 md:grid-cols-[1fr_220px] items-center">
      <div><p className="text-indigo-200">Olá{d.nome ? `, ${d.nome}` : ''}! Seu saldo total estimado é</p>
        <p className="text-4xl md:text-6xl font-black my-2"><Num v={total} /></p>
        <p className="inline-block rounded-full bg-amber-400 text-slate-900 font-semibold px-4 py-2">{proximo ? `Próximo depósito: dia ${proximo}, ${brl(proximo - doDia(proximo))}` : 'Desafio concluído 🎉'}</p>
        <p className="mt-3 text-sm text-indigo-200">Faltam {brl(Math.max(0, meta - total))} para suas metas.</p></div>
      <div className="relative h-52">
        <RC><RadialBarChart data={[{ v: pct }]} innerRadius="78%" outerRadius="100%" startAngle={90} endAngle={-270}><PolarAngleAxis type="number" domain={[0, 100]} tick={false} /><RadialBar dataKey="v" fill="#fbbf24" cornerRadius={20} background={{ fill: '#ffffff22' }} /></RadialBarChart></RC>
        <div className="absolute inset-0 grid place-content-center text-center"><b className="text-3xl">{pct.toFixed(1)}%</b><span className="text-xs text-indigo-200">do desafio de<br />{brl(66795)}</span></div>
      </div>
    </section>
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">{cards.map(([t, v, I], i) => <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} whileHover={{ y: -4 }} className="box shadow-sm">
      <span className="inline-grid place-items-center rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 p-2 mb-2"><I size={20} /></span><p className="text-sm opacity-70">{t}</p><p className="text-lg md:text-xl font-bold"><Num v={v} /></p></motion.div>)}</div>
    <Metas metas={d.metas} cofres={ativos} total={total} brl={brl} hoje={d.hoje} salvar={salvar} />
    <div className="grid gap-4 md:grid-cols-2">{ativos.map(c => <Cofre key={c.id} c={c} brl={brl} Num={Num} />)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      {grafico('Evolução do patrimônio', <AreaChart data={dados}><defs>{cores.map((c, i) => <linearGradient key={c} id={'g' + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={.5} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>)}</defs>{eixos}{tip}<Legend />
        <Area type="monotone" dot name="Principal" dataKey="principal" stroke={cores[0]} strokeWidth={3} fill="url(#g0)" /><Area type="monotone" dot name="Com rendimento" dataKey="saldo" stroke={cores[1]} strokeWidth={3} fill="url(#g1)" /></AreaChart>)}
      {grafico('Depósitos por mês', <BarChart data={dados}>{eixos}{tip}<Bar name="Depósitos" dataKey="depositos" fill={cores[0]} radius={[8, 8, 0, 0]} maxBarSize={48} /></BarChart>)}
      {grafico('Juros líquidos acumulados', <AreaChart data={dados}>{eixos}{tip}<Area type="monotone" dot name="Juros" dataKey="juros" stroke={cores[1]} strokeWidth={3} fill={cores[1] + '33'} /></AreaChart>)}
      {total > 0 ? grafico('Distribuição entre cofrinhos', <PieChart><Pie data={ativos} dataKey="saldo" nameKey="nome" innerRadius={60} outerRadius={90} paddingAngle={4} cornerRadius={8}>{ativos.map((c, i) => <Cell key={c.id} fill={cores[i]} />)}</Pie><Tooltip formatter={brl} /><Legend /></PieChart>)
        : <div className="box grid place-content-center justify-items-center text-center gap-2 min-h-60"><PiggyBank size={40} className="text-indigo-500" /><p>Registre seu primeiro depósito para ver a distribuição.</p></div>}
    </div>
    <div className="box text-sm"><b>Rendimento CDI (projeção, não garantido)</b><p>{d.taxa ? `${d.taxa.anual}% ao ano, 100% do CDI. ${d.taxa.fonte}.` : 'Sem taxa CDI. Informe em Ajustes.'}</p>
      <p>Estimativa bruta: {[['dia', 1 / 252], ['mês', 1 / 12], ['ano', 1]].map(([n, e]) => `${brl(total * ((1 + (d.taxa?.anual ?? 0) / 100) ** e - 1))} por ${n}`).join(', ')}.</p></div>
  </>;
}
