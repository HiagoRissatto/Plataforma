import { useState } from 'react';
import { motion } from 'motion/react';
import { Target, Plus, Pencil, Trash2 } from 'lucide-react';
const icones = ['🎯', '🏠', '🚗', '✈️', '🎓', '💻', '🛟', '🎁'];
export default function Metas({ metas, cofres, total, brl, hoje, salvar }) {
  const [f, set] = useState(null), [erro, setErro] = useState('');
  const campo = k => ({ value: f[k] ?? '', onChange: e => set({ ...f, [k]: e.target.value }) });
  return <section className="box shadow-sm grid gap-3">
    <div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-bold text-lg flex gap-2 items-center"><Target className="text-amber-500" />Minhas metas</h3>
      <button className="btn flex gap-1 items-center" onClick={() => { setErro(''); set({ icone: '🎯' }); }}><Plus size={18} />Criar meta</button></div>
    {f && <form className="grid gap-2 md:grid-cols-2 rounded-xl border-2 border-dashed border-indigo-400 p-3" onSubmit={async e => { e.preventDefault(); try { await salvar('/metas/' + (f.id ?? ''), f); set(null); } catch (x) { setErro(x.message); } }}>
      <label className="text-sm">Nome da meta<input required maxLength={60} placeholder="Ex.: Viagem de férias" {...campo('nome')} /></label>
      <label className="text-sm">Valor (R$)<input type="number" step="0.01" min="0.01" required {...campo('valor')} /></label>
      <label className="text-sm">Prazo (opcional)<input type="date" {...campo('prazo')} /></label>
      <label className="text-sm">Acompanhar<select {...campo('cofre_id')}><option value="">Todos os cofrinhos</option>{cofres.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      <div className="md:col-span-2 flex flex-wrap gap-1">{icones.map(i => <button type="button" key={i} aria-pressed={f.icone === i} onClick={() => set({ ...f, icone: i })} className={'text-2xl rounded-lg p-1 ' + (f.icone === i ? 'bg-amber-400' : '')}>{i}</button>)}</div>
      {erro && <p role="alert" className="text-red-600 md:col-span-2">{erro}</p>}
      <div className="flex gap-3 md:col-span-2"><button className="btn">Salvar meta</button><button type="button" onClick={() => set(null)}>Cancelar</button></div></form>}
    {!metas.length && !f && <p className="opacity-70">Você ainda não criou nenhuma meta. Clique em Criar meta para começar.</p>}
    <div className="grid gap-3 md:grid-cols-2">{metas.map(m => {
      const saldo = m.cofre_id ? cofres.find(c => c.id === m.cofre_id)?.saldo ?? 0 : total, valor = +m.valor, p = Math.min(100, saldo / valor * 100);
      const dias = m.prazo ? Math.ceil((Date.parse(m.prazo) - Date.parse(hoje)) / 864e5) : null;
      return <motion.div layout key={m.id} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
        <div className="flex justify-between gap-2"><b>{m.icone} {m.nome}</b><span className="flex gap-2"><button aria-label="Editar meta" onClick={() => { setErro(''); set({ ...m }); }}><Pencil size={16} /></button><button aria-label="Excluir meta" onClick={() => confirm('Excluir esta meta?') && salvar('/metas/' + m.id, undefined, 'DELETE').catch(e => alert(e.message))}><Trash2 size={16} /></button></span></div>
        <p className="text-sm">{brl(saldo)} de {brl(valor)} ({p.toFixed(1)}%)</p>
        <div className="h-3 my-2 rounded-full bg-slate-200 dark:bg-slate-700"><motion.div className="h-full rounded-full bg-amber-400" initial={{ width: 0 }} animate={{ width: p + '%' }} /></div>
        <p className="text-sm opacity-80">{p >= 100 ? '🎉 Meta atingida!' : dias === null ? `Faltam ${brl(valor - saldo)}` : dias > 0 ? `Faltam ${brl(valor - saldo)} em ${dias} dias, cerca de ${brl((valor - saldo) / dias)} por dia` : `Prazo encerrado. Faltam ${brl(valor - saldo)}`}</p>
      </motion.div>; })}</div>
  </section>;
}
import { useState } from 'react';
import { motion } from 'motion/react';
import { Target, Plus, Pencil, Trash2 } from 'lucide-react';
const icones = ['🎯','🏠','🚗','🏍️','🚲','✈️','🏖️','🎓','📚','💻','📱','🎮','📷','🎸','🛟','🎁','💍','💐','🎂','❤️','👶','🐶','🐱','🏥','🦷','👟','👗','🛋️','🔧','🏋️','⚽','🎉','💰','📈','🚀','⭐'];
export default function Metas({ metas, cofres, total, brl, hoje, salvar }) {
  const [f, set] = useState(null), [erro, setErro] = useState('');
  const campo = k => ({ value: f[k] ?? '', onChange: e => set({ ...f, [k]: e.target.value }) });
  return <section className="box shadow-sm grid gap-3">
    <div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-bold text-lg flex gap-2 items-center"><Target className="text-amber-500" />Minhas metas</h3>
      <button className="btn flex gap-1 items-center" onClick={() => { setErro(''); set({ icone: '🎯' }); }}><Plus size={18} />Criar meta</button></div>
    {f && <form className="grid gap-2 md:grid-cols-2 rounded-xl border-2 border-dashed border-indigo-400 p-3" onSubmit={async e => { e.preventDefault(); try { await salvar('/metas/' + (f.id ?? ''), f); set(null); } catch (x) { setErro(x.message); } }}>
      <label className="text-sm">Nome da meta<input required maxLength={60} placeholder="Ex.: Viagem de férias" {...campo('nome')} /></label>
      <label className="text-sm">Valor (R$)<input type="number" step="0.01" min="0.01" required {...campo('valor')} /></label>
      <label className="text-sm">Prazo (opcional)<input type="date" {...campo('prazo')} /></label>
      <label className="text-sm">Acompanhar<select {...campo('cofre_id')}><option value="">Todos os cofrinhos</option>{cofres.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      <div className="md:col-span-2 flex flex-wrap gap-1">{icones.map(i => <button type="button" key={i} aria-pressed={f.icone === i} onClick={() => set({ ...f, icone: i })} className={'text-2xl rounded-lg p-1 ' + (f.icone === i ? 'bg-amber-400' : '')}>{i}</button>)}</div>
      {erro && <p role="alert" className="text-red-600 md:col-span-2">{erro}</p>}
      <div className="flex gap-3 md:col-span-2"><button className="btn">Salvar meta</button><button type="button" onClick={() => set(null)}>Cancelar</button></div></form>}
    {!metas.length && !f && <p className="opacity-70">Você ainda não criou nenhuma meta. Clique em Criar meta para começar.</p>}
    <div className="grid gap-3 md:grid-cols-2">{metas.map(m => {
      const saldo = m.cofre_id ? cofres.find(c => c.id === m.cofre_id)?.saldo ?? 0 : total, valor = +m.valor, p = Math.min(100, saldo / valor * 100);
      const dias = m.prazo ? Math.ceil((Date.parse(m.prazo) - Date.parse(hoje)) / 864e5) : null;
      return <motion.div layout key={m.id} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
        <div className="flex justify-between gap-2"><b>{m.icone} {m.nome}</b><span className="flex gap-2"><button aria-label="Editar meta" onClick={() => { setErro(''); set({ ...m }); }}><Pencil size={16} /></button><button aria-label="Excluir meta" onClick={() => confirm('Excluir esta meta?') && salvar('/metas/' + m.id, undefined, 'DELETE').catch(e => alert(e.message))}><Trash2 size={16} /></button></span></div>
        <p className="text-sm">{brl(saldo)} de {brl(valor)} ({p.toFixed(1)}%)</p>
        <div className="h-3 my-2 rounded-full bg-slate-200 dark:bg-slate-700"><motion.div className="h-full rounded-full bg-amber-400" initial={{ width: 0 }} animate={{ width: p + '%' }} /></div>
        <p className="text-sm opacity-80">{p >= 100 ? '🎉 Meta atingida!' : dias === null ? `Faltam ${brl(valor - saldo)}` : dias > 0 ? `Faltam ${brl(valor - saldo)} em ${dias} dias, cerca de ${brl((valor - saldo) / dias)} por dia` : `Prazo encerrado. Faltam ${brl(valor - saldo)}`}</p>
      </motion.div>; })}</div>
  </section>;
}
