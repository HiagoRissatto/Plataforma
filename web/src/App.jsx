import { useEffect, useState } from 'react'; import { motion, MotionConfig, animate, useReducedMotion } from 'motion/react';
import Movimento from './components/Movimento.jsx';
import Cofre from './components/Cofre.jsx';
import { flushSync } from 'react-dom';
import Rendimento from './pages/Rendimento.jsx';
import { Avisos, toast, confirmar } from './components/ui.jsx';
import Compartilhados from './pages/Compartilhados.jsx';
import Timeline from './components/Timeline.jsx';
import Extratos from './pages/Extratos.jsx';
import Painel from './pages/Painel.jsx';
import logo from './assets/logo.png';
import Loading from './pages/Loading.jsx';
import { LayoutDashboard, PiggyBank, List, Calculator, Settings, UserRound, TrendingUp, Moon, Sun, Users, Plus, Eye, EyeOff, Menu, CirclePlus, FileText, LogOut, ShieldCheck } from 'lucide-react';
import { sessaoViva, marcarSessao, limparSessao } from './services/sessao.js';
import Recuperar from './pages/Recuperar.jsx';
import Auth from './pages/Auth.jsx';
import Home from './pages/Home.jsx';
import { Perfil } from './pages/Perfil.jsx';
import { Admin } from './pages/Admin.jsx';
import { Festa } from './components/Festa.jsx';
import { Avatar } from './components/Avatar.jsx';
import Num from './components/Num.jsx';
import Form from './components/Form.jsx';
import { api } from './services/api.js';
import { brl, dt, quando, soma, setOculto } from './utils/format.js';
import useHash from './hooks/useHash.js';
const menu = [['Painel', LayoutDashboard], ['Cofrinhos', PiggyBank], ['Movimentações', List], ['Extratos', FileText], ['Compartilhados', Users], ['Rendimento CDI', TrendingUp], ['Simulador', Calculator], ['Ajustes', Settings], ['Perfil', UserRound]];
export default function App() {
  const [d, setD] = useState(null), [login, setL] = useState(false), [pg, setPg] = useState('Painel'), [modal, setM] = useState(null), [filtro, setF] = useState({});
  const [escuro, setE] = useState(() => { try { return localStorage.tema === 'escuro'; } catch { return false; } });
  const [sim, setS] = useState({ inicial: 1000, diario: 0, mensal: 200, meses: 12, cdi: '' });
  const [falha, setFalha] = useState(''), [mais, setMais] = useState(false);
  const [escondido, setOc] = useState(() => { try { return localStorage.oculto === '1'; } catch { return false; } });
  const [paleta, setPal] = useState(() => { try { return localStorage.paleta || 'indigo'; } catch { return 'indigo'; } });
  setOculto(escondido);
  const hash = useHash();
  useEffect(() => { document.documentElement.dataset.paleta = paleta; try { localStorage.paleta = paleta; localStorage.oculto = escondido ? '1' : ''; } catch {} }, [paleta, escondido]);
  const load = () => api('/dados').then(x => { setD(x); setL(false); }).catch(e => e.status === 401 ? setL(true) : setFalha(e.message));
  useEffect(() => { (async () => {
    if (await sessaoViva()) return load();
    await api('/sair', {}).catch(() => {}); setL(true);
  })(); }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', escuro); try { localStorage.tema = escuro ? 'escuro' : 'claro'; } catch {} }, [escuro]);
  const trocarTema = e => {
    const x = e.clientX, y = e.clientY, mudar = () => flushSync(() => { setE(!escuro); document.documentElement.classList.toggle('dark', !escuro); });
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return mudar();
    document.startViewTransition(mudar).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(150vmax at ${x}px ${y}px)`] }, { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }));
  };
  if (hash.startsWith('#redefinir=') || (login && hash === '#esqueci')) return <MotionConfig reducedMotion="user"><Recuperar key={hash} api={api} token={hash.split('=')[1]} /></MotionConfig>;
  if (login && !['#entrar', '#cadastro'].includes(hash)) return <MotionConfig reducedMotion="user"><Home /></MotionConfig>;
  if (login) return <MotionConfig reducedMotion="user"><Auth api={api} onDone={() => { marcarSessao(); return load(); }} /></MotionConfig>;
  if (!d) return <MotionConfig reducedMotion="user"><Loading erro={falha} tentar={() => { setFalha(''); load(); }} /></MotionConfig>;
  const ativos = d.cofres.filter(c => !c.arquivado), nomes = ativos.map(c => [c.id, c.nome]);
  const salvar = async (url, body, method) => { await api(url, body, method); setM(null); await load();
    toast(method === 'DELETE' ? 'Excluído' : url.startsWith('/movs') ? 'Movimentação salva' : 'Alterações salvas'); };
  const excluir = async url => await confirmar('Confirmar exclusão?') && salvar(url, undefined, 'DELETE').catch(e => toast(e.message, true));
  const mov = (inicial = {}) => setM({ t: inicial.id ? 'Editar movimentação' : 'Registrar movimentação', inicial: { tipo: 'deposito', data: '', cofre_id: nomes[0]?.[0], destino_id: '0', ...inicial }, url: '/movs/' + (inicial.id ?? ''),
    campos: [['tipo', 'Tipo', '', [['deposito', 'Depósito'], ['retirada', 'Retirada'], ['transferencia', 'Transferência']]], ['cofre_id', 'Cofrinho', '', nomes], ['destino_id', 'Destino (só transferência)'], ['valor', 'Valor (R$)', 'number'], ['data', 'Data (vazio = hoje)', 'date'], ['obs', 'Observação']] });
  const cofre = c => setM({ t: c ? 'Editar cofrinho' : 'Novo cofrinho', inicial: { cor: '#6366f1', icone: '🐷', ...c }, url: '/cofres/' + (c?.id ?? ''), campos: [['nome', 'Nome'], ['descricao', 'Descrição'], ['meta', 'Meta (R$)', 'number'], ['cor', 'Cor', '', [['#6366f1', 'Roxo'], ['#10b981', 'Verde'], ['#f43f5e', 'Rosa'], ['#0ea5e9', 'Azul'], ['#f97316', 'Laranja']]], ['icone', 'Ícone', '', ['🐷', '🎁', '✈️', '🏠', '🚗', '🎓', '🛟', '❤️'].map(i => [i, i])]] });
  const taxa = sim.cdi === '' ? d.taxa?.anual ?? 0 : +sim.cdi;
  const simular = () => {
    const dias = Math.round(Math.min(600, +sim.meses) * 21), fator = (1 + taxa / 100) ** (1 / 252); let lotes = [[+sim.inicial, 0]];
    for (let i = 1; i <= dias; i++) { const v = +sim.diario + (i % 21 ? 0 : +sim.mensal); if (v) lotes.push([v, i]); }
    let dep = 0, bruto = 0, imp = 0;
    for (const [v, i] of lotes) { const y = v * (fator ** (dias - i) - 1), n = (dias - i) * 365 / 252; dep += v; bruto += y; imp += y * (n <= 180 ? .225 : n <= 360 ? .2 : n <= 720 ? .175 : .15); }
    return [['Total depositado', dep], ['Rendimento bruto', bruto], ['Rendimento líquido', bruto - imp], ['Saldo final', dep + bruto - imp]];
  };
  const sair = async () => {
    if (!await confirmar('Sair da sua conta?')) return;
    try { await api('/sair', {}); } catch (e) { return toast(e.message, true); }
    limparSessao(); setM(null); setMais(false); setPg('Painel'); setD(null); setL(true); location.hash = '';
  };
  const cards = a => <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">{a.map(([t, v]) => <div className="box" key={t}><p className="text-sm opacity-70">{t}</p><p className="text-xl font-bold"><Num v={v} /></p></div>)}</div>;
  return <MotionConfig reducedMotion="user"><div className="min-h-screen">
    <nav aria-label="Menu principal" className="hidden md:flex flex-wrap justify-center gap-1 px-3 py-2 sticky top-0 z-20 border-b border-white/10 bg-[#090f1f] text-white text-sm font-semibold">{[...menu, ...(d.admin ? [['Administração', ShieldCheck]] : [])].map(([n, I], i) => <motion.button key={n} onClick={() => setPg(n)} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} whileHover={{ y: -1 }} whileTap={{ scale: .95 }} className={'group relative shrink-0 rounded-lg px-3 py-2 ' + (pg === n ? 'text-slate-900' : 'hover:bg-white/10')}>
      {pg === n && <motion.span layoutId="ativo" className="absolute inset-0 rounded-lg bg-[#00c853]" transition={{ type: 'spring', duration: .5 }} />}
      <span className="relative flex gap-2 items-center"><I size={18} className="transition-transform group-hover:rotate-12 group-hover:scale-125" />{n}</span></motion.button>)}</nav>
    {mais && <div className="md:hidden fixed inset-0 z-10 bg-black/60" onClick={() => setMais(false)} />}
    <nav aria-label="Menu" className="md:hidden fixed inset-x-0 bottom-0 z-20 rounded-t-3xl bg-indigo-950 text-white shadow-2xl" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {mais && <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="grid grid-cols-3 gap-2 p-4 border-b border-white/15 max-h-[60vh] overflow-auto">{[...menu.slice(2), ...(d.admin ? [['Administração', ShieldCheck]] : [])].filter(([n]) => n !== 'Movimentações').map(([n, I]) => <button key={n} onClick={() => { setPg(n); setMais(false); }} className={'grid justify-items-center content-start gap-1 rounded-2xl p-3 text-xs text-center ' + (pg === n ? 'bg-amber-400 text-slate-900 font-bold' : 'bg-white/10')}><I size={24} />{n}</button>)}</motion.div>}
      <div className="grid grid-cols-5 items-end">{[menu[0], menu[1], null, ['Movimentações', List], ['Mais', Menu]].map(item => {
        if (!item) return <motion.button key="novo" whileTap={{ scale: .85 }} aria-label="Nova movimentação" onClick={() => { setMais(false); mov(); }} className="justify-self-center -mt-6 mb-2 grid place-items-center w-14 h-14 rounded-full bg-amber-400 text-slate-900 shadow-lg border-4 border-indigo-950"><Plus size={28} /></motion.button>;
        const [n, I] = item, on = pg === n || (n === 'Mais' && mais);
        return <button key={n} onClick={() => { n === 'Mais' ? setMais(!mais) : (setPg(n), setMais(false)); }} className={'grid justify-items-center gap-0.5 py-3 text-[11px] min-w-0 ' + (on ? 'text-amber-400 font-bold' : '')}><I size={22} /><span className="truncate max-w-full">{n === 'Movimentações' ? 'Histórico' : n}</span></button>;
      })}</div>
    </nav>

    <motion.main key={pg} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-7xl mx-auto p-3 md:p-4 grid grid-cols-1 gap-4 content-start min-w-0 pb-28 md:pb-4">
      <header className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#090f1f] to-[#0f1a2e] text-white shadow-lg">
        <div className="flex justify-between items-center gap-3 px-4 py-3 border-b border-white/10">
          <p className="flex gap-2 items-center text-lg md:text-xl font-black shrink-0"><img src={logo} alt="" className="w-8" />Cofrinho 365</p>
          <button aria-label="Editar perfil" className="flex gap-2 items-center font-semibold min-w-0 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-3 hover:bg-white/15" onClick={() => setPg('Perfil')}><Avatar d={d} /><span className="truncate">{d.nome || 'Adicione seu nome'}</span></button>
        </div>
        <div className="flex flex-wrap justify-between items-center gap-3 px-4 py-3">
          <h1 className="text-2xl font-black">{pg}</h1>
          <div className="flex flex-wrap gap-2 items-center">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: .96 }} className="hidden md:flex items-center gap-2 h-11 rounded-xl bg-[#00c853] px-4 font-bold text-slate-950" onClick={() => mov()}><CirclePlus size={20} />Nova movimentação</motion.button>
            <button className="grid place-items-center w-11 h-11 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15" aria-label={escondido ? 'Mostrar valores' : 'Ocultar valores'} onClick={() => setOc(!escondido)}>{escondido ? <EyeOff /> : <Eye />}</button><button className="grid place-items-center w-11 h-11 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15" aria-label="Alternar tema" onClick={trocarTema}><motion.span key={String(escuro)} className="block" initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }}>{escuro ? <Sun /> : <Moon />}</motion.span></button><motion.button whileHover={{ y: -1 }} whileTap={{ scale: .9 }} className="flex items-center gap-2 h-11 rounded-xl border border-red-400/30 px-3 font-semibold text-red-400 hover:bg-red-500/10" onClick={sair}><LogOut size={20} />Sair</motion.button>
          </div>
        </div>
      </header>
      {pg === 'Painel' && <Painel {...{ d, ativos, brl, Num, Cofre, soma, salvar, oculto: escondido }} />}
      {pg === 'Administração' && d.admin && <Admin api={api} />}
      {pg === 'Compartilhados' && <Compartilhados api={api} meus={ativos} brl={brl} dt={dt} recarregar={load} />}
      {pg === 'Extratos' && <Extratos hoje={d.hoje} cofres={d.cofres} />}
      {pg === 'Perfil' && <Perfil d={d} salvar={salvar} Form={Form} />}
      {pg === 'Cofrinhos' && <><div className="grid gap-4 md:grid-cols-2">{ativos.map(c => <div key={c.id}><Cofre c={c} brl={brl} Num={Num} /><div className="flex gap-4 p-2"><button onClick={() => cofre(c)}>Editar</button><button onClick={() => { setF({ cofre: c.id }); setPg('Movimentações'); }}>Histórico</button><button className="text-red-600" onClick={() => excluir('/cofres/' + c.id)}>Excluir</button></div></div>)}</div>{ativos.length < 2 && <button className="btn" onClick={() => cofre()}>Criar cofrinho</button>}</>}
      {pg === 'Rendimento CDI' && <Rendimento d={d} cofres={ativos} brl={brl} ajustar={() => setPg('Ajustes')} />}
      {pg === 'Movimentações' && <><div className="grid grid-cols-2 md:grid-cols-5 gap-2">{[['de', 'De', 'date'], ['ate', 'Até', 'date'], ['min', 'Valor mínimo', 'number']].map(([k, t, ty]) => <label key={k}>{t}<input type={ty} value={filtro[k] ?? ''} onChange={e => setF({ ...filtro, [k]: e.target.value })} /></label>)}
        {[['cofre', 'Cofrinho', d.cofres.map(c => [c.id, c.nome])], ['tipo', 'Tipo', ['deposito', 'retirada', 'transferencia'].map(x => [x, x])]].map(([k, t, o]) => <label key={k}>{t}<select value={filtro[k] ?? ''} onChange={e => setF({ ...filtro, [k]: e.target.value })}><option value="">Todos</option>{o.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>)}</div>
        <Timeline movs={d.movs.filter(m => (!filtro.de || m.data >= filtro.de) && (!filtro.ate || m.data <= filtro.ate) && (!filtro.min || +m.valor >= +filtro.min) && (!filtro.tipo || m.tipo === filtro.tipo) && (!filtro.cofre || [m.cofre_id, m.destino_id].includes(+filtro.cofre))).reverse()} cofres={d.cofres} brl={brl} dt={dt} quando={quando} editar={m => mov({ ...m, destino_id: m.destino_id ?? '0' })} excluir={m => excluir('/movs/' + m.id)} /></>}
      {pg === 'Simulador' && <><div className="box grid gap-2 md:grid-cols-5">{[['inicial', 'Valor inicial'], ['diario', 'Por dia útil'], ['mensal', 'Por mês'], ['meses', 'Prazo (meses)'], ['cdi', 'CDI anual %']].map(([k, t]) => <label key={k}>{t}<input type="number" min="0" placeholder={k === 'cdi' ? d.taxa?.anual : ''} value={sim[k]} onChange={e => setS({ ...sim, [k]: e.target.value })} /></label>)}</div>{cards(simular())}</>}
      {pg === 'Ajustes' && <div className="box max-w-sm grid gap-4"><fieldset><legend className="font-bold mb-2">Cor do site</legend><div className="flex gap-3">{[['indigo', '#6366f1'], ['esmeralda', '#10b981'], ['rosa', '#f43f5e'], ['oceano', '#0ea5e9']].map(([n, c]) => <button key={n} aria-label={n} aria-pressed={paleta === n} onClick={() => setPal(n)} className={'w-10 h-10 rounded-full ' + (paleta === n ? 'ring-4 ring-amber-400' : '')} style={{ background: c }} />)}</div></fieldset><Form key={d.taxa?.em} inicial={{ anual: d.taxa?.anual ?? '' }} campos={[['anual', 'Taxa CDI anual (%)', 'number']]} acao="Salvar taxa" enviar={f => salvar('/taxa', f)} />
        {d.taxa && <p className="text-sm">{d.taxa.fonte}, {quando(d.taxa.em)}</p>}{d.taxa?.manual && <button onClick={() => salvar('/taxa', { anual: null }).catch(e => toast(e.message, true))}>Voltar à taxa automática</button>}<button className="mt-4" onClick={sair}>Sair da conta</button></div>}
    </motion.main></div>
    {modal && <div className="fixed inset-0 bg-black/60 grid place-items-center p-3 z-30" onClick={() => setM(null)}><motion.div initial={{ scale: .9 }} animate={{ scale: 1 }} className="box w-full max-w-md max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>{modal.url.startsWith('/movs/') ? <Movimento inicial={modal.inicial} cofres={ativos} brl={brl} fechar={() => setM(null)} enviar={f => salvar(modal.url, f)} />
      : <><h2 className="font-bold">{modal.t}</h2><Form inicial={modal.inicial} acao="Salvar" enviar={f => salvar(modal.url, f)} campos={modal.campos} /></>}
    </motion.div></div>}
    <Festa d={d} />
  </MotionConfig>;
}
