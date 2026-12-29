import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight, Check, X } from 'lucide-react';
const tipos = [['deposito', 'Depósito', 'Guardar', ArrowDownCircle], ['retirada', 'Retirada', 'Sacar', ArrowUpCircle], ['transferencia', 'Transferir', 'Entre cofrinhos', ArrowLeftRight]];
export default function Movimento({ inicial, cofres, brl, enviar, fechar }) {
  const [f, set] = useState(inicial), [erro, setErro] = useState(''), [ocupado, setO] = useState(false);
  const muda = o => set(a => ({ ...a, ...o })), tr = f.tipo === 'transferencia', destinos = cofres.filter(c => c.id !== +f.cofre_id);
  const chip = (ativo) => 'rounded-xl border-2 p-3 text-sm transition ' + (ativo ? 'border-amber-400 bg-amber-400/15' : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400');
  const escolha = (rotulo, lista, k) => <fieldset><legend className="text-sm font-semibold mb-1">{rotulo}</legend><div className="grid gap-2">{lista.map(c => <button type="button" key={c.id} aria-pressed={+f[k] === c.id} onClick={() => muda({ [k]: c.id })} className={chip(+f[k] === c.id) + ' flex justify-between text-left'}><b>{c.nome}</b><span>{brl(c.saldo)}</span></button>)}</div></fieldset>;
  return <form className="grid gap-4" onSubmit={async e => {
    e.preventDefault(); setErro('');
    if (tr && !destinos.some(c => c.id === +f.destino_id)) return setErro('Escolha o cofrinho de destino.');
    setO(true); try { await enviar(f); } catch (x) { setErro(x.message); } setO(false);
  }}>
    <div className="flex justify-between items-center"><h2 className="text-xl font-black">{inicial.id ? 'Editar movimentação' : 'Nova movimentação'}</h2><button type="button" aria-label="Fechar" onClick={fechar}><X /></button></div>
    <div className="grid grid-cols-3 gap-2">{tipos.map(([v, t, s, I]) => <motion.button type="button" whileTap={{ scale: .95 }} key={v} aria-pressed={f.tipo === v} onClick={() => muda({ tipo: v })} className={chip(f.tipo === v) + ' grid justify-items-center gap-1'}><I /><b>{t}</b><span className="text-xs opacity-70">{s}</span></motion.button>)}</div>
    <label className="text-sm font-semibold">Valor (R$)<input type="number" step="0.01" min="0.01" required autoFocus value={f.valor ?? ''} onChange={e => muda({ valor: e.target.value })} style={{ fontSize: '1.8rem', fontWeight: 800 }} placeholder="0,00" /></label>
    <div className="flex gap-2 -mt-2">{[10, 50, 100, 365].map(v => <button type="button" key={v} onClick={() => muda({ valor: v })} className="rounded-full bg-slate-100 dark:bg-slate-700 px-3 py-1 text-sm hover:bg-amber-400 hover:text-slate-900">{brl(v)}</button>)}</div>
    {escolha(tr ? 'De onde sai' : 'Cofrinho', cofres, 'cofre_id')}
    {tr && (destinos.length ? escolha('Para onde vai', destinos, 'destino_id') : <p className="text-sm text-amber-600">Crie um segundo cofrinho em Cofrinhos para poder transferir.</p>)}
    <div className="grid grid-cols-2 gap-2">
      <label className="text-sm">Data (vazio = hoje)<input type="date" value={f.data ?? ''} onChange={e => muda({ data: e.target.value })} /></label>
      {f.tipo === 'deposito' && <label className="text-sm">Dia do desafio<input type="number" min="1" max="365" placeholder="Opcional" value={f.dia ?? ''} onChange={e => muda({ dia: e.target.value })} /></label>}
    </div>
    <label className="text-sm">Observação<input value={f.obs ?? ''} onChange={e => muda({ obs: e.target.value })} placeholder="Opcional" /></label>
    {erro && <p role="alert" className="text-red-600">{erro}</p>}
    <button className="btn flex justify-center items-center gap-2 py-3" disabled={ocupado}><Check size={18} />{ocupado ? 'Salvando…' : `Confirmar ${f.tipo === 'deposito' ? 'depósito' : tr ? 'transferência' : 'retirada'}${+f.valor > 0 ? ' de ' + brl(f.valor) : ''}`}</button>
  </form>;
}
