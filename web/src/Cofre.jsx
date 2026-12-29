import { motion } from 'motion/react';
import { TrendingUp, Wallet } from 'lucide-react';
export default function Cofre({ c, brl, Num }) {
  const p = Math.min(100, c.saldo / c.meta * 100), cor = c.cor || '#6366f1';
  return <motion.div whileHover={{ y: -4 }} className="box shadow-lg grid sm:grid-cols-[130px_1fr] gap-4 items-center border border-indigo-500/20">
    <div className="justify-self-center">
      <div className="mx-auto h-4 w-16 rounded-md" style={{ background: cor }} />
      <div className="relative h-36 w-28 overflow-hidden rounded-t-2xl rounded-b-[2.5rem] border-4" style={{ borderColor: cor, background: cor + '1a' }}>
        <motion.div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-amber-600 to-amber-300" initial={{ height: 0 }} animate={{ height: p + '%' }} transition={{ duration: 1.4, ease: 'easeOut' }}>
          {p > 0 && <motion.svg viewBox="0 0 200 10" preserveAspectRatio="none" className="absolute -top-2 left-0 h-2 w-[200%] fill-amber-300" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}><path d="M0 5Q25 0 50 5T100 5T150 5T200 5V10H0Z" /></motion.svg>}
        </motion.div>
        <b className="absolute inset-0 grid place-items-center text-xl" style={{ textShadow: '0 0 6px #0008', color: '#fff' }}>{p.toFixed(1)}%</b>
      </div>
    </div>
    <div className="min-w-0"><h3 className="font-bold text-lg">{c.icone} {c.nome}</h3>{c.descricao && <p className="text-sm opacity-70">{c.descricao}</p>}
      <p className="text-3xl font-black my-1"><Num v={c.saldo} /></p>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700"><motion.div className="h-full rounded-full bg-amber-400" animate={{ width: p + '%' }} /></div>
      <p className="text-sm mt-1">{p >= 100 ? '🎉 Meta atingida!' : `Faltam ${brl(c.meta - c.saldo)} de ${brl(c.meta)}`}</p>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">{[[Wallet, 'Depositado', c.depositado], [TrendingUp, 'Rendimento', c.liquido]].map(([I, t, v]) => <span key={t} className="flex gap-1 items-center rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-1"><I size={14} />{t} {brl(v)}</span>)}</div>
    </div>
  </motion.div>;
}
