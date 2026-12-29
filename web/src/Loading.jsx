import { motion } from 'motion/react';
import { PiggyBank, Coins } from 'lucide-react';
export default function Loading({ erro, tentar }) {
  return <div role="status" className="min-h-screen grid place-content-center justify-items-center gap-6 bg-indigo-950 text-white p-6 text-center">
    <div className="relative pt-14">
      {!erro && [0, 1, 2].map(i => <motion.span key={i} className="absolute left-1/2 -ml-3 top-0 text-amber-400" animate={{ y: [0, 62], opacity: [0, 1, 0] }} transition={{ duration: 1.2, delay: i * .4, repeat: Infinity }}><Coins /></motion.span>)}
      <motion.div animate={erro ? {} : { scale: [1, 1.08, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="rounded-full bg-amber-400 text-indigo-950 p-6"><PiggyBank size={64} /></motion.div>
    </div>
    <p className="text-xl font-bold">{erro || 'Abrindo seu cofrinho…'}</p>
    {erro ? <button className="btn" onClick={tentar}>Tentar de novo</button>
      : <div className="h-2 w-52 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full w-1/2 rounded-full bg-amber-400" animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }} /></div>}
  </div>;
}
