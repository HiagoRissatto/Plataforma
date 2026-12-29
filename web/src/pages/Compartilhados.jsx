import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Users, UserPlus, Copy, LogOut, X } from 'lucide-react';
import { toast, confirmar } from '../components/ui.jsx';
export default function Compartilhados({ api, meus, brl, dt, recarregar }) {
  const [lista, set] = useState(null), [codigo, setC] = useState(''), [convite, setConv] = useState(null), [valor, setV] = useState({});
  const carregar = () => api('/compartilhados').then(set).catch(e => toast(e.message, true));
  useEffect(() => { carregar(); }, []);
  const agir = async (url, body, ok, method) => { try { await api(url, body, method); toast(ok); await carregar(); await recarregar(); return true; } catch (e) { toast(e.message, true); return false; } };
  return <>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="box grid gap-2 content-start"><h3 className="font-bold flex gap-2"><UserPlus />Convidar alguém</h3><p className="text-sm">A pessoa verá só o cofrinho escolhido e poderá depositar nele. O código vale 7 dias e uma única vez.</p>
        {meus.map(c => <button key={c.id} className="btn" onClick={async () => { try { setConv({ ...(await api('/convites', { cofre_id: c.id })), nome: c.nome }); } catch (e) { toast(e.message, true); } }}>Gerar código para {c.nome}</button>)}
        {convite && <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-xl border-2 border-dashed border-amber-400 p-3 text-center"><p className="text-sm">{convite.nome}</p><p className="text-2xl font-black tracking-widest break-all">{convite.codigo}</p>
          <button className="inline-flex gap-1 items-center" onClick={() => navigator.clipboard.writeText(convite.codigo).then(() => toast('Código copiado'), () => toast('Copie o código manualmente', true))}><Copy size={16} />Copiar</button></motion.div>}</section>
      <form className="box grid gap-2 content-start" onSubmit={async e => { e.preventDefault(); if (await agir('/convites/aceitar', { codigo }, 'Você entrou no cofrinho')) setC(''); }}><h3 className="font-bold">Recebi um código</h3>
        <input required aria-label="Código do convite" placeholder="Cole o código aqui" value={codigo} onChange={e => setC(e.target.value)} /><button className="btn">Entrar no cofrinho</button></form>
    </div>
    {!lista ? <p>Carregando…</p> : !lista.length ? <p className="box">Nenhum cofrinho compartilhado ainda.</p> : <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{lista.map(c => <section key={c.id} className="box grid gap-2 content-start min-w-0">
      <h3 className="font-bold text-lg flex gap-2"><Users style={{ color: c.cor }} />{c.icone} {c.nome}</h3><p className="text-sm">{c.meu ? 'Seu cofrinho' : `De ${c.dono}`}</p>
      <p className="text-3xl font-black">{brl(c.saldo)}</p>
      <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700"><motion.div className="h-full rounded-full" style={{ background: c.cor }} animate={{ width: Math.min(100, c.saldo / c.meta * 100) + '%' }} /></div><p className="text-sm">Meta de {brl(c.meta)}</p>
      {!c.meu && <form className="flex gap-2" onSubmit={async e => { e.preventDefault(); if (await agir(`/compartilhados/${c.id}/depositar`, { valor: valor[c.id] }, 'Depósito registrado')) setV({ ...valor, [c.id]: '' }); }}>
        <input type="number" step="0.01" min="0.01" required aria-label="Valor do depósito" placeholder="Valor (R$)" value={valor[c.id] ?? ''} onChange={e => setV({ ...valor, [c.id]: e.target.value })} /><button className="btn">Depositar</button></form>}
      {c.membros.map(m => <div key={m.id} className="flex justify-between gap-2 text-sm"><span>{m.nome}</span>{c.meu && <button className="flex gap-1 text-red-500" onClick={async () => await confirmar(`Remover ${m.nome} deste cofrinho?`) && agir(`/compartilhados/${c.id}/membros/${m.id}`, undefined, 'Pessoa removida', 'DELETE')}><X size={16} />Remover</button>}</div>)}
      {!c.meu && <button className="flex gap-1 text-red-500 text-sm justify-self-start" onClick={async () => await confirmar('Sair deste cofrinho?') && agir(`/compartilhados/${c.id}/sair`, {}, 'Você saiu')}><LogOut size={16} />Sair</button>}
      <ul className="text-sm border-t border-slate-500/20 pt-2 max-h-52 overflow-auto">{c.movs.map(m => <li key={m.id} className="flex justify-between gap-2 py-1"><span>{dt(m.data)}, {m.tipo}, {m.autor}</span><b>{brl(m.valor)}</b></li>)}</ul>
    </section>)}</div>}
  </>;
}
