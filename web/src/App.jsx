import { useEffect, useState } from 'react'; import { createRoot } from 'react-dom/client';
import { motion, MotionConfig, animate, useReducedMotion } from 'motion/react';
import { ResponsiveContainer as RC, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { LayoutDashboard, PiggyBank, CalendarDays, List, Calculator, Settings, Moon, Sun } from 'lucide-react';
import './app.css';
const brl = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dt = d => d.split('-').reverse().join('/');
const quando = t => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
function Relogio() {
  const [t, set] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => set(Date.now()), 15000); return () => clearInterval(i); }, []);
  return <span className="text-sm opacity-70">{quando(t)}</span>;
}
const soma = (a, k) => a.reduce((s, x) => s + Number(x[k]), 0);
async function api(url, body, method = body ? 'POST' : 'GET') {
  const r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error(j.erro || 'Falha na conexão'), { status: r.status }); return j;
}
function Num({ v }) {
  const [n, set] = useState(0), calmo = useReducedMotion();
  useEffect(() => { if (calmo) return set(v); const a = animate(0, v, { duration: .7, onUpdate: set }); return () => a.stop(); }, [v]);
  return <span className="tabular-nums">{brl(n)}</span>;
}
function Form({ campos, inicial = {}, acao, enviar }) {
  const [f, set] = useState(inicial), [erro, setErro] = useState(''), [ocupado, setO] = useState(false);
  return <form className="grid gap-2" onSubmit={async e => { e.preventDefault(); setO(true); setErro(''); try { await enviar(f); } catch (x) { setErro(x.message); } setO(false); }}>
    {campos.map(([k, rotulo, tipo = 'text', ops]) => <label key={k} className="text-sm">{rotulo}
      {ops ? <select value={f[k] ?? ''} required onChange={e => set({ ...f, [k]: e.target.value })}><option value="">Escolha</option>{ops.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input type={tipo} step="0.01" value={f[k] ?? ''} required={!['obs', 'descricao', 'dia', 'data'].includes(k)} onChange={e => set({ ...f, [k]: e.target.value })} />}</label>)}
    {erro && <p role="alert" className="text-red-600">{erro}</p>}<button className="btn" disabled={ocupado}>{acao}</button></form>;
}
function Cofre({ c }) {
  const p = Math.min(100, c.saldo / c.meta * 100);
  return <div className="box"><h3 className="font-bold text-lg">{c.nome}</h3><p className="text-sm opacity-70">{c.descricao}</p>
    <div className="relative my-3 h-32 overflow-hidden rounded-[40%] border-4 border-indigo-700 dark:border-indigo-400">
      <motion.div className="absolute inset-x-0 bottom-0 bg-amber-400" initial={{ height: 0 }} animate={{ height: p + '%' }} transition={{ duration: 1 }} />
      <b className="absolute inset-0 grid place-items-center text-2xl">{p.toFixed(1)}%</b></div>
    <p className="text-2xl font-bold"><Num v={c.saldo} /></p>
    <p className="text-sm">Depositado {brl(c.depositado)}. Rendimento líquido {brl(c.liquido)}.<br />{p >= 100 ? <motion.b initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} className="inline-block">🎉 Meta atingida!</motion.b> : `Faltam ${brl(c.meta - c.saldo)} de ${brl(c.meta)}`}<br />Criado em {dt(c.criado)}</p></div>;
}
const menu = [['Painel', LayoutDashboard], ['Cofrinhos', PiggyBank], ['Desafio', CalendarDays], ['Movimentações', List], ['Simulador', Calculator], ['Ajustes', Settings]];
function App() {
  const [d, setD] = useState(null), [login, setL] = useState(false), [pg, setPg] = useState('Painel'), [modal, setM] = useState(null), [filtro, setF] = useState({});
  const [escuro, setE] = useState(() => { try { return localStorage.tema === 'escuro'; } catch { return false; } });
  const [sim, setS] = useState({ inicial: 1000, diario: 0, mensal: 200, meses: 12, cdi: '' });
  const load = () => api('/dados').then(x => { setD(x); setL(false); }).catch(e => e.status === 401 ? setL(true) : alert(e.message));
  useEffect(() => { load(); }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', escuro); try { localStorage.tema = escuro ? 'escuro' : 'claro'; } catch {} }, [escuro]);
  if (login) return <main className="max-w-sm mx-auto p-6 grid gap-6"><h1 className="text-3xl font-black">Cofrinho 365</h1>
    {[['entrar', 'Entrar'], ['criar', 'Criar conta']].map(([a, t]) => <Form key={a} acao={t} campos={[['email', 'E-mail', 'email'], ['senha', 'Senha', 'password']]} enviar={async f => { await api('/auth/' + a, f); await load(); }} />)}</main>;
  if (!d) return <p className="p-6">Carregando…</p>;
  const ativos = d.cofres.filter(c => !c.arquivado), nomes = ativos.map(c => [c.id, c.nome]);
  const doDia = n => soma(d.movs.filter(m => m.dia === n), 'valor');
  const dataDia = n => new Date(Date.parse(d.inicio) + (n - 1) * 864e5).toISOString().slice(0, 10);
  const proximo = Array.from({ length: 365 }, (_, i) => i + 1).find(n => doDia(n) < n);
  const passado = Math.max(0, Math.min(365, Math.floor((Date.parse(d.hoje) - Date.parse(d.inicio)) / 864e5) + 1));
  const previsto = passado * (passado + 1) / 2, feito = soma(d.movs.filter(m => m.dia), 'valor');
  const salvar = async (url, body, method) => { await api(url, body, method); setM(null); await load(); };
  const excluir = (url) => confirm('Confirmar exclusão?') && salvar(url, undefined, 'DELETE').catch(e => alert(e.message));
  const mov = (inicial = {}) => setM({ t: inicial.id ? 'Editar movimentação' : 'Registrar movimentação', inicial: { tipo: 'deposito', data: '', cofre_id: nomes[0]?.[0], destino_id: '0', ...inicial }, url: '/movs/' + (inicial.id ?? ''),
    campos: [['tipo', 'Tipo', '', [['deposito', 'Depósito'], ['retirada', 'Retirada'], ['transferencia', 'Transferência']]], ['cofre_id', 'Cofrinho', '', nomes], ['destino_id', 'Destino (só transferência)'], ['valor', 'Valor (R$)', 'number'], ['data', 'Data (vazio = hoje)', 'date'], ['dia', 'Dia do desafio (opcional)', 'number'], ['obs', 'Observação']] });
  const cofre = c => setM({ t: c ? 'Editar cofrinho' : 'Novo cofrinho', inicial: c, url: '/cofres/' + (c?.id ?? ''), campos: [['nome', 'Nome'], ['descricao', 'Descrição'], ['meta', 'Meta (R$)', 'number']] });
  const grafico = (t, el) => <div className="box"><h3 className="font-bold mb-2">{t}</h3><RC height={240}>{el}</RC></div>;
  const eixos = [<XAxis key="x" dataKey="mes" stroke="#94a3b8" />, <YAxis key="y" stroke="#94a3b8" />, <Tooltip key="t" formatter={brl} contentStyle={{ color: '#0f172a' }} />, <Legend key="l" />];
  const taxa = sim.cdi === '' ? d.taxa?.anual ?? 0 : +sim.cdi;
  const simular = () => {
    const dias = Math.round(Math.min(600, +sim.meses) * 21), fator = (1 + taxa / 100) ** (1 / 252); let lotes = [[+sim.inicial, 0]];
    for (let i = 1; i <= dias; i++) { const v = +sim.diario + (i % 21 ? 0 : +sim.mensal); if (v) lotes.push([v, i]); }
    let dep = 0, bruto = 0, imp = 0;
    for (const [v, i] of lotes) { const y = v * (fator ** (dias - i) - 1), n = (dias - i) * 365 / 252; dep += v; bruto += y; imp += y * (n <= 180 ? .225 : n <= 360 ? .2 : n <= 720 ? .175 : .15); }
    return [['Total depositado', dep], ['Rendimento bruto', bruto], ['Rendimento líquido', bruto - imp], ['Saldo final', dep + bruto - imp]];
  };
  const cards = a => <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">{a.map(([t, v]) => <div className="box" key={t}><p className="text-sm opacity-70">{t}</p><p className="text-xl font-bold"><Num v={v} /></p></div>)}</div>;
  const total = soma(ativos, 'saldo'), meta = soma(ativos, 'meta');
  return <MotionConfig reducedMotion="user"><div className="md:flex min-h-screen">
    <nav className="flex md:flex-col gap-1 p-2 overflow-x-auto bg-indigo-950 text-white md:w-52">{menu.map(([n, I]) => <button key={n} onClick={() => setPg(n)} className={'flex gap-2 items-center rounded-lg px-3 py-2 ' + (pg === n ? 'bg-amber-400 text-slate-900' : 'hover:bg-white/10')}><I size={18} />{n}</button>)}</nav>
    <motion.main key={pg} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 p-4 grid gap-4 content-start min-w-0">
      <header className="flex justify-between items-center gap-2"><h1 className="text-2xl font-black">{pg}</h1><div className="flex gap-2 items-center"><Relogio /><button className="btn" onClick={() => mov()}>Registrar</button><button aria-label="Alternar tema" onClick={() => setE(!escuro)}>{escuro ? <Sun /> : <Moon />}</button></div></header>
      {pg === 'Painel' && <>
        <div><p className="opacity-70">Saldo total estimado</p><p className="text-5xl font-black"><Num v={total} /></p><p>{proximo ? `Próximo depósito: dia ${proximo}, faltam ${brl(proximo - doDia(proximo))}` : 'Desafio concluído 🎉'}</p></div>
        {cards([['Total depositado', soma(ativos, 'depositado')], ['Principal investido', soma(ativos, 'principal')], ['Rendimento bruto', soma(ativos, 'bruto')], ['Impostos estimados', soma(ativos, 'impostos')], ['Rendimento líquido', soma(ativos, 'liquido')], ['Metas somadas', meta], ['Previsto até hoje', previsto], ['Realizado menos previsto', feito - previsto]])}
        <div className="box">Desafio: {(feito / 667.95).toFixed(1)}% de {brl(66795)}<div className="h-3 mt-2 rounded-full bg-slate-200 dark:bg-slate-700"><motion.div className="h-full rounded-full bg-amber-400" animate={{ width: Math.min(100, feito / 667.95) + '%' }} /></div></div>
        <div className="grid gap-4 md:grid-cols-2">{ativos.map(c => <Cofre key={c.id} c={c} />)}</div>
        <div className="grid gap-4 lg:grid-cols-2">
          {grafico('Depositado e saldo com rendimento', <AreaChart data={d.evolucao}>{eixos}<Area name="Principal" dataKey="principal" stroke="#6366f1" fill="#6366f133" /><Area name="Com rendimento" dataKey="saldo" stroke="#f59e0b" fill="#f59e0b33" /></AreaChart>)}
          {grafico('Depósitos por mês', <BarChart data={d.evolucao}>{eixos}<Bar name="Depósitos" dataKey="depositos" fill="#6366f1" /></BarChart>)}
          {grafico('Juros líquidos acumulados', <AreaChart data={d.evolucao.map(e => ({ mes: e.mes, juros: e.saldo - e.principal }))}>{eixos}<Area name="Juros" dataKey="juros" stroke="#f59e0b" fill="#f59e0b55" /></AreaChart>)}
          {grafico('Distribuição entre cofrinhos', <PieChart><Pie data={ativos} dataKey="saldo" nameKey="nome" label={x => x.name}>{ativos.map((c, i) => <Cell key={c.id} fill={i ? '#f59e0b' : '#6366f1'} />)}</Pie><Tooltip formatter={brl} /></PieChart>)}
        </div>
        <div className="box text-sm"><b>Rendimento CDI (projeção, não garantido)</b><p>{d.taxa ? `${d.taxa.anual}% ao ano, 100% do CDI. ${d.taxa.fonte}, registrada em ${quando(d.taxa.em)}.` : 'Sem taxa CDI ainda; o rendimento aparece como zero.'}</p>
          <p>Estimativa bruta: {[['dia', 1 / 252], ['mês', 1 / 12], ['ano', 1]].map(([n, e]) => `${brl(total * ((1 + (d.taxa?.anual ?? 0) / 100) ** e - 1))} por ${n}`).join(', ')}.</p></div></>}
      {pg === 'Cofrinhos' && <><div className="grid gap-4 md:grid-cols-2">{ativos.map(c => <div key={c.id}><Cofre c={c} /><div className="flex gap-4 p-2"><button onClick={() => cofre(c)}>Editar</button><button onClick={() => { setF({ cofre: c.id }); setPg('Movimentações'); }}>Histórico</button><button className="text-red-600" onClick={() => excluir('/cofres/' + c.id)}>Excluir</button></div></div>)}</div>{ativos.length < 2 && <button className="btn" onClick={() => cofre()}>Criar cofrinho</button>}</>}
      {pg === 'Desafio' && <><p className="text-sm">Verde: concluído. Amarelo: parcial. Vermelho: pendente. Edite ou exclua registros em Movimentações.</p><div className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">{Array.from({ length: 365 }, (_, i) => { const n = i + 1, v = doDia(n); return <button key={n} onClick={() => mov({ dia: n, valor: Math.max(0, n - v) || '', })} className={'rounded-lg p-2 text-xs text-slate-900 hover:scale-105 transition ' + (v >= n ? 'bg-emerald-300' : v ? 'bg-amber-300' : 'bg-rose-200')}><b>Dia {n}</b><br />{dt(dataDia(n))}<br />Previsto {brl(n)}<br />Feito {brl(v)}</button>; })}</div></>}
      {pg === 'Movimentações' && <><div className="grid grid-cols-2 md:grid-cols-5 gap-2">{[['de', 'De', 'date'], ['ate', 'Até', 'date'], ['min', 'Valor mínimo', 'number']].map(([k, t, ty]) => <label key={k}>{t}<input type={ty} value={filtro[k] ?? ''} onChange={e => setF({ ...filtro, [k]: e.target.value })} /></label>)}
        {[['cofre', 'Cofrinho', d.cofres.map(c => [c.id, c.nome])], ['tipo', 'Tipo', ['deposito', 'retirada', 'transferencia'].map(x => [x, x])]].map(([k, t, o]) => <label key={k}>{t}<select value={filtro[k] ?? ''} onChange={e => setF({ ...filtro, [k]: e.target.value })}><option value="">Todos</option>{o.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>)}</div>
        {d.movs.filter(m => (!filtro.de || m.data >= filtro.de) && (!filtro.ate || m.data <= filtro.ate) && (!filtro.min || +m.valor >= +filtro.min) && (!filtro.tipo || m.tipo === filtro.tipo) && (!filtro.cofre || [m.cofre_id, m.destino_id].includes(+filtro.cofre))).reverse().map(m => <div key={m.id} className="box flex flex-wrap justify-between gap-2"><span>{dt(m.data)}, {m.criado_em && `registrado em ${quando(m.criado_em)}, `}{m.tipo}, {d.cofres.find(c => c.id === m.cofre_id)?.nome}{m.destino_id && ' para ' + d.cofres.find(c => c.id === m.destino_id)?.nome}{m.dia && `, dia ${m.dia}`} {m.obs}</span><span className="flex gap-3"><b>{brl(m.valor)}</b><button onClick={() => mov({ ...m, dia: m.dia ?? '', destino_id: m.destino_id ?? '0' })}>Editar</button><button className="text-red-600" onClick={() => excluir('/movs/' + m.id)}>Excluir</button></span></div>)}</>}
      {pg === 'Simulador' && <><div className="box grid gap-2 md:grid-cols-5">{[['inicial', 'Valor inicial'], ['diario', 'Por dia útil'], ['mensal', 'Por mês'], ['meses', 'Prazo (meses)'], ['cdi', 'CDI anual %']].map(([k, t]) => <label key={k}>{t}<input type="number" min="0" placeholder={k === 'cdi' ? d.taxa?.anual : ''} value={sim[k]} onChange={e => setS({ ...sim, [k]: e.target.value })} /></label>)}</div>{cards(simular())}</>}
      {pg === 'Ajustes' && <div className="box max-w-sm grid gap-4"><Form key={d.taxa?.em} inicial={{ anual: d.taxa?.anual ?? '' }} campos={[['anual', 'Taxa CDI anual (%)', 'number']]} acao="Salvar taxa" enviar={f => salvar('/taxa', f)} />
        {d.taxa && <p className="text-sm">{d.taxa.fonte}, {quando(d.taxa.em)}</p>}{d.taxa?.manual && <button onClick={() => salvar('/taxa', { anual: null }).catch(e => alert(e.message))}>Voltar à taxa automática</button>}<Form inicial={{ inicio: d.inicio }} campos={[['inicio', 'Data do dia 1 do desafio', 'date']]} acao="Salvar data" enviar={f => salvar('/inicio', f)} /><button className="mt-4" onClick={async () => { await api('/sair', {}); setD(null); setL(true); }}>Sair da conta</button></div>}
    </motion.main></div>
    {modal && <div className="fixed inset-0 bg-black/60 grid place-items-center p-4 z-10" onClick={() => setM(null)}><motion.div initial={{ scale: .9 }} animate={{ scale: 1 }} className="box w-full max-w-sm max-h-full overflow-auto" onClick={e => e.stopPropagation()}><h2 className="font-bold">{modal.t}</h2>
      <Form inicial={modal.inicial} acao="Salvar" enviar={f => salvar(modal.url, f)} campos={modal.campos.map(c => c[0] === 'destino_id' ? ['destino_id', 'Destino (só transferência)', '', [['0', 'Nenhum'], ...nomes]] : c)} /></motion.div></div>}
  </MotionConfig>;
}
createRoot(document.getElementById('root')).render(<App />);
