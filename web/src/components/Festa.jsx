import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy } from 'lucide-react';
// Comemora cada meta só na primeira vez em que é atingida neste navegador.
export function Festa({ d }) {
  const [nome, setNome] = useState('');
  useEffect(() => {
    const saldo = id => d.cofres.find(c => c.id === id)?.saldo ?? 0, ativos = d.cofres.filter(c => !c.arquivado);
    const total = ativos.reduce((s, c) => s + c.saldo, 0);
    const batidas = [...ativos.filter(c => c.saldo >= +c.meta).map(c => ['c' + c.id + ':' + c.meta, c.nome]), ...d.metas.filter(m => (m.cofre_id ? saldo(m.cofre_id) : total) >= +m.valor).map(m => ['m' + m.id + ':' + m.valor, m.nome])];
    let vistas = []; try { vistas = JSON.parse(localStorage['festa' + d.id] || '[]'); } catch {}
    const nova = batidas.find(([k]) => !vistas.includes(k));
    if (!nova) return;
    setNome(nova[1]); try { localStorage['festa' + d.id] = JSON.stringify([...vistas, ...batidas.map(b => b[0])]); } catch {}
  }, [d]);
  return <AnimatePresence>{nome && <motion.div role="dialog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-black/70 text-white p-6" onClick={() => setNome('')}>
    {Array.from({ length: 50 }, (_, i) => <motion.span key={i} className="absolute top-0 h-3 w-2" style={{ left: (i * 37) % 100 + '%', background: ['#fbbf24', '#6366f1', '#34d399', '#fb7185'][i % 4] }} initial={{ y: -30 }} animate={{ y: '100vh', rotate: 720 }} transition={{ duration: 2 + (i % 5) * .4, delay: (i % 10) * .15, repeat: Infinity, ease: 'linear' }} />)}
    <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: .6 }} className="relative grid justify-items-center gap-3 text-center rounded-3xl bg-indigo-800 p-8">
      <Trophy size={80} className="text-amber-400" /><h2 className="text-3xl font-black">Meta atingida!</h2><p>Parabéns, você alcançou “{nome}”.</p><button className="btn">Continuar</button></motion.div>
  </motion.div>}</AnimatePresence>;
}
