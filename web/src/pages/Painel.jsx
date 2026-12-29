import Metas from '../components/Metas.jsx';
import { useState } from 'react';
import { motion } from 'motion/react';
import { ResponsiveContainer as RC, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, Receipt, Target, CalendarCheck, Scale, PiggyBank, Landmark } from 'lucide-react';
const cores = ['var(--color-indigo-500)', '#f59e0b'];
const mesBR = m => m.slice(5) + '/' + m.slice(2, 4);
export default function Painel({ d, ativos, brl, Num, Cofre, soma, salvar, oculto }) {
  const [aberto, setAberto] = useState(null);
  const [escolha, setEscolha] = useState(() => { try { return localStorage.metaPainel || ''; } catch { return ''; } });
  const alvo = d.metas.find(m => String(m.id) === escolha);
  const saldoAlvo = alvo ? (alvo.cofre_id ? ativos.find(c => c.id === alvo.cofre_id)?.saldo ?? 0 : soma(ativos, 'saldo')) : 0;
  const valorAlvo = alvo ? +alvo.valor : 0;
  const total = soma(ativos, 'saldo'), meta = soma(ativos, 'meta'), pct = alvo ? Math.min(100, saldoAlvo / valorAlvo * 100) : 0;
  const dados = d.evolucao.map(e => ({ ...e, juros: e.saldo - e.principal }));
  const tip = <Tooltip formatter={brl} labelFormatter={mesBR} contentStyle={{ borderRadius: 12, border: 0, color: '#0f172a' }} />;
  const eixos = [<CartesianGrid key="g" vertical={false} stroke="#94a3b833" />, <XAxis key="x" dataKey="mes" tickFormatter={mesBR} stroke="#94a3b8" axisLine={false} tickLine={false} />, <YAxis key="y" hide={oculto} width={50} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? v / 1000 + ' mil' : v} />];
  const grafico = (t, el) => <div className="box shadow-sm"><h3 className="font-bold mb-3">{t}</h3><RC height={240}>{el}</RC></div>;
  const cards = [['Depositado', soma(ativos, 'depositado'), Wallet, [['Principal investido', soma(ativos, 'principal')]]],
    ['Rendimento líquido', soma(ativos, 'liquido'), TrendingUp, [['Rendimento bruto', soma(ativos, 'bruto')], ['Impostos estimados', soma(ativos, 'impostos')]]],
    ['Falta para as metas', Math.max(0, meta - total), Target, [['Metas somadas', meta]]],
    ['Depositado este mês', d.evolucao.at(-1)?.depositos ?? 0, Scale, [['Saldo com rendimento', total]]]];
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-indigo-950 to-indigo-700 text-white p-6 grid gap-4 md:grid-cols-[auto_1fr_220px] items-center">
      <div><p className="text-indigo-200">Olá{d.nome ? `, ${d.nome}` : ''}! Seu saldo total estimado é</p>
        <p className="text-4xl md:text-6xl font-black my-2"><Num v={total} /></p>
        <p className="inline-block rounded-full bg-amber-400 text-slate-900 font-semibold px-4 py-2">Rendimento líquido até hoje: {brl(soma(ativos, 'liquido'))}</p>
        <p className="mt-2 text-sm text-indigo-100">{d.taxa ? <>Previsão líquida: <b>{brl(d.previsao[0])}</b> em 30 dias e <b>{brl(d.previsao[1])}</b> em 1 ano, sem mexer no dinheiro.</> : 'Informe a taxa CDI em Ajustes para ver a previsão.'}</p>
        {alvo && <p className="mt-3 text-sm text-indigo-200">Faltam {brl(Math.max(0, valorAlvo - saldoAlvo))} para {alvo.nome}.</p>}
        <label className="block mt-3 text-sm">Meta em destaque<select className="max-w-xs text-slate-900 dark:text-white" value={alvo ? escolha : ''} onChange={e => { setEscolha(e.target.value); try { localStorage.metaPainel = e.target.value; } catch {} }}><option value="">Nenhuma</option>{d.metas.map(m => <option key={m.id} value={m.id}>{m.icone} {m.nome}</option>)}</select></label></div>
      <div className={"hidden md:block h-36 min-w-0 " + (total > 0 ? "" : "invisible")} aria-label="Evolução do saldo"><RC><AreaChart data={dados.length > 1 ? dados : [{ saldo: 0 }, ...dados]} margin={{ top: 8, right: 8, left: 8 }}><Area type="monotone" dataKey="saldo" stroke="#fbbf24" strokeWidth={3} fill="#fbbf2433" /></AreaChart></RC><p className="text-xs text-center text-indigo-200">Evolução do saldo por mês</p></div>
      {alvo && <div className="relative h-52">
        <RC><RadialBarChart data={[{ v: pct }]} innerRadius="78%" outerRadius="100%" startAngle={90} endAngle={-270}><PolarAngleAxis type="number" domain={[0, 100]} tick={false} /><RadialBar dataKey="v" fill="#fbbf24" cornerRadius={20} background={{ fill: '#ffffff22' }} /></RadialBarChart></RC>
        <div className="absolute inset-0 grid place-content-center text-center"><b className="text-3xl">{pct.toFixed(1)}%</b><span className="text-xs text-indigo-200">{alvo.nome}<br />{brl(valorAlvo)}</span></div>
      </div>}
    </section>
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4 items-start">{cards.map(([t, v, I, mais]) => <motion.button key={t} aria-expanded={aberto === t} onClick={() => setAberto(aberto === t ? null : t)} whileHover={{ y: -4 }} className="box shadow-sm text-left">
      <I size={22} className="text-indigo-500 mb-2" /><p className="text-sm opacity-70">{t}</p><p className="text-lg md:text-2xl font-bold"><Num v={v} /></p>
      {aberto === t ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 border-t border-slate-500/20 pt-2 text-sm">{mais.map(([n, x]) => <p key={n}>{n}: <b>{brl(x)}</b></p>)}</motion.div> : <span className="text-xs text-indigo-500">Ver detalhes</span>}</motion.button>)}</div>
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
