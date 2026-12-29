import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, CalendarDays, Check } from 'lucide-react';
export default function Calendario({ inicio, hoje, doDia, brl, registrar }) {
  const [aberto, setAberto] = useState(null), meses = {};
  for (let n = 1; n <= 365; n++) {
    const data = new Date(Date.parse(inicio) + (n - 1) * 864e5).toISOString().slice(0, 10);
    (meses[data.slice(0, 7)] ??= []).push({ n, data, v: doDia(n) });
  }
  return <><p className="text-sm">Clique em um mês para abrir e em um dia para depositar.</p>
    <div className="grid gap-3">{Object.entries(meses).map(([mes, dias]) => {
      const feitos = dias.filter(x => x.v >= x.n).length, ativo = aberto === mes;
      const nome = new Date(mes + '-15T12:00:00Z').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      return <section key={mes} className="box shadow-sm">
        <button aria-expanded={ativo} onClick={() => setAberto(ativo ? null : mes)} className="w-full flex items-center gap-3 text-left">
          <CalendarDays className="text-amber-500 shrink-0" />
          <span className="flex-1"><b className="block first-letter:uppercase">{nome}</b><span className="text-sm opacity-70">{feitos} de {dias.length} dias concluídos, {brl(dias.reduce((s, x) => s + x.v, 0))} guardados</span>
            <span className="block h-1.5 mt-1 rounded-full bg-slate-200 dark:bg-slate-700"><span className="block h-full rounded-full bg-emerald-400" style={{ width: feitos / dias.length * 100 + '%' }} /></span></span>
          <motion.span animate={{ rotate: ativo ? 180 : 0 }}><ChevronDown /></motion.span>
        </button>
        <AnimatePresence initial={false}>{ativo && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-4 text-center">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(s => <span key={s} className="text-xs font-bold opacity-60">{s}</span>)}
            {Array.from({ length: new Date(dias[0].data).getUTCDay() }, (_, i) => <span key={i} />)}
            {dias.map(({ n, data, v }) => <motion.button key={n} whileHover={{ scale: 1.08 }} whileTap={{ scale: .95 }} title={`Dia ${n}: previsto ${brl(n)}, feito ${brl(v)}`} onClick={() => registrar(n, Math.max(0, n - v))}
              className={'rounded-xl p-1 sm:p-2 text-slate-900 min-w-0 ' + (v >= n ? 'bg-emerald-300' : v ? 'bg-amber-300' : 'bg-rose-200') + (data === hoje ? ' ring-4 ring-indigo-500' : '')}>
              <b className="block sm:text-lg">{+data.slice(8)}</b><span className="block text-[10px] sm:text-xs">{v >= n ? <Check size={14} className="inline" /> : 'R$ ' + n}</span></motion.button>)}
          </div></motion.div>}</AnimatePresence>
      </section>;
    })}</div>
    <p className="text-sm">Verde: concluído. Amarelo: parcial. Vermelho: pendente. O contorno azul marca hoje.</p></>;
}
